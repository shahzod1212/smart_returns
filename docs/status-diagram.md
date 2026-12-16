# Status diagram (Mermaid)

```mermaid
stateDiagram-v2
    [*] --> Requested
    Requested --> LabelIssued: eligible, label created
    LabelIssued --> InTransit: carrier drop-off (simulated)
    InTransit --> AwaitingInspection: warehouse receives parcel
    AwaitingInspection --> RefundPending: grade recorded; Resellable restocked
    RefundPending --> Refunded: Support releases refund (simulated payment)
    RefundPending --> RefundPending: Damaged flagged for Support; Refurbish held outside sale
    Requested --> Rejected: not used in the demo path
    Refunded --> Closed: not used in the demo path
```

Ineligible requests never create a return record, so they do not appear in this diagram. They produce the blocking rule message and an audit log row.
