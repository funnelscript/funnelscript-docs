# Run FunnelScript Studio locally

The `studio` command combines the core Python HTTP API with a built frontend from the separate `funnelscript-studio` repository. The runtime remains responsible for parsing, execution, calibration, and allocation. The frontend is a client of that runtime.

## Build and launch

Place the core and Studio checkouts beside each other. Starting from their common parent directory:

```bash
git clone https://github.com/funnelscript/funnelscript-studio.git
cd funnelscript-studio
bun install
bun run build
cd ../funnelscript
uv run funnelscript studio --studio-dir ../funnelscript-studio/dist
```

The Studio repository declares `bun run build` as `tsc -b && vite build`. Its current README still labels the project a preview/on hold, while the core v1.0.0 CLI already contains the combined server command. The frontend branch is untagged in this handoff; record its commit alongside the core version for reproducibility.

The default local address is `http://127.0.0.1:8000`. The core searches for a sibling or nearby `funnelscript-studio/dist`; an explicit `--studio-dir` avoids ambiguity. Use `--no-browser` to suppress browser launch. The runtime can still expose its API without a discovered frontend build; a working health endpoint alone does not establish that the visual interface loaded.

## Check the server

From a second terminal:

```bash
curl http://127.0.0.1:8000/api/health
```

This is a local health check. The server also handles `/health`. For the API-only server use:

```bash
uv run funnelscript serve
```

Do not start both servers on the same host and port.

## Runtime operations

The core HTTP handler registers these JSON POST routes. They use the same Python implementation that backs the CLI.

| Endpoint | Function |
| --- | --- |
| `/api/check` | Parse and validate source |
| `/api/run-world` | Execute a typed World with event inputs |
| `/api/simulate` | Execute the legacy Strategy AST simulator |
| `/api/solve` | Validate and solve a JSON allocation specification |
| `/api/calibrate` | Fit campaign CSV data supplied as text |
| `/api/backtest` | Evaluate a campaign CSV on a temporal holdout |

`/api/simulate` explicitly rejects World declarations; `/api/run-world` expects a World. The CLI has additional special dispatch for domain stress examples; API parity with those special cases is not implied.

For a practical visual workflow, prepare a source file from the [quickstart](../01-getting-started/03-quickstart-first-world.md), validate it, and use the corresponding runtime operation for execution. For calibration or allocation, use the same CSV and JSON artifacts as the CLI. Compare the input and output with the command-line result before relying on the interface for a decision. The brief describes templates, CSV calibration, backtesting, and solver drawers; the actual frontend controls and end-to-end behavior were not independently exercised in this documentation build.

## Operate safely

Keep the default loopback binding for local experiments. Review access controls, permitted origins, input limits, and server deployment requirements before exposing an endpoint to other machines. Stop the server with the terminal interrupt when finished. The launch command is a local development surface; it does not establish a production authentication or hosting contract.

## Source references

- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)
- [`src/funnelscript/runtime/studio_server.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/runtime/studio_server.py)
- [`src/funnelscript/runtime/server.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/runtime/server.py)
- [`funnelscript/funnelscript-studio/package.json`](https://github.com/funnelscript/funnelscript-studio/blob/main/package.json)
- [`funnelscript/funnelscript-studio/README.md`](https://github.com/funnelscript/funnelscript-studio/blob/main/README.md)

[Documentation home](../README.md) | [Previous: CLI reference](01-cli-reference.md) | [Next: Map and ingest marketing data](03-data-mapping-and-ingest.md)
