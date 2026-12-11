# Rule-change impact report, release 1.15.0 (rule set 2026-12-12.1)

Status: owner-cited sources (G.S.R. 526(E), 890(E), 847(E)); Gazette paragraph text not read by the developer. A reviewer must confirm before the rules are treated as legally verified.

| Rule | Before | After | Effect |
|---|---|---|---|
| EPS-GOV-116 | Pending, not computed | Computed: 1.16% of EPS wages up to Rs 15,000 (max Rs 174), own ledger | New figure shown; employee, employer and EPS figures unchanged |
| EDLI-BASE-2026 | Pending | Base = wages up to ceiling of the month | Base shown; no EDLI amount calculated |
| EDLI-RATE / EDLI-ADMIN / EPF-ADMIN | Pending | Pending (unchanged) | Not calculated, not invented |
| EPF-TRANS-SEP26 | Working paper, ECR-W207 | Working paper adds Government share; one consolidated ECR; ECR-W207 kept | No change to exported September ECR |
| EPS-ENTRY-2026 | Manual review | Transition (wages on 17 Sep 2026 <= 25,000) eligible; > 25,000 not extended; new entrants: exclusion and prior-membership checks | Decision text only; no automatic enrolment |

Effect on existing data: no stored calculation, wage month or ECR is changed. Locked months keep the rule set recorded at lock and are not recalculated (lockedMonthsRecalculated = 0). Earlier rule versions are kept in the rule register history.

Open: 1.16% rate and 847(E) transition wording to be confirmed from the Gazette; EDLI rate and administrative charges; EPFO portal test for the September ECR.
