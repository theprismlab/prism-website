# Submission Hub

The Submission Hub is where collaborators see the screening schedule, read submission
instructions, fill in a submission form for a screen, and fund their quote. Everything for it
lives in this folder, apart from the routes ([src/router/index.js](../router/index.js)), the
layout ([src/layouts/submissions.vue](../layouts/submissions.vue)) and the API helpers
([src/utils/api.js](../utils/api.js)).

## Key terms

| Term | Meaning | Example |
|---|---|---|
| **Screen type** | A kind of PRISM screen. Matches the keys in [src/utils/assays.js](../utils/assays.js). | `MTS`, `CPS`, `APS`, `EPS`, `AIR` |
| **Screen name** | One specific run of a screen type. | `MTS035` |
| **Current screen** | The screen name the API reports for a type. Forms can only be filled in for this one. | `MTS035` for `MTS` |
| **Submission window** | The period a current screen accepts submissions. The API reports its status: `OPEN`, `CLOSE`, `MAX_CAPACITY`, and so on. | |

## Pages

| Route | Page | What it shows |
|---|---|---|
| `/submission-hub/overview` | [index.vue](index.vue) | Intro, screening schedule table, how-to-participate sidebar |
| `/submission-hub/instructions` | [instructions/index.vue](instructions/index.vue) | Prompt to pick a screen type |
| `/submission-hub/instructions/:screenType/test-agent` | [instructions/test-agent.vue](instructions/test-agent.vue) | The type's test agent instructions PDF |
| `/submission-hub/instructions/:screenType/shipping` | [instructions/shipping.vue](instructions/shipping.vue) | The shipping instructions PDF (same for every type) |
| `/submission-hub/forms` | [forms/index.vue](forms/index.vue) | Prompt to pick a screen type |
| `/submission-hub/forms/:screenType/:screen` | [forms/screen-type.vue](forms/screen-type.vue) | The submission form for one screen |
| `/submission-hub/quote-and-po` | [quote-and-po.vue](quote-and-po.vue) | How to view and fund a quote in the Broad Quote Portal |

Redirects: `/submission-hub` goes to the overview, `/submission-hub/instructions/:screenType`
goes to its `test-agent` page, and any `/submissions/...` path goes to the same path under
`/submission-hub/`.

## Layout and navigation

Every hub route uses the `submissions` layout, which renders:

- **[SubmissionsDrawer.vue](SubmissionsDrawer.vue)**: the main left nav (Overview, Instructions,
  Forms, Quote & PO). It collapses to icons on instructions and forms pages. It remembers the
  last screen type visited (`lastScreenType` in the form progress store), so the Instructions and
  Forms links keep that type even from pages whose URL has none.
- **[instructions/InstructionsSubDrawer.vue](instructions/InstructionsSubDrawer.vue)** (instructions
  pages only): a screen type picker, the outline of each PDF as links, and a "Start Form" button
  when the type's window is open.
- **[forms/FormsSubDrawer.vue](forms/FormsSubDrawer.vue)** (forms pages only): a screen type
  picker, the form's steps with their progress, and a "Back to Instructions" button.

Both sub-drawers use **[SubDrawer.vue](SubDrawer.vue)** (the drawer shell, with a pull-out tab on
small screens) and **[ScreenSelector.vue](ScreenSelector.vue)** (the screen type dropdown).

### Screen type dropdown

`ScreenSelector` lists the types the API returns, in `SCREEN_ORDER`, with any unlisted types
appended. Picking a type:

- on an instructions page, swaps the type in the URL and keeps the same page;
- on a forms page, goes to `/submission-hub/forms/:type/:currentScreen`.

On forms pages each option also shows the type's current screen name and its window status
(teal OPEN, orange MAX CAPACITY, red CLOSED).

A type shows as selected when:

- on an instructions page, the API knows the type;
- on a forms page, the URL's `:screen` is the type's current screen. This holds even when its
  window is closed, because the page itself shows the closed message.

## Screen status

### Where it comes from

One API call, `getSubmissionScreenInfo()` → `GET prism_screens/submission-screen-info`, returns
an object keyed by screen type. Each entry holds the type's current screen and its window status:

```js
{
  MTS: { name: 'MTS035', status: 'OPEN', message: '...' },
  EPS: { name: 'EPS010', status: 'CLOSE', message: '...' },
  ...
}
```

Some types come back with a `_SEQ` suffix (`MTS_SEQ`); the store keeps them under the plain type
(`MTS`).

### The store: [screen-status-store.js](screen-status-store.js)

`useScreenStatusStore()` holds that response and answers questions about it.

| Member | Returns |
|---|---|
| `load(apiUrl)` | Fetches the screen info once. Every caller gets the same request, so each component calls it on mount without causing extra requests. |
| `types` | The API response, keyed by uppercase type. |
| `loaded`, `error` | Whether the fetch finished, and the error message if it failed. |
| `screenFor(type)` | The type's record `{ name, status, message, ... }`, or `null`. Case-insensitive. |
| `typeRouteState(type)` | For pages with only `:screenType`: is it a known type? |
| `screenRouteState(screenName, type)` | For pages with `:screenType/:screen`: is it the type's current screen, and is its window `OPEN`? |

