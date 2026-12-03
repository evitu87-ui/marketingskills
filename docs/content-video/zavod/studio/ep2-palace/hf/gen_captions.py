"""Build captions.js for the HyperFrames composition of the Palace Residences episode.

Usage: python3 gen_captions.py WORDS.json OUT/captions.js

WORDS.json holds per-line word timings from faster-whisper: {"1": [[word, start, end], ...], ...}.
The recogniser garbles brand names, so the caption text is written here by hand and each caption
word points at the recognised word (or part of one) whose timing it takes.
"""
import json, sys

# Scene start on the episode timeline, seconds. Scene 3 (the full-screen map) carries its own text.
START = {1: 0.0, 2: 4.9333, 4: 15.7333, 5: 25.9, 6: 39.4, 7: 47.5, 8: 54.9}

# (caption word, first recognised index, last index, fraction from, fraction to)
def w(text, a, b=None, f0=0.0, f1=1.0):
    return (text, a, a if b is None else b, f0, f1)

LINES = {
    1: [w('Шесть', 0), w('квартир', 1), w('в', 2), w('Dubai', 3, f1=0.5), w('Hills,', 3, f0=0.5), w('которых', 4), w('нет', 5),
        w('у', 6), w('застройщика.', 7), w('Только', 8), w('переуступка.', 9)],
    2: [w('Palace', 0), w('Residences', 1), w('от', 2), w('Emaar.', 3), w('Дом', 4), w('стоит', 5), w('прямо', 6), w('в', 7),
        w('парке', 8), w('Dubai', 9), w('Hills.', 10)],
    4: [w('Все', 0), w('шесть —', 1), w('угловые,', 2), w('второй', 3), w('корпус,', 4), w('средние', 5), w('этажи.', 6),
        w('Вид', 7), w('на', 8), w('180', 9), w('градусов:', 10), w('парк,', 11), w('лагуна,', 12), w('Splash', 13), w('Park', 14),
        w('и', 15), w('ресторан —', 16), w('без', 17), w('дома', 18), w('напротив.', 19)],
    5: [w('Две', 0), w('спальни,', 1), w('104', 2), w('метра —', 3), w('от', 4), w('3,34', 5, 6), w('миллиона', 7), w('дирхамов.', 8),
        w('Три', 9), w('спальни', 10), w('с', 11), w('комнатой', 12), w('для', 13), w('персонала,', 14), w('143', 15), w('метра —', 16),
        w('от', 17), w('4,95', 18, 19), w('миллиона.', 20)],
    6: [w('60%', 0, 1), w('застройщику', 2, 3), w('уже', 4), w('оплачено.', 5), w('Остальное —', 6), w('по', 7), w('графику', 8),
        w('до', 9, f1=0.3), w('сдачи', 9, f0=0.3), w('во', 10), w('втором', 11), w('квартале', 12), w('2028', 13), w('года.', 14)],
    7: [w('Одна', 0), w('пара —', 1), w('на', 2), w('одном', 3), w('этаже.', 4), w('С', 5, f1=0.2), w('согласия', 5, f0=0.2),
        w('Emaar', 6), w('их', 7), w('можно', 8), w('объединить', 9), w('в', 10), w('резиденцию', 11), w('247', 12), w('метров.', 13)],
    8: [w('Номера', 0), w('юнитов', 1), w('и', 2), w('расчёт', 3), w('сделки —', 4), w('в', 5), w('Telegram,', 6), w('ссылка', 7),
        w('в', 8), w('профиле.', 9)],
}
MAX_WORDS, MAX_CHARS, PAUSE, TAIL, LEAD = 4, 24, 0.28, 0.22, 0.06
NAMES = {'Dubai', 'Splash', 'Palace'}


def sticky(t):
    return t in NAMES or (len(t) <= 2 and t.isalpha())


def main():
    words = json.load(open(sys.argv[1], encoding='utf-8'))
    groups = []
    for n, spec in LINES.items():
        rec = words[str(n)]
        timed = []
        for text, a, b, f0, f1 in spec:
            s, e = rec[a][1], rec[b][2]
            timed.append({'t': text, 's': round(START[n] + s + (e - s) * f0, 3), 'e': round(START[n] + s + (e - s) * f1, 3), 'floor': START[n]})
        cur = []
        for i, x in enumerate(timed):
            if cur and (len(cur) >= MAX_WORDS or len(' '.join(y['t'] for y in cur + [x])) > MAX_CHARS):
                carry = []                       # prepositions and first halves of names move to the next group
                while len(cur) > 1 and sticky(cur[-1]['t']):
                    carry.insert(0, cur.pop())
                groups.append(cur); cur = carry
            cur.append(x)
            nxt = timed[i + 1] if i + 1 < len(timed) else None
            if nxt is None or x['t'][-1] in '.,:—!?' or nxt['s'] - x['e'] >= PAUSE:
                groups.append(cur); cur = []
    out, prev = [], 0.0
    for i, g in enumerate(groups):
        start = max(prev, g[0]['s'] - LEAD, g[0]['floor'])      # a caption never shows before its own scene
        end = g[-1]['e'] + TAIL
        if i + 1 < len(groups):
            end = max(g[-1]['e'], min(end, groups[i + 1][0]['s'] - LEAD))
        out.append({'s': round(start, 3), 'e': round(end, 3), 'w': [{'t': x['t'], 's': x['s'], 'e': x['e']} for x in g]}); prev = end
    open(sys.argv[2], 'w', encoding='utf-8').write('window.CAPTIONS = ' + json.dumps(out, ensure_ascii=False) + ';\n')
    for g in out:
        print('%6.2f-%6.2f  %s' % (g['s'], g['e'], ' '.join(x['t'] for x in g['w'])))


if __name__ == '__main__':
    main()
