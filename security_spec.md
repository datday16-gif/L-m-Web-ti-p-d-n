# Security Specification — Cổng TTHC GPLX Phòng CSGT Công an TP Đà Nẵng

## 1. Data Invariants
1. **Master Admin Authority**: Bootstrapped admin (`datday16@gmail.com` with `email_verified == true`) and UIDs registered in `/admins/{uid}` possess full write/read authority across administrative collections (`portal_config`, `procedures`, `articles`, `legal_docs`, `faqs`, `citizen_inquiries`, `officers`, `audit_logs`).
2. **PII Isolation (`citizen_inquiries`, `officers`, `admins`)**: Citizen contact fields (`citizenPhone`, `citizenEmail`) and officer/admin account records MUST NEVER be readable (`get` or `list`) by unauthenticated visitors or non-admin users.
3. **Draft Isolation (`articles`)**: Unauthenticated citizens may ONLY read (`get` and `list`) articles where `resource.data.status == 'published'`. Draft articles (`status == 'draft'`) remain strictly invisible to the public.
4. **Public Inquiry Submission Integrity**: Unauthenticated citizens may ONLY `create` documents in `/citizen_inquiries/{inquiryId}` when `status == 'pending'`, `answer == null`, `createdAt == request.time`, `updatedAt == request.time`, and valid string length bounds are met. They cannot update, delete, or read any inquiry.
5. **Immutable Audit Trail (`audit_logs`)**: Audit log entries require `userUid == request.auth.uid`, `createdAt == request.time`, and are strictly append-only (`allow update, delete: if false`).
6. **Path ID & Payload Exhaustion Guard**: Every document ID path variable must satisfy `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Every string and array enforces explicit `.size()` boundaries matching `firebase-blueprint.json`.

## 2. "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: User with `{ email: "datday16@gmail.com", email_verified: false }` writes to `/procedures/gplx-01`.
2. **Self-Assigned Admin Escalation**: Unprivileged user writes `{ uid: "<myUid>", email: "attacker@example.com", name: "Attacker", role: "admin", createdAt: serverTimestamp }` to `/admins/<myUid>`.
3. **Shadow Field Injection on Citizen Inquiry**: Public visitor sends `{ id: "inq-1", ticketCode: "KN-1234", citizenName: "Nguyen Van A", citizenPhone: "0905123456", citizenEmail: "a@b.c", question: "Test question?", status: "pending", createdAt: serverTimestamp, updatedAt: serverTimestamp, isVerified: true }` to `/citizen_inquiries/inq-1`.
4. **Status Shortcutting on Citizen Inquiry**: Public visitor attempts to create `/citizen_inquiries/inq-2` with `status: "answered"` and pre-filled `answer: "Fake official reply"`.
5. **Public PII Scraping**: Unauthenticated visitor issues `list` or `get` against `/citizen_inquiries`.
6. **Public Draft Article Leak**: Unauthenticated visitor calls `get` on `/articles/art-draft-1` where `status == "draft"`, or runs unbounded `list` on `/articles` without filtering `status == "published"`.
7. **Timestamp Forgery on Article Creation**: Editor sends `{ ..., createdAt: "2020-01-01T00:00:00Z" }` instead of `request.time`.
8. **Author UID Spoofing on Article**: Authenticated user submits `authorUid: "someone-else"` in `/articles/art-99`.
9. **ID Poisoning**: Write to `/procedures/../../bad$id` or 200-character document ID violating `^[a-zA-Z0-9_\-]+$`.
10. **Denial-of-Wallet String Overflow**: Create `/articles/art-big` with 100KB `content` string (> 40,000 char bound) or 500 `images` items (> 20 max).
11. **Audit Log Tampering**: Even an admin attempts `update` or `delete` on `/audit_logs/log-1`.
12. **Hidden Procedure Public Read**: Unauthenticated visitor calls `get` on `/procedures/gplx-hidden` where `isHidden == true`.
