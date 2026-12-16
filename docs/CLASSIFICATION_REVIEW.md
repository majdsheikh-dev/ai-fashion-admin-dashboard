# Classification review

[Open the local queue](http://127.0.0.1:3000/dashboard/wardrobes/review) in development mock mode. Each fictional record has a review reason, so the complete history view includes the whole sample. The initial filter is Pending. Choose Confirmed, Corrected or All reviews to inspect decisions. Each garment has one current row. The sample keeps no event ledger.

Reasons describe the original flag. Missing category and unknown color take precedence. The sample can flag a synthetic score below 0.60, conflicting tags or a reported issue. Scores lie in [0, 1] and are displayed as rounded percentages. Missing model confidence is unknown. A score is inapplicable to manual or unknown sources. The threshold is illustrative. No model ran and no performance metric can be inferred.

## Decision rules

| Starting status        | Confirmed action       | Result                                                         |
| ---------------------- | ---------------------- | -------------------------------------------------------------- |
| Pending                | Confirm classification | Keep current labels and record reviewed metadata as confirmed  |
| Pending                | Correct metadata       | Record changed, valid current and reviewed labels as corrected |
| Confirmed or corrected | Return for review      | Reopen as pending and preserve the last reviewed labels        |

Confirm and correct require a category and primary color. To correct a completed decision, return it for review first. Only the six metadata fields in the [taxonomy rules](FASHION_TAXONOMY.md) are writable. No operation changes the original prediction snapshot, confidence, flag, source, name or another garment. The current record may have been reviewed even when reopened.

Open a detail from the queue. Compare the original suggested labels with current metadata. Enter a fictional 3–120 character reason without control characters. Cancel or press Escape before submitting to discard the draft. The submitted reason is validated and discarded. A local lock prevents repeated submission while saving. The provider rechecks garment and catalog versions, state and active references after the simulated delay. It commits one version increase or returns an error. Success is announced. Failed corrections can be retried manually. On conflict, close and refresh before reconsidering the decision.

[Cache reconciliation](DATA_ARCHITECTURE.md) updates the detail and refreshes the directory, queue, summary and catalog references. Scenario changes and reload reset edits. This workflow has no real authorization, audit trail or dataset export. A future [backend](API_INTEGRATION.md#proposed-wardrobe-operations) must enforce each decision and durably record approved audit fields. Any future training use requires separate consent, privacy review, provenance tracking, retention rules and dataset governance. A review grants no training or image rights.
