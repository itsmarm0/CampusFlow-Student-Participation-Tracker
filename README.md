# CampusFlow | AI-Assisted Student Participation Tracker

A portfolio-scale digital operations system for student-focused programs. Built to demonstrate data reconciliation, Google Workspace automation, reporting, and responsible generative AI use. All data is fictional; this is an independent project, not an IENL system.

![Dashboard preview](examples/CampusFlow_Dashboard.png)

## What it does

- Collects registration, self-reported attendance, and anonymous feedback via three Google Forms.
- Consolidates standardized Forms, Zoom and Eventbrite records in Google Sheets. Zoom/Eventbrite import is a manual CSV mapping workflow, not a live platform integration.
- Normalizes student IDs, validates events and consent, detects duplicates and conflicting records, and preserves raw rows.
- Refreshes a participant directory, unique attendance visits, exceptions report, event metrics and dashboard.
- Builds a privacy-gated prompt from staff-approved anonymized feedback excerpts; includes a sample AI-generated summary for human review.
- Generates draft-only participation check-ins and includes reusable communication templates.

## Demo results

| Metric | Result |
|---|---:|
| Valid unique registered participants | 24 |
| Participants with at least one attendance | 22 (91.7%) |
| Deduplicated attendance visits | 76 |
| Events | 6 |
| Duplicate/conflicting records | 4 |
| Total exceptions | 10 |
| Valid feedback ratings | 13 |
| Mean rating | 4.23 / 5 |
| Approved excerpts for AI review | 12 |
| Draft check-ins | 2 |

All figures are calculated from the synthetic inputs, not program impact evidence.

## Architecture

```mermaid
flowchart LR
  A[Registration form] --> D[Raw source sheets]
  B[Attendance form] --> D
  C[Feedback form] --> D
  X[Mapped Zoom / Eventbrite CSV] --> D
  D --> E[Apps Script validation and reconciliation]
  E --> F[Participants and unique visits]
  E --> G[Exceptions for staff review]
  F --> H[Reporting dashboard]
  F --> I[Draft check-ins]
  D --> J[Staff privacy review]
  J --> K[Approved excerpts only]
  K --> L[AI prompt]
  L --> M[Human-reviewed summary]
```

## Try it locally

Requires Node.js 18+; no third-party packages, credentials or API costs.

```bash
npm test
npm run demo
```

Open `Student_Participation_Tracker.xlsx` in Excel or Google Sheets to inspect the demonstration. The Excel file is a precomputed demo; regenerating derived rows after editing inputs requires the Apps Script. Existing dashboard formulas use rows 6–1000 until the Google refresh expands them.

## Activate the Google Forms workflow

1. Upload the supplied workbook to Google Drive and open it as a **native Google Sheet** (File → Save as Google Sheets if necessary).
2. Open Extensions → Apps Script. Put `apps-script/Core.gs` and `apps-script/Code.gs` into two separate script files. Save both. `DemoData.gs` is just a reproducible reference fixture and is not required.
3. From the script editor, run `setupForms` as the spreadsheet owner. Review and authorize permissions for creating Forms, reading responses and updating the bound Sheet. It creates three unpublished demo forms and installable submission triggers.
4. Reload the tracker; the CampusFlow menu appears. Open Forms tab and review the private edit URLs. Publish the forms to a restricted test audience only if ready. Verify each form's settings and ensure real names/emails are not collected.
5. Submit a fictional ID such as STU-0099 with institution and consent in Registration. Submit an event attendance response for the same ID. Confirm registered count increases from 24 to 25, reach 22 to 23, visits 76 to 77. Submit attendance again: visits must remain 77; exceptions increase. Submit fictional feedback: it stays Pending and is excluded from AI until reviewed.
6. Run CampusFlow → Sync all form responses to recover missed submissions; rerun it to verify no duplicate source rows. Update form event choices after modifying Events. For manual imports, use the header mapping in the operations manual.
7. Review AI Review and copy its prompt only after anonymization. Use an approved AI tool, check every cited excerpt, and save the reviewed report separately. No AI API connection or automatic email delivery is included.

**Deployment status:** Node reconciliation and prompt tests pass; workbook/dashboard formulas were calculated against the demo. Native Forms, Apps Script authorization and triggers must be activated and smoke-tested by the owner; they were not executed in Google's runtime. See [deployment checklist](docs/DEPLOYMENT_CHECKLIST.md).

## Project files

- `apps-script/Core.gs`: testable reconciliation and prompt builder.
- `apps-script/Code.gs`: forms, triggers, synchronization, dashboard refresh and menu.
- `data/`: fictional input CSV/JSON; `tools/generate-demo.cjs`: deterministic generator.
- `tests/`: Node test suite, with GitHub Actions configuration.
- `examples/`: results, approved excerpts, prompt, sample AI summary and dashboard preview.
- `docs/`: operations manual, responsible AI and communications templates.

References: [Apps Script Forms service](https://developers.google.com/apps-script/reference/forms/form-app), [installable triggers](https://developers.google.com/apps-script/guides/triggers/installable), [event objects](https://developers.google.com/apps-script/guides/triggers/events).
