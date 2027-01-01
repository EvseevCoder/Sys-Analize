-- SQL practice: PostgreSQL / SQLite. Run on a new disposable database.
CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), status TEXT NOT NULL, total_minor INTEGER NOT NULL CHECK(total_minor>=0));
CREATE TABLE payments(id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), status TEXT NOT NULL, amount_minor INTEGER NOT NULL CHECK(amount_minor>=0));
INSERT INTO customers VALUES (10,'Анна'),(20,'Борис'),(30,'Вера'),(40,'Глеб');
INSERT INTO orders VALUES (1,10,'PAID',100),(2,10,'CANCELLED',200),(3,20,'PAID',300),(4,30,'NEW',400);
INSERT INTO payments VALUES (11,1,'SUCCESS',100),(12,1,'FAILED',100),(13,3,'SUCCESS',300);
