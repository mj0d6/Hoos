# Security Specification & Threat Model

## 1. Data Invariants
1. No unauthenticated or non-admin user may create, update, or delete `/siteConfig/{configId}`, `/transactions/{transactionId}`, or `/admins/{adminId}`.
2. Admin access requires `request.auth != null`, `request.auth.token.email_verified == true`, and either an existing `/admins/$(request.auth.uid)` record or the verified primary admin email (`mjooode99999@gmail.com`).
3. `/siteConfig/cardState` must always contain exactly the required schema fields (`displayMode`, `initialBalance`, `purchaseLimits`, `activeLimitId`, `updatedAt`, `updatedBy`), with `purchaseLimits` having exactly 5 valid limit items (`limit_1`..`limit_5`) and `activeLimitId` pointing to an allowed (`isAllowed == true`) tier.
4. `/transactions/{transactionId}` documents must always satisfy positive finite `amount`, bounded `merchant` string (`1..120` chars), strict `YYYY-MM-DD` `date`, strict `HH:MM` `time`, valid `type` (`purchase` or `deposit`), immutable `createdAt`/`createdBy`, and server `request.time` timestamps.
5. No PII (`email`, `phone`, `address`) is stored in `/siteConfig` or `/transactions`. `/admins` documents cannot be listed or written from clients.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/siteConfig/cardState` -> DENIED.
2. Authenticated non-admin (`other@example.com`) update to `/siteConfig/cardState` -> DENIED.
3. Spoofed admin email with `email_verified: false` writing `/transactions/tx1` -> DENIED.
4. Admin create on `/siteConfig/cardState` with extra ghost field `isVerified: true` -> DENIED.
5. Admin update on `/siteConfig/cardState` with `activeLimitId` pointing to a disallowed limit (`isAllowed: false`) -> DENIED.
6. Admin create on `/siteConfig/cardState` with only 3 `purchaseLimits` instead of 5 -> DENIED.
7. Admin create on `/transactions/tx1` with negative `amount: -50` -> DENIED.
8. Admin create on `/transactions/tx1` with `type: "refund"` -> DENIED.
9. Admin create on `/transactions/tx1` with invalid date format `"2026/11/26"` -> DENIED.
10. Admin update on `/transactions/tx1` mutating immutable `createdAt` or `createdBy` -> DENIED.
11. Client-forged `updatedAt` timestamp not equal to `request.time` -> DENIED.
12. Authenticated non-admin attempting `list` or `write` on `/admins` -> DENIED.
