# Development measurements

[Method](PERFORMANCE_BASELINE.md). Times in ms, median / p95. The after sample preceded removal of redundant props from the sidebar icon during validation. No optimized dashboard benchmark exists because production excludes these routes.

| Signal                 | n per build |         Before |           After |
| ---------------------- | ----------: | -------------: | --------------: |
| First heading          |          12 |    1185 / 3200 |      875 / 1352 |
| First data             |          12 |    1405 / 3544 |      933 / 1982 |
| Warm heading           |          60 |      364 / 387 |       414 / 472 |
| Warm data              |          60 |     615 / 1236 |       427 / 628 |
| Data and control focus |          48 |     593 / 1164 |       419 / 604 |
| Search open            |          10 | 136.8 / 278.28 | 112.16 / 217.52 |
| Warm reload            |           3 |    1441 / 2002 |     1116 / 2919 |
| Warm reload LCP        |           3 |      232 / 624 |      228 / 1972 |

Warm data by destination, five observations per cell. The p95 here is the maximum.

| Module                   |      Before |     After |
| ------------------------ | ----------: | --------: |
| /dashboard               |  977 / 1039 | 509 / 521 |
| /dashboard/users         |   707 / 730 | 457 / 461 |
| /dashboard/wardrobes     | 1249 / 1255 | 479 / 504 |
| /dashboard/weather       |   650 / 683 | 460 / 480 |
| /dashboard/analytics     | 1183 / 1223 | 636 / 648 |
| /dashboard/feedback      |   589 / 615 | 409 / 427 |
| /dashboard/notifications |   589 / 605 | 423 / 437 |
| /dashboard/admins        |   585 / 616 | 422 / 428 |
| /dashboard/security      |   651 / 673 | 483 / 490 |
| /dashboard/audit-logs    |   587 / 611 | 417 / 432 |
| /dashboard/system        |   572 / 573 | 387 / 388 |
| /dashboard/settings      |   563 / 587 | 390 / 396 |

Cold startup once after changes took 6,650 ms with 38 resources, 1,773,710 JS bytes, 644 ms excess long-task duration, LCP 5,500 ms and shift sum 0.0441. The shift sum excludes recent input and lacks CLS session windows. Both warm runs measured two resources and zero transferred JS bytes per transition at median and p95. First transition median resources rose from 3 to 5 and median JS bytes from 992 to 2,125. First Analytics transferred 334,138 versus 246,614 bytes with an extra async chunk boundary. Splitting defers plot work on non-chart routes. There is no measured global payload saving.

Warm headings stayed under 500 ms at p95 but slowed by 85 ms. Previously the heading could paint well before the data. A shorter wait moves more rendering into the first paint. This is a plausible contributor alongside development variability. Analytics still waits on chart mounting and asynchronous code. Data and focus missed 500 ms, search tail missed 200 ms, and cold LCP missed 2.5 seconds. Compare optimized builds only after a real authorized route exists. No production Core Web Vitals conclusion follows.

## Resource observations

After four cycles, post-GC heap bytes progressed from 31,735,448 to 34,315,620 before and 31,306,200 to 34,674,964 after. DOM nodes were stable at 4,335 then 4,320 within each run. Listener counts stayed at 7,517 then 7,537. Query retention timers can outlast the run. Server RSS snapshots were 689,471,488 and 1,095,274,496 bytes, private bytes 697,053,184 and 1,075,798,016. A single process sample cannot establish steady growth. Repeat across cache expiry and profile retained objects before changing global GC policy.

With Node --trace-warnings and a temporary warning observer, fetch aud_001, aud_999 and bad under /dashboard/audit-logs twice, consuming each response. Status 200/404/404 twice. Both fresh development runs produced four warnings at 11 close listeners on ServerResponse, with Next pipeToNodeResponse in the stack. All four sampled emitters in each run finished and closed with zero close listeners after three seconds. Historical counts of 108 and 135 concern a longer-lived development process. No suppression or limit changes. These samples neither confirm an application leak nor establish resolution.
