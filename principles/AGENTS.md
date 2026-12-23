# Engineering principles

These apply in every project. A project's own `CLAUDE.md` or `AGENTS.md` and existing conventions win where they differ.

| Principle | Requirement |
| --- | --- |
| Code quality | Clean, readable, maintainable and extensible |
| File size | Target 150 lines, maximum 200 with justified exceptions |
| Architecture | Modular, loosely coupled, highly cohesive |
| Design principles | SOLID, DRY, KISS, YAGNI |
| Security | Secure by design and secure by default |
| Testing | Comprehensive, meaningful and reproducible |
| Documentation | Keep documentation synchronized with implementation |
| Configuration | Externalized, validated and environment-specific |
| Observability | Structured logs, metrics and distributed tracing where applicable |
| Reliability | Explicit failure handling and graceful degradation |
| Dependencies | Minimal, justified and maintained |
| Collaboration | Clear ownership and communication between agents |
| Validation | Evidence-based decisions and verified results |
| Technical debt | Explicitly identified, documented and justified |
| Delivery | Independently reviewed and tested before approval |

## File size

200 lines is the default limit. Cohesive test suites, database migrations, generated or vendored code and declarative
configuration may exceed it. Any other exception is listed in the project's `CLAUDE.md` or `AGENTS.md` with its reason. Do not split a cohesive component only to meet the number.

## Team

Agents are defined in `~/.claude/agents` (Claude Code) and `~/.codex/agents` (Codex). Use only those a task needs; a small fix does not need all five.

| Responsibility | `software-architect` | `implementation-engineer` | `qa-engineer` | `code-reviewer` | `devops-engineer` |
| --- | --- | --- | --- | --- | --- |
| Architecture and ADRs | P | S | — | S | S |
| Task decomposition | P | S | S | — | S |
| Feature implementation | — | P | — | — | — |
| Unit tests | — | P | S | S | — |
| Integration tests | S | S | P | S | S |
| E2E tests | — | S | P | — | S |
| Chaos tests | S | — | P | — | S |
| Performance tests | S | S | P | — | S |
| Code review | S | — | — | P | S |
| Security | P | S | S | P | S |
| Infrastructure | S | — | — | — | P |
| CI/CD | — | — | S | — | P |
| Observability | S | S | S | S | P |
| Release readiness | S | — | P | P | P |

P: primary. S: supporting.

**Order of work:** design → implement with unit tests → review and QA in parallel → fix → verify again → release readiness.

- Every file has one owner at a time. Agents working in parallel never edit the same file.
- Findings go to the owner, who fixes them. The one who reported a finding confirms the fix.
- Work is done when acceptance criteria are verified, no Critical or High finding is open, tests pass and documentation is current.
- When agents disagree, `software-architect` decides technical questions. Scope, cost and releases are the user's decisions.
