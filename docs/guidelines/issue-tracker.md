# Issue tracker: GitHub Issues

Issues live on GitHub Issues in `inagakidev/articles`. The repository is **public**: anything written in an issue is visible to everyone. Never put credentials, personal data or internal hostnames in one.

## What goes where

| Kind of work                    | Where it lives                                 |
| ------------------------------- | ---------------------------------------------- |
| What the product must do        | `RF-xxx` in [REQUIREMENTS](../REQUIREMENTS.md) |
| Technical and product decisions | `Dxxx` in [DECISIONS](../DECISIONS.md)         |
| Bugs, tasks and slices of work  | GitHub Issues                                  |
| Code review                     | Pull requests                                  |

An issue never replaces a requirement or a decision. When an issue changes what the product must do, update REQUIREMENTS or DECISIONS first, then link them from the issue.

Pull requests are not a triage surface: the triage queue is GitHub Issues only. Issues and pull requests share one number space; write references as `inagakidev/articles#42` so it is clear which one you mean.

## Writing an issue

- **Title:** `<type>(<scope>): <description>`, the same format as commits in [CONTRIBUTING](../../CONTRIBUTING.md), description in Portuguese. Example: `fix(comments): impede resposta além do terceiro nível`.
- **Body:** the problem or goal, the expected behavior, the related `RF-xxx`/`Dxxx`, and for bugs the steps to reproduce.
- **Labels:** one triage label, one `type:`, at least one `mod:` and, when it is ready to implement, one `difficulty:` ([labels](labels.md)).

## Commands

The REST API works in every environment, including agent sessions:

```bash
# Create
gh api repos/inagakidev/articles/issues -f title="fix(comments): ..." -F body=@body.md \
  -f "labels[]=needs-triage" -f "labels[]=type:fix" -f "labels[]=mod:interactions"

# Read one, with the thread (the resolution usually lives in the comments)
gh api repos/inagakidev/articles/issues/42
gh api repos/inagakidev/articles/issues/42/comments

# List open issues waiting for triage
gh api "repos/inagakidev/articles/issues?state=open&labels=needs-triage&per_page=100"

# Comment, label, close
gh api repos/inagakidev/articles/issues/42/comments -F body=@comment.md
gh api repos/inagakidev/articles/issues/42/labels -f "labels[]=ready-for-agent"
gh api -X PATCH repos/inagakidev/articles/issues/42 -f state=closed -f state_reason=completed
```

Locally, `gh issue create`, `gh issue view 42 --comments` and `gh issue edit` do the same.

## Conventions

- Opening and commenting on issues is part of normal work.
- Ask before bulk operations, and before closing or deleting issues someone else opened.
- When a PR resolves an issue, say so in the PR description (`Closes inagakidev/articles#42`).
