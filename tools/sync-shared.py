#!/usr/bin/env python3
"""מעתיק את shared/rules.js לאפליקציה (בתוך index-new.html, בין הסימנים) ולאתר (../dash/shared/rules.js).
הרצה: python3 tools/sync-shared.py [קובץ אפליקציה...] """
import sys, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(root, 'shared', 'rules.js'), encoding='utf-8').read()
B, E = '/* ==SHARED:rules== */\n', '/* ==/SHARED:rules== */\n'
targets = sys.argv[1:] or ['index-new.html']
for t in targets:
    p = os.path.join(root, t); s = open(p, encoding='utf-8').read()
    if B not in s: sys.exit(f'{t}: אין סימני SHARED')
    a = s.index(B) + len(B); b = s.index(E, a)
    s = s[:a] + src + s[b:]
    open(p, 'w', encoding='utf-8').write(s); print('עודכן', t)
dash = os.environ.get('DASH_REPO', os.path.join(os.path.dirname(root), 'dash'))
if os.path.isdir(dash):
    os.makedirs(os.path.join(dash, 'shared'), exist_ok=True)
    open(os.path.join(dash, 'shared', 'rules.js'), 'w', encoding='utf-8').write(src); print('עודכן', dash + '/shared/rules.js')
