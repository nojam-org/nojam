# Component diagram - finale (CMP-FIN)

Riferimenti: US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-009, US-010, US-011, US-012, US-013, US-014, US-015, US-017, US-018, US-020, US-022.

```mermaid
flowchart TB
    subgraph Frontend
        F1[RegistrationView / LoginView]
        F2[MapView]
        F3[CookieBanner / PrivacySettingsView]
        F4[SavedPlacesView]
        F5[ReportView]
        F6[ReputationView]
        F7[NotificationSettingsView / NotificationCenter]
        F8[RoutePlannerView]
        F9[DashboardView]
        F10[ProfileView / DeleteAccountView]
        F11[NavigationView / TurnInstructions]
        F12[SettingsView / LanguageSelector]
        F13[MobilityLayer / ParkingDetails / MobilityFilters]
        F14[SnowPlanView / SnowPlanLayer]
        F15[EmergencyView / AreaDrawTool / EmergencyLayer]
        F16[RolesView / AuditLogView]
        F17[ImportView / ImportPreview]
    end

    subgraph Backend
        B1[AuthService]
        B2[ConsentService]
        B3[MapService]
        B4[SavedPlaceService]
        B5[ReportService]
        B6[ReliabilityEngine / ReputationService]
        B7[NotificationService / PushService]
        B8[RoutingService / RoutingClient]
        B9[IngestionJob / Parsers / EventNormalizer]
        B10[EventManagementService / ReportValidationService]
        B11[DashboardAuth / AuditLogger]
        B12[ReportDecayJob / ProactiveNotificationJob / TripReminderJob]
        B13[AccountService / IdentityVerification / AccountDeletionJob]
        B14[GeocodingClient / SearchController]
        B15[TurnByTurnService / NavigationService / SimulationService]
        B16[PreferencesService]
        B17[MobilityService]
        B18[SnowPlanService]
        B19[EmergencyService / EmergencyNotificationService]
        B20[RoleService / RBAC middleware]
        B21[BulkImportService]
    end

    subgraph Database
        D1[(users)]
        D2[(userConsents)]
        D3[(events)]
        D4[(savedPlaces / savedRoutes)]
        D5[(reports)]
        D6[(notifications / notificationPreferences)]
        D7[(plannedTrips)]
        D8[(ingestionSources / ingestionLogs)]
        D9[(auditLogs)]
        D10[(accountDeletionRequests)]
        D11[(preferences)]
        D12[(parking / transitLines)]
        D13[(snowSegments)]
        D14[(emergencies)]
        D15[(roles)]
        D16[(importJobs)]
    end

    subgraph Esterni
        E1[Provider di identità]
        E2[Servizio Email]
        E3[Tile Server]
        E4[Push provider]
        E5[Motore di routing]
        E6[Feed PA]
        E7[Provider MFA]
        E8[Provider di geocoding]
        E9[Feed parcheggi e trasporto pubblico]
    end

    F1 --> B1
    F2 --> B3
    F3 --> B2
    F4 --> B4
    F5 --> B5
    F6 --> B6
    F7 --> B7
    F8 --> B8
    F9 --> B10
    F9 --> B11
    F10 --> B13
    F11 --> B14
    F11 --> B15
    F12 --> B16
    F13 --> B17
    F14 --> B18
    F15 --> B19
    F16 --> B20
    F17 --> B21

    B1 --> D1
    B2 --> D2
    B3 --> D3
    B4 --> D4
    B5 --> D5
    B6 --> D5
    B6 --> D1
    B7 --> D6
    B8 --> D7
    B8 --> D3
    B8 --> D5
    B9 --> D8
    B9 --> D3
    B10 --> D3
    B10 --> D5
    B11 --> D9
    B13 --> D10
    B13 --> D1
    B15 --> D7
    B16 --> D11
    B17 --> D12
    B18 --> D13
    B18 --> D9
    B19 --> D14
    B19 --> D9
    B19 --> B8
    B20 --> D15
    B20 --> D9
    B21 --> D16
    B21 --> D9

    B1 --> E1
    B1 --> E2
    B3 --> E3
    B7 --> E4
    B7 --> E2
    B8 --> E5
    B9 --> E6
    B11 --> E7
    B13 --> E2
    B14 --> E8
    B17 --> E9
    B19 --> E4
```

**Percorso file**: `docs/d2/diagrams/CMP-FIN.md`
