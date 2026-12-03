# Feedback Analyzer — Design Plan

> Produced per the `frontend-design` skill. Grounded in subject matter, opinionated, non-default.

## Subject matter
**Product:** Feedback Analyzer — a project management SaaS that collects feedback (QR codes, web forms, CSV uploads), runs AI sentiment/aspect analysis, and turns raw comments into Kanban tasks, dashboard stats, and executive reports.

**Audience:** Product managers, team leads, customer-experience analysts.

**Primary job:** Help a user glance at a dashboard, spot the signal (recurring complaints, negative-sentiment clusters), and convert those signals into assigned, prioritized tasks on a Kanban board — all without the interface feeling like another generic SaaS dashboard.

**Design metaphor:** A editor's desk / analyst's workspace — high contrast, editorial, unapologetically dense with information where it matters, quiet where it doesn't. Not a "card kit." Not a "broadsheet."

---

## Color tokens (4 named values)

| Token | Hex | Role |
|-------|-----|------|
| `ink` | `#0B0D17` | Near-black base for text, backgrounds, borders. Not #000 — slightly blue-shifted for depth. |
| `paper` | `#FFFFFF` | Surface white. Used sparingly — most surfaces are ink or a near-ink variant. |
| `signal` | `#10B981` | Emerald — the "good signal" accent: positive sentiment, done tasks, primary actions. |
| `alert` | `#EF4444` | Red — negative sentiment, overdue, destructive actions. |
| `mute` | `#6B7280` | Gray — secondary text, borders, disabled states. |
| `dim` | `#1F2937` | Secondary surface — slightly lighter than ink for card-like separation without borders. |

Rationale: A dark, editorial palette. The single vibrant accent (`signal`) is the memorable element; everything else is disciplined and quiet. Avoids the cream/terracotta default and the near-black/acid-green default.

---

## Type

| Role | Family | Weight | Size | Use |
|------|--------|--------|------|-----|
| Display | `IBM Plex Mono` (monospace) | 700 | 2.5rem / tight tracking | Hero headlines, big KPI numbers — type as visual element, not neutral delivery |
| Body | `Inter` (sans-serif) | 400 | 1rem | Interface copy, tables, long-form text |
| Body bold | `Inter` | 600 | 1rem | Labels, emphasis within sentences |
| Caption | `Inter` | 500 | 0.875rem | Muted secondary info |

Rationale: Monospace display feels analytical, like a terminal or a code editor — appropriate for a product that parses CSVs and runs sentiment analysis. Pair with a clean sans (Inter) for readability. One display + one body family, clearly distinct. No ALL-CAPS labels. No monospace for small data labels (that's a default tell).

Line length: < 80 characters for body text. Serif not used (monospace display is the deliberate choice).

---

## Layout concept

**Asymmetric, editor-desk layout.** A single strong vertical spine (left nav) with a right-hand content area that breaks the grid deliberately: hero/insight full-bleed at top, then a mixed grid of a large "signal" panel (the most important insight) alongside smaller stat panels — not identical cards.

Alignment: Left-aligned throughout. No center-aligned hero. No justified text.

ASCII wireframe (dashboard):

```
┌─────────────┬─────────────────────────────────────────────────────────┐
│  FEEDBACK   │                                                         │
│  ANALYZER   │  NEGATIVE FEEDBACK CLUSTER: "Slow load times"           │
│             │  42 mentions · rising 18% this week                     │
│  ▾ Projects │                                                         │
│  ┌─────┐    │  [Convert to task]   [Dismiss]                          │
│  │ Q3  │    │                                                       │
│  │ Ret │    │ ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ iew │    │  │ Tasks 42 │  │ Sentiment│  │ Response │               │
│  └─────┘    │  │  ●●●○○○ │  │  ⚫⚫⚪⚪⚪ │  │  3.2h    │               │
│             │  └──────────┘  └──────────┘  └──────────┘               │
│  Kanban     │                                                         │
│  ┌─────┐    │  ┌──────────────────────────────────────────────────┐   │
│  │ Todo│    │  │  Recent activity                                 │   │
│  │  12 │    │  │  • Sarah assigned "Fix login" → In Progress      │   │
│  └─────┘    │  │  • CSV upload processed: 142 reviews             │   │
│             │  └──────────────────────────────────────────────────┐   │
│  InProg     │                                                       │
│  ┌─────┐    │                                                       │
│  │  7  │    │                                                       │
│  └─────┘    │                                                       │
│             │                                                       │
└─────────────┴─────────────────────────────────────────────────────────┘
```

Kanban board: status columns as left-aligned vertical strips, task cards as simple blocks (rounded-1px, not pill-shaped), no soft shadows, separation by background tone (`dim` vs `ink`) rather than border-radius + shadow.

---

## Principles

1. **One bold element per page.** On the dashboard, the negative-sentiment insight panel is the memorable thing. Everything around it is quiet.
2. **Type as structure.** The monospace display headline does visual work; don't add borders/dividers just to decorate.
3. **No template chrome.** No ALL-CAPS eyebrows, no middle dots, no `→` on buttons, no monospace data labels, no identical rounded cards with soft shadows.
4. **Motion only on user action.** Kanban drag shows what changed. No fade-and-slide-up on every section.
5. **Errors and emptiness as direction.** Empty states invite action ("Import feedback to begin"); errors explain what happened and how to fix it, no apologies.
6. **Writing:** active voice, sentence case, plain verbs, conversational. "Save changes," not "Submit."

---

## Review against defaults (self-critique)

| Default trait | My choice | Verdict |
|---------------|-----------|---------|
| Warm cream + terracotta | Ink + emerald | Revised — not a default |
| Near-black + acid green | Ink + emerald only | Revised — single accent, not acid |
| Broadsaheet hairline rules | No rules; tone separation | Revised |
| SaaS-card kit (identical rounded cards, soft shadows) | Asymmetric panels, `dim` vs `ink` surfaces | Revised |
| ALL-CAPS eyebrows + middle dots | Sentence case, no separators | Revised |
| Monospace small data labels | Inter for data; mono only for display | Revised |
| Fade-and-slide-up on every section | Motion only on interaction | Revised |

The plan is distinct enough to build. Next: implement tokens in Tailwind + CSS, then build pages.
