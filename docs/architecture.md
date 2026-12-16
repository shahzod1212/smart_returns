# Architecture (Mermaid)

```mermaid
flowchart LR
    Browser["React app (Vite, port 5173)"] -->|"/api, JWT"| API["Spring Boot API (port 8080)"]
    API --> Services["Services: Return, Warehouse, Support, Report"]
    Services --> DB[("MySQL 8: smart_returns")]
    Flyway["Flyway migrations V1-V3"] --> DB
    Swagger["Swagger UI"] --> API
```
