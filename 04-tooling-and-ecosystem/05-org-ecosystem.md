# FunnelScript organization and ecosystem

The [FunnelScript GitHub organization](https://github.com/funnelscript) contains the language implementation, frontend, package infrastructure, research, governance tooling, and separate marketing utilities. Version each component independently when assembling a reproducible environment.

## Core repositories

| Repository | Role | Version or reference |
| --- | --- | --- |
| [funnelscript](https://github.com/funnelscript/funnelscript) | Python language compiler, World runtime, legacy simulation, calibration, solver, ledger, ingestion, and Studio server | `v1.0.0` |
| [funnelscript-studio](https://github.com/funnelscript/funnelscript-studio) | React/TypeScript canvas built with Bun; client of the core | `main`, frontend metadata `0.1.0` |
| [fpm](https://github.com/funnelscript/fpm) | Dependency resolution and package integrity | `v0.1.0` |
| [fpm-registry](https://github.com/funnelscript/fpm-registry) | Static package index and tarball distribution | `v0.1.0` |
| [funnelscript-research](https://github.com/funnelscript/funnelscript-research) | Formal specifications, research hypotheses, validation protocols, and architectural decisions | Active branch per handoff |
| [business-foundry](https://github.com/funnelscript/business-foundry) | Enterprise operational ontology, FastMCP governance, and strategic decision tooling | `v1.0.0` |
| [.github](https://github.com/funnelscript/.github) | Organization profile and brand assets | Active branch per handoff |

The core implementation determines which source programs run. Research explains the mathematical motivation and experiments, while Business Foundry describes business objects, governed actions, and agent-facing boundaries. The Studio presents operations through the runtime API. Package resolution materializes source dependencies before the compiler reads them.

```mermaid
flowchart TD
    U["Author or analyst"] -->|"Source and inputs"| C["Python runtime"]
    S["Studio frontend"] -->|"HTTP requests"| C
    R["Package registry"] -->|"Metadata and archives"| P["Funnel Package Manager"]
    P -->|"Resolved packages"| C
    H["Research specifications"] -.->|"Model and language rationale"| C
    B["Business Foundry"] -.->|"Ontology and governance context"| C
```

Dotted arrows describe conceptual relationships, not verified deployment integrations. The diagram uses quoted node and edge labels. The Business Foundry README describes several intended links to adjacent repositories; a documented architecture relationship is not evidence of a deployed integration.

## Adjacent tools

| Repository | Separate purpose |
| --- | --- |
| [pymc-marketing-mcp](https://github.com/funnelscript/pymc-marketing-mcp) | Bayesian marketing mix modeling through MCP |
| [rem-from-funnelscript](https://github.com/funnelscript/rem-from-funnelscript) | Investigate acquisition behavior from public evidence using a CLI, web interface, and MCP server |
| [reddit-automation](https://github.com/funnelscript/reddit-automation) | Local Reddit operator with MCP support |

These descriptions follow the handoff and the Business Foundry ecosystem map. They are cross-references, not prerequisites or promises of automatic data exchange. Inspect their own releases and contracts before connecting them to a production workflow.

## Choose a repository for your work

Report grammar, compiler, simulation, and core CLI defects in `funnelscript`. Report visual interface defects in `funnelscript-studio`, dependency and lockfile behavior in `fpm`, and index or artifact distribution defects in `fpm-registry`. Use the research repository for mathematical assumptions and falsification questions. Use Business Foundry for ontology and governance work.

Record the core tag, frontend commit, package lockfile, and dataset identities with each reproducible run. A component release number does not establish compatibility with every independently released component.

## Source references

- [`pyproject.toml`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/pyproject.toml)
- [`funnelscript/funnelscript-studio/package.json`](https://github.com/funnelscript/funnelscript-studio/blob/main/package.json)
- [`funnelscript/fpm/README.md`](https://github.com/funnelscript/fpm/blob/v0.1.0/README.md)
- [`funnelscript/fpm-registry/README.md`](https://github.com/funnelscript/fpm-registry/blob/v0.1.0/README.md)
- [`funnelscript/business-foundry/README.md`](https://github.com/funnelscript/business-foundry/blob/v1.0.0/README.md)

[Documentation home](../README.md) | [Previous: Manage packages with fpm](04-packages-with-fpm.md) | [Next: Evaluate an e-commerce scaling plan](../05-cookbook/01-ecommerce-scaling.md)
