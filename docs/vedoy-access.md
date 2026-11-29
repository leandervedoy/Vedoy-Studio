# Vedoy Access — Unified Access Model (VUAM)
Version 0.1 • 29 November 2026 • Development specification

## Purpose and status
A single authorization model for Growth and eventually other Vedoy services. This release candidate contains a pure decision engine, not a production authorization service. Existing routes are not migrated. No independent audit or production certification is claimed.

## Model
Identity is provided by Vedoy ID. Authentication and authorization remain separate. Each decision takes a verified subject, action, resource, trusted server time, organization membership, role assignments, role graph, individual grants and mandatory policies. Never accept any of these security attributes from a browser request without server verification.

Organizational rank is separate from role inheritance. A visual role order is intended to constrain delegated management, not automatically grant access. Role inheritance must be explicit. Multiple active role assignments combine grants, but matching denies win. Resource and department scopes limit grants. Ownership, relationship and MFA conditions can further restrict them.

## Decision semantics
1. Reject inactive or expired sessions.
2. Reject cross-organization access.
3. Reject internal platform resources until a separate global entitlement provider exists.
4. Resolve active assignments, rejecting missing roles, cycles and excessive graph depth.
5. Enforce mandatory deny rules and mandatory allow-rule conditions. Mandatory rules never grant access.
6. Evaluate matching explicit denies, then matching grants. Default deny.
7. Any error denies access.

Timestamps are Unix milliseconds; the adapter must convert existing session expiry seconds. Resource relationship labels must be resolved for the specific subject, not copied from client input. The engine limits roles and assignments to 512, graph depth to 32, inherited rules to 4096 and total rules to 8192. These are conservative initial bounds, not benchmarked capacity.

## Administration and deployment requirements
A trusted persistence adapter must load current active membership and grants per request, use immutable identity IDs, validate rule schemas, enforce tenant isolation at query and database layers, and bind authorization to the actual requested resource. Mutations need transactionally enforced delegation limits, protected role rules, cycle detection, optimistic concurrency and audit records. No customer administrator may grant a global Vedoy role. Session revocation and policy changes must invalidate any authorization cache. Internal Log requires independently verified Vedoy employment entitlement and private, non-cacheable server rendering; do not include its content in static lists, sitemaps or public bundles.

## Product experience
Discord-inspired drag-and-drop role ranking, explicit inheritance links, allow/deny/unset settings, department and project scopes, assignment expiration and decision explanations. Progressive disclosure: simple defaults for small firms, advanced policies for complex organizations. These interfaces are planned, not delivered by this engine.

## Verification and release gates
Unit tests cover tenant boundaries, default deny, explicit deny, inherited grants, cycles, expiry, MFA, resource scope and internal-resource isolation. Before production: integration tests for every protected route, cross-tenant negative tests, mutation/delegation tests, concurrency and revocation tests, load tests, dependency review, migration/rollback rehearsals, and independent security review. Keep legacy routes unchanged until their replacement checks are verified. Avoid dual authorization paths that allow either model to grant access.

## Remaining work
Persistence and validated adapters; global staff entitlements; authorization middleware; role editor and simulator; audit trail; delegated role management; SSO/SCIM lifecycle; SDK/VedoyScript; service integration and measured performance. No claims of standards certification.
