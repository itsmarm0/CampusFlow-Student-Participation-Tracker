
# CampusFlow

**AI-Assisted Student Participation Tracker**

CampusFlow is a student engagement and reporting system that simplifies participant registration, attendance tracking, feedback analysis, and administrative reporting.

Built with Google Workspace, JavaScript, and Google Apps Script, it brings participant data into a centralized workflow, automates repetitive administrative tasks, and supports AI-assisted feedback analysis with human oversight.

![CampusFlow Dashboard](examples/CampusFlow_Dashboard.png)

## Features

- **Participant management:** Centralized registration and participant records collected through Google Forms.
- **Attendance tracking:** Consolidates attendance records from Google Forms and manually imported Zoom and Eventbrite CSV files.
- **Data validation:** Normalizes student IDs, validates event records and consent, identifies duplicates, and flags conflicting entries.
- **Automated reporting:** Generates participant directories, attendance summaries, event metrics, and interactive dashboards.
- **Exception management:** Flags inconsistent or invalid records for staff review while preserving original source data.
- **AI-assisted feedback analysis:** Generates structured prompts using approved, anonymized feedback for qualitative analysis.
- **Communication support:** Generates draft participation check-ins and provides reusable communication templates.

## Tech Stack

| Technology | Purpose |
|---|---|
| JavaScript | Data processing and validation |
| Google Apps Script | Workflow automation and synchronization |
| Google Sheets | Data management, reporting, and dashboards |
| Google Forms | Registration, attendance, and feedback collection |
| Node.js | Local development and testing |
| GitHub Actions | Continuous integration |
| CSV / JSON | Data exchange and synthetic datasets |
| Generative AI | Human-reviewed feedback analysis |
| Mermaid | Architecture documentation |

## System Architecture

CampusFlow separates data collection, processing, reporting, and AI-assisted analysis into distinct workflows.

```mermaid
flowchart LR
    A[Registration Form] --> D[Raw Source Data]
    B[Attendance Form] --> D
    C[Feedback Form] --> D
    X[Zoom / Eventbrite CSV] --> D

    D --> E[Validation and Reconciliation]

    E --> F[Participant and Attendance Records]
    E --> G[Exceptions Report]

    F --> H[Reporting Dashboard]
    F --> I[Draft Communications]

    D --> J[Privacy Review]
    J --> K[Approved Feedback]
    K --> L[AI Prompt]
    L --> M[Human-Reviewed Summary]
```

The processing layer validates and reconciles incoming records before updating the reporting dashboard. Feedback follows a separate review process to ensure only approved, anonymized content is included in AI-generated prompts.

## Demo Results

The repository includes a reproducible synthetic dataset covering six student engagement events.

| Metric | Result |
|---|---:|
| Registered participants | 24 |
| Unique participants reached | 22 |
| Participation rate | 91.7% |
| Attendance visits | 76 |
| Events | 6 |
| Duplicate or conflicting records | 4 |
| Total flagged exceptions | 10 |
| Valid feedback ratings | 13 |
| Average feedback rating | 4.23 / 5 |
| Approved feedback excerpts | 12 |
| Draft participation check-ins | 2 |

All results are calculated from fictional data and do not represent actual student participation or program outcomes.

## Getting Started

### Prerequisites

- Node.js 18 or later
- Git
- A Google account for optional Google Workspace deployment

Local testing does not require external packages, API keys, or paid services.

### Installation

Clone this repository and navigate to the project directory.

Run the test suite:

```bash
npm test
```

Generate the demonstration dataset and outputs:

```bash
npm run demo
```

### Explore the Dashboard

Open `Student_Participation_Tracker.xlsx` in Microsoft Excel or Google Sheets to explore the precomputed demonstration.

The workbook includes participant records, attendance summaries, feedback analysis, exception reports, and dashboard visualizations.

The Excel version contains precomputed results. Automatic reconciliation and dashboard refresh require the Google Apps Script workflow. Existing dashboard formulas cover rows 6–1000 until expanded by the Google refresh process.

## Google Workspace Deployment

To enable live form submissions and automated spreadsheet updates:

1. Upload `Student_Participation_Tracker.xlsx` to Google Drive.
2. Convert the workbook to a native Google Sheet using **File > Save as Google Sheets**.
3. Navigate to **Extensions > Apps Script**.
4. Add `apps-script/Core.gs` and `apps-script/Code.gs` as separate script files.
5. Run the `setupForms` function and authorize the required Google Workspace permissions.
6. Reload the spreadsheet to access the CampusFlow menu.
7. Review the generated forms and their settings before publishing them to a restricted test audience.

