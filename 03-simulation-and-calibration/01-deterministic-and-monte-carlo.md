# Deterministic execution and Monte Carlo simulation

Choose the runtime that matches the model. A seeded event execution is a repeatable trace of a specified World. Monte Carlo simulation estimates a distribution of outcomes under a specified stochastic strategy. Neither method establishes that the modeled probabilities are correct for a future market.

## Execute a World

```bash
uv run funnelscript run-world examples/counter_world.fnls \
  --event Counter.Pulse@0 --event Counter.Pulse@1 --seed 42
```

Keep the source, ordered inputs, runtime version, and seed fixed when reproducing a trace. `--max-events` defaults to 100,000 and bounds event processing. Event limit errors invalidate a completed-run interpretation.

For larger event sequences, use a playbook. `examples/phase007g_events.json` contains:

```json
{
  "schema": "funnelscript-event-playbook-v1",
  "events": [
    {"name": "Balance.Tick", "time": 1, "payload": {}},
    {"name": "Lead.Tick", "time": 0, "payload": {"increment": 3}}
  ]
}
```

```bash
uv run funnelscript run-world examples/phase007g_world.fnls \
  --events-file examples/phase007g_events.json --seed 42
```

Use `--events-file` or repeat `--event`; the CLI rejects mixing them. The reference documents strict UTF-8 JSON, a maximum playbook size of 1 MiB, at most 10,000 records, and rejection of invalid timestamps, duplicate keys, and wrong payloads. Inline JSON events have a 64 KiB limit.

## Run repeated marketing trials

The legacy strategy simulator accepts the strategy AST and produces trial distributions. The repository README uses the following example:

```bash
uv run funnelscript check examples/black_friday_2026.json
uv run funnelscript simulate examples/black_friday_2026.json \
  --trials 100 --agents 50000 --json
```

To preserve a report and individual trial results:

```bash
mkdir -p results
uv run funnelscript simulate examples/black_friday_2026.json \
  --trials 100 --agents 50000 \
  --export-csv results/trials.csv --export-json results/report.json
```

`--trials` defaults to 100. `--agents` overrides the strategy's population setting. The generic `simulate` parser does not expose a `--seed` flag in v1.0.0; do not assume the replay contract of `run-world` applies to it.

A percentile describes where modeled observations fall. P10 revenue is a lower-tail revenue result, while P90 CAC is a higher-cost result. Inspect the raw distribution and the direction of each metric when reading the console's risk labels. Tail statistics are conditional on model assumptions and sample size.

## Special stress-test dispatch

The CLI routes the D2C and sales capacity Worlds to their Python domain simulators using hardcoded configurations. For those paths, `--trials` is passed as the seed, and the command returns before the generic Monte Carlo CSV and JSON export logic. Use `--json` to capture their dedicated report. Other World inputs generally require `run-world`; `simulate` rejects unsupported World simulation.

The [sales capacity](../05-cookbook/02-sales-capacity-sla.md) and [liquidity](../05-cookbook/03-liquidity-and-cash-lag.md) recipes explain the special cases. For prediction assessment on observed data, use [holdout backtesting](03-holdout-backtesting.md).

## Source references

- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)
- [`docs/CLI_REFERENCE.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/docs/CLI_REFERENCE.md)
- [`docs/LANGUAGE_REFERENCE_WORLD_RULES.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/docs/LANGUAGE_REFERENCE_WORLD_RULES.md)
- [`examples/phase007g_events.json`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/phase007g_events.json)
- [`README.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/README.md)

[Documentation home](../README.md) | [Previous: Standard library and modeling patterns](../02-language-guide/04-stdlib-and-patterns.md) | [Next: Calibrate a model from historical data](02-empirical-calibration.md)
