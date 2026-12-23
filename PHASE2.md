# Phase 2 deployment and verification

## SnapShare

Deploy the two clients and the API together. Use HTTPS with same-origin API routing. The API accepts up to 100 photos or videos per transfer, checks media signatures and uses single-use Blob receipts or validated inline content. Older uploads in progress may need to be selected again.

The creator has an HTTP-only grant scoped to a transfer generation. Readers cannot delete the transfer. Losing the creator cookie removes early deletion permission. Old transfers without an owner grant expire normally. New passwords use salted scrypt. Previously issued links can still use their legacy record until expiry.

The fixed-minute verification budget is ten checks shared by all readers of one link. Four password operations can run concurrently per process. Check legitimate traffic before adjusting either bound. Multi-instance deployments need shared Redis with support for expiring keys, atomic set-if-absent operations, GETDEL and Lua commands.

Private Blob access requires a private store and SNAPSHARE_BLOB_ACCESS=private. Phase 4 changed the default to private. Legacy public stores require explicit opt-in. Confirm provider-side retention and cleanup for expired sessions and abandoned uploads before handling sensitive documents. A short sharing window does not prevent recipients saving copies.

## Database policy release checks

No production rules are published by the local tests. Run Firebase emulators with synthetic accounts and an isolated demo project before deployment.

- MyFinance should let each user access only their own transactions, debts and debtPayments records. Verify account deletion, backup import and two-account isolation.
- Global Chat should accept an authenticated owner's JPEG profile image up to 2 MiB. Verify owner replacement and deletion, signed-in profile reads, and rejection of anonymous reads, listing and non-owner writes. Existing download URLs are a separate access mechanism. These rules do not revoke previously issued URLs.
- Habit Tracker, Supabase and other separately deployed services retain their current policies. No production permission changes were made.

## Local checks

Run node --test scripts/availability.test.mjs scripts/dependency-policy.test.mjs with Node 26 and npm --prefix snapshare run lint with dependencies installed. Tests use synthetic files, in-memory storage and mocked Redis responses. They do not exercise a live storage provider.

The lockfile policy checks npm registry origins and recorded integrity metadata, including parent archives for bundled dependencies. It does not check current advisories or verify every installed file. The tracked-path and private-key marker checks are limited in scope and do not replace full secret scanning.
