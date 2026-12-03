# Install FunnelScript

Install Python 3.12 or newer, Git, and [uv](https://docs.astral.sh/uv/). Use a version-pinned checkout when following the repository examples. The Python package metadata declares version `1.0.0`; the older preview badge in the upstream README is stale.

## Install from source

Run these commands in a shell with network access:

```bash
git clone https://github.com/funnelscript/funnelscript.git
cd funnelscript
git checkout v1.0.0
uv sync
uv run funnelscript --version
uv run funnelscript --help
```

The installed command should report version `1.0.0`. Keep the checkout for the tutorials: `examples/`, `packages/`, and the editor extension sources are repository assets. The distribution metadata explicitly includes packaged marketing standard-library `.fnls` files; do not assume all repository examples or external domain packages are bundled in every installation.

All subsequent commands that begin with `uv run funnelscript` assume this checkout is the current directory unless the guide says otherwise. An activated project environment also allows you to use the bare `funnelscript` command.

## Run without a checkout

`uvx` can obtain a temporary command environment directly from the Git tag. This uses the project's declared console entry point, and does not depend on a PyPI release.

```bash
uvx --from 'git+https://github.com/funnelscript/funnelscript@v1.0.0' funnelscript --version
```

Repeat the same `uvx --from` prefix for commands on your own files. Prefer the checkout for examples that import repository packages. The version-pinned `uvx` invocation is derived from the verified project metadata and upstream preview installation pattern; it has not been executed during this documentation build.

## Use VS Code

The core repository contains an extension manifest in `editors/vscode/package.json`. It declares `.fnls` language recognition, a TextMate grammar, and the FunnelScript Icons theme. Its extension version is `0.1.0`, independent of the runtime version.

To inspect the extension locally, open `editors/vscode` as a VS Code workspace and use the extension development host (Run Extension). Open a `.fnls` example in that host and check the language mode. The manifest does not establish Marketplace availability or language-server features. For validation use the CLI.

## Install optional components

The [Studio guide](../04-tooling-and-ecosystem/02-funnelscript-studio.md) covers the separate Bun frontend build. The [package guide](../04-tooling-and-ecosystem/04-packages-with-fpm.md) covers the separate `fpm` repository. Neither is needed to run the first World.

## Troubleshooting

| Symptom | What to inspect |
| --- | --- |
| `uv` is unavailable | Install it using its official instructions and verify it is on your PATH |
| Wrong FunnelScript version | Check `git describe --tags --exact-match` in the checkout and use `uv run funnelscript --version` |
| Example file not found | Run from the core repository root or use an absolute file path |
| Package resolution fails | Use a source checkout or install dependencies through `fpm` |
| Studio has no UI | Build the separate frontend and supply `--studio-dir` if discovery fails |

## Source references

- [`pyproject.toml`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/pyproject.toml)
- [`README.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/README.md)
- [`editors/vscode/package.json`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/editors/vscode/package.json)
- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)

[Documentation home](../README.md) | [Previous: Why FunnelScript](01-why-funnelscript.md) | [Next: Run your first World](03-quickstart-first-world.md)
