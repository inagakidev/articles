# Branch naming

Every change reaches `main` through a pull request from a short-lived branch. Never push work directly to `main`.

## Prefixes

The prefix matches the commit type in [CONTRIBUTING](../../CONTRIBUTING.md#tipos):

| Prefix                 | Use for                                | Commit type            |
| ---------------------- | -------------------------------------- | ---------------------- |
| `feat/<slug>`          | New features                           | `feat`                 |
| `fix/<slug>`           | Bug fixes                              | `fix`                  |
| `refactor/<slug>`      | Code changes without behavior changes  | `refactor`             |
| `docs/<slug>`          | Documentation only                     | `docs`                 |
| `chore/<slug>`         | Maintenance, dependencies, tooling, CI | `chore`, `build`, `ci` |
| `story/<issue>-<slug>` | Work driven by an open GitHub issue    | fits the work          |

- `<slug>` is lowercase kebab-case and says what changes: `feat/capa-do-perfil`, `fix/marquee-gap`.
- `story/` carries the issue number: `story/142-comment-threads`.
- One branch, one subject. Unrelated changes go in separate branches.

## Base branch and CI

- `main` is the only base branch. There are no release lines (`1.x`) or long-lived integration branches.
- CI (`.github/workflows/tests.yml`) runs on every pull request and on every push to `main`. It checks formatting, lint, types, the frontend and backend test suites, the build and every commit message.
- Before pushing, run `composer ci:check` locally.

## After the merge

Delete the branch on GitHub (the "Delete branch" button) or with `git push origin --delete <branch>`.
