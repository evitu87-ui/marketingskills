"""Captions for the combined cut: the opening 25.9 s of the presenter cut + the cinematic reel from 25.4 s on.

Usage: python3 merge_captions.py V2_CAPTIONS.js REEL_CAPTIONS.js OUT/captions.js

The first three scenes (0–15.73 s) are taken as finished picture with their captions already in it,
so captions from the presenter cut are kept only from BAKED_UNTIL on.

Both inputs are files written by hf/gen_captions.py and reel/gen_captions.py ("window.CAPTIONS = [...];").
"""
import json, sys

JOIN_A, JOIN_B = 25.9, 25.4          # the presenter cut is kept up to JOIN_A, the reel from JOIN_B
SHIFT = JOIN_A - JOIN_B
BAKED_UNTIL = 15.7


def load(path):
    text = open(path, encoding='utf-8').read()
    return json.loads(text[text.index('['):text.rindex(']') + 1])


def main():
    a = [g for g in load(sys.argv[1]) if g['s'] >= BAKED_UNTIL and g['e'] <= JOIN_A + 0.01]
    b = []
    for g in load(sys.argv[2]):
        if g['s'] < JOIN_B:
            continue
        b.append({'s': round(g['s'] + SHIFT, 3), 'e': round(g['e'] + SHIFT, 3),
                  'w': [{'t': w['t'], 's': round(w['s'] + SHIFT, 3), 'e': round(w['e'] + SHIFT, 3)} for w in g['w']]})
    out = a + b
    open(sys.argv[3], 'w', encoding='utf-8').write('window.CAPTIONS = ' + json.dumps(out, ensure_ascii=False) + ';\n')
    for g in out:
        print('%6.2f-%6.2f  %s' % (g['s'], g['e'], ' '.join(w['t'] for w in g['w'])))


if __name__ == '__main__':
    main()
