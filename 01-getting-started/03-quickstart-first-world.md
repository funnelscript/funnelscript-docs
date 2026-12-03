# Run your first World

Build a small experiment in which a prospect sees an advertisement, incurs a cost, and may purchase. You will create a source file, check it, and execute a single typed event. Use the [source installation](02-installation.md).

## 1. Create the model

Choose a filename that does not exist. The scaffold refuses to overwrite an existing file and requires a `.fnls` suffix.

```bash
uv run funnelscript init-world first.fnls
```

The scaffold imports `std:marketing/lead_response.fnls` as `Prospect`. That module defines an agent with `exposed`, `converted`, `spend`, and `revenue` state. It listens for an `Impression` and schedules a local `Checkout` event.

## 2. Check the source

```bash
uv run funnelscript check first.fnls
```

Expect exit status `0` when validation succeeds. This validates the source and imports; it does not run an impression or spend money. An invalid field, missing import, or mismatched type must be corrected before proceeding.

## 3. Supply the first event

```bash
uv run funnelscript run-world first.fnls \
  --event '{"name":"Prospect.Impression","time":0,"payload":{"cpc":2.0,"conversion_probability":0.7,"order_value":100.0}}' \
  --seed 1
```

The payload defines a cost of 2.0, a conversion probability of 0.7, and a purchase value of 100.0. The random draw uses the run's seed. Checkout is scheduled one model time unit after the impression.

The tagged reference documents these expected state values for seed 1:

| Field | Expected value |
| --- | --- |
| `state.Prospect.exposed` | `true` |
| `state.Prospect.converted` | `true` |
| `state.Prospect.spend` | `2.0` |
| `state.Prospect.revenue` | `100.0` |
| `processed_events` | `2` |

These expectations come from the tagged module and language reference. They are not a transcript of a run made for this documentation archive.

## 4. Replay and vary the experiment

Repeat the previous command with the same seed and event. The state should match. Now change `--seed 1` to `--seed 2`. The upstream example documents a zero-revenue outcome and the same 2.0 spend for seed 2.

The probability is supplied by you. It is not inferred from market data. The World is a single-journey model; a second impression does not represent a second independent prospect because the rule guards against an already exposed agent. Use a fresh run to vary assumptions.

## 5. Try a validation failure

Change the payload value for `cpc` from `2.0` to `"2.0"`. A string is not a `float`, so the interpreter should reject the input. Restore the numeric value before continuing. The language uses exact primitive typing rather than coercing strings into numbers.

Next, write a [World without a library](../02-language-guide/01-world-model-anatomy.md) to understand how the state changes are represented in source.

## Source references

- [`docs/CLI_REFERENCE.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/docs/CLI_REFERENCE.md)
- [`docs/LANGUAGE_REFERENCE_WORLD_RULES.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/docs/LANGUAGE_REFERENCE_WORLD_RULES.md)
- [`src/funnelscript/stdlib/marketing/lead_response.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/stdlib/marketing/lead_response.fnls)

[Documentation home](../README.md) | [Previous: Install FunnelScript](02-installation.md) | [Next: Anatomy of a World model](../02-language-guide/01-world-model-anatomy.md)
