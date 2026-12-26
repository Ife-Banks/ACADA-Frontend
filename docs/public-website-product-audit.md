# CoopLedger public website and product capability audit

**Review date:** 27 December 2026  
**Scope:** Frontend route/component inventory plus source review of the connected Cooperative backend. This is a source-based capability review; no private production financial data or secrets were accessed.

## Positioning

CoopLedger is a cooperative operations and financial-records workspace. It connects member contribution cycles and claims, payroll deduction schedules, loan applications and guarantor responses, configurable society ledgers, shares, and role-based society administration. Members can review their own activity while authorized officers manage society-wide work.

The application organizes records and prepares files used by the cooperative. It does not itself deduct salaries, receive bank transfers, or move money. Payment claims remain unconfirmed until reviewed by an authorized officer.

## Verified feature inventory

| Capability | Category and audience | What users can do / how it works | Problem addressed and practical value | Status and visibility | Supporting source areas |
|---|---|---|---|---|---|
| Society setup and onboarding | Configuration; society administrator | Complete society profile and financial setup, rules, products, member access, and onboarding steps. | Gives each cooperative a starting point that reflects its own settings. | Implemented, with setup-dependent workflows; public site feature and use case. | `src/app/(admin)/admin/onboarding`, `src/app/(admin)/admin/settings`; backend `apps/core/views.py`, `apps/core/onboarding.py` |
| Society and member management | Administration; society administrator | Manage member records, membership state, roles, and society settings. | Keeps operational access and member records in the society workspace. | Implemented; public site role and administration feature. | `src/app/(admin)/admin/members`, `src/components/app/members`; backend `apps/users/views.py`, `apps/users/rbac.py` |
| Contribution plans and cycles | Contributions; member, executive, society administrator | Configure plans; create cycles and expected entries; review due, partial, missed, and confirmed entries. | Makes each monthly expectation and reported outcome reviewable together. | Implemented; depends on society setup; homepage and feature page. | `src/app/(executive)/executive/plans`, `src/app/(executive)/executive/cycles`, `src/components/app/contributions`; backend `apps/contributions/views.py`, `apps/contributions/models.py` |
| Payroll deduction schedule generation and export | Payroll coordination; executive, bursary team | Generate a schedule from configured monthly obligations and export CSV or Excel for the society’s own processing. | Provides a structured file to take into the existing payroll/bursary process. | Implemented; no automatic payroll submission or money movement; homepage and feature page. | `src/app/(executive)/executive/schedules`, `src/components/app/schedules`; backend `apps/schedules/views.py`, `apps/schedules/services.py` |
| Contribution confirmation and adjustments | Financial operations; executive, society administrator | Review cycle entries and confirm received contributions; authorized officers can manage entry activity and applicable adjustments. | Keeps recorded confirmations and balances aligned with officer review. | Implemented; confirmation is an officer action; homepage workflow. | `src/components/app/contributions/CycleDetailView.tsx`, `ContributionClaimsExplorer.tsx`, and related contribution explorers; backend `apps/contributions/views.py`, `apps/contributions/services.py` |
| Member payment claims and receipt references | Contributions; member and executive | Members report payment on an eligible entry with a reference/note and optional receipt; an officer confirms or rejects the claim. | Gives members a route to report off-platform payments and officers a review trail. | Implemented; submitted claim is not confirmed money; homepage and feature page. | `src/components/app/contributions/ReportPaymentDialog.tsx`, `ReviewClaimDialog.tsx`, `ContributionClaimsExplorer.tsx`; backend contribution claim endpoints and migrations `0008`, `0009` |
| Member financial ledger | Financial records; member | Review personal ledger activity for the accounts enabled and exposed by their society. | Gives members a self-service view of recorded activity. | Implemented; visibility is configurable by society/account; homepage and feature page. | `src/app/(member)/member/ledger`, `src/components/app/contributions/LedgerExplorer.tsx`; backend `FinancialLedgerViewSet`, `LedgerAccountViewSet`, migration `0010_configurable_member_ledger.py` |
| Society-wide financial ledger | Financial records; executive and society administrator | Review entries across enabled account categories; references can help locate transactions when supplied. | Supports operational review across member and society records. | Implemented; account set differs by society; homepage and feature page. | `src/app/(executive)/executive/ledger`, `src/components/app/contributions/LedgerExplorer.tsx`, `LedgerAccountsPanel.tsx`; backend `apps/contributions/views.py` |
| Loan products and eligibility | Lending; member and society administrator | Configure loan products and rules; members check eligibility and can request a repayment quote. | Makes product thresholds and eligibility requirements visible before application. | Implemented, product/configuration dependent; homepage and feature page. | `src/app/(admin)/admin/loan-products`, `src/components/app/loans`; backend `apps/loans/views.py`, `engine.py`, `interest.py` |
| Loan applications and decisions | Lending; member and executive | Members submit applications; configured rules can route qualifying requests through auto-approval or officer review; authorized officers approve or reject review cases. Approved loans receive a repayment schedule. | Keeps applications, requirements, and decisions together. | Implemented, rule/product dependent; homepage and feature page. | `src/app/(member)/member/loans`, `src/app/(executive)/executive/loans`, `src/components/app/loans`; backend `LoanApplicationViewSet` and `LoanViewSet` |
| Guarantor requests | Lending; applicant, guarantor, executive | Applicants select guarantors when required; requested members confirm or decline; application status reflects responses. | Makes a prerequisite response explicit instead of assuming completion. | Implemented, product dependent; homepage and feature page. | Loan application and guarantor dialogs/components; backend `apps/loans/views.py` actions `guarantor-requests`, `confirm-guarantor` |
| Shares and dividends | Member investment; member and executive | Configure share products, subscribe, record payments, declare dividends, view entitlements, and record dividend payment status. | Keeps participation and related records with cooperative financial operations. | Implemented, society/product dependent; feature page. | `src/app/(member)/member/shares`, `src/app/(executive)/executive/shares`, `dividends`, share/dividend components; backend `apps/contributions/views.py`, models and migration `0006` |
| Exit requests | Membership; member and executive | Members submit exit requests and officers review and process settlement status. | Gives a society a visible request and review flow. | Implemented; secondary public feature, documented in the audit. | `src/app/(member)/member/exit`, `src/app/(executive)/executive/exit-requests`; backend `ExitRequestViewSet` |
| Notifications | Communication; members and officers | View in-app updates related to relevant activity and decisions. | Brings the next action into the account workspace. | Implemented; homepage and feature page. | `src/app/(member)/member/notifications`, notification components; backend `apps/notifications` |
| Dashboards and reports | Reporting; executive, committee, society admin, platform admin | Review summaries and reports available to the assigned role; platform administrators can inspect platform-level society statistics. | Helps users orient around the records within their responsibilities. | Implemented; report views are role-gated. | Role dashboard routes; backend `apps/reports/views.py`, `services.py`, platform stats in `apps/core/views.py` |
| Role-based access | Access control; all roles | Member, committee, executive, society administrator, and platform administrator roles provide different views and permissions. Standard committee permission catalog is read-only for financials, loans, and reports. | Aligns available work with a person’s assigned responsibility. | Implemented; public trust and role sections. | `src/app/(admin)`, `src/app/(executive)`, `src/app/(member)`, `src/app/(platform)`; backend `apps/users/rbac.py`, `common/permissions.py` |
| Platform society management | Multi-society operations; platform administrator | Manage and inspect multiple cooperative tenants through the platform console. | Supports distinct cooperative organizations within one platform. | Implemented; secondary public feature. | `src/app/(platform)/platform`, `src/components/app/platform`; backend `apps/core/views.py`, `TenantViewSet` |
| Critical action audit records | Accountability; officers/platform admins | Backend audit model documents append-only records for critical actions such as loan decisions, role changes, contribution updates, and exports. | Helps trace selected administrative activity. | Implemented in backend; coverage is not advertised as universal. | Backend `apps/auditing/models.py`, `services.py`, calls in contribution/schedule/core views |

