# Why FunnelScript

A marketing plan for a 30-day campaign might project $6,000 in daily spend and $18,000 in daily sales. If a payment processor pays three days after each sale, the company needs enough cash to fund the first three days before the corresponding revenue arrives. Sales volume and available cash describe different things.

FunnelScript is a domain-specific language (DSL), a discrete-event interpreter, a set of marketing models, and a constrained allocation solver. Its aim is to make assumptions about a business explicit enough to execute, inspect, and challenge. The Python implementation defines the behavior of the language. A `.fnls` World file describes state, events, and the rules that change state.

## Three ways a forecast can fail

| Assumption | Business consequence | Modeling approach |
| --- | --- | --- |
| Acquisition cost stays constant | The next increase in spend earns a smaller return | Fit a nonlinear spend-response curve and evaluate the marginal return |
| Orders immediately become available cash | An apparently profitable campaign runs out of cash | Track receivables, settlement delays, fees, and reserves |
| Every new lead receives timely attention | A queue grows and close rates deteriorate | Model capacity, response delays, and lead cooling |

A Hill response curve describes saturation. Adstock describes the residual effect of earlier advertising. They are different mechanisms: a saturation curve alone does not account for carryover. The calibration and backtest shipped in v1.0.0 primarily fit daily spend and revenue through a Hill curve and estimate settlement behavior. Use the domain examples to investigate operational constraints separately.

## Pick the execution path

| Question | Interface | Result |
| --- | --- | --- |
| Does my source satisfy the language rules? | `check` | Static validation |
| What happens when a particular event occurs? | `run-world` | State after a bounded, seeded event run |
| How does a marketing strategy behave over repeated trials? | `simulate` | A distribution of modeled outcomes for legacy strategy inputs |
| What happens under the supplied D2C or sales capacity configuration? | `simulate` | Domain-specific stress-test report |
| How does historical spend relate to revenue? | `calibrate` | Fitted parameters and optional generated World source |
| How well do the fitted assumptions perform on later observations? | `backtest` | Comparative forecast errors and modeled cash runway |
| How should a fixed budget be allocated under a specified response model? | `solve` | Model-dependent allocation and diagnostics |

Each command answers a narrower question than the general question of whether a campaign will succeed. A valid source file can encode a poor assumption. A deterministic result can be wrong about the market. A balanced ledger can omit an actual cost. A solution can satisfy the mathematical objective while relying on unsupported extrapolation.

## What to learn first

Start with the [first World](03-quickstart-first-world.md) to learn the execution contract. Then separate the mechanics of [simulation](../03-simulation-and-calibration/01-deterministic-and-monte-carlo.md), [empirical fitting](../03-simulation-and-calibration/02-empirical-calibration.md), and [allocation](../03-simulation-and-calibration/04-or-budget-solver.md). If your question concerns solvency, start with [ledger and accounting](../02-language-guide/03-ledger-and-accounting.md) before interpreting a revenue forecast.

## Source references

- [`README.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/README.md)
- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)
- [`src/funnelscript/stdlib/marketing/backtest.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/backtest.py)

[Documentation home](../README.md) | [Next: Install FunnelScript](02-installation.md)
