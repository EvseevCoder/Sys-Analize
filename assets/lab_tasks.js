window.LAB_TASKS=[
  {
    "id": "S01",
    "title": "Условия и сортировка",
    "level": "База",
    "prompt": "Верни id, total_minor для заказов PAID с суммой от 1000 включительно; сортировка по сумме DESC, затем id.",
    "sql": "SELECT id,total_minor FROM orders WHERE status='PAID' AND total_minor>=1000 ORDER BY total_minor DESC,id",
    "explain": "WHERE фильтрует исходные строки; стабильный tie-breaker id.",
    "columns": [
      "id",
      "total_minor"
    ],
    "expected": [
      [
        105,
        2000
      ],
      [
        101,
        1500
      ]
    ]
  },
  {
    "id": "S02",
    "title": "NULL в данных",
    "level": "База",
    "prompt": "Верни id платежей, у которых provider_ref неизвестен (NULL), по id.",
    "sql": "SELECT id FROM payments WHERE provider_ref IS NULL ORDER BY id",
    "explain": "IS NULL, не =NULL; не считаем пустую строку автоматически NULL.",
    "columns": [
      "id"
    ],
    "expected": [
      [
        204
      ]
    ]
  },
  {
    "id": "S03",
    "title": "CASE классификация",
    "level": "База",
    "prompt": "Для каждого заказа верни id и 'HIGH' при total_minor>=2000, иначе 'LOW', колонка band. По id.",
    "sql": "SELECT id,CASE WHEN total_minor>=2000 THEN 'HIGH' ELSE 'LOW' END AS band FROM orders ORDER BY id",
    "explain": "CASE вычисляет новое значение, не исключает строки.",
    "columns": [
      "id",
      "band"
    ],
    "expected": [
      [
        101,
        "LOW"
      ],
      [
        102,
        "LOW"
      ],
      [
        103,
        "HIGH"
      ],
      [
        104,
        "LOW"
      ],
      [
        105,
        "HIGH"
      ],
      [
        106,
        "HIGH"
      ],
      [
        107,
        "LOW"
      ],
      [
        108,
        "LOW"
      ],
      [
        109,
        "LOW"
      ]
    ]
  },
  {
    "id": "S04",
    "title": "Окно дат",
    "level": "База",
    "prompt": "Заказы, созданные 04.12.2026 UTC: id, created_at, по created_at,id. В учебной БД timestamp — ISO UTC TEXT.",
    "sql": "SELECT id,created_at FROM orders WHERE created_at>='2026-12-04T00:00:00Z' AND created_at<'2026-12-05T00:00:00Z' ORDER BY created_at,id",
    "explain": "Полуоткрытый интервал включает весь день, не включает следующий. В production предпочитать timestamp typed.",
    "columns": [
      "id",
      "created_at"
    ],
    "expected": [
      [
        106,
        "2026-12-04T10:00:00Z"
      ],
      [
        107,
        "2026-12-04T11:00:00Z"
      ],
      [
        108,
        "2026-12-04T11:00:00Z"
      ]
    ]
  },
  {
    "id": "S05",
    "title": "INNER JOIN",
    "level": "База",
    "prompt": "Для всех заказов верни id, имя клиента, статус. По order id.",
    "sql": "SELECT o.id,c.name,o.status FROM orders o JOIN customers c ON c.id=o.customer_id ORDER BY o.id",
    "explain": "1:N в направлении orders→customer gives one row/order при уникальном customer.id.",
    "columns": [
      "id",
      "name",
      "status"
    ],
    "expected": [
      [
        101,
        "Анна",
        "PAID"
      ],
      [
        102,
        "Анна",
        "SHIPPED"
      ],
      [
        103,
        "Борис",
        "NEW"
      ],
      [
        104,
        "Борис",
        "CANCELLED"
      ],
      [
        105,
        "Вера",
        "PAID"
      ],
      [
        106,
        "Вера",
        "SHIPPED"
      ],
      [
        107,
        "Глеб",
        "PAID"
      ],
      [
        108,
        "Глеб",
        "CANCEL_PENDING"
      ],
      [
        109,
        "Глеб",
        "NEW"
      ]
    ]
  },
  {
    "id": "S06",
    "title": "LEFT JOIN: нет заказов",
    "level": "База",
    "prompt": "Все клиенты, count заказов (orders_count), включая нулевых. По customer id.",
    "sql": "SELECT c.id,COUNT(o.id) AS orders_count FROM customers c LEFT JOIN orders o ON o.customer_id=c.id GROUP BY c.id ORDER BY c.id",
    "explain": "COUNT right.id игнорирует NULL пустого match; COUNT(*) дал бы 1.",
    "columns": [
      "id",
      "orders_count"
    ],
    "expected": [
      [
        1,
        2
      ],
      [
        2,
        2
      ],
      [
        3,
        2
      ],
      [
        4,
        3
      ],
      [
        5,
        0
      ]
    ]
  },
  {
    "id": "S07",
    "title": "Фильтр в ON",
    "level": "База",
    "prompt": "Все клиенты, число PAID orders (paid_count), включая нули. По id.",
    "sql": "SELECT c.id,COUNT(o.id) AS paid_count FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status='PAID' GROUP BY c.id ORDER BY c.id",
    "explain": "Фильтр в ON сохраняет клиентов без PAID.",
    "columns": [
      "id",
      "paid_count"
    ],
    "expected": [
      [
        1,
        1
      ],
      [
        2,
        0
      ],
      [
        3,
        1
      ],
      [
        4,
        1
      ],
      [
        5,
        0
      ]
    ]
  },
  {
    "id": "S08",
    "title": "Анти-join",
    "level": "База",
    "prompt": "Верни id заказов без ни одной попытки оплаты. По id.",
    "sql": "SELECT o.id FROM orders o WHERE NOT EXISTS (SELECT 1 FROM payments p WHERE p.order_id=o.id) ORDER BY o.id",
    "explain": "NOT EXISTS проверяет отсутствие match, не размножает orders.",
    "columns": [
      "id"
    ],
    "expected": [
      [
        109
      ]
    ]
  },
  {
    "id": "S09",
    "title": "EXISTS",
    "level": "База",
    "prompt": "Выведи id и name клиентов с хотя бы одной успешной оплатой. По id.",
    "sql": "SELECT c.id,c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o JOIN payments p ON p.order_id=o.id WHERE o.customer_id=c.id AND p.status='SUCCESS') ORDER BY c.id",
    "explain": "Grain customer; EXISTS not JOIN preserves one row.",
    "columns": [
      "id",
      "name"
    ],
    "expected": [
      [
        1,
        "Анна"
      ],
      [
        2,
        "Борис"
      ],
      [
        3,
        "Вера"
      ],
      [
        4,
        "Глеб"
      ]
    ]
  },
  {
    "id": "S10",
    "title": "GROUP BY + HAVING",
    "level": "База",
    "prompt": "Клиенты с >=2 заказами: customer_id,n. По customer_id.",
    "sql": "SELECT customer_id,COUNT(*) AS n FROM orders GROUP BY customer_id HAVING COUNT(*)>=2 ORDER BY customer_id",
    "explain": "WHERE before aggregation, HAVING groups after.",
    "columns": [
      "customer_id",
      "n"
    ],
    "expected": [
      [
        1,
        2
      ],
      [
        2,
        2
      ],
      [
        3,
        2
      ],
      [
        4,
        3
      ]
    ]
  },
  {
    "id": "S11",
    "title": "Условная агрегация",
    "level": "База",
    "prompt": "Для каждого customer_id в orders верни total_count и paid_count. PAID буквально статус PAID. По customer_id.",
    "sql": "SELECT customer_id,COUNT(*) AS total_count,SUM(CASE WHEN status='PAID' THEN 1 ELSE 0 END) AS paid_count FROM orders GROUP BY customer_id ORDER BY customer_id",
    "explain": "Conditional aggregate avoids multiple joins.",
    "columns": [
      "customer_id",
      "total_count",
      "paid_count"
    ],
    "expected": [
      [
        1,
        2,
        1
      ],
      [
        2,
        2,
        0
      ],
      [
        3,
        2,
        1
      ],
      [
        4,
        3,
        1
      ]
    ]
  },
  {
    "id": "S12",
    "title": "Суммы с нулями",
    "level": "База",
    "prompt": "Все клиенты, sum_minor подтверждённых SUCCESS платежей (не статус PAID order), включая 0. По id.",
    "sql": "SELECT c.id,COALESCE(SUM(p.amount_minor),0) AS sum_minor FROM customers c LEFT JOIN orders o ON o.customer_id=c.id LEFT JOIN payments p ON p.order_id=o.id AND p.status='SUCCESS' GROUP BY c.id ORDER BY c.id",
    "explain": "Payment fact authoritative; COALESCE 0 only for no matching successful payments.",
    "columns": [
      "id",
      "sum_minor"
    ],
    "expected": [
      [
        1,
        2500
      ],
      [
        2,
        1200
      ],
      [
        3,
        2000
      ],
      [
        4,
        1000
      ],
      [
        5,
        0
      ]
    ]
  },
  {
    "id": "S13",
    "title": "Восстановление grain",
    "level": "Middle",
    "prompt": "Одной строкой верни суммарный total_minor всех orders с хотя бы одной попыткой оплаты. Колонка total.",
    "sql": "SELECT SUM(o.total_minor) AS total FROM orders o WHERE EXISTS(SELECT 1 FROM payments p WHERE p.order_id=o.id)",
    "explain": "JOIN attempts multiplies orders. EXISTS preserves order grain.",
    "columns": [
      "total"
    ],
    "expected": [
      [
        12800
      ]
    ]
  },
  {
    "id": "S14",
    "title": "CTE: сверка оплаты",
    "level": "Middle",
    "prompt": "Для каждого заказа верни id,total_minor,paid_minor (успешная оплата),diff=total-paid. Включи без попыток, по id.",
    "sql": "WITH paid AS (SELECT order_id,SUM(amount_minor) AS sum_minor FROM payments WHERE status='SUCCESS' GROUP BY order_id) SELECT o.id,o.total_minor,COALESCE(paid.sum_minor,0) AS paid_minor,o.total_minor-COALESCE(paid.sum_minor,0) AS diff FROM orders o LEFT JOIN paid ON paid.order_id=o.id ORDER BY o.id",
    "explain": "Preaggregate по order_id before join. NEW unpaid expected, PAID mismatch investigation.",
    "columns": [
      "id",
      "total_minor",
      "paid_minor",
      "diff"
    ],
    "expected": [
      [
        101,
        1500,
        1500,
        0
      ],
      [
        102,
        1000,
        1000,
        0
      ],
      [
        103,
        4000,
        0,
        4000
      ],
      [
        104,
        1200,
        1200,
        0
      ],
      [
        105,
        2000,
        2000,
        0
      ],
      [
        106,
        2000,
        0,
        2000
      ],
      [
        107,
        500,
        400,
        100
      ],
      [
        108,
        600,
        600,
        0
      ],
      [
        109,
        200,
        0,
        200
      ]
    ]
  },
  {
    "id": "S15",
    "title": "Два независимых дочерних факта",
    "level": "Middle",
    "prompt": "По order id верни line_minor=SUM(qty×unit_price), paid_minor=SUM(SUCCESS payment), включая нули. По id.",
    "sql": "WITH lines AS (SELECT order_id,SUM(qty*unit_price_minor) AS n FROM order_items GROUP BY order_id), paid AS (SELECT order_id,SUM(amount_minor) AS n FROM payments WHERE status='SUCCESS' GROUP BY order_id) SELECT o.id,COALESCE(lines.n,0) AS line_minor,COALESCE(paid.n,0) AS paid_minor FROM orders o LEFT JOIN lines ON lines.order_id=o.id LEFT JOIN paid ON paid.order_id=o.id ORDER BY o.id",
    "explain": "Два CTE устраняют N×M multiplication: 105 имеет две lines и два successful payments.",
    "columns": [
      "id",
      "line_minor",
      "paid_minor"
    ],
    "expected": [
      [
        101,
        1500,
        1500
      ],
      [
        102,
        1000,
        1000
      ],
      [
        103,
        4000,
        0
      ],
      [
        104,
        1200,
        1200
      ],
      [
        105,
        2000,
        2000
      ],
      [
        106,
        1800,
        0
      ],
      [
        107,
        500,
        400
      ],
      [
        108,
        600,
        600
      ],
      [
        109,
        200,
        0
      ]
    ]
  },
  {
    "id": "S16",
    "title": "Несходящиеся позиции",
    "level": "Middle",
    "prompt": "Заказы, у которых сумма позиций не равна orders.total_minor: id,total_minor,line_minor. По id.",
    "sql": "WITH l AS (SELECT order_id,SUM(qty*unit_price_minor) AS n FROM order_items GROUP BY order_id) SELECT o.id,o.total_minor,COALESCE(l.n,0) AS line_minor FROM orders o LEFT JOIN l ON l.order_id=o.id WHERE o.total_minor<>COALESCE(l.n,0) ORDER BY o.id",
    "explain": "В учебном правиле total = sum items. В production уточнить shipping/discount/tax.",
    "columns": [
      "id",
      "total_minor",
      "line_minor"
    ],
    "expected": [
      [
        106,
        2000,
        1800
      ]
    ]
  },
  {
    "id": "S17",
    "title": "Отгружен без полной оплаты",
    "level": "Middle",
    "prompt": "Для SHIPPED верни id,total_minor,paid_minor, если успешная сумма меньше total. По id.",
    "sql": "WITH p AS (SELECT order_id,SUM(amount_minor) AS n FROM payments WHERE status='SUCCESS' GROUP BY order_id) SELECT o.id,o.total_minor,COALESCE(p.n,0) AS paid_minor FROM orders o LEFT JOIN p ON p.order_id=o.id WHERE o.status='SHIPPED' AND COALESCE(p.n,0)<o.total_minor ORDER BY o.id",
    "explain": "Это candidate incident under policy full payment before shipment.",
    "columns": [
      "id",
      "total_minor",
      "paid_minor"
    ],
    "expected": [
      [
        106,
        2000,
        0
      ]
    ]
  },
  {
    "id": "S18",
    "title": "Платёжные расхождения",
    "level": "Middle",
    "prompt": "Для PAID orders верни id,total_minor,paid_minor, если суммы не равны. По id.",
    "sql": "WITH p AS (SELECT order_id,SUM(amount_minor) AS n FROM payments WHERE status='SUCCESS' GROUP BY order_id) SELECT o.id,o.total_minor,COALESCE(p.n,0) AS paid_minor FROM orders o LEFT JOIN p ON p.order_id=o.id WHERE o.status='PAID' AND o.total_minor<>COALESCE(p.n,0) ORDER BY o.id",
    "explain": "Multiple successful attempts can be split per explicit exercise. Order 107 partially paid under stated policy.",
    "columns": [
      "id",
      "total_minor",
      "paid_minor"
    ],
    "expected": [
      [
        107,
        500,
        400
      ]
    ]
  },
  {
    "id": "S19",
    "title": "Последний заказ",
    "level": "Middle",
    "prompt": "Для каждого клиента, имеющего заказ, верни customer_id, id, created_at последнего по created_at DESC,id DESC. По customer_id.",
    "sql": "WITH r AS (SELECT o.*,ROW_NUMBER() OVER(PARTITION BY customer_id ORDER BY created_at DESC,id DESC) AS rn FROM orders o) SELECT customer_id,id,created_at FROM r WHERE rn=1 ORDER BY customer_id",
    "explain": "ROW_NUMBER + tie-breaker, filter in outer query.",
    "columns": [
      "customer_id",
      "id",
      "created_at"
    ],
    "expected": [
      [
        1,
        102,
        "2026-12-02T10:00:00Z"
      ],
      [
        2,
        104,
        "2026-12-03T11:00:00Z"
      ],
      [
        3,
        106,
        "2026-12-04T10:00:00Z"
      ],
      [
        4,
        109,
        "2026-12-05T11:00:00Z"
      ]
    ]
  },
  {
    "id": "S20",
    "title": "Последняя попытка и пустые записи",
    "level": "Middle",
    "prompt": "Все orders: id, payment_id, payment_status последней payment attempt по created_at DESC,id DESC, NULL если нет. По id.",
    "sql": "WITH r AS (SELECT p.*,ROW_NUMBER() OVER(PARTITION BY order_id ORDER BY created_at DESC,id DESC) rn FROM payments p) SELECT o.id,r.id AS payment_id,r.status AS payment_status FROM orders o LEFT JOIN r ON r.order_id=o.id AND r.rn=1 ORDER BY o.id",
    "explain": "Filter rn=1 in ON preserves unmatched orders.",
    "columns": [
      "id",
      "payment_id",
      "payment_status"
    ],
    "expected": [
      [
        101,
        202,
        "SUCCESS"
      ],
      [
        102,
        203,
        "SUCCESS"
      ],
      [
        103,
        204,
        "PROCESSING"
      ],
      [
        104,
        205,
        "SUCCESS"
      ],
      [
        105,
        207,
        "SUCCESS"
      ],
      [
        106,
        208,
        "FAILED"
      ],
      [
        107,
        209,
        "SUCCESS"
      ],
      [
        108,
        210,
        "SUCCESS"
      ],
      [
        109,
        null,
        null
      ]
    ]
  },
  {
    "id": "S21",
    "title": "Топ цен с ties",
    "level": "Middle",
    "prompt": "Возьми id и total_minor всех orders + RANK и DENSE_RANK по total_minor DESC; названия r,dr. Итог по total DESC,id.",
    "sql": "SELECT id,total_minor,RANK() OVER(ORDER BY total_minor DESC) AS r,DENSE_RANK() OVER(ORDER BY total_minor DESC) AS dr FROM orders ORDER BY total_minor DESC,id",
    "explain": "Не добавляй id в window ranking если ties сумм должны сохраняться.",
    "columns": [
      "id",
      "total_minor",
      "r",
      "dr"
    ],
    "expected": [
      [
        103,
        4000,
        1,
        1
      ],
      [
        105,
        2000,
        2,
        2
      ],
      [
        106,
        2000,
        2,
        2
      ],
      [
        101,
        1500,
        4,
        3
      ],
      [
        104,
        1200,
        5,
        4
      ],
      [
        102,
        1000,
        6,
        5
      ],
      [
        108,
        600,
        7,
        6
      ],
      [
        107,
        500,
        8,
        7
      ],
      [
        109,
        200,
        9,
        8
      ]
    ]
  },
  {
    "id": "S22",
    "title": "Накопительная сумма",
    "level": "Middle",
    "prompt": "order id,customer_id,total_minor,running_minor накопительно по customer и created_at,id. Итог по customer_id,created_at,id.",
    "sql": "SELECT id,customer_id,total_minor,SUM(total_minor) OVER(PARTITION BY customer_id ORDER BY created_at,id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_minor FROM orders ORDER BY customer_id,created_at,id",
    "explain": "Explicit ROWS frame; id resolves timestamp ties.",
    "columns": [
      "id",
      "customer_id",
      "total_minor",
      "running_minor"
    ],
    "expected": [
      [
        101,
        1,
        1500,
        1500
      ],
      [
        102,
        1,
        1000,
        2500
      ],
      [
        103,
        2,
        4000,
        4000
      ],
      [
        104,
        2,
        1200,
        5200
      ],
      [
        105,
        3,
        2000,
        2000
      ],
      [
        106,
        3,
        2000,
        4000
      ],
      [
        107,
        4,
        500,
        500
      ],
      [
        108,
        4,
        600,
        1100
      ],
      [
        109,
        4,
        200,
        1300
      ]
    ]
  },
  {
    "id": "S23",
    "title": "Предыдущая попытка",
    "level": "Middle",
    "prompt": "Все payments: id,order_id,status,prev_status=LAG(status) по order_id и created_at,id. Итог по order_id,created_at,id.",
    "sql": "SELECT id,order_id,status,LAG(status) OVER(PARTITION BY order_id ORDER BY created_at,id) AS prev_status FROM payments ORDER BY order_id,created_at,id",
    "explain": "LAG compares attempts, not lifecycle of a single provider operation.",
    "columns": [
      "id",
      "order_id",
      "status",
      "prev_status"
    ],
    "expected": [
      [
        201,
        101,
        "FAILED",
        null
      ],
      [
        202,
        101,
        "SUCCESS",
        "FAILED"
      ],
      [
        203,
        102,
        "SUCCESS",
        null
      ],
      [
        204,
        103,
        "PROCESSING",
        null
      ],
      [
        205,
        104,
        "SUCCESS",
        null
      ],
      [
        206,
        105,
        "SUCCESS",
        null
      ],
      [
        207,
        105,
        "SUCCESS",
        "SUCCESS"
      ],
      [
        208,
        106,
        "FAILED",
        null
      ],
      [
        209,
        107,
        "SUCCESS",
        null
      ],
      [
        210,
        108,
        "SUCCESS",
        null
      ]
    ]
  },
  {
    "id": "S24",
    "title": "Дубликаты событий",
    "level": "Middle",
    "prompt": "event_id,n для duplicate event IDs в events. По event_id.",
    "sql": "SELECT event_id,COUNT(*) AS n FROM events GROUP BY event_id HAVING COUNT(*)>1 ORDER BY event_id",
    "explain": "Deduplicate by event identity, not aggregateId or duplicate amount.",
    "columns": [
      "event_id",
      "n"
    ],
    "expected": [
      [
        "e2",
        2
      ]
    ]
  },
  {
    "id": "S25",
    "title": "Дедуп + gaps",
    "level": "Middle",
    "prompt": "Дедуплицируй events по event_id, оставив earliest received_at,id. Для каждого order посчитай prev_version через LAG по version,id; верни order_id,version,prev_version только если prev_version не NULL и version>prev_version+1, по order_id,version. Если gap до первого отсутствующего события — отдельная проверка.",
    "sql": "WITH dedup AS (SELECT e.*,ROW_NUMBER() OVER(PARTITION BY event_id ORDER BY received_at,id) rn FROM events e), hist AS (SELECT order_id,version,LAG(version) OVER(PARTITION BY order_id ORDER BY version,id) prev_version FROM dedup WHERE rn=1) SELECT order_id,version,prev_version FROM hist WHERE prev_version IS NOT NULL AND version>prev_version+1 ORDER BY order_id,version",
    "explain": "Внутри истории заказа 108 отсутствует version=3. Начальный gap требует отдельно согласованного baseline.",
    "columns": [
      "order_id",
      "version",
      "prev_version"
    ],
    "expected": [
      [
        108,
        4,
        2
      ]
    ]
  },
  {
    "id": "S26",
    "title": "Late arrival",
    "level": "Middle",
    "prompt": "Найди событие, version которого меньше предыдущего фактически полученного для того же order_id по received_at,id. Верни order_id,event_id,version,prev_version, по order_id,id.",
    "sql": "WITH r AS (SELECT e.*,LAG(version) OVER(PARTITION BY order_id ORDER BY received_at,id) AS prev_version FROM events e) SELECT order_id,event_id,version,prev_version FROM r WHERE version<prev_version ORDER BY order_id,id",
    "explain": "Late receipt may be valid event but must not regress state.",
    "columns": [
      "order_id",
      "event_id",
      "version",
      "prev_version"
    ],
    "expected": [
      [
        104,
        "e3",
        2,
        3
      ]
    ]
  },
  {
    "id": "S27",
    "title": "Возвраты: net paid",
    "level": "Middle",
    "prompt": "Для каждого order id посчитай paid_minor, refund_minor SUCCESS и net_minor. По id, включая нули.",
    "sql": "WITH p AS (SELECT order_id,SUM(amount_minor) n FROM payments WHERE status='SUCCESS' GROUP BY order_id),r AS (SELECT order_id,SUM(amount_minor) n FROM refunds WHERE status='SUCCESS' GROUP BY order_id) SELECT o.id,COALESCE(p.n,0) paid_minor,COALESCE(r.n,0) refund_minor,COALESCE(p.n,0)-COALESCE(r.n,0) net_minor FROM orders o LEFT JOIN p ON p.order_id=o.id LEFT JOIN r ON r.order_id=o.id ORDER BY o.id",
    "explain": "Do not subtract PROCESSING as completed. Reserved amounts for invariant separate.",
    "columns": [
      "id",
      "paid_minor",
      "refund_minor",
      "net_minor"
    ],
    "expected": [
      [
        101,
        1500,
        0,
        1500
      ],
      [
        102,
        1000,
        0,
        1000
      ],
      [
        103,
        0,
        0,
        0
      ],
      [
        104,
        1200,
        1200,
        0
      ],
      [
        105,
        2000,
        0,
        2000
      ],
      [
        106,
        0,
        0,
        0
      ],
      [
        107,
        400,
        0,
        400
      ],
      [
        108,
        600,
        0,
        600
      ],
      [
        109,
        0,
        0,
        0
      ]
    ]
  },
  {
    "id": "S28",
    "title": "Импорт: duplicate business key",
    "level": "Миграции",
    "prompt": "Найди duplicate source_id в legacy_import, игнорируя NULL. Верни source_id,n, по source_id.",
    "sql": "SELECT source_id,COUNT(*) n FROM legacy_import WHERE source_id IS NOT NULL GROUP BY source_id HAVING COUNT(*)>1 ORDER BY source_id",
    "explain": "Do not silently remove duplicates; report and agree authority.",
    "columns": [
      "source_id",
      "n"
    ],
    "expected": [
      [
        "00102",
        2
      ]
    ]
  },
  {
    "id": "S29",
    "title": "Импорт: неизвестные и отсутствующие данные",
    "level": "Миграции",
    "prompt": "Верни row_id,source_id,status для строк, где source_id NULL или status вне agreed set PAID/SHIP/CANCELED/NEW. По row_id.",
    "sql": "SELECT row_id,source_id,status FROM legacy_import WHERE source_id IS NULL OR status NOT IN ('PAID','SHIP','CANCELED','NEW') OR status IS NULL ORDER BY row_id",
    "explain": "Explicit invalid conditions; NULL handled separately, no default SUCCESS.",
    "columns": [
      "row_id",
      "source_id",
      "status"
    ],
    "expected": [
      [
        5,
        "00105",
        "X"
      ],
      [
        6,
        null,
        "NEW"
      ]
    ]
  },
  {
    "id": "S30",
    "title": "Импорт: unmatched keys",
    "level": "Миграции",
    "prompt": "Для учебного mapping source_id выглядит как 5-значный номер; сравни int cast только для валидных non-null IDs. Найди row_id,source_id без orders match. По row_id. В данных все non-null numeric.",
    "sql": "SELECT l.row_id,l.source_id FROM legacy_import l WHERE l.source_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM orders o WHERE o.id=CAST(l.source_id AS INTEGER)) ORDER BY l.row_id",
    "explain": "Mapping cast allowed ONLY given test policy; production leading-zero identities need explicit owner.",
    "columns": [
      "row_id",
      "source_id"
    ],
    "expected": [
      [
        7,
        "00999"
      ]
    ]
  },
  {
    "id": "S31",
    "title": "Импорт: суммы по валюте",
    "level": "Миграции",
    "prompt": "По корректным non-null source_id и supported status, dedupe exact duplicates по source_id,status,amount_minor,currency; верни currency,n,total. По currency.",
    "sql": "WITH v AS (SELECT DISTINCT source_id,status,amount_minor,currency FROM legacy_import WHERE source_id IS NOT NULL AND status IN ('PAID','SHIP','CANCELED','NEW')) SELECT currency,COUNT(*) n,SUM(amount_minor) total FROM v GROUP BY currency ORDER BY currency",
    "explain": "Exact duplicate rows under agreed policy; unknown status excluded into reject, unmatched identities still candidate issue.",
    "columns": [
      "currency",
      "n",
      "total"
    ],
    "expected": [
      [
        "RUB",
        4,
        3800
      ]
    ]
  },
  {
    "id": "S32",
    "title": "Финальная сверка",
    "level": "Middle",
    "prompt": "Выведи id заказов PAID или SHIPPED, у которых сумма successful payments не равна total_minor ИЛИ сумма позиций не равна total_minor. Колонки id,status,total_minor,paid_minor,line_minor, по id.",
    "sql": "WITH p AS (SELECT order_id,SUM(amount_minor) n FROM payments WHERE status='SUCCESS' GROUP BY order_id),l AS (SELECT order_id,SUM(qty*unit_price_minor) n FROM order_items GROUP BY order_id) SELECT o.id,o.status,o.total_minor,COALESCE(p.n,0) paid_minor,COALESCE(l.n,0) line_minor FROM orders o LEFT JOIN p ON p.order_id=o.id LEFT JOIN l ON l.order_id=o.id WHERE o.status IN ('PAID','SHIPPED') AND (o.total_minor<>COALESCE(p.n,0) OR o.total_minor<>COALESCE(l.n,0)) ORDER BY o.id",
    "explain": "Grain/order status/independent fact aggregation. Model assumptions must be confirmed before treating report as incidents.",
    "columns": [
      "id",
      "status",
      "total_minor",
      "paid_minor",
      "line_minor"
    ],
    "expected": [
      [
        106,
        "SHIPPED",
        2000,
        0,
        1800
      ],
      [
        107,
        "PAID",
        500,
        400,
        500
      ]
    ]
  }
];