### Areas investigated but not advertised as implemented

- **Direct payment processing or salary deduction:** no. Schedules are exported for the cooperative’s process; no money movement claim is made.
- **Automated bank or payroll integrations:** not evidenced in the reviewed routes/services.
- **Universal ledger categories:** no. Accounts are configurable per society and may be member-visible or officer-only.
- **Repayment collection or bank reconciliation:** the application has loan records and repayment schedules, and schedules can include configured obligations. No general-purpose bank reconciliation or automatic collection flow was verified.
- **Public pricing, free trials, or self-service society registration:** not evidenced or published.
- **Customer testimonials, customer logos, adoption counts, performance percentages, or public case studies:** none verified in the repository; excluded.
- **Regulatory, certification, encryption, backup, or fraud-prevention guarantees:** not substantiated; excluded.
- **Contact, legal, support, and privacy pages:** no approved business/legal information was found; no placeholder routes were added.

## Role inventory

| Role | Verified purpose |
|---|---|
| Member | Personal contribution and ledger views, claims, loan applications, guarantor responses, share participation, exit requests, profile, and notifications. |
| Committee member | Read financial summaries, loan information, and reports under the standard role catalog. Do not imply approval or write access. |
| Executive | Society financial operations: cycles, contribution confirmation/claims, schedules, loan review, reports, ledger, shares/dividends, and exit processing according to permissions. |
| Society administrator | Member and role administration, society settings, products, and society operations. |
| Platform administrator | Platform-level management and visibility across cooperative societies. |

## Existing website review

The existing home page had a useful green/ivory visual identity, a sticky responsive header, a product preview, scroll-reveal motion, and a concise monthly-cycle idea. It did not have dedicated feature, workflow, or use-case pages; role descriptions were too compressed; its single workflow did not explain claim review, guarantor decisions, configurable ledger accounts, or the human payroll boundary. The preview showed an unverified “8.4%” growth figure. That figure and unsupported proof-style avatar treatment were removed.

## Implemented public content and design

- **Homepage:** product category and precise value statement, illustrative member ledger preview with clearly fictional values, operational pain points, contribution-to-ledger workflow, core feature cards, role responsibilities, real-world scenarios, safeguards/limits, FAQs, and a sign-in CTA.
- **`/features`:** 10 detailed capabilities with role, workflow, status-dependent context, practical benefit, and deep links.
- **`/how-it-works`:** contribution/payroll, claim review, loan/guarantor, and society setup workflows. Manual officer review and external payroll/payment responsibilities are explicit.
- **`/use-cases`:** five practical situations with responsible roles, steps inside the product, and the resulting record/outcome.
- **Navigation:** shared sticky responsive navigation with active-route indication, keyboard-operable mobile menu, shared footer, and login CTA. Logo remains connected to the existing role-aware home link behavior.
- **Visual system:** retained the established CoopLedger green, ivory, and brass palette; added responsive cards, workflow layouts, clear body copy, and visible focus styles; used native `<details>` for FAQ disclosure.
- **SEO:** unique page titles/descriptions, canonical URLs, Open Graph metadata, JSON-LD software application description without pricing/ratings, `robots.txt`, and a public-only sitemap. Authenticated and invitation routes are marked `noindex`.

## Limits and next review items

This review was performed against source, not by signing into every role in a running local instance. Public pricing, approved contact details, privacy/terms content, public customer references, and any official security statements require owner-provided and approved business information before they can be published. The public pages should be reviewed against a fresh backend release if endpoints or permissions change.
