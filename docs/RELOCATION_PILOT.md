# Relocation service page and pilot revision

Status: approved for publication by Levi on 2026-12-13. The checks below describe the pre-publication build; live acceptance follows deployment.

## Direction

Levi asked for a credible relocation service at move.hekswerk.com, following the Aura style guide, with the working method expressed through conversation and action. Destinations stay broad. The old eight-hour operator budget is an estimate to retire, not a capacity constraint to preserve under a new name. The pilot tests a working relationship and actual effort over an initial month.

The service authority is the current unsigned offer and agreement under hekswerk-grimoire-mcp-transition/docs/client-operations/. This document records the website revision and migration; it does not replace an executed client agreement.

## Producer and consumer inventory

| Surface                                                                         | Classification             | Treatment                                                                                                                                                                  |
| ------------------------------------------------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 06-free-beta-offer.md                                                           | Migrated authority         | Replace preset hours, meeting lengths, source/question/message quotas and revision/update allowances with agreed priorities, working rhythm and actual effort measurement. |
| 08-free-beta-follow-up-email.md                                                 | Migrated consumer          | Explain the same conversational coordination pilot.                                                                                                                        |
| 09-free-beta-engagement-agreement.md                                            | Migrated unsigned template | Update service description and client participation; retain the privacy, consent, professional-authority and other existing terms. No signed or sent agreement is amended. |
| 07-beta-learning-and-pricing-log.md                                             | Migrated learning record   | Measure conversations, actions, follow-through and effort; counts are observations rather than package limits. Cost illustrations remain historical examples.              |
| OPERATOR-PLAYBOOK.md                                                            | Migrated operator guidance | Refer to the agreed working rhythm rather than a fixed kickoff length.                                                                                                     |
| Historical checklist, retired appendix presets and business-plan cost scenarios | Historical-read-only       | They do not set the present offer. Current client-operations README identifies the active packet.                                                                          |
| Unpublished relocation rate card and referral brief in hekswerk-site/src        | Historical-read-only       | No route renders them. No old prices or package counts are adopted.                                                                                                        |
| workers/move/site/index.html                                                    | Migrated public draft      | Show the method, outputs, pilot, participation, information handling and inquiry route.                                                                                    |
| tests/e2e/move.spec.js                                                          | Migrated verification      | Exercise discovery, pilot details, email inquiry, keyboard use and no-JavaScript reading at desktop and mobile widths.                                                     |

## Review evidence

The Aura PDF was read and its first page visually inspected. Palette tokens match its seven colors; type sizes follow its 40/48, 28/36, 20/28, 16/24 and 14/20 recommendations. Existing locally hosted Outfit and Fraunces are retained. The plan fragment is fictional, not a client result or a screenshot of a household record.

Levi's private move conversations were reviewed for working method only. No private case details or transcript excerpts enter the page or this record. The public account of the move is limited to the already-disclosed Portland-to-Netherlands journey.

Verification completed on the local production build: the full `npm run check` gate passed with 39 unit tests and 107 browser checks, plus three existing viewport-specific skips. Relocation checks exercised the pilot and email-inquiry path, keyboard opening and closing of scope details, expanded accessibility scanning, a 320px overflow check, and native navigation/disclosures with JavaScript disabled. Desktop and 390px mobile screenshots were visually inspected against the Aura guide. The main-site footer link also follows the existing no-referrer link policy.

The revised letter and Appendix A exported to Word and matched the source paragraphs (148 and 27 respectively). Agreement sections 4 onward match the pre-edit copy exactly. The existing Proton publisher recorded a verified upload receipt whose document hashes match these exports; this is a publisher receipt, not a new independent remote readback in this session.

Levi authorized replacing the live page and adding the main-site footer link on 2026-12-13. Deployment uses the existing checked GitHub Actions workflow. The static email link can open a draft in a visitor's configured email app; neither a local browser check nor the link proves inbox delivery.
