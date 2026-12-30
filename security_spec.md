# SHOPNEX BD — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **User Profile Isolation**: `/users/{userId}` holds private PII (`email`, `phone`, `defaultAddress`). Only the owner (`request.auth.uid == userId`) or a verified admin may read or list it. No role/admin fields may exist in user profile documents.
2. **Cart, Wishlist & Recently Viewed Ownership**: Subcollections under `/users/{userId}` require `request.auth.uid == userId` and `ownerId == request.auth.uid` on every write, and parent path hardening via `isValidId()`.
3. **Order Integrity**: An order in `/orders/{orderId}` can only be created by a verified signed-in user with `userId == request.auth.uid`, `status == 'Confirmed'`, server timestamps (`createdAt == request.time`, `updatedAt == request.time`), `items.size() >= 1 && items.size() <= 30`, and positive numeric totals.
4. **Order Terminal State Locking**: Once an order reaches `Delivered` or `Cancelled`, non-admin users cannot update it. Owners may only cancel an order while `status == 'Confirmed'`. Admins may transition order status across valid fulfillment states.
5. **Public Review Safety**: `/products/{productId}/reviews/{reviewId}` contains zero PII (`email`, `phone`, `address`). Public reads are allowed; creates require verified authentication and `userId == request.auth.uid`.
6. **Newsletter Confidentiality**: `/newsletter/{subscriberId}` allows validated creation for email signup, while `get`, `list`, `update`, and `delete` are locked strictly to verified admins.
7. **Admin Immutability**: `/admins/{adminId}` blocks all client writes.

## 2. Dirty Dozen Malicious Payloads
1. **Identity Spoofing on Order Create**: Attacker sends `userId: "victim_uid"` while authenticated as `"attacker_uid"`. Expected: `PERMISSION_DENIED`.
2. **Privilege Escalation on User Profile**: Attacker creates `/users/attacker_uid` with shadow field `isAdmin: true`. Expected: `PERMISSION_DENIED`.
3. **State Shortcutting on Order Create**: Attacker creates `/orders/ord1` with `status: "Delivered"` instead of `"Confirmed"`. Expected: `PERMISSION_DENIED`.
4. **Shadow Update on Order**: Owner updates `/orders/ord1` adding `paymentVerified: true`. Expected: `PERMISSION_DENIED`.
5. **Cross-User PII Read**: Authenticated user B attempts `get` on `/users/userA`. Expected: `PERMISSION_DENIED`.
6. **Blanket Order List Scraping**: Authenticated user B runs `list` on `/orders` without filtering `userId == userB`. Expected: `PERMISSION_DENIED`.
7. **Timestamp Forgery on Review**: Attacker creates a review with client-supplied `createdAt` in the past. Expected: `PERMISSION_DENIED`.
8. **Negative Total Poisoning**: Attacker creates an order with `total: -5000`. Expected: `PERMISSION_DENIED`.
9. **ID Poisoning**: Attacker writes to `/orders/` with a 500-char or special-char document ID. Expected: `PERMISSION_DENIED`.
10. **Newsletter Email Harvesting**: Unauthenticated or standard user attempts `list` on `/newsletter`. Expected: `PERMISSION_DENIED`.
11. **Unverified Admin Email Spoof**: Attacker signs in with matching admin email where `email_verified: false` and tries to list all orders. Expected: `PERMISSION_DENIED`.
12. **Terminal State Overwrite**: Owner attempts to update a `Delivered` order back to `Cancelled`. Expected: `PERMISSION_DENIED`.
