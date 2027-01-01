#!/usr/bin/env python3
"""Локальная проверка SELECT в изолированной учебной SQLite БД. Без сети и сторонних пакетов."""
from pathlib import Path
import sqlite3, json, sys, time
ROOT=Path(__file__).resolve().parent
TASKS={x['id']:x for x in json.loads((ROOT/'assets/lab_tasks.json').read_text(encoding='utf-8'))}
if len(sys.argv)<2 or sys.argv[1].upper() not in TASKS:
    print("python sql_check.py S01 [path/to/query.sql]\nДоступные задачи:")
    for k,t in TASKS.items(): print(k,t['title'])
    sys.exit(0)
t=TASKS[sys.argv[1].upper()]
print(t['id'],t['title'],'\n',t['prompt'])
if len(sys.argv)>2:
    p=Path(sys.argv[2])
    sql=p.read_text(encoding='utf-8-sig')
else:
    print("Вставьте SQL (SELECT или WITH); закончите отдельной строкой END.")
    lines=[]
    while True:
        try: s=input()
        except EOFError: break
        if s.strip()=="END":break
        lines.append(s)
    sql="\n".join(lines)
conn=sqlite3.connect(':memory:')
conn.executescript((ROOT/'assets/lab_schema.sql').read_text(encoding='utf-8'))
conn.execute('PRAGMA query_only=ON')
DENY={getattr(sqlite3,k) for k in ('SQLITE_INSERT','SQLITE_UPDATE','SQLITE_DELETE','SQLITE_ATTACH','SQLITE_DETACH','SQLITE_ALTER_TABLE','SQLITE_DROP_TABLE','SQLITE_CREATE_TABLE','SQLITE_PRAGMA','SQLITE_TRANSACTION') if hasattr(sqlite3,k)}
conn.set_authorizer(lambda action,a,b,c,d: sqlite3.SQLITE_DENY if action in DENY else sqlite3.SQLITE_OK)
deadline=time.monotonic()+3
conn.set_progress_handler(lambda: int(time.monotonic()>deadline),1000)
try:
    cur=conn.execute(sql)
    if cur.description is None: raise ValueError('Ожидается SELECT с результатом')
    rows=[list(r) for r in cur.fetchmany(1001)]
    if len(rows)>1000:raise ValueError("Слишком много строк для учебной задачи")
    print("Результат:",json.dumps(rows,ensure_ascii=False))
    print("PASS — совпало" if rows==t['expected'] else "Не совпало: проверь колонки, порядок, значения и NULL.")
    sys.exit(0 if rows==t['expected'] else 2)
except (sqlite3.Error,ValueError) as e:
    print("Ошибка проверки:",e)
    sys.exit(2)
