# Types, events, and rules

## Primitive types

The introductory World language supports the following primitive values. Initializers and payload fields must match their declared type exactly.

| Type | Example literal | Comparisons in guards |
| --- | --- | --- |
| `int` | `10` | `==`, `!=`, `<`, `<=`, `>`, `>=` |
| `float` | `10.0` | All six numeric comparisons |
| `bool` | `true` | `==`, `!=` |
| `string` | `"ready"` | `==`, `!=` |

An integer is distinct from a float, and a boolean is distinct from an integer. Float values must be finite. `//` introduces a line comment.

## Typed events and simultaneous transitions

The bundled `examples/payload_world.fnls` contains this complete program:

```funnelscript
world Ledger {
  entity Wallet {
    state balance: int = 0;
    state quota: int = 10;
    event Credit(amount: int);

    rule Receive on event Credit {
      transition balance = balance + payload.amount;
    }
    rule Seed on event Start {
      emit Credit(amount = quota) after 2;
      transition quota = 0;
    }
  }
}
```

```bash
uv run funnelscript run-world examples/payload_world.fnls --event Wallet.Start@3
uv run funnelscript run-world examples/payload_world.fnls \
  --event '{"name":"Wallet.Credit","time":0,"payload":{"amount":8}}'
```

The first invocation processes `Start` at time 3 and `Credit` at time 5. The new balance is 10, because the emitted payload reads the quota before the transition clears it. The second invocation starts a new run and results in a balance of 8. This example demonstrates typed state, not financial double-entry accounting; see the [ledger guide](03-ledger-and-accounting.md).

The shorthand event form `Wallet.Start@3` works for empty-payload events. Use the JSON form for a typed payload. Missing fields, additional fields, and wrong types are errors, including when the corresponding rule guard would be false.

## Guard and bound a repeating event

The rule below comes from `examples/guarded_world.fnls`:

```funnelscript fragment
rule Advance on event Tick when (value < 3) {
  transition value = value + 1;
  emit Tick after 1;
}
```

```bash
uv run funnelscript run-world examples/guarded_world.fnls \
  --event Counter.Tick@0 --max-events 5
```

The guard observes pre-event state. The first three ticks increment `value`, and the fourth finds the guard false. The expected final value is 3 with four processed events and no pending events. A false guard performs neither transitions nor source emissions. Guard conditions are typed field-to-literal comparisons.

An unbounded self-emission can repeatedly schedule events, including at the same timestamp. Set an event limit suitable for the model, and treat an event-limit failure as an incomplete simulation.

## Expressions and sampling

Arithmetic supports `+`, `-`, `*`, and `/`, with ordinary precedence and parentheses. Operands must have matching numeric types; division yields a float. A literal zero divisor is rejected, while dynamic zero and non-finite arithmetic cause controlled runtime errors. The reference documents bounds of 24 expression levels and 256 tokens for expression parsing.

The tagged World reference also documents `sqrt`, `abs`, `min`, `max`, `clamp`, `ewma`, `exp`, `log`, `sigmoid`, `logit`, `blend`, and `fuse`. These are named mathematical operations, not an interface for arbitrary Python calls. Important domain constraints include positive arguments for `log`, probabilities strictly between zero and one for `logit`, and weights in `[0, 1]` for `ewma` and `blend`.

The sampling forms are `sample bernoulli(probability)`, `sample uniform(low, high)`, and `sample normal(mean, std)`. The reference permits float-typed expressions as arguments. Bernoulli samples a boolean; uniform and normal sample numeric values. A normal standard deviation must be nonnegative. Probability operators draw from the seeded run stream. Inspect [deterministic execution and simulation](../03-simulation-and-calibration/01-deterministic-and-monte-carlo.md) before interpreting sampled results.

## Event ordering

Input events have finite, nonnegative timestamps. The event calendar orders events by time, priority, and stable insertion order. Source emissions target local events in the documented primitive subset and inherit the originating event's priority. Multiple transitions read the pre-event snapshot. Avoid using source order as an implicit cross-owner communication mechanism.

## Source references

- [`docs/LANGUAGE_REFERENCE_WORLD_RULES.md`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/docs/LANGUAGE_REFERENCE_WORLD_RULES.md)
- [`examples/payload_world.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/payload_world.fnls)
- [`examples/guarded_world.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/guarded_world.fnls)
- [`src/funnelscript/parser.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/parser.py)
- [`src/funnelscript/tokens.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/tokens.py)

[Documentation home](../README.md) | [Previous: Anatomy of a World model](01-world-model-anatomy.md) | [Next: Ledger and accounting](03-ledger-and-accounting.md)
