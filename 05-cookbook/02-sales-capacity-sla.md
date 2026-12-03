# Stress-test sales capacity and response time

A lead-generation campaign can lower cost per lead while making sales less profitable. When daily arrivals exceed the sales desk's processing capacity, unanswered leads accumulate and response time increases. A longer delay can reduce the probability of contact or conversion under a lead-cooling assumption.

## 1. Run the bundled scenario

```bash
uv run funnelscript check examples/sales_capacity_stress.fnls
uv run funnelscript simulate examples/sales_capacity_stress.fnls --trials 42 --json
```

The source imports `leadgen/sales_capacity` as `SalesCap`. The CLI detects this World and constructs `SalesCapacityConfig` with the following explicit values:

| Parameter | Value |
| --- | ---: |
| Base daily ad spend | 2000.00 |
| Scaled daily ad spend | 5000.00 |
| Scale start day | 1 |
| Active reps | 4 |
| Maximum leads per rep per day | 12 |
| Baseline response time | 15 minutes |
| Lead decay half-life | 45 minutes |
| Horizon | 30 days |

The team can process at most 48 leads per day under the stated capacity. The scenario's `--trials` value is passed to the domain simulator as its seed. It does not execute 42 independent Monte Carlo trials in this path. The values above come from the CLI, which supplies the configuration, rather than comments alone.

## 2. Read the report

| JSON field | Interpretation |
| --- | --- |
| `blended_cpl` | Cost per acquired lead |
| `peak_queue_backlog` | Peak outstanding lead queue |
| `avg_speed_to_lead_minutes` | Average modeled response delay |
| `capacity_utilization_pct` | Modeled usage of processing capacity |
| `effective_close_rate` | Realized modeled close rate |
| `effective_cac` | Acquisition cost per modeled customer |
| `net_contribution_margin` | Modeled contribution after included costs |
| `ending_settled_cash` | End-of-run settled cash |
| `ledger_audit_status` | `CONSERVED_EXACT` or `FAILED` |

Inspect conversion and cash together with lead cost. A balanced ledger does not guarantee a financially attractive campaign. The report contains an average response time, which does not establish compliance with a percentile-based service-level agreement (SLA).

## 3. Execute a queue trace in the World interpreter

The package entry declares `DailyAdSpend(spend: float, leads: int)` and `ProcessBacklog(processed: int, speed_to_lead: float, contacted: int)`. Use those events to examine state transitions independently of the stress simulator:

```bash
uv run funnelscript run-world examples/sales_capacity_stress.fnls \
  --event '{"name":"SalesCap.DailyAdSpend","time":0,"payload":{"spend":2000.0,"leads":65}}' \
  --event '{"name":"SalesCap.ProcessBacklog","time":1,"payload":{"processed":48,"speed_to_lead":60.0,"contacted":40}}' \
  --seed 42
```

From the source initial state of 0 backlog, the first event adds 65 and the second removes 48. The expected `backlog_depth` is 17, `total_leads_generated` is 65, `total_leads_contacted` is 40, and `effective_speed_to_lead` is 60.0. These are source-derived expectations, not an observed run. The event inputs supply the processing count and response time; the World rules do not independently calculate the queue's service rate for this trace.

## 4. Design a capacity experiment

A useful follow-up compares arrivals, response delay, and closes under multiple staffing or spend configurations. With the supplied maximum of 48 leads per day, an illustrative 65 leads per day leaves 17 arrivals beyond nominal daily capacity before considering carryover and other timing effects. This arithmetic is an illustration, not a reported simulator result.

A 45-minute half-life expresses a modeled decay time. For example, a pure exponential decay term `2^(-delay / 45)` is 0.5 after 45 minutes and 0.25 after 90. The Python sales simulator multiplies the baseline contact probability by that decay factor, with a floor of 0.01. Its remaining pipeline rules determine appointments and closed deals. Use historical timestamps to estimate the appropriate relationship rather than assuming the bundled value applies to your team.

The CLI uses fixed configuration values for the stress-test dispatch and provides no staffing or SLA override flags. Editing the World comments does not alter those values. For a custom configuration, inspect the Python `SalesCapacityConfig` and `SalesCapacitySimulator` implementation and create a separately tested experiment; avoid inventing `.fnls` fields that the CLI does not consume.

Record actual lead arrival, first-response, qualification, and close timestamps for the next calibration exercise. Compare against a baseline where the sales desk has spare capacity, and consider contribution margin as well as conversion rate.

## Source references

- [`packages/leadgen/sales_capacity/index.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/packages/leadgen/sales_capacity/index.fnls)
- [`packages/leadgen/sales_capacity/engine.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/packages/leadgen/sales_capacity/engine.py)
- [`examples/sales_capacity_stress.fnls`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/examples/sales_capacity_stress.fnls)
- [`src/funnelscript/cli.py`](https://github.com/funnelscript/funnelscript/blob/v1.0.0/src/funnelscript/cli.py)

[Documentation home](../README.md) | [Previous: Evaluate an e-commerce scaling plan](01-ecommerce-scaling.md) | [Next: Stress-test liquidity and settlement lag](03-liquidity-and-cash-lag.md)
