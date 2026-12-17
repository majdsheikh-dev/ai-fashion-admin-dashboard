# Dashboard engineering plan

Start at the verified Phase 10.1 tree. Preserve the running server, historical evidence, protected branches and v0.7.0. No deployment, integration, authentication, AI implementation or production preview exposure.

| Order | Branch after feature/            | Exit evidence                                                                               |
| ----- | -------------------------------- | ------------------------------------------------------------------------------------------- |
| 0     | phase-10-system-administration   | Verify checkpoint and privacy, publish for review against develop                           |
| 1     | phase-10-2-quality-optimization  | Measure, improve navigation and loading, benchmark again, check accessibility and isolation |
| 2     | phase-10-3-quality-review        | Reinspect code and browser evidence, fix confirmed issues and repeat relevant measurements  |
| 3     | phase-11-frontend-qa             | Full sequential mock and disabled regressions on three engines                              |
| 4     | phase-11-1-regression-fixes      | Inventory defects and verify repairs                                                        |
| 5     | phase-11-2-integration-readiness | Review architecture, plan integration and load tests, close out                             |

Use the preceding feature as each new branch and review base. Review all outgoing blobs including historical captures, verify account and destination, and push only passing changes. Never merge. Stop dependent work for unresolved serious defects. Reuse verified results for unchanged code and repeat full suites after runtime changes. Keep traces in ignored local outputs. See [progress](AUTONOMOUS_PROGRESS.md).
