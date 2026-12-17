# Review criteria

- Preserve a single heading, active destination, keyboard path, visible focus, restored dialog trigger, reduced motion and responsive controls. Check both themes at 320, 390, 768, 1024, 1280, 1440 and 1920. Contain wide data inside scroll regions. Target WCAG 2.2 AA and supplement axe with keyboard and human review.
- Use [paired measurements](PERFORMANCE_BASELINE.md). Investigate p95 warm transitions above 500 ms, interactions above 200 ms, LCP over 2.5 seconds and CLS over 0.1. Disclose missed targets and measurement limitations.
- Fail closed on unknown routes and disabled data. Keep synthetic providers separate. Exercise aborted reads, stale versions, retries, confirmation safety and immutable audit records.
- Run lint, strict typecheck, formatting, unit/integration, smoke, production build and isolation, dependency audit and sequential browser suites with zero retries. Preserve failures, diagnose them and rerun affected checks. Stop publication on failed gates, confirmed leaks, serious defects or unsafe material.
- Review staged files, history, binary metadata and screenshots. Verify branch ancestry, account and origin. Require review before merging.
