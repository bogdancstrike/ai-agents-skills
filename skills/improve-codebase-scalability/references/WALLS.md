# Walls

Where systems give out as they grow, what to search for, and the usual way past, smallest step first.

## State kept in the process

Search for module-level maps, arrays, singletons, static fields, `lru_cache`, `setInterval`, `new Map()`, mutexes, `EventEmitter`, local file paths.

| In memory | What goes wrong | Way past |
|---|---|---|
| **Queue** (array, channel, `asyncio.Queue`, background task after the response) | Lost on restart or deploy, invisible, no retries, grows until memory runs out | Give it a limit first. Then a durable queue: a table in the database you already have (`FOR UPDATE SKIP LOCKED`), then Redis or a broker when rates demand it |
| **Sessions, wizards, uploads in progress** | Users logged out when another instance answers | Signed cookie, or a shared store. Sticky sessions only as a stopgap |
| **Cache** | Instances disagree; invalidation reaches one of them | Short expiry, versioned keys, a shared cache, or a broadcast to invalidate |
| **Rate limits, counters, quotas** | The real limit is multiplied by the number of instances | Atomic counter in a shared store, or enforce at the gateway |
| **Locks** | Protect against nothing in another process | Database constraint, row or advisory lock. A lease with expiry needs a fencing token |
| **Schedules** | Every instance runs the job | Claim the run in the database, elect a leader, or an outside scheduler |
| **WebSocket and event listeners** | Messages reach only people on the same instance | Publish/subscribe behind the sockets |
| **Generated ids, sequence numbers** | Collide between instances | Database sequence, UUIDv7 |
| **Files on local disk** | Missing on the other instance, gone after a deploy | Object storage |

For a program that by design runs as one process, only restart, size and memory matter.

## Work without a limit

- A queue, channel or buffer with no maximum hides overload until memory ends. **When it is full, who slows down or is refused?** That answer is backpressure.
- Parallelism equal to the size of the input: `Promise.all` over every row, a thread or task per item.
- Queries without `LIMIT`, uploads and request bodies without a maximum, exports built in memory, endpoints that return everything.
- One user action causing N jobs or messages (fan-out): what happens with the largest customer?
- Slow work inside a request: e-mail, PDFs, image processing, calls to others. Accept, enqueue, report progress.
- One large tenant starving the rest: limits or fair turns per tenant.

## Data that grows

- Queries whose cost follows the table and not the result: missing indexes, deep `OFFSET`, counting all rows, `LIKE '%x%'`. See the database reference of `/improve-codebase-performance`.
- **Hot rows**: one counter, balance or "last updated" row all writers touch. Append events and sum them, split the counter, or gather writes.
- Tables that only grow (logs, events, sessions, soft deletes): retention, archiving, partitions by time.
- Connections: instances × pool size against the database's maximum. Autoscaling and serverless reach it first; a pooler such as PgBouncer helps.
- Reads far above writes: cache or read replicas, once you can say which reads tolerate being behind.
- Migrations that lock or rewrite a large table; backfills in one transaction.
- Sharding is the last rung. Most systems never need it.

## When something fails or runs twice

Growth makes rare things routine.

- **At least once is the norm.** Queues, webhooks and clients all repeat. Is every handler idempotent: a unique key, an upsert, a record of what was handled?
- **Two writes, two systems**: saved in the database, then published to the queue, with a crash in between. Use an outbox: write the message in the same transaction and send it afterwards.
- Retries without backoff, jitter and a cap turn a hiccup into an outage. Retry in one place only.
- No timeout on a dependency: its slowness uses up your workers. Add a timeout, a limit on concurrent calls and, if it recurs, a circuit breaker.
- A poison message that fails forever at the head of the queue: maximum attempts, then a dead-letter place somebody looks at.
- Cache stampede: the popular key expires and everyone recomputes it. One computes while the rest wait or use the old value.
- Deploys: is work in progress finished or handed back on shutdown? Can two versions run side by side?

## One-process programs: desktop, tools, libraries

- Everything loaded at start, or kept in memory, when only the visible part is needed.
- The whole file rewritten, the whole index rebuilt, the whole tree redrawn for one change. Aim for cost that follows the change and not the total.
- Lists and trees that draw every row; undo histories, logs and caches without a limit.
- File watchers per directory (system limits), folders with 100,000 entries, network drives.
- Two windows, or two copies of the program, writing the same file.
- Plugins on the main path: does one slow plugin stall all?

## Can you see it coming?

A wall nobody measures is found by users. For each important queue, pool and dependency: is its depth or use, the age of its oldest item, its error rate and p95 recorded somewhere? If not, that measurement is often the first rung.
