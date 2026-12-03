# Standard library and modeling patterns

The language core is domain-neutral. The bundled marketing library and separate domain packages supply reusable behavior. This lets you choose a marketing assumption without adding a new keyword to the interpreter.

## Single-journey lead response

`std:marketing/lead_response.fnls` exports an agent named `Lead`. Its initial values are `exposed=false`, `converted=false`, `spend=0.0`, and `revenue=0.0`.

The agent declares two typed events: `Impression(cpc: float, conversion_probability: float, order_value: float)` and `Checkout(order_value: float)`. An impression is accepted only before exposure. It samples a conversion, records the specified cost, and schedules checkout after one time unit. Checkout recognizes the order value only when the conversion flag is true.

```funnelscript
world HolidayExperiment {
  import "std:marketing/lead_response.fnls" as Prospect;
}
```

This is the repository example. Follow the [quickstart](../01-getting-started/03-quickstart-first-world.md) for a complete event payload. For a population-level acquisition model, establish how you represent independent prospects; repeatedly delivering impressions to this single agent will not produce independent trials.

## Reuse modules and packages

| Source form | Resolution |
| --- | --- |
| `std:marketing/lead_response.fnls` | Installed standard library |
| `./phase007g_bundle.fnls` | Local file relative to the importing source |
| `ecommerce/d2c_scale` | Package entry resolved through the package map or local search paths |
| `leadgen/sales_capacity` | Sales capacity domain package |

Use named imports when a module exports multiple declarations. Package resolution looks for `.fpm/resolution-map.json`, then searches supported local directories and bundled packages. The compiler can use `fpm.toml` or legacy manifest metadata to find a package entry. See [package management](../04-tooling-and-ecosystem/04-packages-with-fpm.md).

## Model recurring behavior explicitly

Use a state field to represent a finite work queue or remaining quota, a typed event to represent an arrival, and a guard to stop a recurring action when its condition no longer holds. Choose a consistent time unit. Write tests for zero-delay loops, invalid payloads, and a run where a guard prevents a transition. Keep the event cap independent of the termination logic.

## Model nonlinear response separately

The Hill curve describes revenue as a nonlinear function of spend. Adstock describes persistence of earlier exposure. The marketing calibration module fits Hill parameters from daily observations; fitting a response curve does not establish a causal estimate of adstock. Use [empirical calibration](../03-simulation-and-calibration/02-empirical-calibration.md) to examine data and fitted parameters, and the [budget solver](../03-simulation-and-calibration/04-or-budget-solver.md) to evaluate feasible allocations under its constrained curve model.

The Python marketing kernels in `funnelscript.stdlib.marketing.kernels` include the following implementations. These are Python APIs; their existence does not make the class names callable from `.fnls`.

| Kernel | Mechanism |
| --- | --- |
| `HillSaturation` | Evaluate response, marginal response, and inverse response |
| `Adstock` | Geometric and normalized geometric carryover, Weibull carryover |
| `DelayDistribution` | Discretized gamma, lognormal, and negative-binomial delays; settlement lag |
| `CohortRetention` | Survival curves, cumulative lifetime value, payback period |
| `CreativeFatigue` | Frequency-dependent CTR and CVR, audience exhaustion |
| `CrossChannelInteraction` | Brand halo and channel cannibalization |
| `AttributionEngine` | First-touch, last-touch, linear, and time-decay attribution |

For geometric carryover, the library implements `A_t = S_t + decay_rate * A_(t-1)` with `0 <= decay_rate < 1`. A decay rate of zero reduces the carryover term to zero. The D2C and sales-capacity Python simulators accumulate this state before evaluating acquisition response. Attribution weights assign credit under a rule; they do not measure incrementality by themselves.

The domain packages cover D2C cash friction, sales queues, commerce traits, and SaaS patterns. The tagged package entries show the actual state and event contracts; SaaS PLG imports acquisition, activation, subscription, and treasury modules. The CLI has special simulation dispatch for the bundled D2C and sales capacity stress Worlds. Arbitrary imported Worlds do not acquire the legacy Monte Carlo implementation automatically.

## Source references

- [`src/funnelscript/stdlib/marketing/kernels.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/kernels.py)
- [`packages/ecommerce/d2c_scale/index.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/packages/ecommerce/d2c_scale/index.fnls)
- [`packages/leadgen/sales_capacity/index.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/packages/leadgen/sales_capacity/index.fnls)
- [`packages/core/commerce_traits/index.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/packages/core/commerce_traits/index.fnls)
- [`packages/marketing/saas_plg/index.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/packages/marketing/saas_plg/index.fnls)
- [`src/funnelscript/stdlib/marketing/lead_response.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/lead_response.fnls)
- [`src/funnelscript/parser.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/parser.py)
- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)
- [`docs/fpm.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/docs/fpm.md)
- [`src/funnelscript/stdlib/marketing/calibration.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/calibration.py)

[Documentation home](../README.md) | [Previous: Ledger and accounting](03-ledger-and-accounting.md) | [Next: Deterministic execution and Monte Carlo simulation](../03-simulation-and-calibration/01-deterministic-and-monte-carlo.md)
