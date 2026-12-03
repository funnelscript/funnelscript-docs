# Allocate a budget with the OR solver

The Operations Research (OR) solver chooses channel spend under a fixed total budget, channel bounds, response curves, and an optional CAC ceiling. It works on normalized weights `w_i = spend_i / total_budget` with `sum(w_i) = 1`. For each channel, the solver's model requires positive Hill parameters and `0 < alpha <= 1`, the concavity range.

## 1. Inspect a specification

Use `examples/sample_solver_spec.json` in the tagged repository. It defines a total budget of 50000 USD, an average ticket value of 100, a CAC ceiling of 120, a `maximize_profit` objective, lineage metadata, and three channel models.

| Channel | `v_max` | `k_sat` | `alpha` | Minimum spend | Maximum spend |
| --- | ---: | ---: | ---: | ---: | ---: |
| `meta_ads` | 120000 | 30000 | 0.85 | 5000 | 45000 |
| `google_search` | 160000 | 40000 | 0.80 | 8000 | 60000 |
| `tiktok_ads` | 70000 | 20000 | 0.75 | 2000 | 25000 |

The fixture also records `min_observed_spend`, `max_observed_spend`, and `observations_count` for each channel. Its lineage values are illustrative. Derive real fingerprints from your data and population definitions for a production model.

The accepted `goal` strings are `maximize_profit`, `maximize_conversions`, and `minimize_cac`. The model's profit quantity depends on the objective's implemented revenue and spend assumptions; it is not a comprehensive P&L unless all relevant costs are represented by the model.

## 2. Solve

```bash
mkdir -p results
uv run funnelscript solve examples/sample_solver_spec.json \
  --output results/allocation.json --json
```

The input is a JSON solver specification. `calibrate` writes `.fnls` parameter source and a summary; it does not directly pass that file to `solve`. Create the solver input with the documented schema and ensure the curve parameters, spend period, currency, and audience match.

Before solving, check feasibility: the sum of minimum spends cannot exceed the budget, and the sum of maxima must be at least the budget. The optional CAC ceiling must also be achievable under the curve model. Review nonzero exit statuses and solver errors rather than replacing an infeasible request with an unreported change in constraints.

## 3. Interpret the result

The `SolverResult` contract includes:

| Field | Meaning |
| --- | --- |
| `status` | Solver status |
| `optimal_weights` | Normalized allocation vector |
| `optimal_allocations` | Channel spend amounts |
| `expected_revenue`, `expected_net_profit`, `expected_blended_cac` | Modeled financial outputs |
| `shadow_prices` | Solver-reported marginal or multiplier diagnostics |
| `channel_diagnostics` | Spend support metadata |
| `artifact_checksum` | SHA-256 provenance for the result artifact |
| `next_actions` | Registered follow-up action identifiers |

For an interior solution to a separable concave objective under a single budget constraint, equal marginal objective returns characterize an optimum. Active bounds and an active CAC constraint change the stationarity conditions. The implementation may report solver multipliers or gradients as shadow-price diagnostics; inspect those in the context of the actual objective and constraints. Do not require equal values across every channel, or infer universal optimality from that equality alone.

## 4. Challenge empirical support

The solver distinguishes `EMPIRICALLY_SUPPORTED`, `INTERPOLATED`, and `EXTRAPOLATED_PRIOR` spend support. Check proposed allocations against observed channel spend, especially when the solver suggests spending above the measured range. The mathematical optimum applies to the specified curves; changing the curves or operating constraints can change the recommendation.

An artifact checksum supports integrity and traceability, not causal validity. Preserve the input, runtime version, calibrated data provenance, and output together. Review liquidity and team capacity with the [cookbook](../05-cookbook/01-ecommerce-scaling.md) before treating the allocation as an actionable spending plan.

## Source references

- [`examples/sample_solver_spec.json`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/sample_solver_spec.json)
- [`src/funnelscript/solver/types.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/solver/types.py)
- [`src/funnelscript/solver/optimizer.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/solver/optimizer.py)
- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)

[Documentation home](../README.md) | [Previous: Evaluate a model on a temporal holdout](03-holdout-backtesting.md) | [Next: CLI reference](../04-tooling-and-ecosystem/01-cli-reference.md)
