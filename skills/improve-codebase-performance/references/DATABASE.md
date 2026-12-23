# Database

## See what is really sent

Read the schema and migrations, then turn on query logging (or the ORM's) and run each operation once. Group the log by query shape and write down: **times run, rows returned, rows read, total time**. The log finds what the code hides: ORMs loading relations lazily, serializers, middleware, permission checks.

- The same shape repeated with different ids is an **N+1**. Fix with a join, a batch (`WHERE id IN (…)`), or the ORM's eager loading, and watch for joins that multiply rows.
- The same query with the same values, several times in one request.
- Queries inside loops, or one insert per row where a bulk insert exists.
- `SELECT *` where wide columns (text, JSON, blobs) are never used.
- Filtering, sorting, counting or paginating in the application after loading everything.
- `COUNT(*)` only to learn whether something exists.
- Deep `OFFSET`: page 1,000 reads the 999 before it. Prefer a keyset (`WHERE (created_at, id) < (…)`).

## Read the plan

Fill the scratch database to a realistic size, with a realistic spread of values, and refresh statistics (`ANALYZE`). With ten rows every planner correctly scans the table, which proves nothing.

| Engine | Command |
|---|---|
| PostgreSQL | `EXPLAIN (ANALYZE, BUFFERS) …` |
| MySQL 8, MariaDB | `EXPLAIN ANALYZE …`; MariaDB: `ANALYZE …` |
| SQLite | `EXPLAIN QUERY PLAN …` |
| SQL Server | actual execution plan, `SET STATISTICS IO ON` |
| MongoDB | `.explain("executionStats")` |

In PostgreSQL and MySQL the `ANALYZE` form **runs the statement**. Wrap writes in a transaction and roll it back, or use plain `EXPLAIN`.

Look for: a full scan that returns few rows; rows read far above rows returned; estimates far from actual counts; a nested loop over many rows; sorts and hashes that spill to disk; a filter applied after the index instead of by it.

## Indexes

Take every `WHERE`, `JOIN`, `ORDER BY` and `GROUP BY` from the log and match it to the indexes that exist.

- **Missing**: common on foreign keys. PostgreSQL, SQLite and SQL Server do not index them for you; MySQL's InnoDB does.
- **Wrong order**: a composite index serves its columns from the left. Equality columns first, then the range or sort column.
- **Unusable**: a function or cast on the column (`lower(email)`, `date(created_at)`), a leading wildcard (`LIKE '%x'`), mismatched types or collations, `OR` across columns. Fix the query, or index the expression.
- **Better shaped**: partial for the few rows that matter (`WHERE deleted_at IS NULL`), covering so the table is not read, trigram or full-text for search, GIN for JSON and arrays.
- **Unneeded**: duplicates, left prefixes of another index, never used. Each one slows every write. Check usage counters from the real system before suggesting a drop, and never drop one that enforces uniqueness.

Show the plan before and after creating the index on the scratch database, its size, and the effect on writes. For the migration, name the way that does not block writes: PostgreSQL `CREATE INDEX CONCURRENTLY` (outside a transaction), MySQL online DDL.

## Transactions and connections

- Transactions held open during a network call, user input or slow computation: locks last as long.
- Read then write without a lock or version check: a lost update. That is a correctness bug, so report it even when it is fast.
- Rows updated in different orders by different code: deadlocks. One row everybody updates, such as a counter: a queue in disguise.
- A connection opened per request, a pool larger than the database allows, connections not returned on error.
- SQLite: is WAL on, is `busy_timeout` set, are many small writes grouped in one transaction? One commit per insert can be hundreds of times slower.
