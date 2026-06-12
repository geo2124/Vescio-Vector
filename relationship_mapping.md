# Phase 2: Relationship Mapping (Academy)

## Master Source of Truth: `academyUsers`
The `academyUsers` collection is the master source of truth for Role-Based Access Control (RBAC) and Multi-Tenancy (BAM logic). 
- Every user belongs to a specific `customerId` (the tenant or academy organization).
- Role access (`admin`, `staff`, `coach`, `technical_director`) is retrieved exclusively from `academyUsers`. Client claims are **not** relied upon for application access.

## Relationship Hierarchy
1. **Tenant (Academy Customer)** -> Everything belongs to a `customerId`.
2. **Global Admins (BAM Super Admins)** -> Hardcoded emails/identities or designated `bam_super_admin` in `academyUsers`. Have access to all tenants and internal tables (`bamLeads`, `bamCustomers`, `bamLicenses`).
3. **Academy Admins** -> Full read/write access to resources within their specific `customerId`.
4. **Branches (`academyBranches`)** -> Belong to a `customerId`. Are the defining structural boundary for many resources.
    - **Staff/Directors (`staff`)** -> Constrained by `branchId`.
    - **Teams (`academyTeams`)** -> Constrained by `primaryBranchId`. 
    - **Players (`academyPlayers`)** -> Belong to `academyTeams` but access is evaluated against the user's `branchId`.
    - **Classes/Events (`academyClasses`, `academyGames`, `academyEvents`)** -> Scheduled occurrences constrained by `branchId` or `teamId`.
5. **Coaches (`academyCoaches`)** -> Belong to `customerId`. May create Practice Plans (`academyPracticePlans`). Access constrained to Draft state or global management.
6. **Financials (`academyPayments`, `academyExpenses`, `academyMerchandiseOrders`, `academyTransactions`)** -> Derived from Academy access. Standard staff / branch-managers only read/write records for their authorized branches, whereas `customerId` restricts cross-academy leakage.
    
**Invariants:**
- A user can never read a document where `customerId != request.auth.customerId` (extracted from `academyUsers`), unless they are a BAM Super Admin.
- A user mapped to `branchId: X` cannot read/edit a Team or Player belonging to `branchId: Y`, unless their role is `global_management` / `admin`.
