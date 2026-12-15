# Security Specification — Bricolage Ouarzazate

## 1. Data Invariants
1. **PII Isolation**: `/requests/{requestId}` stores customer phone numbers, full names, and addresses. Read, list, update, and delete access is strictly restricted to verified admins (`isAdmin()`).
2. **Public Status Tracking without PII**: `/tracking/{trackingCode}` stores only non-PII tracking metadata (`trackingCode`, `serviceId`, `serviceLabelFr`, `serviceLabelAr`, `zoneName`, `status`, `technicianNote`, `preferredDateTime`, timestamps). Clients can `get` only by exact tracking code; `list` is restricted to `isAdmin()`.
3. **Atomic Pairing**: Creating a `/requests/{requestId}` document requires an atomic `writeBatch` that simultaneously creates `/tracking/{trackingCode}` (`existsAfter`), and vice versa. Initial `status` must always be `'received'`.
4. **Catalog Integrity**: `/services/{serviceId}` and `/zones/{zoneId}` are publicly readable for display and pricing estimates, but mutations (`create`, `update`, `delete`) require `isAdmin()` and strict schema validation.
5. **Review Integrity**: `/reviews/{reviewId}` accepts validated public creations (`rating` integer 1..5, bounded strings, server `request.time`), while modification and moderation (`update`, `delete`) require `isAdmin()`.
6. **Privilege Escalation Prevention**: `/admins/{adminUid}` denies all client writes (`allow write: if false`). Bootstrapped admin requires `request.auth.token.email == 'ossamarayan22@gmail.com' && request.auth.token.email_verified == true`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Shadow Field Injection on Request Create**: Adding `isAdmin: true` to `/requests/{id}` -> DENIED (`hasOnly`).
2. **Status Spoofing on Create**: Creating a request with `status: 'completed'` -> DENIED (`incoming().status == 'received'`).
3. **Orphaned Request Without Tracking**: Creating `/requests/{id}` without atomic `/tracking/{code}` -> DENIED (`existsAfter`).
4. **PII Blanket Read**: Non-admin attempting `get` or `list` on `/requests` -> DENIED (`isAdmin()`).
5. **Tracking Enumeration Scrape**: Non-admin attempting `list` on `/tracking` -> DENIED (`isAdmin()`).
6. **Unverified Admin Email Spoof**: Signed-in user with admin email but `email_verified: false` -> DENIED.
7. **Review Rating Out of Bounds**: Submitting `/reviews/{id}` with `rating: 99` or `rating: 0` -> DENIED.
8. **Denial-of-Wallet Oversized Description**: Submitting a 50KB description string -> DENIED (`.size() <= 1000`).
9. **Path ID Poisoning**: Creating `/requests/../../admin` or 200-char ID -> DENIED (`isValidId`).
10. **Client-Forged Timestamp**: Setting `createdAt` to a past timestamp instead of `request.time` -> DENIED.
11. **Non-Admin Service Price Tampering**: Anonymous or regular user updating `/services/climatisation` -> DENIED (`isAdmin()`).
12. **Admin Registry Self-Promotion**: User writing `/admins/{uid}` -> DENIED (`allow write: if false`).
