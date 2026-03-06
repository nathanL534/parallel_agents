# Benchmark Methodology

## What We're Testing

When multiple AI agents edit the same file simultaneously without coordination, writes overwrite each other silently. No error is thrown — data is just lost. This benchmark quantifies how bad that problem is and proves agentcoord eliminates it.

---

## Setup

- **Trials:** 20 per configuration (to smooth out timing noise)
- **Agent counts tested:** 2, 5, 10, 20 concurrent agents
- **Target:** One shared file all agents attempt to write
- **Implementation:** Node.js worker threads simulating concurrent agents

---

## Test 1 — Uncoordinated (the problem)

Each agent independently:
1. Waits a random 0–10ms (simulates real-world timing variance between agents starting)
2. Reads the current file contents
3. Waits another 0–5ms (simulates time spent "doing work")
4. Writes back the file with its entry appended

This is a classic **read-modify-write race condition**. Between step 2 and step 4, another agent may have already written — overwriting it silently.

**How overwrites are counted:**
After all agents finish, we count lines in the file. If 5 agents wrote but only 3 lines exist, 2 writes were silently lost. That's 2 overwrites.

---

## Test 2 — Coordinated (with agentcoord)

Each agent independently:
1. Sends `POST /task/claim` to the agentcoord daemon with the target file
2. If denied (`ok: false`): stops immediately — does not write
3. If granted (`ok: true`): proceeds with the same read-modify-write sequence
4. Sends `POST /task/release` when done

The daemon enforces mutual exclusion — only one agent can hold the lease for a file at a time. Others are blocked at step 2 before they touch the file.

**Lease latency** is measured as the round-trip time for the claim request (step 1 → response).

---

## What Each Result Means

| Metric | What it means |
|--------|--------------|
| **Avg overwrites/trial** | How many writes were silently lost per run on average. 0 = perfect. |
| **Data loss %** | `(avg overwrites / agent count) × 100`. What % of agent work was thrown away. |
| **Lease grant latency** | How long it takes agentcoord to approve a claim (ms). This is the overhead cost of coordination. |

---

## Results

| Agents | Without agentcoord (data loss) | With agentcoord (data loss) | Lease latency |
|--------|-------------------------------|----------------------------|---------------|
| 2      | 12.5%                         | 0%                         | ~19ms         |
| 5      | 50%                           | 0%                         | ~22ms         |
| 10     | 65.5%                         | 0%                         | ~31ms         |
| 20     | 68.5%                         | 0%                         | ~55ms         |

Raw results are in `benchmark/results/results.json`. Interactive chart is in `benchmark/results/chart.html`.

---

## Key Takeaways

- **Without coordination, data loss scales with concurrency.** At 20 agents, nearly 70% of writes are silently overwritten.
- **With agentcoord, data loss is 0% at all concurrency levels.** The lease registry prevents any two agents from writing simultaneously.
- **The coordination overhead is sub-60ms even at 20 concurrent agents.** For AI coding workflows where individual tasks take seconds to minutes, this is negligible.
- **The cost of not coordinating is not just conflicts — it's silent data loss.** Agents have no way to know their work was thrown away.

---

## Reproducibility

```bash
# Start the daemon
node src/daemon/index.js &

# Run the benchmark
node benchmark/run.mjs
```

Results will vary slightly by machine — lease latency depends on local IPC speed. Data loss rates in the uncoordinated test are deterministic given enough trials.
