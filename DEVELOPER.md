# QRL JS Developer Docs

This guide covers the active QRL-focused monorepo layout, common development commands,
and release helper behavior.

## Monorepo

The project uses npm workspaces to manage the active packages under `packages/`.
Package names use the QRL `@theqrl/*` scope.

### Structure

- `/packages` - Active QRL execution packages and generic helpers.
- `/config` - Shared TypeScript, lint, spellcheck, and test configuration.
- `/scripts` - Release and repository maintenance helpers.

### Common Commands

- Clean the workspace: `npm run clean`
- Lint code: `npm run lint`
- Fix linting issues: `npm run lint:fix`
- Build all packages: `npm run build --workspaces --if-present`
- Type-check all packages: `npm run tsc --workspaces --if-present`
- Test all packages: `npm test --workspaces --if-present`
- Spellcheck docs and code: `npm run spellcheck`

### Working on a Specific Package

Example for the VM package:

```sh
cd packages/vm
npm run test
npx vitest test/qrl/localVm.spec.ts
npm run build --workspace=@theqrl/vm
```

## Releases

The packages are released together, at one version, from the `main` branch.

### How a release is made

1. Bump the version of every package, and of the dependencies between them, in a pull request:

   ```sh
   npx tsx scripts/release-npm.ts --bump-version=<version>
   ```

2. Merge the pull request into `main`.

The `Release` workflow (`.github/workflows/release.yml`) does the rest on each push to `main`:
it runs the build and the tests, and then, for a version that npm does not have yet, publishes
every package under the `latest` tag in the order of their dependencies, waits until the registry
serves them, and makes a GitHub release for each (`@theqrl/<package>@<version>`). A push that
changes no version publishes nothing.

A release that stopped part way is run again from the Actions tab (`Run workflow`): the packages
and the GitHub releases that were made are left as they are.

### Trusted publishing

The workflow publishes with npm trusted publishing (OIDC), from the `npm-publish` environment:
there is no npm token in the repository. Each `@theqrl/*` package needs this workflow set as
its trusted publisher on npm.

### By hand

The scripts the workflow runs can be run by hand, with an npm login that may publish to the
`@theqrl` scope:

```sh
npx tsx scripts/release-npm.ts [--bump-version=<version>] [--publish=<tag>] [--scope=<scope>] [--otp=<code>]
npx tsx scripts/release-github.ts --version=<version> [--start-with=<package>] [--target=<ref>] [--yes]
```

The npm release script defaults to the `@theqrl/*` package scope. Use `--scope=<scope>` only for
an explicit fork-style publish. Both scripts skip what is released already.

Package changelogs are not maintained in this QRL-focused repository. GitHub release
notes are generated from package metadata by default. For richer notes, add an
optional `RELEASE_NOTES.md` to the package or summarize the release from the commit
range.

### Workflows

Every action a workflow uses is pinned to a commit, with its version in a comment, and
Dependabot keeps the pins current. A new action is added the same way.

## Development Tools

### TypeScript

Each package should have:

- `tsconfig.json` for development and tests.
- `tsconfig.prod.json` for production builds.

Build scripts use the shared helpers in `config/cli`:

```json
{
  "scripts": {
    "tsc": "../../config/cli/ts-compile.sh",
    "build": "../../config/cli/ts-build.sh"
  }
}
```

### Linting

The project uses ESLint v9 and Biome. Package-level ESLint configs extend the
repository-wide config.

```sh
npm run lint
npm run lint:fix
```

### Spellcheck

Spellcheck configuration lives in:

- `config/cspell-md.json`
- `config/cspell-ts.json`

Run:

```sh
npm run spellcheck
```

### Testing

The project uses Vitest. QRL tests live under package `test/qrl` directories.

```sh
npm test --workspaces --if-present
npx vitest packages/vm/test/qrl/localVm.spec.ts
```

## Linking to an External Project

To test a package locally from another project:

```sh
cd packages/vm
npm run build
npm link

cd path/to/consumer
npm link @theqrl/vm
```

When done:

```sh
cd path/to/consumer
npm unlink --no-save @theqrl/vm

cd /path/to/qrljs-monorepo/packages/vm
npm unlink
```
