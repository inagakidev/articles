# Labels

The labels below exist on GitHub. Create a missing one before using it, and keep this file and GitHub in sync:

```bash
gh api repos/inagakidev/articles/labels -f name="mod:<module>" -f color="c2e0c6" -f description="<short description>"
```

## Triage

| Label             | Meaning                                  |
| ----------------- | ---------------------------------------- |
| `needs-triage`    | A maintainer needs to evaluate the issue |
| `needs-info`      | Waiting on the reporter for more details |
| `ready-for-agent` | Fully specified, ready for an AFK agent  |
| `ready-for-human` | Needs a human to implement               |
| `wontfix`         | Will not be actioned                     |

Every new issue starts with `needs-triage`. Triage replaces it with `needs-info`, `ready-for-agent`, `ready-for-human` or `wontfix`.

## Type

The commit types of [CONTRIBUTING](../../CONTRIBUTING.md#tipos), plus `prd`:

| Label           | Meaning                             |
| --------------- | ----------------------------------- |
| `type:feat`     | New feature                         |
| `type:fix`      | Bug fix                             |
| `type:refactor` | Code change without behavior change |
| `type:perf`     | Performance improvement             |
| `type:test`     | Tests only                          |
| `type:docs`     | Documentation only                  |
| `type:style`    | Formatting only                     |
| `type:build`    | Dependencies, build and packaging   |
| `type:ci`       | Continuous integration              |
| `type:chore`    | Maintenance that fits no other type |
| `type:revert`   | Reverts an earlier change           |
| `type:prd`      | Product requirements document       |

## Module

One per module in `app/Domain` ([module architecture](module-architecture.md)). Tag every module the issue touches. Frontend-only work takes the module of the feature it belongs to.

| Label               | Module          |
| ------------------- | --------------- |
| `mod:accounts`      | `Accounts`      |
| `mod:articles`      | `Articles`      |
| `mod:media`         | `Media`         |
| `mod:taxonomy`      | `Taxonomy`      |
| `mod:moderation`    | `Moderation`    |
| `mod:interactions`  | `Interactions`  |
| `mod:reports`       | `Reports`       |
| `mod:notifications` | `Notifications` |
| `mod:audit`         | `Audit`         |
| `mod:search`        | `Search`        |
| `mod:privacy`       | `Privacy`       |
| `mod:shared`        | `Shared`        |

Module labels and commit scopes are different things: the label says which module owns the code; the scope in the title says which area of the product changes (`comments`, `profile`, `theme`).

## Difficulty

Every issue ready to implement gets one.

| Label                | Estimate  | Typical work                            |
| -------------------- | --------- | --------------------------------------- |
| `difficulty:trivial` | < 1 day   | Deletion, config, scripts               |
| `difficulty:easy`    | 1–2 days  | One action or model, well-defined scope |
| `difficulty:medium`  | 3–5 days  | Several files, UI, moderate complexity  |
| `difficulty:hard`    | 1–2 weeks | Cross-module, complex logic             |
| `difficulty:epic`    | 2+ weeks  | New system or major refactor            |
