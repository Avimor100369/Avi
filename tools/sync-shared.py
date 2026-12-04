#!/usr/bin/env python3
"""מעתיק את shared/rules.js לאפליקציה (בתוך index-new.html, בין הסימנים) ולאתר (../dash/shared/rules.js).
הרצה: python3 tools/sync-shared.py [קובץ אפליקציה...] """
import sys, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOCKS = {'rules': 'shared/rules.js', 'ru': 'i18n/ru.js'}   # שם הבלוק -> קובץ המקור
src = open(os.path.join(root, 'shared', 'rules.js'), encoding='utf-8').read()
targets = sys.argv[1:] or ['index-new.html']
for t in targets:
    p = os.path.join(root, t); s = open(p, encoding='utf-8').read()
    for name, f in BLOCKS.items():
        B, E = f'/* ==SHARED:{name}== */\n', f'/* ==/SHARED:{name}== */\n'
        if B not in s: print(f'{t}: אין בלוק {name} – מדלג'); continue
        a = s.index(B) + len(B); b = s.index(E, a)
        s = s[:a] + open(os.path.join(root, f), encoding='utf-8').read() + s[b:]
    open(p, 'w', encoding='utf-8').write(s); print('עודכן', t)
dash = os.environ.get('DASH_REPO', os.path.join(os.path.dirname(root), 'dash'))
if os.path.isdir(dash):
    os.makedirs(os.path.join(dash, 'shared'), exist_ok=True)
    open(os.path.join(dash, 'shared', 'rules.js'), 'w', encoding='utf-8').write(src); print('עודכן', dash + '/shared/rules.js')
