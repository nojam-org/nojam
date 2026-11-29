# Component diagram - Sprint 3 (CMP-S3)

Riferimenti: US-006, US-012, US-013.

```mermaid
flowchart TB
    subgraph Frontend
        A[RoutePlannerView]
        B[DashboardView]
    end

    subgraph Backend
        C[RoutingService]
        D[RoutingClient]
        E[TripReminderJob]
        F[IngestionJob]
        G[Parsers CSV / GeoJSON / Shapefile]
        H[EventNormalizer]
        I[EventManagementService]
        J[ReportValidationService]
        K[DashboardAuth MFA]
        L[AuditLogger]
    end

    subgraph Database
        M[(plannedTrips)]
        N[(events)]
        O[(ingestionSources / ingestionLogs)]
        P[(auditLogs)]
        Q[(reports)]
    end

    subgraph Esterni
        R[Motore di routing]
        S[Feed PA]
        T[Provider MFA]
    end

    A --> C
    C --> D
    D --> R
    C --> N
    C --> Q
    E --> M

    F --> G
    F --> H
    H --> N
    F --> O
    F --> S

    B --> I
    B --> J
    B --> K
    K --> T
    I --> N
    J --> Q
    I --> L
    J --> L
    L --> P
```

**Percorso file**: `docs/d2/diagrams/CMP-S3.md`
