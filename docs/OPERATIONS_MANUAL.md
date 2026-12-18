# Operations manual

## Ownership and access
The workbook owner administers private Forms and triggers. Staff members should only have the access necessary for their roles. This demo uses synthetic IDs; real student ID formats, lawful consent, retention and access policy need organizational approval before production. Never place real participant data in a public GitHub repository.

## Source sheets
Raw tables start at B5 (headers), B6 (records). Keep all fields as plain text except feedback ratings; ISO timestamps use UTC, e.g. 2027-01-12T14:00:00Z. Use a stable unique source record ID, one row per submission. Never paste formulas from external exports.
- Registration: Record ID, Submitted (ISO), Student ID (STU-0001 format), Institution (Memorial University / College of the North Atlantic / Other), Consent (Yes / No), Source.
- Attendance: Record ID, Submitted (ISO), Student ID, Event ID (EVT-001), Status (Attended / Registered / No show), Source.
- Events: Event ID, Event title, Event date (YYYY-MM-DD), Category.
- Feedback: Feedback ID, Submitted (ISO), Event ID, Rating (1–5), Raw feedback, Approved excerpt, Review state (Pending / Approved).

## Import sources
| Source | How to map | Important safeguard |
|---|---|---|
| Google Forms | Apps Script writes rows automatically | Use restricted demo forms; self-reported attendance is not independently verified. |
| Zoom attendance export | Use authorized ID crosswalk; map meeting to event ID; set status Attended only for verified attendance | Do not use name matching as proof; flag unmatched records. |
| Eventbrite | Map order/check-in reference, authorized ID and event ID; use check-in as attendance evidence | A ticket registration alone is Registered, not Attended. |
| Manual | Map to standard headers, source Manual | Verify source and consent. |

For imports, normalize time zones to UTC, preserve original export privately, use stable source-prefixed record identifiers and paste values only. Do not share source exports with AI. Refresh using CampusFlow menu. Correct exceptions in the source via a documented change or staff-approved correction; log changes separately. Rebuild derived sheets, never edit them directly.

## Metrics
Participants = first valid consented registration per normalized student ID. Visits = one valid Attended record per known student-event pair. Reached = at least one visit. Coverage = reached / participants. Event share = attendees / total registered cohort, not event capacity or attendance rate among registrants. Feedback mean uses all valid deduplicated numeric ratings, including pending comments; it does not imply program effectiveness. Duplicate counts include conflicting registration rows. Non-attended records are retained and flagged for reporting review, not counted as visits.

## Weekly routine
1. Sync responses, then verify new raw rows.
2. Import approved platform exports; refresh.
3. Review exceptions and resolve source errors. Check attendance counts against platform totals.
4. Anonymize feedback excerpts; mark Approved only when reviewed. Run refresh.
5. Use the safe prompt and template library; record staff review of every AI claim.
6. Review draft communications; send from authorized program channels, manually.
7. Export aggregate statistics only for reporting. Keep raw data restricted.

## Maintenance
Maintain one owner for triggers; review Apps Script Executions after errors. Sync all responses to recover missed triggers; response IDs make sync idempotent. Update event choices after catalogue changes. Store a backup before changing headers or code. A partial form setup requires owner review rather than automatic recreation. If replacing an owner, transfer resources and recreate installable triggers under the new authorized owner. This small-cohort demo rebuilds derived rows on each submission; benchmark or batch processing for larger volumes. No production data retention policy, audit log, cross-platform API or delivery integration is implemented.
