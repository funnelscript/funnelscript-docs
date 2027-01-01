# Anatomy of a World model

A World is a named collection of declarations. The interpreter holds each declaration's state and changes it in response to events. A model becomes executable when you provide input events; declaration order alone does not start a simulation.

## Write a counter

Create `counter.fnls` in the core checkout using the following source, equivalent to the bundled `examples/counter_world.fnls`:

```funnelscript
world CounterDemo {
  entity Counter {
    state count: int = 0;
    state active: bool = true;

    rule Increment on event Pulse {
      transition count = count + 1;
    }

    rule Stop on event Halt {
      transition active = false;
    }
  }
}
```

```bash
uv run funnelscript check counter.fnls
uv run funnelscript run-world counter.fnls \
  --event Counter.Pulse@0 --event Counter.Pulse@1 --seed 42
```

The documented result for the repository example is `world = "CounterDemo"`, `state.Counter.count = 2`, `state.Counter.active = true`, and `processed_events = 2`.

## Read the declarations

| Construct | Meaning |
| --- | --- |
| `world CounterDemo` | Names the program |
| `entity Counter` | Owns state and event handlers |
| `state count: int = 0;` | Declares a typed state field and initial value |
| `rule Increment on event Pulse` | Selects the rule that responds to a local event |
| `transition count = count + 1;` | Computes a new field value from the event's pre-state |
| `agent` | Another declaration form with state and rules |
| `import` | Brings source declarations into the World under explicit names |

The names of rules and event handlers must be unique within their owner. A rule cannot assign another owner's state. Multiple assignments within a rule read the same pre-event snapshot, so their source order does not turn them into an imperative sequence of dependent writes.

## Compose advanced declarations

The v1.0.0 parser also accepts `trait` declarations and flat composition through `implements`. It explicitly rejects `extends`. The commerce traits package contains this declaration:

```funnelscript fragment
trait TimeDelayed {
  transit_delay: Duration;
  on_delay_elapsed();
}
```

Traits describe required fields and lifecycle handlers. The source also recognizes dimensional types and primitive fields such as `Pool` and `Metric`. The same package declares the following entity:

```funnelscript fragment
entity CustomerCohort {
  state population: Pool = 0;
  state churn_rate: float = 0.0;
  metric active_members: Metric;
}
```

Both excerpts belong inside a World. The parser additionally recognizes lifecycle handler bodies, financial `post` statements, and delay branches. Use the tagged parser and type checker to inspect their full contracts; the older World rules reference predates some of these additions. This guide documents the verified source forms above without claiming that every advanced declaration has been executed or that a trait declaration alone implements its behavior.

## Reuse a local module

The repository's `examples/phase007g_world.fnls` demonstrates named imports from a neighboring source file:

```funnelscript fragment
world Demo {
  import "./phase007g_bundle.fnls" { Counter as Balance, Visitor as Lead };
}
```

Run the bundled example with its companion playbook:

```bash
uv run funnelscript check examples/phase007g_world.fnls
uv run funnelscript run-world examples/phase007g_world.fnls \
  --events-file examples/phase007g_events.json --seed 42
```

Local imports must remain within the allowed directory. Paths that escape it, use `..`, or name missing files are rejected. Standard library references use `std:`; package references follow the [package resolution workflow](../04-tooling-and-ecosystem/04-packages-with-fpm.md).

## What a World does not guarantee

Static checking establishes that the source satisfies the implementation's rules. The event interpreter establishes consequences of its input state and events. The numeric assumptions, causal interpretation, and applicability to a real business still need separate evidence. For empirical inputs, see [calibration](../03-simulation-and-calibration/02-empirical-calibration.md).

## Source references

- [`packages/core/commerce_traits/index.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/packages/core/commerce_traits/index.fnls)
- [`src/funnelscript/compiler/world_ast.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/compiler/world_ast.py)
- [`examples/counter_world.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/counter_world.fnls)
- [`examples/phase007g_world.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/phase007g_world.fnls)
- [`examples/phase007g_events.json`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/phase007g_events.json)
- [`src/funnelscript/parser.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/parser.py)
- [`docs/LANGUAGE_REFERENCE_WORLD_RULES.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/docs/LANGUAGE_REFERENCE_WORLD_RULES.md)

[Documentation home](../README.md) | [Previous: Run your first World](../01-getting-started/03-quickstart-first-world.md) | [Next: Types, events, and rules](02-types-events-and-rules.md)
