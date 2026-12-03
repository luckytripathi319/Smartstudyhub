# SmartStudy Hub — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants & Master Source of Truth

1. **Root Identity Invariant (`/users/{userId}`)**:
   - A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the authenticated user whose `request.auth.uid == userId` AND whose email is verified (`request.auth.token.email_verified == true` for writes).
   - PII Isolation: Because `/users/{userId}` stores `email` and `displayName`, blanket `isSignedIn()` reads are strictly forbidden. Only `isOwner(userId)` can `get` or `list` their own profile.
   - Immutable Fields: `uid` and `createdAt` can never change after creation. `createdAt` must equal `request.time` on `create`, and `updatedAt` must equal `request.time` on `create` and `update`.

2. **Relational Subcollection Invariant (`/users/{userId}/studyTasks/{taskId}` and `/users/{userId}/chatMessages/{messageId}`)**:
   - Master Gate: A `StudyTask` or `ChatMessageRecord` cannot be created, read, updated, or deleted unless the parent `/users/{userId}` document exists (`exists(/databases/$(database)/documents/users/$(userId))`) and `request.auth.uid == userId`.
   - Every subcollection document must carry `uid == request.auth.uid` and `uid == userId`.
   - Every `allow list` rule enforces `resource.data.uid == request.auth.uid` without `get()`/`exists()` inside `list`.

---

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Unauthenticated Write (`/users/usr_1`)**: `auth = null` attempting `create` on `/users/usr_1` → `PERMISSION_DENIED`.
2. **Unverified Email Spoof (`/users/usr_1`)**: `auth = { uid: 'usr_1', token: { email_verified: false } }` attempting `create` → `PERMISSION_DENIED`.
3. **Cross-User PII Read (`/users/usr_victim`)**: `auth = { uid: 'usr_attacker', token: { email_verified: true } }` attempting `get` on `/users/usr_victim` → `PERMISSION_DENIED`.
4. **Shadow Field Injection on Create (`/users/usr_1`)**: Payload includes all required keys plus `"isAdmin": true` → Rejected by `.keys().hasOnly(...)` → `PERMISSION_DENIED`.
5. **Shadow Field Injection on Update (`/users/usr_1`)**: Update modifies `preferredClass` plus ghost key `"role": "admin"` → Rejected by `affectedKeys().hasOnly(...)` → `PERMISSION_DENIED`.
6. **UID OwnershipHijack on Update (`/users/usr_1`)**: Update attempts to change `uid` from `'usr_1'` to `'usr_2'` → Rejected by `incoming().uid == existing().uid` and `affectedKeys().hasOnly(...)` → `PERMISSION_DENIED`.
7. **Immortal `createdAt` Tampering (`/users/usr_1`)**: Update attempts to alter `createdAt` → Rejected by `incoming().createdAt == existing().createdAt` → `PERMISSION_DENIED`.
8. **Client-Spoofed Timestamp on Create (`/users/usr_1`)**: Create sets `createdAt` to a past timestamp (`request.time - 1000s`) → Rejected by `incoming().createdAt == request.time` → `PERMISSION_DENIED`.
9. **Denial-of-Wallet Oversized String (`/users/usr_1`)**: `displayName` is a 5,000-character string (exceeds `maxLength: 120`) → Rejected by `isValidUserProfile` → `PERMISSION_DENIED`.
10. **Unbounded Array Poisoning (`/users/usr_1`)**: `bookmarkedChapterIds` has 500 elements (exceeds `size() <= 100`) or first element is a number instead of string → Rejected by `isValidStringList` → `PERMISSION_DENIED`.
11. **Orphaned Subcollection Write (`/users/usr_ghost/studyTasks/task_1`)**: Authenticated user `'usr_ghost'` attempts to create a `StudyTask` when `/users/usr_ghost` parent document does not exist → Rejected by Master Gate `exists(/databases/$(database)/documents/users/$(userId))` → `PERMISSION_DENIED`.
12. **Value Poisoning on Update (`/users/usr_1/studyTasks/task_1`)**: Authenticated owner updates `priority` to `"CRITICAL_HACK"` (not in `['High', 'Medium', 'Low']`) → Rejected by `isValidStudyTask(incoming())` wrapping the `allow update` block → `PERMISSION_DENIED`.
