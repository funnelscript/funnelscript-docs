# Calibrate a model from historical data

Calibration fits parameters to historical observations. In v1.0.0, `CampaignCalibrator` fits a per-channel Hill response from daily spend and revenue, derives campaign metrics, and estimates payment settlement parameters when supplied. A fitted curve expresses an observed relationship and remains conditional on the dataset.

## 1. Prepare the input

The bundled `examples/data/ecommerce_campaign_30d.csv` begins with this header:

```csv
date,channel,impressions,clicks,spend,conversions,revenue
2026-10-01,meta_ads,46488,960,1191.35,29,3741.73
2026-10-01,google_search,28532,557,953.1,29,3633.4
```

The campaign loader requires date, spend, and conversions columns and recognizes selected aliases. Supply the full header above for a useful fit. Dates use `YYYY-MM-DD`. Keep channel names stable and use consistent currency and conversion definitions. The loader sorts records by date and channel, clips negative numeric measures to zero, and can substitute revenue as conversions times 100 when the revenue column is absent. Supply measured revenue explicitly; a fallback amount is an assumption rather than an observation.

The companion settlement export begins with:

```csv
transaction_id,transaction_date,settlement_date,gross_amount,fee_amount,net_amount,refund_amount,status
tx_10001,2026-10-01,2026-10-04,129.03,3.74,125.29,0.0,settled
```

Preserve payment identity, transaction and settlement dates, and gross, fee, net, and refund amounts. The settlement parameter estimator uses records with `status` equal to `settled` when deriving delays. Reconcile payment totals against a trusted export before fitting.

## 2. Fit parameters

Run from the v1.0.0 checkout:

```bash
mkdir -p results
uv run funnelscript calibrate examples/data/ecommerce_campaign_30d.csv \
  --settlements examples/data/payment_settlement_logs.csv \
  --output results/calibrated_ecommerce.fnls
uv run funnelscript check results/calibrated_ecommerce.fnls
```

The output option writes generated World source. The default World name is `CalibratedEcommerceWorld`; `--name` supplies another name. For a structured summary, add `--json`.

## 3. Understand the fitted curve

For spend `s`, the fitted Hill revenue function has the form:

`R(s) = v_max * s^alpha / (k_sat^alpha + s^alpha)`

| Parameter | Interpretation |
| --- | --- |
| `v_max` | Estimated revenue ceiling at high spend |
| `k_sat` | Spend at which modeled revenue reaches half of the ceiling |
| `alpha` | Shape of the response |
| Observed spend range | Evidence available for the fitted channel's spend levels |

The calibration implementation uses bounded numerical curve fitting, with a fallback to initial parameter estimates if fitting fails. Its fit can allow `alpha` above one; conversion to a solver channel clamps the value into the solver's concavity range. An inferred parameter is not automatically a well-identified parameter. Narrow spend variation and missing data can produce an unstable estimate.

## 4. Inspect the generated World

The generator emits typed parameter state such as campaign budget, initial cash, settlement delay, and channel Hill coefficients. It derives the budget baseline from a 30-day extrapolation of average daily spend and sets initial cash to 40% of that baseline in the generated source. These are generated assumptions. Replace them with business-specific values only where the model contract supports the change.

A successful `check` validates the generated source; it does not calibrate event handlers, establish predictive accuracy, or automatically produce a solver JSON specification. Use the supplied [solver specification](04-or-budget-solver.md) as a separate input contract.

## 5. Reserve unseen data

For an evaluation, fit on earlier observations and test on later dates. Do not choose model settings using the same holdout you report as independent evidence. The next guide explains the built-in [backtest](03-holdout-backtesting.md) and its limitations.

## Source references

- [`src/funnelscript/stdlib/marketing/calibration.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/calibration.py)
- [`src/funnelscript/stdlib/marketing/ingestion.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/ingestion.py)
- [`examples/data/ecommerce_campaign_30d.csv`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/data/ecommerce_campaign_30d.csv)
- [`examples/data/payment_settlement_logs.csv`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/data/payment_settlement_logs.csv)
- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)

[Documentation home](../README.md) | [Previous: Deterministic execution and Monte Carlo simulation](01-deterministic-and-monte-carlo.md) | [Next: Evaluate a model on a temporal holdout](03-holdout-backtesting.md)
