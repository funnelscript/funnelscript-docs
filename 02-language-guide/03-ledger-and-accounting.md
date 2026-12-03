# Ledger and accounting

A recorded sale and a settled payment are separate financial events. A campaign can generate recognized revenue today and receive the corresponding cash several days later. That interval determines whether available working capital covers ongoing spend.

## Two ledger implementations

| Implementation | Scope |
| --- | --- |
| `FinancialLedger` in `funnelscript.ledger` | Domain-neutral accounts, exact minor-unit postings, transactions, trial balances, snapshots, and hash-chain verification |
| `MarketingLedger` in `funnelscript.stdlib.marketing.ledger` | Opt-in marketing reference ledger for cash, receivables, paid costs, revenue, write-offs, refunds, reserves, and related metrics |

`FinancialLedger` represents money as integer cents internally and converts balances to `Decimal`. The amount conversion uses half-even rounding to two decimal places. `MarketingLedger` validates finite `Decimal` amounts and evaluates ledger entries into a `LedgerSnapshot`. This design avoids cumulative floating-point rounding in recorded minor-unit amounts. It does not make all float computations elsewhere in FunnelScript exact, and it does not establish full financial reporting compliance.

## Follow a sale through settlement

Consider a $100.00 sale, a $3.00 gateway fee, and a $10.00 rolling reserve. The amounts below are a hand-worked accounting example, not simulation output. Each transaction has equal debits and credits.

| Event | Debit | Credit | Cash change |
| --- | --- | --- | ---: |
| Recognize the sale | Receivables $100.00 | Revenue $100.00 | $0.00 |
| Settle with fee and reserve | Cash $87.00; fee expense $3.00; reserve $10.00 | Receivables $100.00 | +$87.00 |
| Release the reserve | Cash $10.00 | Rolling reserve $10.00 | +$10.00 |

`FinancialLedger` implements corresponding helpers `post_accrual_sale`, `post_payment_with_friction`, and `post_reserve_release`. Other helpers cover settlement, refund, chargeback, foreign exchange, and credit-facility drawdown. Exact method signatures live in the tagged source rather than in untested Python snippets here.

Use recognized revenue for accrual-based analysis and cash receipts for liquidity analysis. A $100 sale adds no available cash at recognition. After settlement, fees reduce the total eventually available and reserves defer part of it.

## Verify the accounting contract

A transaction must balance separately for every currency. The ledger supports account declaration, `trial_balance`, `total_imbalance_cents`, `verify_audit_chain`, `compute_hash`, `snapshot`, and `restore`. For a marketing trial, inspect the cash trajectory and its minimum as well as ending cash. A profitable ending state can conceal an earlier shortfall.

The `MarketingLedger` snapshot exposes fields such as `cash`, `min_cash`, `receivables`, `recognized_revenue`, `settled_receipts`, `paid_ad_spend`, `paid_other_costs`, `writeoffs`, `profit`, `open_receivables`, and `checkpoints`. The reference model also reports `refunds`, `chargebacks`, `gateway_fees`, `rolling_reserves`, and `credit_balance`.

A World containing a `float` field named `revenue` is not automatically a ledger. The `MarketingLedger` module explicitly describes itself as opt-in. Inspect how a domain package integrates it before attributing audited accounting to arbitrary source.

For a complete bundled liquidity scenario, use the [cash lag cookbook](../05-cookbook/03-liquidity-and-cash-lag.md). For the forecast comparison, see [holdout backtesting](../03-simulation-and-calibration/03-holdout-backtesting.md), whose modeled cash series uses floating-point arrays.

## Source references

- [`src/funnelscript/ledger.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/ledger.py)
- [`src/funnelscript/stdlib/marketing/ledger.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/ledger.py)
- [`src/funnelscript/stdlib/marketing/backtest.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/backtest.py)
- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)

[Documentation home](../README.md) | [Previous: Types, events, and rules](02-types-events-and-rules.md) | [Next: Standard library and modeling patterns](04-stdlib-and-patterns.md)
