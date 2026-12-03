# CLI reference

This reference describes the command registration in `src/funnelscript/cli.py` at `v1.0.0`. The source takes precedence over the older upstream CLI manual where they differ. Square brackets in the command synopsis mark optional arguments; angle brackets mark placeholders. Omit the brackets when entering a command.

## Global options

```text
funnelscript [--help] [--version] <command> [options]
```

`--help` lists commands and `--version` reports the installed Python distribution version. Subcommands accept `--help` unless the command delegates help to another executable. In a source checkout, prefix the command with `uv run`.

## Authoring and validation

| Command | Arguments and options | Behavior |
| --- | --- | --- |
| `init <name>` | `--output`, `-o` | Generate a legacy strategy template |
| `init-world <file>` | New `.fnls` path | Create an initial World; refuses to overwrite |
| `check <file>` | Strategy JSON or `.fnls` source | Parse and validate; graph analysis for legacy strategies, typed semantic checks for Worlds |
| `compile <file>` | Same as `check` | Alias for `check` |
| `fmt <file>` | `--check` | Format source in place, or check formatting without writing |
| `schema` | `--output`, `-o` | Print or write the legacy JSON Schema |

## Execution and simulation

| Command | Option | Default and meaning |
| --- | --- | --- |
| `run-world <file>` | `--event <event>` | Repeatable timestamped event or JSON payload; defaults to an empty list |
| | `--events-file <path>` | Optional versioned event playbook; exclusive with `--event` |
| | `--seed <int>` | `0` |
| | `--max-events <int>` | `100000` |
| `simulate <file>` | `--trials <int>` | `100`; domain stress paths use the value as a seed |
| | `--agents <int>` | Unset; strategy population applies |
| | `--export-csv <path>` | Optional legacy trial export |
| | `--export-json <path>` | Optional legacy full report export |
| | `--json` | JSON output to stdout |

See [simulation](../03-simulation-and-calibration/01-deterministic-and-monte-carlo.md) for the supported input types and domain dispatch.

## Calibration, backtesting, and allocation

| Command | Option | Default and meaning |
| --- | --- | --- |
| `calibrate <csv>` | `--settlements <path>` | Optional settlement CSV |
| | `--output`, `-o <path>` | Optional generated `.fnls` file |
| | `--name <name>` | `CalibratedEcommerceWorld` |
| | `--json` | JSON summary |
| `backtest <csv>` | `--settlements <path>` | Optional settlement CSV |
| | `--split <float>` | `0.50`, fraction of distinct dates for fitting |
| | `--cash <float>` | `15000.0`, initial working capital |
| | `--output`, `-o <path>` | Optional benchmark report file |
| | `--json` | JSON benchmark metrics |
| `solve <file>` | `--output`, `-o <path>` | Optional allocation JSON file |
| | `--json` | JSON result |

The solver file is a JSON specification. Calibration and backtest files are campaign CSV inputs. Refer to the [calibration](../03-simulation-and-calibration/02-empirical-calibration.md), [backtest](../03-simulation-and-calibration/03-holdout-backtesting.md), and [solver](../03-simulation-and-calibration/04-or-budget-solver.md) guides for schemas and limitations.

## Server commands

| Command | Options | Defaults |
| --- | --- | --- |
| `serve` | `--host <host>`, `--port <int>` | `127.0.0.1`, `8000` |
| `studio` | `--host <host>`, `--port <int>` | `127.0.0.1`, `8000` |
| | `--studio-dir <path>` | Optional path to built frontend `dist` |
| | `--no-browser` | Suppress automatic browser launch |

## Data mapping and ingestion

| Command | Arguments and options | Defaults and constraints |
| --- | --- | --- |
| `map inspect <file>` | `--target <name>`, `--output`, `-o <path>` | CSV, JSON, or JSONL input; target and output optional |
| `ingest serve` | `--host <host>`, `--port <int>`, `--db <path>` | `127.0.0.1`, `8080`, `staging.db` |
| | `--stripe-secret <secret>`, `--shopify-secret <secret>` | Empty by default; environment fallback available |
| `ingest poll` | `--platform <platform>` | Required: `meta`, `ga4`, or `google_ads` |
| | `--account <id>`, `--start <date>`, `--end <date>` | Required; dates in `YYYY-MM-DD` format |
| | `--db <path>`, `--output`, `-o <path>` | Optional staging database and JSON output |
| `ingest stage` | `--db <path>`, `--drain-ledger`, `--limit <int>` | `staging.db`, drain disabled, limit `100` |
| `ingest replay <spend_csv>` | `--output`, `-o <path>`, `--seed <int>` | Output optional; seed `42` |

## Packages

`funnelscript fpm <args>` forwards the remaining arguments to the installed or locally discoverable Funnel Package Manager. Its independent command contract is described in [packages with fpm](04-packages-with-fpm.md). Run `funnelscript fpm --help` for the package manager's own options.

## Exit status

| Status | Interpretation |
| --- | --- |
| `0` | Command completed successfully under its own contract |
| `1` | Common validation, runtime, solver, or format-check failure |
| `2` | Common input/output or argument error |

The exact exit behavior is command-specific. In particular, `run-world` reports invalid World input, unknown events, and processing limits as failures. `fmt --check` can return 1 for formatting drift. Delegated `fpm` commands propagate the package manager's status. A successful command may report unfavorable financial outcomes; exit status is not a profitability test. Some connectors and file-writing paths may raise exceptions outside these common codes.

Use stderr and the actual command-specific report for error details. In automation, parse the JSON surface where supported and independently validate any result you use as a decision input.

## Source references

- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)
- [`docs/CLI_REFERENCE.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/docs/CLI_REFERENCE.md)

[Documentation home](../README.md) | [Previous: Allocate a budget with the OR solver](../03-simulation-and-calibration/04-or-budget-solver.md) | [Next: Run FunnelScript Studio locally](02-funnelscript-studio.md)
