"""Build captions.js for the cinematic reel "Saturday without a car" (Palace Residences).

Usage: python3 gen_captions.py WORDS.json OUT/captions.js

WORDS.json holds per-line word timings from faster-whisper: {"1": [[word, start, end], ...], ...}.
Caption text is written by hand (the recogniser garbles names and numbers); each caption word points
at the recognised word (or part of one) whose timing it takes. START is where each voice line sits
on the reel timeline, TEMPO is the speed-up applied to a line in the mix.
"""
import json, sys

START = {1: 0.20, 2: 7.70, 3: 11.67, 4: 15.27, 5: 19.00, 6: 25.60, 7: 31.50, 8: 35.97, 9: 46.77, 10: 53.07, 11: 57.75}
TEMPO = {8: 1.12}
# Scene start for each line: a caption never shows before its own scene.
FLOOR = {1: 0.0, 2: 7.4, 3: 11.4667, 4: 15.0667, 5: 18.6667, 6: 25.4, 7: 31.2667, 8: 35.7667, 9: 46.5667, 10: 52.8667, 11: 57.3667}
# Every picture cut: a caption whose first word is spoken right after a cut waits for that cut.
CUTS = [2.9, 7.4, 11.4667, 13.2667, 15.0667, 16.8667, 18.6667, 20.4667, 21.3667, 22.2667, 25.4, 26.7667, 27.6667, 29.0333, 31.2667,
        35.7667, 46.5667, 52.8667, 57.3667]


def w(text, a, b=None, f0=0.0, f1=1.0):
    return (text, a, a if b is None else b, f0, f1)


LINES = {
    1: [w('В', 0), w('этом', 1), w('комплексе', 2), w('почти', 3), w('тысяча', 4), w('квартир.', 5), w('Парк', 6), w('прямо', 7),
        w('под', 8), w('окнами,', 9), w('без', 10), w('дома', 11), w('напротив —', 12), w('у', 13), w('одного', 14), w('угла.', 15)],
    2: [w('Суббота,', 0), w('8:40.', 1, 2), w('Кофе', 3), w('на', 4), w('балконе.', 5)],
    3: [w('Через', 0), w('три', 1), w('минуты', 2), w('дети', 3), w('уже', 4), w('в', 5), w('Splash', 6), w('Park.', 7)],
    4: [w('Вы —', 0), w('на', 1, f1=0.25), w('падел-корте', 1, 2, f0=0.16), w('или', 3), w('на', 4), w('пробежке', 5), w('в', 6), w('парке.', 7)],
    5: [w('Обед —', 0), w('в', 1), w('Dubai', 2), w('Hills', 3), w('Mall,', 4), w('пять', 5), w('минут', 6), w('пешком.', 7),
        w('Машина', 8), w('сегодня', 9), w('не', 10), w('понадобилась.', 11)],
    6: [w('Гольф-клуб,', 0), w('школа', 1), w('и', 2), w('госпиталь', 3), w("King's", 4), w('College —', 5), w('здесь', 6), w('же,', 7),
        w('в', 8), w('районе.', 9)],
    7: [w('У', 0), w('застройщика', 1), w('таких', 2), w('квартир', 3), w('уже', 4), w('нет.', 5), w('На', 6), w('переуступке —', 7, 8), w('шесть.', 9)],
    8: [w('Две', 0), w('спальни,', 1), w('104', 2), w('метра —', 3), w('от', 4), w('3,34', 5, 6), w('миллиона', 7), w('дирхамов.', 8),
        w('Три', 9), w('спальни,', 10), w('143', 11), w('метра —', 12), w('от', 13), w('4,95.', 14, 15)],
    9: [w('60%', 0, 1), w('уже', 2), w('оплачено.', 3), w('Сдача —', 4), w('второй', 5), w('квартал', 6), w('2028', 7), w('года.', 8)],
    10: [w('Две', 0), w('соседние', 1), w('можно', 2), w('объединить', 3), w('в', 4), w('247', 5), w('метров.', 6)],
    11: [w('Номера', 0), w('юнитов', 1), w('и', 2), w('расчёт —', 3), w('в', 4), w('Telegram.', 5)],
}
MAX_WORDS, MAX_CHARS, PAUSE, TAIL, LEAD = 4, 24, 0.28, 0.25, 0.06
NAMES = {'Dubai', 'Hills', 'Splash', "King's"}


def sticky(t):
    return t in NAMES or (len(t) <= 2 and t.isalpha())


def main():
    words = json.load(open(sys.argv[1], encoding='utf-8'))
    groups = []
    for n, spec in LINES.items():
        rec, k = words[str(n)], 1.0 / TEMPO.get(n, 1.0)
        timed = []
        for text, a, b, f0, f1 in spec:
            s, e = rec[a][1] * k, rec[b][2] * k
            timed.append({'t': text, 's': round(START[n] + s + (e - s) * f0, 3), 'e': round(START[n] + s + (e - s) * f1, 3), 'floor': FLOOR[n]})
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
        start = max(prev, g[0]['s'] - LEAD, g[0]['floor'])
        for c in CUTS:
            if start < c <= g[0]['s'] + 0.12:
                start = c
        end = g[-1]['e'] + TAIL
        if i + 1 < len(groups):
            end = max(g[-1]['e'], min(end, groups[i + 1][0]['s'] - LEAD))
        out.append({'s': round(start, 3), 'e': round(end, 3), 'w': [{'t': x['t'], 's': x['s'], 'e': x['e']} for x in g]}); prev = end
    open(sys.argv[2], 'w', encoding='utf-8').write('window.CAPTIONS = ' + json.dumps(out, ensure_ascii=False) + ';\n')
    for g in out:
        print('%6.2f-%6.2f  %s' % (g['s'], g['e'], ' '.join(x['t'] for x in g['w'])))


if __name__ == '__main__':
    main()
