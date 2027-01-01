# Contributing

Thanks for contributing to `@psenger/async-context-id`. This guide is the
operational contract for both **human developers** and **AI coding agents** —
covering every step from raising an issue to shipping a release.

See [README.md](./README.md) for usage and API documentation, and
[DEPLOYMENT_STEPS.md](./DEPLOYMENT_STEPS.md) for the release and npm publish
runbook. This repository does not currently have a `CODE_OF_CONDUCT.md`,
`SECURITY.md`, or `AGENTS.md`.

## Raising issues and logging bugs

No `.github/ISSUE_TEMPLATE/` files are configured yet. Open an issue directly on
[GitHub Issues](https://github.com/psenger/async-context-id/issues) before
starting work:

- **Bug report**: include reproduction steps, expected vs. actual behavior,
  Node.js and package version, and relevant logs or stack traces.
- **Feature request**: include the problem statement, proposed behavior, and
  acceptance criteria.
- **Security vulnerabilities**: do not file public issues for sensitive
  vulnerabilities; contact the maintainer listed in
  [CODEOWNERS](./.github/CODEOWNERS) (`@psenger`) privately.

## Feature and bug workflow

All changes must be accompanied by an approved issue before merging.

```mermaid
flowchart LR
  I[Issue raised] --> T[Triage & CODEOWNER approval]
  T --> B[Short-lived branch from main]
  B --> W[Implement + tests + docs]
  W --> P[PR targeting main]
  P --> C[CI checks + CODEOWNER review]
  C --> M[Squash/rebase merge to main]
```

- **New feature**: raise an issue → get feedback/approval from
  [CODEOWNERS](./.github/CODEOWNERS) (`@psenger`) → cut a branch from `main` →
  add implementation, unit/integration tests, and docs/example updates → open a
  PR referencing `Closes #<issue>` → pass CI and review → merge.
- **Bug fix**: log a bug issue → reproduce with a failing test where practical →
  cut a branch from `main` → apply a minimal fix → verify tests and lint → open
  a PR referencing `Closes #<issue>` → merge.

## Branching strategy and commits

This repository uses **Trunk-Based Development**.

- **Default / long-lived branch**: `main` (single trunk; no `dev` or `publish`
  branches).
- **Short-lived branch naming**: `<type>/<issue-number>-<short-kebab-desc>`
  using Conventional Commit prefixes (`feat/`, `fix/`, `chore/`, `docs/`, `ci/`).

### Cutting a branch

```bash
git checkout main
git pull origin main
git checkout -b fix/123-short-description
```

### Commit messages

This repository uses
[commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version)
and requires [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```text
<type>[optional scope]: <description>

[optional body]
```

- Common types: `feat`, `fix`, `chore`, `docs`, `ci`, `refactor`, `test`.
- Add `!` after the type or include `BREAKING CHANGE:` in the footer for
  breaking changes.

### Pull request and GitHub protection rules

Verified against GitHub settings on `main`:

- **Approving reviews**: 1 required approval from
  [CODEOWNERS](./.github/CODEOWNERS) (`@psenger`), including approval after the
  last push (`require_last_push_approval: true`).
- **Commit signatures**: signed commits are required.
- **Linear history**: required — use **Squash and merge** or **Rebase and
  merge** (merge commits are blocked by linear history).
- **Conversation resolution**: all review threads must be resolved before merge.
- **Force pushes / branch deletion**: disabled on `main`.
- **Delete branch on merge**: enabled (`true`) — GitHub automatically deletes
  merged feature branches.
- **Required status checks**: not yet enforced on `main` (configure `CI / test`
  from [ci.yaml](./.github/workflows/ci.yaml) after it lands on `main`).

## Getting started with development

### Prerequisites

- Node.js `>=14` (per `package.json` `engines`); `.nvmrc` and CI use **Node
  22**.
- npm (ships with Node.js).

### Setup and local verification

```bash
git clone https://github.com/psenger/async-context-id.git
cd async-context-id
npm ci
npm run build
npm run test:lint
npm run test:coverage
```

Follow existing whitespace and formatting conventions (`.editorconfig` and
`eslint.config.mjs`). Do not modify `.editorconfig` or `eslint.config.mjs`
unless explicitly requested in an issue.

## Agentic SDLC

No `AGENTS.md`, `CLAUDE.md`, or `.agent-os/` config currently exists in this
repository. AI coding agents contributing here must follow the same workflow as
humans:

- **May do autonomously**: inspect code and docs, create short-lived branches
  from `main`, make scoped edits, run local build/lint/test commands, rebuild
  generated docs (`npm run build:readme`), commit, push, and open draft or ready
  PRs linked to an issue.
- **Requires human / CODEOWNER sign-off**: approving issues before feature work,
  approving and merging PRs, cutting releases, publishing to npm, changing branch
  protection rules, or deleting remote branches.

## Specs and artifacts

There is no dedicated `specs/` or `adr/` directory in this repository. Plans and
discussion live in GitHub Issues and PRs.

| Path | Role | Git status |
| --- | --- | --- |
| `dist/` | Built CJS/ESM bundles (`index.js`, `index.mjs`) | Committed |
| `README.md` | Generated from `.README.md` + partials + JSDoc | Committed |
| `THIRD_PARTY_NOTICES.md` | Generated dependency license notices | Committed |
| `coverage/` | Jest coverage reports (`lcov`, `index.html`) | Gitignored |
| `docs/assets/` | Committed brand banner and social preview assets (SVG + PNG) | Committed |
| `docs/*` | Generated GitHub Pages JSDoc site (except `docs/assets/` and `docs/.gitignore`) | Gitignored |

## Documentation layout

| Path | Purpose |
| --- | --- |
| `.README.md` | Source template for `README.md` (edit this, not `README.md`) |
| `README.md` | Generated landing page (`npm run build:readme`) |
| `INSTALLATION.md` | Install section injected into `README.md` |
| `HOWITWORKS.md` | Architecture notes injected into `README.md` |
| `FLOW.md` | Mermaid sequence diagrams |
| `USAGE.md` | Usage & limitations injected into `README.md` |
| `CONTRIBUTING.md` | Contributor and agent SDLC contract (injected into `README.md`) |
| `DEPLOYMENT_STEPS.md` | Release and npm publishing runbook |
| `CHANGELOG.md` | Auto-generated by `commit-and-tag-version` |
| `tutorials/` | JSDoc tutorial markdown files (`kebab-case.md`) |
| `examples/` | Runnable example scripts |

Do not edit generated sections inside `README.md` directly — update the source
file and run `npm run build:readme`.

## Testing, quality gates, and Definition of Done

### Testing approach

Tests are Jest **unit and integration tests** under `test/*.spec.js`. Tests
execute against the built bundle `dist/index.js` (not `src/` directly). The
`pretest` script runs `npm run build` automatically.

### Commands

| Check | Command |
| --- | --- |
| Build bundle (`dist/`) | `npm run build` |
| Lint (`src/` and `test/`) | `npm run test:lint` |
| Auto-fix lint issues | `npm run test:lint:fix` |
| Format (`src/` and `test/`) | `npm run format` |
| Unit + integration tests | `npm test` |
| Tests with coverage | `npm run test:coverage` |
| Rebuild `README.md` & notices | `npm run build:readme` |
| Build GitHub Pages docs | `npm run build:github-docs` |

### CI gates

[ci.yaml](./.github/workflows/ci.yaml) runs on pushes and pull requests to
`main` (Node 22):

1. `npm ci`
2. `npm run test:lint`
3. `npm run test:coverage` (runs `npm run build` via `pretest`)

Note: `jest.config.js` does not yet enforce a `coverageThreshold` gate (current
baseline is ~97% lines/statements and ~94% branches/functions). Coverage must not
regress when adding or changing code.

### Definition of Done (DoD)

- [ ] Changes are surgical and scoped strictly to the linked issue (`Closes #<n>`).
- [ ] All unit and integration tests pass against the freshly built `dist/index.js`.
- [ ] `npm run test:lint` passes with zero errors.
- [ ] Coverage does not decrease (new code has corresponding tests in `test/`).
- [ ] Relevant examples under `examples/` are added or updated for new behavior.
- [ ] Documentation is updated and `npm run build:readme` is re-run if any
      source markdown, JSDoc, or `CONTRIBUTING.md` changed.
- [ ] Commits follow Conventional Commits and are signed.
- [ ] PR targets `main` and all review conversations are resolved.

## Deployment, artifact storage, and distribution

- **Versioning and release**: manual releases use `commit-and-tag-version` via
  `npm run release -- --release-as <major|minor|patch>`, updating
  `package.json`, `package-lock.json`, `CHANGELOG.md`, and creating a git tag.
  See [DEPLOYMENT_STEPS.md](./DEPLOYMENT_STEPS.md) for the full runbook.
- **Package distribution**: published manually to the public npm registry as
  [`@psenger/async-context-id`](https://www.npmjs.com/package/@psenger/async-context-id)
  with `npm publish --access public`. `prepublishOnly` runs `npm run clean &&
  npm run build`.
- **Documentation hosting**: [docs.yml](./.github/workflows/docs.yml) builds
  JSDoc + tutorials with `npm run build:github-docs` and deploys to GitHub Pages
  on pushes to `main` (or manual `workflow_dispatch`).
