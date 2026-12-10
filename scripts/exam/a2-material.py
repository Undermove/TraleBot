#!/usr/bin/env python3
"""Снимок грузинского материала уровня A2 для экзамена «Рубеж A2».

Читает таблицы раздела 16 плана (a2-plan.md) и пишет src/Trale/miniapp-src/src/exam/a2.material.json:
по модулю — строки {ka, ru?, flag?}. Грузинский копируется из плана как есть, ничего не перепечатывается.
flag: "F" — «⚑ проверить носителем», "1" — найдено в одном источнике.

    python3 scripts/exam/a2-material.py ~/repos/tralebot-wt/_plans/a2-plan.md
"""
import json, re, sys
from pathlib import Path

plan = Path(sys.argv[1]).read_text(encoding='utf-8').splitlines()
start = next(i for i, l in enumerate(plan) if l.startswith('## 16.'))
GEO = re.compile(r'[Ⴀ-ჿ]')
out, mod, second = {}, None, False
for line in plan[start:]:
    m = re.match(r'### 16\.\d+\. `([a-z-]+)`', line)
    if m:
        mod, second = m.group(1), False
        out[mod] = []
        continue
    if mod is None:
        continue
    if line.startswith('Фразы и формы из уроков'):
        second = True
        continue
    if not line.startswith('|'):
        continue
    cells = [c.strip() for c in line.strip().strip('|').split('|')]
    if cells[0].startswith('---') or cells[0] == 'Грузинский':
        continue
    ka = cells[0]
    # строка-осколок описания механики (в плане таблицу разорвал символ «|») — не материал
    if not GEO.search(ka) or re.search(r'[А-Яа-яЁё]', ka):
        continue
    status = (cells[2] if len(cells) > 2 else "") if second else (cells[3] if len(cells) > 3 else '')
    if '✖' in status:
        continue
    row = {'ka': ka}
    if not second and len(cells) > 2 and cells[2]:
        row['ru'] = cells[2]
    if '⚑' in status:
        row['flag'] = 'F'
    elif '¹' in status:
        row['flag'] = '1'
    if not any(r['ka'] == ka for r in out[mod]):
        out[mod].append(row)

dst = Path(__file__).resolve().parents[2] / 'src/Trale/miniapp-src/src/exam/a2.material.json'
dst.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print({k: len(v) for k, v in out.items()}, sum(len(v) for v in out.values()))
