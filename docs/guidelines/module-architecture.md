# Module architecture

The backend is one Laravel application organized by domain module. The full description, with the dependency graph, is in [ARCHITECTURE §3](../ARCHITECTURE.md#3-backend); this guideline is the short form for day-to-day work. The decision is recorded in [DECISIONS](../DECISIONS.md) (stack, §3.1).

There is no package-per-module setup: one `composer.json`, one service container, one test suite.

## Where code lives

```
app/
├── Models/                  Eloquent models, shared by every module
├── Domain/<Module>/         Business rules and use cases of one module
│   ├── Actions/             One business operation per class
│   ├── Queries/             Reads with more than one caller
│   ├── Rules/               Pure business rules, testable without the database
│   ├── Enums/               States and types (string-backed enums)
│   ├── Events/              Domain facts ("VersionApproved")
│   ├── Listeners/           Reactions to events, registered in AppServiceProvider
│   └── Exceptions/          Business-rule refusals
├── Http/
│   ├── Controllers/<Area>/  Coordinate request and response, no business rules
│   ├── Requests/<Area>/     Input validation
│   ├── Resources/<Area>/    What each model sends to the frontend
│   └── Middleware/
├── Policies/                Authorization, one per model
├── Support/<Integration>/   External libraries and services, isolated
└── Jobs/ Notifications/ Mail/ Console/ Providers/   Laravel conventions
```

Create only the folders a module needs. `Search` has only `Queries/`; `Shared` has only `Enums/`.

## Modules

| Module          | Owns                                                                   |
| --------------- | ---------------------------------------------------------------------- |
| `Accounts`      | Sign-up, username, verification, security, profile, policies, deletion |
| `Articles`      | Articles, versions, states, drafts, submission and withdrawal, trash   |
| `Media`         | Images: upload, processing, references and cleanup                     |
| `Taxonomy`      | Categories and tags                                                    |
| `Moderation`    | Queue, approval, rejection, unpublishing, penalties and appeals        |
| `Interactions`  | Comments, likes and favorites                                          |
| `Reports`       | Reports                                                                |
| `Notifications` | In-app notifications and email choices                                 |
| `Audit`         | Append-only audit log                                                  |
| `Search`        | Search and filters, on top of the single visibility rule of `Articles` |
| `Privacy`       | Personal data requests (LGPD)                                          |
| `Shared`        | Values used by more than one module, with no rules of their own        |

The namespace is `App\Domain\<Module>`. Keep this table, the one in ARCHITECTURE §3.1 and the `mod:` labels in [labels](labels.md) in sync.

## Dependency rules

- A module uses another only through its `Actions` and `Queries`, never its internals.
- Dependencies go one way. Cycles are forbidden, and `tests/Unit/ModuleDependenciesTest.php` fails when one appears.
- `Shared` uses no other module. It holds values only; business rules stay in the module that owns them.
- To react to another module without depending on it, dispatch an event (`Interactions` fires `CommentPosted`, `Notifications` listens).
- `Http`, `Jobs` and `Console` call into `Domain`; `Domain` never depends on `Http`.
- External services never reach the domain directly: Cloudflare R2 goes through the Laravel filesystem, Intervention Image through `Support/Images/ImageProcessor`, MariaDB FULLTEXT stays inside `Search`, tiptap-php inside `Support/Editor`.

## Adding a module

Before creating one, answer the questions in [AGENTS §3](../../AGENTS.md#3-arquitetura-e-organização-do-código). Most new work fits an existing module. When a new module is justified, in the same change:

1. Create `app/Domain/<Module>/` with only the folders it needs.
2. Add a row to the module table here and in ARCHITECTURE §3.1, and add it to the dependency graph there.
3. Create its `mod:<module>` label and add a row to [labels](labels.md).
4. Run `composer ci:check`; the dependency test must stay green.
