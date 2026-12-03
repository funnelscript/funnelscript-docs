# Evaluate an e-commerce scaling plan

This recipe fits a model using the bundled campaign and settlement files, evaluates its forecast on later dates, solves a separate allocation fixture, and runs the D2C liquidity example. Keep these artifacts separate: the supplied solver fixture and stress-test scenario are independent demonstrations, not automatically calibrated from the campaign CSV.

## 1. Establish the decision

Suppose your team wants to increase spend while keeping enough settled cash to pay for fulfillment. Before selecting a budget, record the planned spend period, currency, starting cash, expected payment terms, and maximum operating exposure. Use observed revenue rather than platform-attributed revenue alone where a reconciliation is available.

## 2. Fit the historical data

From the tagged core checkout:

```bash
mkdir -p results
uv run funnelscript calibrate examples/data/ecommerce_campaign_30d.csv \
  --settlements examples/data/payment_settlement_logs.csv \
  --output results/ecommerce.fnls
uv run funnelscript check results/ecommerce.fnls
```

Inspect the generated parameters and source. Review the [calibration guide](../03-simulation-and-calibration/02-empirical-calibration.md) for the derived cash baseline and the treatment of missing revenue. The fitted parameter file is a starting artifact, not a complete executable D2C forecast.

## 3. Assess the historical fit

```bash
uv run funnelscript backtest examples/data/ecommerce_campaign_30d.csv \
  --settlements examples/data/payment_settlement_logs.csv \
  --split 0.5 --cash 15000 --output results/backtest.json
```

Compare revenue and CAC prediction error and examine modeled liquidity. The backtester fits its own training window rather than accepting `results/ecommerce.fnls`. Do not use full-dataset calibration results to claim independent holdout performance.

## 4. Explore allocation

```bash
uv run funnelscript solve examples/sample_solver_spec.json \
  --output results/allocation.json --json
```

The fixture uses a separate 50000 USD allocation problem. To evaluate your own plan, construct a new JSON specification based on measured channel parameters and feasible budget bounds. Confirm compatible time units: a daily spend curve must be evaluated on a daily-equivalent budget, or refitted for the intended horizon. The [solver guide](../03-simulation-and-calibration/04-or-budget-solver.md) explains the fields and diagnostic limits. There is no direct `calibrate` to `solve` file conversion command in the registered CLI.

## 5. Run the liquidity scenario

```bash
uv run funnelscript simulate examples/d2c_scale_stress.fnls --json
```

The bundled stress example exercises a separate configured simulator. Inspect cash trough, settlement runway, realized net margin, and ledger status. Read [the cash lag recipe](03-liquidity-and-cash-lag.md) before interpreting these values as results of a scaling plan.

## Decision worksheet

| Evidence | Decision it informs |
| --- | --- |
| Historical spend coverage and curve fit | Whether the proposed spend requires extrapolation |
| Holdout errors | Whether historical assumptions predict later observations adequately |
| Solver allocations and support diagnostics | Which candidate distribution satisfies the modeled objective and constraints |
| Cash trough and breach day | Whether the scenario can fund the proposed spending schedule |
| Ledger reconciliation | Whether recorded financial movements balance under the model |

For a real plan, save the observed dataset, preprocessing decisions, model assumptions, solver input, and simulated liquidity assumptions together. Resolve contradictions between them before committing spend. The four bundled demonstrations exercise different code paths; their outputs cannot be combined as though they describe one calibrated business without explicit model integration.

## Source references

- [`README.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/README.md)
- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)
- [`src/funnelscript/stdlib/marketing/calibration.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/calibration.py)
- [`src/funnelscript/stdlib/marketing/backtest.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/backtest.py)
- [`examples/sample_solver_spec.json`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/sample_solver_spec.json)

[Documentation home](../README.md) | [Previous: FunnelScript organization and ecosystem](../04-tooling-and-ecosystem/05-org-ecosystem.md) | [Next: Stress-test sales capacity and response time](02-sales-capacity-sla.md)
