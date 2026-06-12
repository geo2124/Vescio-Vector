# Security Specification (Academy BAM)

## 1. Data Invariants
- A user can only read/write documents where `customerId` matches their own `customerId` from `academyUsers`, unless they are an admin or BAM super admin.
- Identity roles (`admin`, `staff`, `coach`, `technical_director`, `branch_manager`) and branch assignments are derived strictly from `academyUsers`.
- Branch constrained items (`academyPlayers`, `academyTeams`, `academyClasses`, `academyBranches`) can only be modified by a `branch_manager` or `staff` assigned to that branch, or by an `admin`/`technical_director`.
- Academy Coaches can only modify their own data and practice plans in 'draft' status.
- Immutable fields like `uid` and `customerId` must not be updated once created.
- A game's `parentsApproved` property is restricted and terminal states stop certain changes.

## 2. The "Dirty Dozen" Payloads
1. **Shadow Update (Ghost Field)**: Adding an unapproved field (`isAdmin: true`) during a profile update.
2. **Identity Spoofing**: Sending a payload with someone else's `uid` or `email` as the profile ID.
3. **Cross-Tenant Attack**: Fetching/writing to a different `customerId` than the assigned one in `academyUsers`.
4. **Denial of Wallet**: Sending a massive string (1.5MB) to a branch name or player name.
5. **Role Escalation**: Standard user attempting to modify their `role` field in `academyUsers`.
6. **Cross-Branch Modification**: A branch manager trying to update a team that belongs to a different `branchId`.
7. **Draft Bypass**: A coach trying to approve their own practice plan (modifying status to `approved`).
8. **Invalid Schema**: Updating a `games` entry with a number instead of a string for `opponentTeam`.
9. **Terminal State Regression**: Trying to change a game's state back after it is already 'completed'.
10. **System Field Override**: A user attempting to override `parentsApproved` field when not having appropriate permissions.
11. **Type Mismatch**: Sending a string for an array field like `coachIds`.
12. **Unverified Email Access**: Attempting a write using an unverified email token.

## 3. The Test Runner
A complete `firestore.rules.test.ts` file will verify that all "Dirty Dozen" payloads return PERMISSION_DENIED.
