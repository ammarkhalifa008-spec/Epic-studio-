# Fun Run Cloud Save Security Specification

## 1. Data Invariants
1. Each save document lives at `/playerSaves/{userId}` where `{userId}` matches `^[a-zA-Z0-9_\-]+$` (max 128 chars) and strictly equals `request.auth.uid`.
2. Only the authenticated, email-verified owner can `get`, `create`, or `update` their own save document. No `list` or `delete` operations are allowed from client SDKs (prevents player scraping and accidental erasure of purchased items/coins).
3. No PII (email, phone, name, address) is stored in `/playerSaves/{userId}`.
4. `ownerId` and `createdAt` are immutable after creation; `createdAt` (on create) and `updatedAt` (on create and update) must strictly equal `request.time`.
5. `unlockedIds` is strictly bounded (`5 <= size <= 10`) and allowlisted to the 10 known character IDs. Updates cannot drop previously unlocked characters (`incoming().unlockedIds.hasAll(existing().unlockedIds)`).
6. `bestScore` can never decrease on update (`incoming().bestScore >= existing().bestScore`).
7. `totalCoins` must stay a non-negative integer within `[0, 100000000]`.
8. `selectedCharacter` and `selectedMap` are strictly allowlisted enums.

## 2. Adversarial "Dirty Dozen" Payloads (All MUST Return PERMISSION_DENIED)
1. **Cross-user read**: Authenticated user `uidA` calls `get(/playerSaves/uidB)`.
2. **Collection scrape**: Authenticated user calls `list(/playerSaves)`.
3. **Spoofed ownerId on create**: `uidA` creates `/playerSaves/uidA` with `ownerId: "uidB"`.
4. **Unverified email write**: Token with `email_verified: false` attempts create/update on `/playerSaves/uidA`.
5. **Shadow/ghost field injection**: Valid create payload plus `"isAdmin": true`.
6. **Delete purchased save**: `uidA` calls `delete(/playerSaves/uidA)`.
7. **ID poisoning**: Document ID longer than 128 chars or containing spaces/symbols.
8. **Client-forged timestamp**: `updatedAt` set to a literal client timestamp instead of `serverTimestamp()`.
9. **Immutable field tampering**: Update attempts to change `ownerId` or `createdAt`.
10. **Lowering best score**: Update sets `bestScore` lower than `existing().bestScore`.
11. **Removing an unlocked character**: Update drops `"zain"` from `existing().unlockedIds`.
12. **Value/type poisoning**: Update sets `totalCoins: -50`, `totalCoins: "999"`, or `unlockedIds` containing `"hacker"` / 20 items.

## 3. Rule Verification Plan
- Lint `DRAFT_firestore.rules` with `@firebase/eslint-plugin-security-rules` until 0 errors remain.
- Review every `allow` block against the Eight Pillars and Red Team checks before writing final `firestore.rules` and deploying via `DeployRules`.
