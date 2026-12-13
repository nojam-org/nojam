# Component diagram - Sprint 6 (CMP-S6)

Riferimenti: US-016, US-019, US-021, US-024.

```mermaid
flowchart TB
    subgraph Frontend
        A[ReportView / ReportChart]
        B[OpenDataView]
        C[SupportView / SupportTicketList]
        D[offlineQueue]
    end

    subgraph Backend
        E[ReportService / ReportController]
        F[ReportExportService]
        G[ApiKeyAuth middleware]
        H[RateLimit middleware]
        I[OpenDataController]
        J[SupportService / SupportController]
        K[CryptoUtils]
        L[TLS config]
        M[AuthService]
    end

    subgraph Database
        N[(reports)]
        O[(apiKeys)]
        P[(supportTickets)]
        Q[(auditLogs)]
        R[(trafficEvents)]
    end

    A --> E
    E --> R
    E --> N
    A --> F
    F --> N

    B --> I
    I --> G
    G --> O
    I --> H
    I --> R

    C --> J
    C --> D
    D --> J
    J --> P

    M --> K
    K --> Q
    L -.-> I
    L -.-> J
```

**Percorso file**: `docs/d2/diagrams/CMP-S6.md`
