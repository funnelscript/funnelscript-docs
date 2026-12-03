# Stress-test liquidity and settlement lag

Cash on delivery (COD), delayed processor payouts, returns to origin (RTO), and rolling reserves can separate booked sales from the money available to pay operating costs. This recipe examines the bundled D2C simulator and a small hand-worked settlement example.

## 1. Run the D2C stress test

```bash
uv run funnelscript check examples/d2c_scale_stress.fnls
uv run funnelscript simulate examples/d2c_scale_stress.fnls --trials 42 --json
```

The CLI detects the imported D2C World and constructs `D2CScaleConfig` with these explicit values:

| Parameter | Effective CLI value |
| --- | ---: |
| Base daily ad spend | 3000.00 |
| Scaled daily ad spend | 6000.00 |
| Scale start day | 8 |
| Starting cash | 75000.00 |
| Minimum safety cash | 15000.00 |
| Horizon | 30 days |

The example comments describe a 5000-to-10000 daily spend increase and a COD-heavy business. Those comments are scenario narrative, not the effective CLI configuration. The values used for the run are constructed in `cli.py`; other assumptions come from the domain simulator's defaults. The `--trials` value is used as the seed on this path.

The domain config also defaults to a 0.65 COD share, 0.18 COD RTO rate, 0.40 daily adstock decay, 0.05 rolling reserve rate, and 90-day reserve release period. These are scenario assumptions in the Python package, independent of the primitive World state fields.

## 2. Read the liquidity result

| JSON field | Meaning |
| --- | --- |
| `paper_roas` | Modeled booked revenue return on ad spend |
| `realized_net_mer` | Realized net metric produced by the package |
| `starting_cash` | Initial cash amount |
| `min_cash_trough`, `min_cash_trough_day` | Minimum cash and when it occurred |
| `ending_settled_cash` | Available cash at the end of the horizon |
| `cash_runway_breached`, `breach_day` | Whether and when the scenario breaches its runway condition |
| `ledger_audit_status` | Exact accounting conservation check |

The safety-cash threshold is distinct from zero cash. Inspect the scenario's breach definition before using the breach flag as a legal or accounting definition of insolvency. The simulation does not determine whether external financing is available.

## 3. Isolate the timing problem

Consider a simplified campaign that starts with $15,000 in cash and spends $6,000 every day. It books $18,000 in sales daily, with the first receipt arriving before spending on day 4. Assume no other costs or receipts. These numbers are a manual illustration independent of the bundled output.

| Day | Cash inflow | Ad spend | End-of-day cash |
| --- | ---: | ---: | ---: |
| 1 | $0 | $6,000 | $9,000 |
| 2 | $0 | $6,000 | $3,000 |
| 3 | $0 | $6,000 | -$3,000 |
| 4 | $18,000 | $6,000 | $9,000 |

A threefold paper ROAS coexists with a cash shortfall on day 3. Day 4 assumes that spending continued despite the shortfall; an actual business would need financing or a spending restriction to reach that state.

A rolling reserve delays part of the cash further. A returned COD order may reduce recognized or expected revenue and still incur shipping or processing costs. Record these components as separate financial movements rather than applying a single arbitrary haircut to booked revenue. See [ledger and accounting](../02-language-guide/03-ledger-and-accounting.md) for the corresponding accounting mechanics.

## 4. Execute a settlement trace in the World interpreter

The D2C package also exposes explicit `NewOrder` and `GatewaySettlement` events. This separate trace uses the imported World rather than the configured stress simulator:

```bash
uv run funnelscript run-world examples/d2c_scale_stress.fnls \
  --event '{"name":"D2C.NewOrder","time":0,"payload":{"order_id":1,"order_value":100.0,"is_cod":false,"cogs":35.0,"shipping":5.0}}' \
  --event '{"name":"D2C.GatewaySettlement","time":3,"payload":{"gross":100.0,"net":92.0,"fee":3.0,"reserve":5.0}}' \
  --seed 42
```

The package entry initializes `cash_balance` at 15000.0 and `accounts_receivable` at 0.0. `NewOrder` adds the order value to receivables, records COGS, and deducts shipping from cash. `GatewaySettlement` adds net cash, clears gross receivables, and records fees and reserves. The expected final cash balance is 15087.0, receivables 0.0, and rolling reserve 5.0, based on these rule assignments. These fields are floats in the source World. This trace does not execute the Python stress simulator's `MarketingLedger`, and the expected values have not been run during the documentation build.

## 5. Compare with historical settlement evidence

```bash
uv run funnelscript backtest examples/data/ecommerce_campaign_30d.csv \
  --settlements examples/data/payment_settlement_logs.csv --cash 15000
```

The backtest uses a distinct model and dataset. Compare its modeled cash ruin event with the immediate-settlement spreadsheet baseline. To reproduce your business's cash exposure, use actual processor settlement, reserve release, courier remittance, refunds, and fulfillment expenses. Verify the opening cash and outstanding receivables against financial records.

The D2C stress-test CLI does not expose configuration overrides for reserves or COD lag. A production experiment requires an explicit domain configuration and tests for its cash boundary conditions. Keep the accounting reconciliation and the empirical prediction assessment separate.

## Source references

- [`packages/ecommerce/d2c_scale/index.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/packages/ecommerce/d2c_scale/index.fnls)
- [`packages/ecommerce/d2c_scale/engine.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/packages/ecommerce/d2c_scale/engine.py)
- [`examples/d2c_scale_stress.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/d2c_scale_stress.fnls)
- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)
- [`src/funnelscript/ledger.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/ledger.py)
- [`src/funnelscript/stdlib/marketing/ledger.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/ledger.py)
- [`src/funnelscript/stdlib/marketing/backtest.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/backtest.py)

[Documentation home](../README.md) | [Previous: Stress-test sales capacity and response time](02-sales-capacity-sla.md) | [Return to the learning paths](../README.md)