The two route checks return `{ state, message }`, where `state` is one of:

| `state` | When | `message` |
|---|---|---|
| `'loading'` | The fetch hasn't finished. | `null` |
| `'valid'` | The check passes. | `null` |
| `'invalid'` | Unknown type, wrong screen name, closed window, or the fetch failed. | Text to show the user. For a closed window this is the API's own message. |

A failed fetch isn't retried. Both checks then return `'invalid'` with a message asking the user
to refresh the page.

### Gating pages: [ScreenGate.vue](ScreenGate.vue)

Pages for a specific screen wrap their content in `<screen-gate>`. It shows an error alert when
the route check is `'invalid'`, otherwise it renders the page.

```vue
<!-- instructions: check the type only; render the page while loading -->
<screen-gate :screen-type="screenType" optimistic> ... </screen-gate>

<!-- forms: check the type and screen; show a spinner while loading -->
<screen-gate :screen-type="screenType" :screen-name="screenName"> ... </screen-gate>
```

### Where "open" is used

| Place | Rule |
|---|---|
| Form page and Forms steps drawer | Shown only when `screenRouteState` is `'valid'` (the steps also show while loading). |
| Schedule table | A screen name links to its form when `screenRouteState` is `'valid'`, and the row's status shows "Window Open". |
| "Start Form" button | Shown when the type's `status` is `OPEN`. |
| Dropdown labels | Show the API's `status` for each type. |

## Screening schedule

The schedule table on the overview page is **[ScheduleTable.vue](ScheduleTable.vue)**. Its rows
come from **[schedule.js](schedule.js)**, which is edited by hand.

```js
export const SCHEDULE = [
  {
    screens: [
      { screen_type: 'MTS', screen_name: 'MTS036' },
      { screen_type: 'CPS', screen_name: 'CPS018' },
    ],
    submission_window: 'June',
    status: 'SCHEDULED',
  },
];
```

- `screens`: one or more screens that share a submission window, shown in one row.
- `submission_window`: shown exactly as written.
- `status`: one of the statuses below.

| `status` | Chip |
|---|---|
| `SCHEDULED` | grey "Scheduled" |
| `IN-PROGRESS` | yellow "In Progress" |
| `DATA_DELIVERED` | blue "Data Delivered" |

**Never set `OPEN` in `schedule.js`.** A row shows "Window Open" only when the API reports one
of its screens as the current, open screen. That overrides the row's `status`, and each open
screen's name becomes a link to its form. When the window closes, the row goes back to its
written `status`.

The Timepoint column is filled in from each screen type's `time_point` in
[src/utils/assays.js](../utils/assays.js).

## Instructions

The instruction pages embed PDFs from `public/pdfs/instructions/`. Their paths are in `PDF_PATHS`
in **[instructions/pdf-outline.js](instructions/pdf-outline.js)**: one test agent PDF per screen
type, plus one shipping PDF.

`loadPdfOutline(url)` reads a PDF's bookmarks with pdf.js (worker at `public/pdf.worker.min.js`)
and turns them into a nested outline. The sub-drawer lists that outline as links with a
`?dest=<slug>` query, and the page adds the matching `#nameddest=...` (or `#page=...`) to the
iframe's URL, so the PDF viewer jumps to that section. Outlines are cached per URL; a failed load
returns an empty outline and is retried on the next call.

The section links come from the PDF's bookmarks. A PDF without bookmarks shows no section links,
only the page itself.

## Submission form

### The page: [forms/screen-type.vue](forms/screen-type.vue)

The form is a set of expansion panels, one per step, inside a `ScreenGate`. The steps are listed
in `FORM_STEPS` in [store.js](store.js):

1. Collaborator
2. Institution
3. Test Agent
4. Acknowledgements
5. Review & Submit

### Step schemas

Each step has a component in [forms/steps/](forms/steps/) (`CollaboratorStep.vue`, ...) for the
inputs, and a schema file (`collaboratorSchema.js`, ...) with no Vue code. Every schema exports:

| Function | Purpose |
|---|---|
| `getInitialData(screenType)` | The step's empty form data. |
| `validate(data, screenType)` | An object of field errors; empty when the step is valid. |
| `getSummary(data)` | `[{ label, value }]` rows for the Review step. |

[forms/steps/registry.js](forms/steps/registry.js) collects them into `STEP_REGISTRY`, keyed by
step id. Shared validators (`required`, `validEmail`, ...) are in
[forms/steps/validationHelpers.js](forms/steps/validationHelpers.js).

The Test Agent step has different columns and rules per screen type, defined in
`SCREEN_DEFINITIONS` and `SCREEN_CONFIG` in
[forms/steps/testAgentSchema.js](forms/steps/testAgentSchema.js). CPS also has a second table for
combinations. [forms/steps/TEST_AGENT_SCHEMA.md](forms/steps/TEST_AGENT_SCHEMA.md) documents each
screen's fields and rules.

The Institution step loads its list of institutions from the API (`getCollaboratorList()`). The
Acknowledgements step's text can include `{screenType}`, which is replaced with the type (used
to link to that type's instructions).

