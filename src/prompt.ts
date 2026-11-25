/** The text of the plan_growth_work prompt: how to send a main task with its sub-tasks as one draft batch. */
export function growthPlanPrompt(goal: string, category: string): string {
	return `Plan a piece of business work for the Call O Buzz portal, then send it as one batch of draft tasks.

Goal: ${goal || "(the goal the user names, for example: win long-term US clients as an agency)"}
Category: ${category || "Marketing and business growth"} (call list_categories and use one of those names exactly)

## How the portal holds a plan

- A main task is one result, for example "Proof assets". Its sub-tasks are the pieces a person can do alone, for example
  "Write three case studies".
- The admin approves the batch in the portal. The main tasks usually go to the admin, and the admin gives each sub-task to
  an employee later. Your key never assigns, approves, pays or sends mail.
- Before you plan, call list_tasks with category set to read what already exists, so you add to it and do not repeat it.
- Read the library first when the user asks for a kind of work (a test run, a post, a call list): call list_templates with
  library true. When a ready template fits, draft the task with its templateKey and the inputs it asks for, instead of
  writing the steps again.

## The batch

Call draft_tasks with:

\`\`\`json
{
  "title": "Win long-term US clients: next steps",
  "tasks": [
    {
      "ref": "proof",
      "title": "2. Proof assets",
      "category": "Marketing and business growth",
      "notes": "What this main task is for, in two or three plain sentences.",
      "doneWhen": ["Three case studies, three short videos and the page for US companies are live."]
    },
    {
      "ref": "case-studies",
      "parentRef": "proof",
      "title": "Write three case studies",
      "brief": {
        "why": "A US buyer trusts real work before a first call.",
        "handIn": "Links to the three case studies with screenshots."
      },
      "doneWhen": ["Each case study has the problem, what we built, the result and three screenshots."],
      "steps": [
        { "key": "read", "title": "Read the brief and the notes it links", "minutes": 5, "needs": [] },
        { "key": "facts", "title": "Collect the facts and screenshots", "why": "Numbers make a case study real.",
          "how": "1. Write the problem in the client's words.\\n2. Note the numbers: time saved, users, launch date.\\nTip: hide every real person's data.",
          "minutes": 60, "needs": ["read"] },
        { "key": "write", "title": "Write the three case studies", "minutes": 120, "needs": ["facts"] },
        { "key": "self", "title": "Check your work against Done when", "minutes": 5, "needs": ["write"], "selfCheck": true }
      ]
    },
    {
      "parentRef": "proof",
      "title": "Make the page for US companies",
      "needsRefs": ["case-studies"],
      "notes": "Build the page once the case studies are ready.",
      "steps": [{ "title": "Write the words", "minutes": 60 }, { "title": "Build the page", "minutes": 90 }]
    }
  ]
}
\`\`\`

Rules for the batch:
1. Each main task has a ref. Each sub-task names it in parentRef and comes after it in the list.
2. A sub-task takes its main task's category, so set category on the main task only.
3. Use parentId instead of parentRef only to add a sub-task under a task that already exists (an id from list_tasks).
4. Keep it inside the portal limit of drafts in one batch. Split a big plan into more batches.
5. Give every sub-task a brief (why it matters, what to hand in) and steps. Each step has a title, a how with numbered
   lines and the planned minutes. Steps run in order; needs: [] lets a step run any time.
6. A step that needs more than plain steps (answers the person fills, files, a check before Step done) holds blocks.
   If a task needs more than plain steps, call get_task_schema first and use only the block kinds it lists, in the shape
   of their examples. Hand-in rules of a step go in its require list. Then call preview_tasks until it has no problem,
   then draft_tasks.
7. A task that must wait for another names it: needsRefs with the other draft's ref, or needsIds with an existing task id.
   Never make two tasks wait for each other.

## Writing rules

1. Write in plain Indian English a new employee can follow. Short sentences. No em dashes, no jargon.
2. Put one result in each task. A title starts with a verb for a sub-task ("Research", "Write", "Set up").
3. In the brief, say why the task matters and what to hand in, such as a sheet of 30 named companies with a reason for
   each. In each step's how, say exactly what to do, where, and one tip.
4. Make each doneWhen line something a reviewer can check: a count, a link, a file, a date. Never "done well".
5. Keep numbers (counts, prices, per-week targets) as starting values the admin can change.

## After you send

The portal answers with batch_id. The drafts wait on the admin's drafts page. If the portal lists problems, each has a
path such as drafts[3].parentRef or drafts[2].body.steps[3].needs: fix those and send the whole batch again. Use get_draft to see what was approved.`;
}