The setup creates three unpublished Google Forms for registration, attendance, and feedback, along with installable submission triggers.

`DemoData.gs` is provided as a reproducible reference fixture and is not required for deployment.

### Workflow Verification

Use fictional records to verify the deployment:

| Test | Expected Result |
|---|---|
| Register `STU-0099` | Registered participants increase to 25 |
| Submit attendance for `STU-0099` | Unique participants increase to 23; visits increase to 77 |
| Submit duplicate attendance | Visits remain at 77; an exception is recorded |
| Submit new feedback | Feedback remains pending review |
| Repeat response synchronization | No duplicate source records are created |

Use **CampusFlow > Sync all form responses** to recover missed submissions. Update form event choices whenever the Events sheet changes.

For detailed configuration, CSV mapping, and troubleshooting instructions, see the documentation in `docs/`.

## AI-Assisted Feedback Analysis

CampusFlow uses generative AI to support qualitative feedback analysis without removing human oversight.

The workflow consists of five stages:

1. Collect anonymous participant feedback.
2. Review and anonymize feedback excerpts.
3. Approve eligible excerpts for analysis.
4. Generate a structured prompt for an approved AI tool.
5. Review and validate the generated summary before use.

The repository includes an example prompt and a sample AI-generated feedback summary.

CampusFlow does not send data directly to an AI service. Prompt submission, output verification, and final reporting remain under staff control.

## Data Privacy and Responsible AI

CampusFlow follows a privacy-conscious approach to student data management.

- All demonstration data is synthetic.
- Original source records are preserved for traceability.
- Invalid and conflicting records are flagged rather than silently removed.
- Unapproved feedback is excluded from AI prompts.
- AI-generated summaries require human verification.
- Participation check-ins are generated as drafts and are never sent automatically.
- No external AI API credentials are required.

The system is intended for demonstration and controlled testing. Additional privacy, security, and institutional compliance reviews would be required before production use.

## Project Structure

```text
.
├── apps-script/
│   ├── Core.gs
│   ├── Code.gs
│   └── DemoData.gs
├── data/
├── docs/
├── examples/
├── tests/
├── tools/
│   └── generate-demo.cjs
├── .github/
│   └── workflows/
├── Student_Participation_Tracker.xlsx
└── README.md
```

| Directory | Description |
|---|---|
| `apps-script/` | Core processing logic and Google Workspace automation |
| `data/` | Synthetic CSV and JSON datasets |
| `docs/` | Deployment, operations, responsible AI, and communication documentation |
| `examples/` | Sample outputs, dashboard preview, AI prompts, and reports |
| `tests/` | Automated tests for reconciliation and prompt generation |
| `tools/` | Reproducible demo generation utilities |
| `.github/` | Continuous integration configuration |

## Testing

Run the automated test suite with:

```bash
npm test
```

The test suite covers core reconciliation and AI prompt generation logic.

GitHub Actions configuration is included to support continuous integration.

## Project Status

The local reconciliation and prompt generation tests have passed, and the workbook dashboard has been calculated against the synthetic dataset.

Google Forms creation, authorization, and submission triggers require deployment and verification in the spreadsheet owner's Google Workspace environment.

### Current Limitations

- Zoom and Eventbrite records require manual CSV import.
- AI analysis uses a manual prompt submission and review workflow.
- Email communications are draft-only.
- Google Workspace deployment has not yet been verified in Google's runtime.

See the [Deployment Checklist](docs/DEPLOYMENT_CHECKLIST.md) for verification steps.

## Potential Improvements

- Direct Zoom and Eventbrite API integrations
- Role-based access control
- Automated reporting exports
- Historical participation and engagement analytics
- Configurable event and program management
- Secure AI integration with approval controls

## Documentation

Additional resources are available in the `docs/` directory, including:

- Deployment checklist
- Operations manual
- Responsible AI guidelines
- Communication templates

## References

- [Google Apps Script Forms Service](https://developers.google.com/apps-script/reference/forms/form-app)
- [Installable Triggers](https://developers.google.com/apps-script/guides/triggers/installable)
- [Apps Script Event Objects](https://developers.google.com/apps-script/guides/triggers/events)
