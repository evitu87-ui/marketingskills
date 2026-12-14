"""Build the projects list for the district map: pixel position on the master plan, distance from Palace, cover file."""
import json, math, sys, subprocess, os
LAT0, LNG0 = 25.104664, 55.244987            # Palace pin
KN, KE = 110850.0, 100806.0                  # metres per degree at this latitude
TH = math.radians(33.483)                    # bearing of "image right" (Al Khail Road, from OSRM geometry)
SC = 2.6079                                  # metres per pixel of the 2000 px master plan
PX0 = (409.17, 318.15)                       # where the Palace pin lands (anchored on the Al Khail / Umm Suqeim interchange)
def to_px(lat, lng):
    e, n = (lng - LNG0) * KE, (lat - LAT0) * KN
    r = n * math.cos(TH) + e * math.sin(TH); d = n * math.cos(TH + math.pi / 2) + e * math.sin(TH + math.pi / 2)
    return round(PX0[0] + r / SC, 1), round(PX0[1] + d / SC, 1)
if __name__ == '__main__':
    src, out, covers, site = sys.argv[1:5]
    items = json.load(open(src, encoding='utf-8'))['items']
    res = []
    for p in items:
        if p['id'] == 1428 or p['lat'] is None: continue
        x, y = to_px(p['lat'], p['lng'])
        dist = math.hypot((p['lat'] - LAT0) * KN, (p['lng'] - LNG0) * KE)
        res.append({'id': p['id'], 'n': p['name'].strip(), 'dev': (p['dev'] or '').strip(), 'st': p['status'], 'sale': p['sale'], 'done': p['completion'],
                    'price': round(p['min_price']) if p['min_price'] else 0, 'x': x, 'y': y, 'm': round(dist / 10) * 10, 'cover': p['cover'], 'on': 0 <= x <= 2000 and 0 <= y <= 1042})
    res.sort(key=lambda r: r['m'])
    for r in res:
        r['img'] = ''
        if r['cover'] and (r['m'] <= 1500 or r['sale'] == 'On Sale'):
            raw = os.path.join(covers, '%d.img' % r['id'])
            if not os.path.exists(raw):
                subprocess.run(['curl', '-sS', '-m', '40', '-o', raw, r['cover']])
            dst = os.path.join(site, 'img', 'p', '%d.jpg' % r['id'])
            c = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-vf', 'scale=560:315:force_original_aspect_ratio=increase,crop=560:315', '-q:v', '4', dst])
            if c.returncode == 0: r['img'] = 'img/p/%d.jpg' % r['id']
        del r['cover']
    json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    for r in res: print(r['m'], r['n'], '|', r['st'], '|', r['sale'], '|', r['done'], '|', r['price'], '|', r['x'], r['y'], 'on' if r['on'] else 'OFF', '|', r['img'])