/** The text of the write_test_plan prompt: the plan JSON format and the rules for writing it. */
export function testPlanPrompt(subject: string): string {
	return `Write a test plan for a person to run by hand, then send it to the portal as a draft task.

Subject: ${subject || "(the product or feature the user names)"}

## The plan JSON format

\`\`\`json
{
  "project": "Name of the product",
  "doneWhen": ["All high priority checks have a result.", "Every failed check has a screenshot."],
  "areas": [
    {
      "id": "A01",
      "name": "Area name",
      "summary": "One line about the area.",
      "cases": [
        {
          "id": "A01-01",
          "title": "Short name of the test",
          "priority": "high",
          "device": "laptop",
          "system": "Windows",
          "browser": "Edge",
          "url": "/login",
          "preconditions": "You are signed out.",
          "steps": ["Open the sign-in page.", "Click the Sign in button."],
          "expected": "The page shows the message \\"Enter your email\\" under the email box.",
          "screenshot": true,
          "estimateMinutes": 10,
          "references": [
            { "kind": "image", "label": "Sign-in page design", "url": "https://example.com/designs/sign-in.png", "note": "Match the spacing under the email box." },
            { "kind": "figma", "label": "Sign-in frame in Figma", "url": "https://www.figma.com/design/AbC123/Portal?node-id=1-2" }
          ]
        }
      ]
    }
  ]
}
\`\`\`

Fields of a case:
- id: unique, letters, digits, dash. Use the area id, a dash and a number.
- title: a short name.
- priority: high, medium or low.
- device: phone, tablet, laptop or both. Default both.
- system: iOS, iPadOS, Android, macOS, Windows or Linux. Optional. Only when the test needs that exact system on a real
  device. It must run on the device: iOS on a phone, iPadOS on a tablet, Android on a phone or tablet, the others on a laptop.
- browser: Chrome, Edge, Firefox, Safari or Samsung Internet. Optional. Only when the test needs that exact browser.
- url: the real page path where the test starts. Optional.
- preconditions: what must be true before step 1. Optional.
- steps: a list of strings. Each string is one action.
- expected: what the tester must see when the steps are done.
- url, preconditions, expected: text. A value that is not text is refused with its path.
- screenshot: true or false. true when the tester must attach a screenshot as proof even on a pass. Any other value is refused with its path.
- estimateMinutes: whole minutes the test should take on one device. Optional. Use a number, 0 or more. The portal shows it as the plan's time.
- references: what the tester opens beside the page, such as a design to match. Optional. See below.

## Done when
doneWhen is an optional list of lines that say when the tester may hand in (at most 20 lines, each up to 300 letters).
The portal shows them on the task and in its report. Do not send a brief in the plan yet: it is refused ("brief: not used yet").

The portal reads the need of a case only from device, system and browser. It never reads the title for it. Never put a
device, system or browser name in a case title to ask for it; use these fields. A title like "Edge cases" asks for nothing.

## When a plan is not enough

This format is for a plain list of checks that a person runs on devices. For anything else, do not bend this format:
a list to run per aisle, per client or per page, forms, proof rules, instructions, AI help prompts or inputs.
Call the get_task_schema tool first. It lists every block, option and saved part the portal has now.
Then write a composition and send it with draft_tasks. Call preview_tasks first to see every problem with its path.

## References

Each reference is { "kind", "label", "url", "note" }. label is required, note is one optional line for the tester.
- kind: image, figma, link, file or html.
- image: a picture the check shows, such as a design export. url is required and must start with https://. The link must
  open without a sign-in, because the check shows it as a picture. An http link or a file path is refused.
- figma and link: a web link. A link that ends in .png, .jpg, .jpeg, .webp, .gif or .svg also shows as a picture, so it
  must start with https:// too.
- A plan names a reference by its web link only. A file path from your computer is never taken.
If a reference is wrong, the portal names it by its path, such as areas[0].cases[2].references[1].url.

## Writing rules

1. Write in plain, simple English that a junior tester can follow. Short sentences. No jargon.
2. Use the real page paths and the real button and link labels from the product. Do not guess a label. If you do not know it, read the product first.
3. Put one idea in each step. One action per step.
4. Make the expected result exact: the text, the page, the colour or the count the tester must see. Do not write "works" or "looks fine".
5. Give each case its own id and keep the ids unique.
6. Group cases into areas by part of the product.

## Send it

Call the draft_checklist tool with the plan. If the portal lists problems, each has a path. Fix those and send the whole plan again.
Each problem names its place, such as areas[1].cases[0].screenshot. Fix every one and send the whole plan again.
The plan does not become a task at once. It waits as a draft until a person approves it in the portal.`;
}

/** The text of the change_portal prompt: how to ask for a change, read first, draft one set, a person approves. */
export function changePortalPrompt(what: string): string {
	return `Change the Call O Buzz portal set-up for a person, by drafting a change set that the person approves in the portal.

Change wanted: ${what || "(what the person asked for, in their own words)"}

## The flow

1. Read first. Call list_change_areas to see the areas and the shape of each change. Then call the read_* tools for the
   areas you touch (read_settings, read_job_roles, read_people, read_rounds, read_leave_types, read_leave_policies, read_offers, read_offer_templates, read_holidays, read_shifts,
   read_checkin_places, read_templates_full, read_access_roles, read_access_presets, read_person_access, read_access_holders, read_employment_types, read_reimburse_kinds, read_reimburse_courses, read_resources). Never guess an id, a setting key or a current value.
   Reimbursements: draft kinds (admin key only) in reimburse_kinds and courses in reimburse_courses. Requests and payments are never drafted.
2. Draft one set for each topic. Call draft_changes with a title, a reason and the items. Each item has an area, a kind,
   a target (the id or setting key, none for a create), the new value in after, and its own reason.
   For a person (area people), send one item for each part, so the reviewer can approve each part alone: the designation,
   the grade, the department, the manager, the probation end, the notice period, the work mode, and each role's duties.
   A new or removed job role goes in ONE item together with that role's duties. The portal refuses two items that change
   the same part.
3. Nothing changes yet. The portal answers with a set_id and the plain lines of each change. Show the person those lines
   as the portal returned them. Do not rewrite them.
4. Tell the person to open Changes to review in the portal and approve or reject each item there.
5. Later, call get_change_set to say what happened. Use withdraw_change_set if the person changes their mind before they review.

## Rules

- You never approve, apply or undo a change. Only a person does that in the portal.
- Money (pay, advances, wallets, invoices), the admin account and executive roles are refused. Tell the person to change
  those in the portal itself. Some settings groups are blocked by the admin for the same reason.
- If the portal answers with problems, each has a path. Fix those items and send the set again.
- If it says "This part of the portal cannot be changed by draft yet.", say so. Do not look for another way.
- Write the reasons in plain, short sentences.`;
}
