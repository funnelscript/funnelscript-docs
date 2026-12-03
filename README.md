# FunnelScript documentation

**Core version:** `v1.0.0` | **Package manager:** `v0.1.0`

FunnelScript is a declarative language and Python runtime for modeling event-driven behavior, marketing response, financial timing, and constrained resource allocation. You can write a `.fnls` World, check its types, replay explicit events, fit spend-response parameters from historical data, and evaluate allocation decisions using a separate solver input.

## Start here

If you have never used FunnelScript, follow the sections in order. Begin with [why FunnelScript](01-getting-started/01-why-funnelscript.md), then [install the runtime](01-getting-started/02-installation.md) and [run your first World](01-getting-started/03-quickstart-first-world.md). Python programming is optional for the introductory World examples; a terminal and a source checkout are required for the bundled tutorials.

| Reader | Suggested path |
| --- | --- |
| Marketer or growth lead | [Why FunnelScript](01-getting-started/01-why-funnelscript.md), [e-commerce scaling](05-cookbook/01-ecommerce-scaling.md), [holdout backtesting](03-simulation-and-calibration/03-holdout-backtesting.md) |
| Developer | [Installation](01-getting-started/02-installation.md), [World anatomy](02-language-guide/01-world-model-anatomy.md), [types and rules](02-language-guide/02-types-events-and-rules.md), [CLI reference](04-tooling-and-ecosystem/01-cli-reference.md) |
| Marketing scientist or analyst | [Calibration](03-simulation-and-calibration/02-empirical-calibration.md), [backtesting](03-simulation-and-calibration/03-holdout-backtesting.md), [OR solver](03-simulation-and-calibration/04-or-budget-solver.md) |
| Finance or operations lead | [Ledger](02-language-guide/03-ledger-and-accounting.md), [sales capacity](05-cookbook/02-sales-capacity-sla.md), [liquidity](05-cookbook/03-liquidity-and-cash-lag.md) |
| Package author or integrator | [Standard library](02-language-guide/04-stdlib-and-patterns.md), [data ingestion](04-tooling-and-ecosystem/03-data-mapping-and-ingest.md), [fpm](04-tooling-and-ecosystem/04-packages-with-fpm.md) |

## Guides

### 1. Getting started

Install the runtime, understand the problem, and run a typed event.

- [Why FunnelScript](01-getting-started/01-why-funnelscript.md)
- [Install FunnelScript](01-getting-started/02-installation.md)
- [Run your first World](01-getting-started/03-quickstart-first-world.md)

### 2. Language guide

Write and inspect World source, state transitions, financial records, and imports.

- [Anatomy of a World model](02-language-guide/01-world-model-anatomy.md)
- [Types, events, and rules](02-language-guide/02-types-events-and-rules.md)
- [Ledger and accounting](02-language-guide/03-ledger-and-accounting.md)
- [Standard library and modeling patterns](02-language-guide/04-stdlib-and-patterns.md)

### 3. Simulation and calibration

Execute scenarios, fit historical observations, test predictions, and allocate a constrained budget.

- [Deterministic execution and Monte Carlo simulation](03-simulation-and-calibration/01-deterministic-and-monte-carlo.md)
- [Calibrate a model from historical data](03-simulation-and-calibration/02-empirical-calibration.md)
- [Evaluate a model on a temporal holdout](03-simulation-and-calibration/03-holdout-backtesting.md)
- [Allocate a budget with the OR solver](03-simulation-and-calibration/04-or-budget-solver.md)

### 4. Tooling and ecosystem

Look up CLI arguments, run Studio, ingest data, and manage dependencies.

- [CLI reference](04-tooling-and-ecosystem/01-cli-reference.md)
- [Run FunnelScript Studio locally](04-tooling-and-ecosystem/02-funnelscript-studio.md)
- [Map and ingest marketing data](04-tooling-and-ecosystem/03-data-mapping-and-ingest.md)
- [Manage packages with fpm](04-tooling-and-ecosystem/04-packages-with-fpm.md)
- [FunnelScript organization and ecosystem](04-tooling-and-ecosystem/05-org-ecosystem.md)

### 5. Cookbook

Apply the separate runtime and empirical workflows to business decisions.

- [Evaluate an e-commerce scaling plan](05-cookbook/01-ecommerce-scaling.md)
- [Stress-test sales capacity and response time](05-cookbook/02-sales-capacity-sla.md)
- [Stress-test liquidity and settlement lag](05-cookbook/03-liquidity-and-cash-lag.md)

## Execution model at a glance

| Input | Command | Output |
| --- | --- | --- |
| Typed World source | `check` | Static validation |
| World source and events | `run-world` | Event trace and resulting state |
| Legacy strategy or supported stress-test World | `simulate` | Trial distribution or dedicated stress report |
| Historical campaign CSV and optional settlement CSV | `calibrate` | Fitted parameters and generated World source |
| Historical campaign CSV | `backtest` | Temporal holdout comparison |
| JSON allocation specification | `solve` | Constrained allocation and diagnostics |

See the [organization map](04-tooling-and-ecosystem/05-org-ecosystem.md) for the responsibilities and release references of all repositories. The [CLI reference](04-tooling-and-ecosystem/01-cli-reference.md) is based on the tagged command registration rather than the older partial CLI guide.

## Evidence and release status

This documentation build inspected version-tagged source files through GitHub, including command registration, the parser and token definitions, financial ledger modules, empirical calibration and backtest code, and representative World, solver, and CSV fixtures. It also inspected the independent fpm CLI and lockfile spec and Studio metadata. Source references appear in each guide. The core package metadata states `1.0.0`, although the upstream README still refers to an older preview.

The package is a source-reviewed documentation draft for v1.0.0. The build environment could not clone the repositories or execute the installed FunnelScript binary, so the commands and language examples were checked against retrieved source and upstream examples, not executed as acceptance tests. New integrations, frontend interactions, package downloads, provider authentication, and numerical outputs were not live-tested. Do not treat this archive as runtime certification. The official source is the final authority for behavior beyond the documented examples.

The introductory guides cover the primitive World subset. The newer trait, financial posting, and delay-branch syntax found in the parser needs its own implementation-level reference and execution tests before an exhaustive advanced grammar can be claimed. The package manager and the Studio frontend have their own versions. Their documented implementation and current README status may differ.

[Start with the first guide](01-getting-started/01-why-funnelscript.md)
