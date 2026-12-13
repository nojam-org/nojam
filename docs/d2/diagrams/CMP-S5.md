# Component diagram - Sprint 5 (CMP-S5)

Riferimenti: US-014, US-015, US-017, US-018.

```mermaid
flowchart TB
    subgraph Frontend
        A[SnowPlanView / SnowPlanLayer]
        B[EmergencyView / AreaDrawTool / EmergencyLayer]
        C[RolesView / AuditLogView]
        D[ImportView / ImportPreview]
    end

    subgraph Backend
        E[SnowPlanService / SnowPlanController]
        F[EmergencyService / EmergencyController]
        G[EmergencyNotificationService]
        H[RoutingService]
        I[RoleService / RoleController]
        J[RBAC middleware]
        K[AuditLogger / AuditLogController]
        L[BulkImportService / ImportController]
        M[Parsers CSV / GeoJSON / Shapefile]
    end

    subgraph Database
        N[(snowSegments)]
        O[(emergencies)]
        P[(roles)]
        Q[(auditLogs)]
        R[(importJobs)]
    end

    subgraph Esterni
        S[Push provider]
    end

    A --> E
    E --> N
    E --> Q

    B --> F
    F --> O
    F --> G
    F --> Q
    G --> S
    F --> H
    H --> O

    C --> I
    I --> P
    I --> K
    J --> P
    K --> Q

    D --> L
    L --> M
    L --> R
    L --> K
```

**Percorso file**: `docs/d2/diagrams/CMP-S5.md`
