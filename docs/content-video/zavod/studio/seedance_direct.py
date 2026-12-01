"""Shoot a clip on Seedance 2.5 directly through BytePlus ModelArk.

Usage:
  python3 seedance_direct.py OUT.mp4 --prompt "..." [--image a.jpg|asset://ID ...] [--audio voice.mp3]
                             [--model flash] [--res 720p] [--ratio 9:16] [--dur 15] [--dry]

The API key is NOT read here. In the cloud session it is stored as a network secret for
ark.ap-southeast.bytepluses.com and the proxy puts it into the request, so the script sends a
placeholder. Outside such a session set ARK_API_KEY in the environment.

Faces: BytePlus refuses reference images with a realistic human face unless they come as
  - asset://<id> of an authorized real-person or preset digital character, or
  - an original output of Seedance / Seedream made under the same account in the last 30 days.
Local files are sent as Base64 inside the request; nothing is uploaded anywhere else.
"""
import argparse, base64, json, mimetypes, os, subprocess, sys, time

BASE = 'https://ark.ap-southeast.bytepluses.com/api/v3/contents/generations/tasks'
MODELS = {'2.5': 'dreamina-seedance-2-5-260628', 'flash': 'dreamina-seedance-2-5-flash-261115'}
RATE = {'2.5': 10.70, 'flash': 7.0}            # USD per million tokens, 480p and 720p, input without video
PIX = {'480p': 854 * 480, '720p': 1280 * 720, '1080p': 1920 * 1080}


def data_url(path, kind):
    mime = mimetypes.guess_type(path)[0] or ('image/jpeg' if kind == 'image' else 'audio/mpeg')
    return 'data:%s;base64,%s' % (mime.lower(), base64.b64encode(open(path, 'rb').read()).decode())


def call(method, url, body=None):
    key = os.environ.get('ARK_API_KEY', 'placeholder-replaced-by-proxy')
    cmd = ['curl', '-sS', '-m', '120', '-X', method, url, '-H', 'Content-Type: application/json',
           '-H', 'Authorization: Bearer ' + key]
    if body is not None:
        open('_seedance_req.json', 'w').write(json.dumps(body))
        cmd += ['--data-binary', '@_seedance_req.json']
    r = subprocess.run(cmd, capture_output=True, text=True)
    if body is not None:
        os.remove('_seedance_req.json')
    try:
        return json.loads(r.stdout)
    except Exception:
        sys.exit('Bad response: %s %s' % (r.stdout[:400], r.stderr[:300]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--prompt', required=True)
    ap.add_argument('--image', action='append', default=[])
    ap.add_argument('--audio', action='append', default=[])
    ap.add_argument('--model', default='2.5', choices=list(MODELS))
    ap.add_argument('--res', default='720p', choices=list(PIX))
    ap.add_argument('--ratio', default='9:16')
    ap.add_argument('--dur', type=int, default=15)
    ap.add_argument('--dry', action='store_true', help='print the cost estimate and exit')
    a = ap.parse_args()

    tokens = a.dur * PIX[a.res] * 24 / 1024
    print('estimate: %.0f tokens, about $%.2f' % (tokens, tokens * RATE[a.model] / 1e6))
    if a.dry:
        return

    content = [{'type': 'text', 'text': a.prompt}]
    for p in a.image:
        url = p if p.startswith(('asset://', 'http')) else data_url(p, 'image')
        content.append({'type': 'image_url', 'role': 'reference_image', 'image_url': {'url': url}})
    for p in a.audio:
        url = p if p.startswith(('asset://', 'http')) else data_url(p, 'audio')
        content.append({'type': 'audio_url', 'role': 'reference_audio', 'audio_url': {'url': url}})
    body = {'model': MODELS[a.model], 'content': content, 'generate_audio': True, 'resolution': a.res,
            'ratio': a.ratio, 'duration': a.dur, 'watermark': False}
    if a.image or a.audio:
        body['omni_reference_task_type'] = 'reference'

    t = call('POST', BASE, body)
    if 'id' not in t:
        sys.exit('Task not created: ' + json.dumps(t, ensure_ascii=False)[:600])
    print('task', t['id'])
    while True:
        time.sleep(10)
        s = call('GET', BASE + '/' + t['id'])
        st = s.get('status')
        if st == 'succeeded':
            break
        if st in ('failed', 'expired', 'cancelled'):
            sys.exit('Task %s: %s' % (st, json.dumps(s.get('error') or s, ensure_ascii=False)[:600]))
    url = s['content']['video_url']
    print('usage', s.get('usage'), '| video url host:', url.split('/')[2])
    r = subprocess.run(['curl', '-sS', '-m', '300', '-L', '-o', a.out, url], capture_output=True, text=True)
    print('saved' if r.returncode == 0 else 'download failed: ' + r.stderr[:300], a.out)


if __name__ == '__main__':
    main()
