# ADR-006: External Product Integration Boundary

> **Normative language: Chinese.**
>
> [中文主规范](./006-external-product-integration-boundary.md)

**Status:** Accepted

**Date:** 2026-07-24

**Decision owners:** Repository maintainers

## Context

The enterprise RAG assistant and Sales Agent are stable, independently deployed products. The website needs experience entry points without coupling product lifecycles, credentials, business data, and error models into the content platform.

## Decision

Both products retain independent repositories, deployments, and data boundaries. The website integrates through versioned APIs and website-owned adapters.

An adapter MUST define:

- Stable website request and response models.
- Server-side credential boundaries.
- Explicit timeout and cancellation behavior.
- Response validation and structured error mapping.
- Success, empty, unavailable, and fallback UI.
- Redacted logs and minimum Analytics data.

A controlled embed is allowed only when an API cannot provide the validated experience and the embed passes security, privacy, responsive, and accessibility review. It is not the default.

## Decision Drivers

- Both products already provide independent services.
- Independent deployment prevents website releases from affecting product availability.
- Adapters isolate external contract changes.
- Server boundaries protect credentials and internal errors.
- Fallbacks preserve core content when external services fail.

## Considered Options

1. **Copy product source into the website:** Breaks independent lifecycles and expands repository scope.
2. **Default iframe:** Fast but difficult to align with style, responsiveness, accessibility, and security policy.
3. **Browser calls product API directly:** Simple but risks credentials and internal contracts.
4. **Server adapter with versioned API (accepted):** Preserves independence and creates a stable website boundary.

## Consequences

### Positive Consequences

- Products and website deploy and upgrade independently.
- External contract changes are concentrated in adapters.
- The website provides consistent errors and fallbacks.

### Negative Consequences and Costs

- API versions and adapter tests require maintenance.
- Local development needs success, timeout, and failure simulations.
- The website may not reproduce the complete product experience.

## Validation

- Browser bundles contain no server-side credentials.
- Success, timeout, invalid-response, and unavailable paths have tests.
- External responses are validated before reaching page models.
- Engineering, Research, and static Product content remain available when products fail.

## Revisit Triggers

- A product provides an official, secure, accessible embed SDK.
- API integration cannot deliver a validated core user experience.
- Product ownership or deployment boundaries change materially.

## Related Decisions

- [ADR-003: Repository Evolution Strategy](./003-repository-evolution-strategy.en.md)
- [ADR-005: Content Model](./005-content-model.en.md)
- [Architecture Blueprint](../architecture/blueprint.en.md)
