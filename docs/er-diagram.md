# ER diagram (Mermaid, paste into https://mermaid.live to export an image)

```mermaid
erDiagram
    users ||--o{ orders : places
    users ||--o{ return_requests : requests
    orders ||--|{ order_items : contains
    products ||--o{ order_items : "is sold as"
    products ||--o{ return_requests : "concerns"
    order_items ||--o{ return_requests : "is returned via"
    orders ||--o{ return_requests : "belongs to"
    return_requests ||--o| inspection_grades : "is graded by"
    return_requests ||--o{ refunds : "results in"
    return_requests ||--o{ return_status_history : "has"
    users ||--o{ inspection_grades : grades
    users ||--o{ audit_log : triggers

    users { bigint user_id PK
        varchar full_name
        varchar email
        varchar role }
    products { bigint product_id PK
        varchar brand
        varchar category
        varchar size
        int stock_available }
    orders { bigint order_id PK
        varchar order_number
        datetime order_date
        date delivered_date }
    order_items { bigint order_item_id PK
        int quantity
        decimal unit_price }
    return_requests { bigint return_id PK
        varchar return_reason
        varchar status
        varchar handling_mode
        datetime request_date
        tinyint in_support_queue }
    inspection_grades { bigint grade_id PK
        bigint return_id UK
        varchar grade
        datetime graded_at }
    refunds { bigint refund_id PK
        decimal amount
        varchar status }
    return_status_history { bigint history_id PK
        varchar from_status
        varchar to_status
        datetime changed_at }
    app_settings { varchar setting_key PK
        varchar setting_value }
    audit_log { bigint log_id PK
        varchar action
        datetime created_at }
```
