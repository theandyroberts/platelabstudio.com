# Plate Lab license review · December 27, 2026

**Internal decision brief.** Review the [license on staging](https://staging.platelabstudio.com/license) or its [three-page PDF](https://staging.platelabstudio.com/api/license). The site presents customer-facing terms. Publication on staging does not indicate legal approval.

## What changed

The November text left the scope of series use, defect remedies, cancellation charges and responsibility for claims open. The new version gives each a concrete rule. It separates private evaluation from production rights and ties custom output to the stage assigned to each clip. The parties approve a written order incorporating a specific version. Checkout now records explicit agreement to the license. Confirmation of the commercial order and permission to use the footage are separate.

| Issue | [Driving Plates](https://www.drivingplates.com/terms-of-service) | [Igelkott Plates](https://www.igelkottplates.com/pages/terms-of-use) | Plate Lab recommendation |
| --- | --- | --- | --- |
| Permission to use | Separate internal comps and production use. Keeps watermarks on previews. | Professional buyers pay before delivery. | Allow private planning with Lab renders. Require written confirmation and agreed payment conditions for production. |
| Scope | One named production, all media, perpetual use. | Worldwide project rights, one season, related publicity and whole-project transfers. | Cover one production or season, related versions, cutdowns and promotion. Include an entire ad campaign only when named. |
| Vendors and reuse | Restricts resale and standalone backgrounds. | Permits project vendors, requires cleanup and restricts model development. | Allow stage and post vendors. Keep secure project archives. Require written restrictions on training with both source plates and derived work throughout the vendor chain. |
| Delivery | 90-day defect warranty. | 30-day defect reporting and a five-business-day replacement commitment. | Provide 30 days to download and report defects. Correct or replace at no charge, with a refund option if correction takes unreasonably long. |
| Claims | Customer indemnity, a fixed supplier liability ceiling and California dispute provisions. | Swedish law, immediate breach termination and specified damages. | Divide defense by cause, cap exposure by order value and allow 15 days to cure. Preserve lawfully completed, fully paid productions. |

The license distinguishes distribution of the finished work from rights to reuse the underlying asset. See [17 USC § 106](https://www.law.cornell.edu/uscode/text/17/106) and [§ 202](https://www.law.cornell.edu/uscode/text/17/202) for US copyright background. The proposed business terms above are commercial choices.

## Decisions before live use

1. **Business affairs.** Confirm the legal supplier, licensee and signing authority. Include legal names, notice addresses, governing law and forum in the written confirmation. Counsel should address any mandatory consumer protections, local tax obligations and conflicts with studio purchasing terms.
2. **Production and sales.** Approve season-wide and campaign scope, treatment of archive copies, no required screen credit, successor transfers, nonexclusive rights and AI limits. Verify authority from contributors for custom renders and identify any releases and exclusions by plate.
3. **Operations.** Confirm the 30-day file window and defect policy, correction turnaround, cancellation costs, refund process and storage capacity. Specify each stage, plate ID, frame range, frame rate, color pipeline and delivery deadline. A requested shoot date alone does not guarantee delivery.
4. **Counsel and insurance.** Review the duty to defend, order-fee cap including defense costs, carve-outs, consequential loss exclusion and post-termination rights in sections 12–14. A fee-based ceiling could be low for a production facing a copyright claim. Compare it with E&O coverage and studio requirements.
5. **Order administration.** Attach the exact license PDF and agreed exceptions to each confirmation. Record both parties’ written approvals and payment conditions before licensing use. Retain the signed package separately from the checkout record. The public PDF always serves the latest version.

The web page, on-page checkout terms and PDF draw from `web/lib/checkout/license.ts`. The order stores the accepted terms and the database records the version, account and time of acceptance in the order and audit log. Earlier requests have no acceptance time. The prior [November discussion text](./footage-license-discussion-draft.md) remains available for historical requests.
