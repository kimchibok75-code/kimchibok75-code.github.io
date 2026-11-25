# 2026-11-25 클로드 NPC 대화 데이터 만들기
# 원본: 사용자가 준 '게임_규칙기반_챗봇_대화데이터.xlsx' (의도 300 · 답변 900 · 예시 질문 6,829)
# 실행: PYTHONUTF8=1 python scripts/claude-data.py "엑셀 경로"  →  game-worker/src/claude-data.js
import sys, re, json, openpyxl

src = sys.argv[1] if len(sys.argv) > 1 else r'C:\Users\bigib\Downloads\게임_규칙기반_챗봇_대화데이터.xlsx'
wb = openpyxl.load_workbook(src, read_only=True)
rows = lambda n: list(wb[n].iter_rows(values_only=True))[1:]

norm = lambda s: re.sub(r'[\s\.,!?~·…\'"()\[\]{}:;/\\-]+', '', str(s or '')).lower()

intents = [r for r in rows('02_의도사전') if r[0]]
idx = {r[0]: i for i, r in enumerate(intents)}
INT = [[r[0], r[4], r[1]] for r in intents]          # [id, 행동, 분류]

RESP = {}
for r in rows('04_답변뱅크'):
    if r[1] in idx and r[3]:
        RESP.setdefault(idx[r[1]], []).append(str(r[3]).strip())

seen, QA = set(), []
for r in rows('03_질문답변_예시'):
    if r[1] not in idx or not r[3]:
        continue
    q = norm(r[3])
    if len(q) < 1 or q in seen:
        continue
    seen.add(q)
    QA.append([q, idx[r[1]]])

crisis = next((r for r in rows('07_민감차단') if r[0] == 'S01'), None)
CRISIS = [p for p in str(crisis[3]).split('|') if p] if crisis else []

out = '// 자동으로 만든 파일 — 손으로 고치지 말고 scripts/claude-data.py를 다시 돌릴 것\n'
out += '// 원본: 게임_규칙기반_챗봇_대화데이터.xlsx (2026-11-25 사용자가 준 것)\n'
out += 'export const INT = ' + json.dumps(INT, ensure_ascii=False) + ';\n'
out += 'export const RESP = ' + json.dumps(RESP, ensure_ascii=False) + ';\n'
out += 'export const QA = ' + json.dumps(QA, ensure_ascii=False, separators=(',', ':')) + ';\n'
out += 'export const CRISIS = ' + json.dumps(CRISIS, ensure_ascii=False) + ';\n'
open('game-worker/src/claude-data.js', 'w', encoding='utf-8').write(out)
print('intents', len(INT), 'answers', sum(len(v) for v in RESP.values()), 'examples', len(QA), 'crisis', CRISIS, 'bytes', len(out.encode()))