### Progress and validation: [store.js](store.js)

`useFormProgressStore()` keeps each form's data and progress, keyed by **screen name**, so a new
screen of the same type starts with a blank form. It's held in memory only: reloading the page
clears it.

- Every change to the form re-runs each step's `validate`. A valid step is marked complete; a
  step that becomes invalid is unmarked.
- Steps unlock in order: a step can be opened only if every step before it is complete.
- A step's errors show only after the user clicks its Continue button.
- The Review step is complete when every other step is valid and the user ticks the
  confirmation box.

### Submitting

[forms/steps/ReviewStep.vue](forms/steps/ReviewStep.vue) shows a summary of every step and the
Submit button. On submit:

1. `parseFormDataForApi(formData, screenType, screenName)` in
   [forms/steps/parseApiPayload.js](forms/steps/parseApiPayload.js) builds the request body.
2. `postSubmission()` sends it to `POST mts_compound_submissions/createSubmission`.
3. A dialog shows success, or the API's error message.
4. After a success, closing the dialog clears that screen's form and goes to the overview page.

For local testing, `getTestData(screenType)` in [forms/testFixtures.js](forms/testFixtures.js)
returns sample data for every step. `screen-type.vue` has a commented-out "Fill test data"
button that uses it.

## Quote and PO

[quote-and-po.vue](quote-and-po.vue) is a static page explaining how academic and non-profit
collaborators view, approve and fund their quote in the Broad Quote Portal. It makes no API
calls.

## API calls

All calls are in [src/utils/api.js](../utils/api.js) and take `import.meta.env.VITE_API_URL` as
their first argument. Each request first fetches a temporary API key and sends it as the
`user_key` header.

| Function | Endpoint | Used by |
|---|---|---|
| `getSubmissionScreenInfo` | `GET prism_screens/submission-screen-info` | Screen status store |
| `getCollaboratorList` | `GET mts_institutions` | Institution step |
| `postSubmission` | `POST mts_compound_submissions/createSubmission` | Review step |

## Common tasks

**Update the schedule.** Edit `SCHEDULE` in [schedule.js](schedule.js). Leave out `OPEN`; it
comes from the API.

**Replace an instructions PDF.** Add the new file to `public/pdfs/instructions/` and update its
path in `PDF_PATHS` in [instructions/pdf-outline.js](instructions/pdf-outline.js).

**Add a screen type.**

1. The API needs to return it from `submission-screen-info`. It then appears in the dropdown
   automatically.
2. Add it to `SCREEN_ORDER` in [ScreenSelector.vue](ScreenSelector.vue) to place it in the
   dropdown.
3. Add it to `ASSAYS` in [src/utils/assays.js](../utils/assays.js) (timepoint and overview
   sidebar).
4. Add its test agent PDF to `PDF_PATHS.TEST_AGENT`.
5. Add its columns and rules to `SCREEN_DEFINITIONS` and `SCREEN_CONFIG` in
   [forms/steps/testAgentSchema.js](forms/steps/testAgentSchema.js), and document them in
   [TEST_AGENT_SCHEMA.md](forms/steps/TEST_AGENT_SCHEMA.md).

**Add a form step.**

1. Write a schema file exporting `getInitialData`, `validate` and `getSummary`.
2. Write a step component that takes `data` and `errors` props.
3. Add it to `STEP_REGISTRY`, to `FORM_STEPS` in [store.js](store.js), and to the panel list in
   [forms/screen-type.vue](forms/screen-type.vue).
4. Add its fields to the request body in
   [forms/steps/parseApiPayload.js](forms/steps/parseApiPayload.js).

## Files

```
submissions/
├── index.vue                  Overview page
├── ScheduleTable.vue          Schedule table (overview)
├── schedule.js                Schedule rows, edited by hand
├── quote-and-po.vue           Quote & PO page
├── screen-status-store.js     Current screens and window status from the API
├── ScreenGate.vue             Shows an alert or the page, based on screen status
├── ScreenSelector.vue         Screen type dropdown
├── SubmissionsDrawer.vue      Main hub nav
├── SubDrawer.vue              Shell for the instructions/forms drawers
├── store.js                   Form steps, form data and progress
├── instructions/
│   ├── index.vue              "Pick a screen" page
│   ├── test-agent.vue         Test agent instructions PDF
│   ├── shipping.vue           Shipping instructions PDF
│   ├── InstructionsSubDrawer.vue
│   └── pdf-outline.js         PDF paths and outline reader
└── forms/
    ├── index.vue              "Pick a screen" page
    ├── screen-type.vue        The submission form
    ├── FormsSubDrawer.vue
    ├── testFixtures.js        Sample data for testing
    └── steps/
        ├── registry.js        STEP_REGISTRY
        ├── *Step.vue          One component per step
        ├── *Schema.js         One schema per step
        ├── TestAgentTable.vue Table input used by the Test Agent step
        ├── validationHelpers.js
        ├── parseApiPayload.js Builds the submission request body
        └── TEST_AGENT_SCHEMA.md
```
