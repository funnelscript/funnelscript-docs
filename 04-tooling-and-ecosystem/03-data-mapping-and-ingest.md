# Map and ingest marketing data

FunnelScript has separate paths for inspecting data, importing campaign metrics, receiving telemetry, and generating synthetic event playbooks. Preserve the raw export and record the mapping before producing a normalized dataset. A mapping proposal is a draft until you verify the field meanings.

## Inspect a dataset

```bash
mkdir -p results
uv run funnelscript map inspect examples/data/ecommerce_campaign_30d.csv \
  --output results/mapping.toml
```

The inspector accepts CSV, JSON, and JSONL. `--target` can name the intended entity or package reference. Review the draft for date formats, units, currency, channel identity, and the difference between an order, a lead, and a settled payment. This command proposes a mapping; the CLI does not register a general `map apply` subcommand in v1.0.0.

For historical calibration, use the campaign and settlement CSV formats in the [calibration guide](../03-simulation-and-calibration/02-empirical-calibration.md).

## Receive webhook telemetry

The webhook receiver stages records in a SQLite database. Start it locally with an explicit staging path:

```bash
uv run funnelscript ingest serve --db staging.db --host 127.0.0.1 --port 8080
```

The CLI accepts `--stripe-secret` and `--shopify-secret`, with fallback to the `STRIPE_WEBHOOK_SECRET` and `SHOPIFY_WEBHOOK_SECRET` environment variables. Supply the appropriate secret through your environment and avoid placing credentials in examples, shell history, or committed files. Confirm signature checking and provider configuration before exposing a receiver. A loopback receiver is not reachable directly from an external provider.

## Poll an external provider

The CLI registers three provider names: `meta`, `ga4`, and `google_ads`. A poll requires an account identifier and date boundaries. Replace `YOUR_ACCOUNT_ID` with an authorized account and configure the relevant connector credentials according to its source before executing a live request.

```bash
uv run funnelscript ingest poll --platform meta \
  --account YOUR_ACCOUNT_ID --start 2026-10-01 --end 2026-10-07 \
  --db staging.db --output results/polled.json
```

The optional database stages records; the optional output writes JSON. Review provider permissions, account identity, and data freshness. This documentation build did not authenticate or call any external marketing platform.

## Inspect the staging buffer

```bash
uv run funnelscript ingest stage --db staging.db
```

The command reports pending, processed, and failed records and dead-letter queue depth. Investigate failures before marking an ingestion batch complete.

```bash
uv run funnelscript ingest stage --db staging.db --drain-ledger --limit 100
```

Draining is a state-changing operation. The current CLI creates a new in-memory `FinancialLedger` for the drain invocation and prints the number posted and ledger account count. It does not expose a persistent ledger output argument. Use a disposable or backed-up staging database when exploring this behavior. Do not equate processed queue records with a durable financial book.

## Generate a synthetic event playbook

```bash
uv run funnelscript ingest replay examples/data/ecommerce_campaign_30d.csv \
  --output results/replay.json --seed 42
```

The CLI converts aggregate campaign rows to canonical spend records and calls `SyntheticEventBridge`. The exported events are generated from aggregate data; they are not recovered individual user histories. Inspect the event names and schemas before attempting to execute them against a World. A replay file is useful only with a compatible model and time convention.

Review the [World event contract](../02-language-guide/02-types-events-and-rules.md) and [playbook limits](../03-simulation-and-calibration/01-deterministic-and-monte-carlo.md) before passing generated events to `run-world`.

## Source references

- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)
- [`src/funnelscript/stdlib/marketing/ingestion.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/ingestion.py)
- [`src/funnelscript/ledger.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/ledger.py)

[Documentation home](../README.md) | [Previous: Run FunnelScript Studio locally](02-funnelscript-studio.md) | [Next: Manage packages with fpm](04-packages-with-fpm.md)
