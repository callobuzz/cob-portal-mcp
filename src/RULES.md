# Rule book: client (the whole MCP server)

<!-- Small form (pb-one-path toolbox/RULES.small.template.md). This repo is a thin client: it stores nothing and owns no
table. Each tool calls ONE portal route. The portal owns every business rule; the rules below are the rules of the
client itself, plus the rows that say where the portal holds a rule this client only describes. -->

Owner: `src/`. Tables: none. Level: mapped. Last checked: 2026-11-24.
Sources: `CLAUDE.md` (the one safety rule, rules for every change), the portal's `/api/v1/openapi.json`, the portal code
named in each row. The code shows what IS; the portal is the truth for every business rule.

## Facts (one home each)

| fact                                                                                | home                                                                                                                              | readers                                                                                    |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| The portal address, the key, the timeout                                            | process env `COB_PORTAL_URL`, `COB_PORTAL_KEY`, `COB_PORTAL_TIMEOUT_MS`                                                           | `loadConfig` in `src/core.ts` only                                                         |
| The tools a key may use                                                             | the key's scopes from `GET /api/v1/me` (portal)                                                                                   | `visibleTools` in `src/tools.ts`                                                           |
| The version                                                                         | TWO homes today: `package.json` version and `VERSION` in `src/core.ts` (finding F5)                                               | the User-Agent, the server info                                                            |
| The accepted plan values (device, system, browser, reference kinds, the https rule) | the portal: `planToComposition` (`portal/src/lib/work/engine/checks.ts`), `planRefs` (`portal/src/lib/work/engine/references.ts`) | the portal plan import; `src/prompt.ts` and `src/tools.ts` repeat them as guide words only |

## Actions

| id       | action                                                 | owner function                         | entrances                                                                                | moves                                                                           | events |
| -------- | ------------------------------------------------------ | -------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------ |
| A-MCP-01 | Run one tool call: one portal route, the result mapped | `src/server.ts` createServer           | `src/cli.ts` (stdio start); `src/index.ts` (library export)                              | -                                                                               | -      |
| A-MCP-02 | Send a test plan as a check list draft                 | `src/tools.ts` readPlan                | the tool `draft_checklist` through `src/server.ts`                                       | - (the portal makes a draft; a person approves)                                 | -      |
| A-MCP-03 | Read the task schema and preview drafts                | `src/tools.ts` (pass-through handlers) | the tools `get_task_schema`, `list_block_kinds`, `preview_tasks` through `src/server.ts` | - (nothing is saved)                                                            | -      |
| A-MCP-04 | Read the report of a task                              | `src/tools.ts` (pass-through handler)  | the tool `get_task_report` through `src/server.ts` (scope `checks:read`)                 | - (read only; the portal signs links of the task's own work files only, WP-X20) | -      |

## Rules (always true, whoever calls)

| id       | rule                                                                                                                                                                                               | actions  | enforced at                                                                                                                                                                   | proof                                                                                                                 |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| R-MCP-01 | The server only reads, comments and drafts. No tool approves, applies, undoes, assigns, pays or sends mail.                                                                                        | A-MCP-01 | owner: the portal key rules (`portal/src/lib/api/scopes.ts`, a key never sends mail, approves, assigns or pays); here no tool names such a route                              | test: "has no tool that approves, applies or undoes" (`src/server.test.ts`); no test title holds the id yet           |
| R-MCP-02 | A tool exists only when the key holds its scope.                                                                                                                                                   | A-MCP-01 | owner: `visibleTools` (`src/tools.ts`); the portal refuses again on its side                                                                                                  | test: "hides the tools of a scope the key lacks", "maps every tool to the documented scope"                           |
| R-MCP-03 | The key never reaches output, logs, errors or a URL; it goes only as a Bearer header over https (plain http only to this computer).                                                                | A-MCP-01 | owner: `PortalClient` and `loadConfig` (`src/core.ts`)                                                                                                                        | test: "sends the key only as a bearer header", "never puts the key in an error text", "sends the key over https only" |
| R-MCP-04 | The client never checks a plan value itself. It sends the plan as given; the portal checks device, system, browser and references and answers each problem with its path (`areas[i].cases[j]...`). | A-MCP-02 | owner: the portal `planToComposition` and `planRefs`                                                                                                                          | test: "sends a plan object, and parses a plan sent as text"                                                           |
| R-MCP-05 | A plan case asks for a device, a system or a browser only by its fields `device`, `system`, `browser`; the portal never reads the case title for a device.                                         | A-MCP-02 | owner: the portal `planTarget` (`portal/src/lib/work/engine/checks.ts`); here only the prompt words                                                                           | test: the portal's plan import tests; here "explains the plan format and the rules" checks the words only             |
| R-MCP-06 | The client names no block kind; it reads the list from the portal (`GET /api/v1/work/schema`) at run time and passes the portal's answers through (portal WP-X22).                                 | A-MCP-03 | owner: the portal `taskSchema` and `previewDrafts`; here the handlers of `get_task_schema`, `list_block_kinds`, `preview_tasks` and the lean step's `blocks` as plain records | test: "WP-X22 ..." cases in `src/server.test.ts`                                                                      |

## Cases

| action   | case                                               | expected                                                | proof                                                                            |
| -------- | -------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------- |
| A-MCP-01 | the key lacks the scope                            | the tool is not offered                                 | test: "hides the tools of a scope the key lacks"                                 |
| A-MCP-01 | second press                                       | each POST has a new Idempotency-Key; the portal decides | test: "sends a new Idempotency-Key with each POST"                               |
| A-MCP-01 | the portal answers a web page or is down           | a plain error, no key in it                             | test: "refuses a web page in place of API data", "reports an unreachable portal" |
| A-MCP-02 | plan text that is not JSON                         | refused before any call                                 | test: "reports plan text that is not JSON without calling the portal"            |
| A-MCP-02 | a bad value (device, system, browser, a reference) | the portal's error with its path, passed on as given    | test: "passes code, message and each details path to the agent"                  |
| A-MCP-02 | undo                                               | - (a draft waits for a person; nothing to undo here)    | -                                                                                |

## Changelog

- 2026-11-24: first book (set up). The plan fields `system`, `browser` and `references` added to the prompt and the
  `draft_checklist` text (0.12.0); R-MCP-04 and R-MCP-05 say the portal is their one home.
- 2026-11-25: 0.13.0 (TB-07): R-MCP-06 and A-MCP-03, the tools `get_task_schema`, `list_block_kinds`, `preview_tasks`
  read the block list from the portal; the lean step takes `blocks` and `require`; `list_actions`, `get_action` (AT-09).
- 2026-11-25: 0.13.0: estimateMinutes, screenshot true or false and the path words in the prompt and the tool text (NF-16).
- 2026-11-25: 0.13.0: the plan prompt and `draft_checklist` name doneWhen (NF-18); a plan brief waits for the time cap decision.
- 2026-11-25: 0.13.0 (TB-12): A-MCP-04, `get_task_report` replaces `get_check_results`; the portal plan owner names
  `planToComposition` and `planTarget` (TB-11); the prompt and `draft_checklist` send a plan as a draft task and point to
  `get_task_schema` for anything beyond a plain list of checks.
