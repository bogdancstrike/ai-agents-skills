# Loops and memory

## Code that never ends

For every loop, recursion, retry and event chain in the area, ask: **what gets closer to the end on each turn, and can it stop doing so?** If you cannot name it, you have a lead.

- `while` loops whose condition depends on something outside: a queue being refilled, a flag another task sets, a server that keeps saying "more".
- Pagination where the cursor can repeat or an empty page still says there is a next one.
- Parsers and scanners: a branch that consumes no input; a regular expression that matches the empty string; nested quantifiers (`(a+)+`) that take exponential time on hostile text.
- Recursion or graph walks over data that can contain a cycle: folder links, parent ids, categories, imports, comments. Is there a visited set or a depth limit?
- Retries with no maximum, no growing delay, or on errors that can never succeed. Retries at several levels multiply: 3 × 3 × 3 is 27 calls.
- **Self-feeding events**: a file watcher that sees its own writes, a save that triggers a sync that triggers a save, two bound fields updating each other, a webhook answering its own webhook, a database trigger updating its own table, a consumer republishing to its own queue.
- UI effects that set the state they depend on, or depend on an object or function created anew on each render.
- Numbers: floating-point steps that never equal the end, a step of zero, overflow, binary searches that stop shrinking.
- Polling that is never cancelled, timers that overlap when the work outlasts the interval, busy waits that burn a core while idle. Watch the idle app's CPU for a minute.
- Deadlock and starvation: locks taken in different orders, a pool whose tasks wait for another slot in the same pool, waiting on something with no timeout.

**Prove it with a timeout**: the smallest input that hangs, run as `timeout 10 …`, or a counter that passes an absurd number. Record the input.

## Repeated work

- A search inside a loop over the same data (`find`, `includes`, `indexOf`, a list used as a set): quadratic. Derive it at real sizes: 5,000 × 5,000 is 25 million.
- The same value parsed, compiled, sorted, read from disk or fetched again on every turn: regular expressions, configuration, clients, connections, prepared statements.
- One call per item where one call for all exists: requests, queries, file reads, messages between processes.
- Everything loaded to use a part: whole files, whole tables, `SELECT *`, full objects serialised to send two fields.
- Copying to add one: spreading an array or object inside a loop, joining strings one by one, deep clones "to be safe".

## Waiting

- Independent waits done one after the other. (Give the parallel version a limit.)
- Blocking calls on an event loop, a UI thread or an async runtime: synchronous files, hashing, compression, large JSON.
- A lock held during I/O.
- No timeout on a network call: slow turns into stuck.
- Start-up doing work that could wait for its first use.

## Memory that only grows

- Maps, arrays and caches at module or process level with an insert and no removal. What is their maximum?
- Listeners, subscriptions, timers, observers and tasks added without a matching removal; closures that keep a large object alive.
- Buffers and channels without a limit; streams read whole into memory; files, sockets and cursors not closed on the error path.

**Prove it by repetition**: do the operation 1,000 times, collect garbage, and compare memory after 100, 500 and 1,000. A leak keeps climbing; a cache levels off.
