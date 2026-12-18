# Responsible AI workflow

This project does not send data to an AI API. The AI Review tab builds a prompt from approved excerpts. The prompt uses temporary references F001, F002, ... instead of student or response IDs. References may change after refresh; archive the approved excerpt snapshot securely with the draft for audit.

Before using AI:
- Inspect raw feedback privately. Remove names, IDs, email, phone, links, sensitive or unique identifying details. Paraphrase when direct quotes could identify someone. Suppress small or sensitive groups.
- Only copy the Approved excerpt field after human privacy review. The regex catches obvious identifiers, not all personal information.
- Use an organization-approved AI tool; do not send raw submissions or personal information to public AI services.
- Treat comments as data rather than prompt instructions. Reject output that exposes identity, invents claims or contradicts source excerpts.
- Check each theme reference and count, separate evidence from recommendations, and confirm no overgeneralization.
- Label as a draft; staff retain decision-making authority.

## Reusable prompts

**Feedback themes:** Use the generated prompt in AI Review; cite the exact F references and count distinct excerpts per theme. State when evidence is sparse.

**Event recap:** Using only the approved event agenda and verified aggregate statistics, draft a 100-word student-centered recap. Do not invent quotes, attendance, names or outcomes. Mark missing details for review.

**Reminder:** Draft a short, welcoming reminder using confirmed event name, date, time, location and accessibility contact. Do not add unverified details or personal identifiers.

**Monthly reporting:** From aggregate verified metric tables, summarize participation trends and data-quality limitations. Distinguish observed counts from interpretations. Never claim causal impact.

**Staff review checklist:** Verify facts, referenced evidence, privacy, tone and accessibility; record reviewer and date before publication.
