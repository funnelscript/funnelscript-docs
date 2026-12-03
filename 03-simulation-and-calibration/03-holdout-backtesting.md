# Evaluate a model on a temporal holdout

A holdout tests predictions against observations that come after the fitting period. The v1.0.0 backtester sorts distinct campaign dates, fits on the earlier portion, and compares a nonlinear model with a linear spreadsheet baseline on the remaining dates. The default split is 50/50.

## Run the bundled evaluation

```bash
mkdir -p results
uv run funnelscript backtest examples/data/ecommerce_campaign_30d.csv \
  --settlements examples/data/payment_settlement_logs.csv \
  --cash 15000 --split 0.5 --output results/backtest.json --json
```

The command accepts a custom split and starting cash assumption; the default cash value is 15000. A useful split leaves enough distinct dates on both sides. The holdout is divided by dates, so rows from the same day stay together.

## Read the comparison

The linear baseline estimates blended CAC, return on ad spend, and average order value from the training period. It applies those ratios to the observed holdout spend. FunnelScript predicts daily revenue with per-channel Hill responses, converts revenue into modeled conversions using baseline order value, and accounts for inferred settlement delay in its cash comparison. A channel missing from the fitted channel map falls back to the blended return assumption.

| Output | How to interpret it |
| --- | --- |
| Revenue, conversions, CAC errors | Compare predicted values to holdout observations; inspect both absolute error and percentage error |
| MAPE | Mean absolute percentage error, sensitive to small denominators and zero handling |
| RMSE | Root mean squared error, which penalizes large misses |
| Cash ruin day | First modeled day on which cash becomes nonpositive, if any |
| Daily cash series | Compare the timing and depth of cash shortfalls |

The source reports a comparison against a linear baseline, rather than every possible spreadsheet or forecasting method. A spreadsheet can represent nonlinear responses and delayed settlement if its author implements those equations.

## Interpret the cash benchmark carefully

The implementation uses observed holdout revenue to construct the series labeled actual cash, along with a modeled settlement delay and fee rate. It is not a directly observed bank balance. The spreadsheet comparison assumes immediate net inflow, while the calibrated series schedules receipts using the estimated delay. Treat the ruin-day comparison as a test of these modeled assumptions.

The optional settlement records are passed to calibration; inspect their time coverage separately before treating the result as a strict information-at-the-time forecast. A temporal split of campaign rows alone does not prove that auxiliary data or feature construction is free of look-ahead leakage.

## Decide whether to trust the fit

Check that the holdout covers the intended spend range, channel mix, and operating conditions. Investigate large errors rather than changing the split until the model wins. Compare against a suitable alternative baseline and preserve a final untouched evaluation window if you select among models.

The bundled evaluation is reproducible from repository inputs, but a favorable report on that fixture does not demonstrate universal forecasting superiority. Reproduce it and assess external validity with your own data before using the output in a real budget decision.

## Source references

- [`src/funnelscript/stdlib/marketing/backtest.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/backtest.py)
- [`src/funnelscript/stdlib/marketing/calibration.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/calibration.py)
- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)
- [`README.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/README.md)

[Documentation home](../README.md) | [Previous: Calibrate a model from historical data](02-empirical-calibration.md) | [Next: Allocate a budget with the OR solver](04-or-budget-solver.md)
