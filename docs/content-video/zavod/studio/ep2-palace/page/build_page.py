"""Assemble the client page: template.html + compact project data -> SITE/index.html.

Usage: python3 build_page.py template.html PROJECTS_MIN.json SITE/index.html
Images live in SITE/img (not in the repository): see ../../README.md for how they are prepared.
"""
import sys
tpl = open(sys.argv[1], encoding='utf-8').read()
data = open(sys.argv[2], encoding='utf-8').read().strip()
assert tpl.count('/*PROJECTS*/[]') == 1
open(sys.argv[3], 'w', encoding='utf-8').write(tpl.replace('/*PROJECTS*/[]', data))
print('written', sys.argv[3], len(tpl) + len(data), 'chars')
