# plugin-template

An abinest plugin. It has:

- a **server entry** (`src/server/plugin.ts`) with a session-bound `GET /ping` route and a `/plugin-template` slash command that replies in the room as Plugin Template,
- a **panel entry** (`src/panel/index.ts`) that adds a button to the room header,
<!-- #region storage -->
- **Prisma storage** in the plugin's own Postgres schema `p_plugin_template`: the command records each call.
<!-- #endregion storage -->

New to plugins? Start with the [quickstart](https://abinest.github.io/docs/plugins/quickstart). The [manifest reference](https://abinest.github.io/docs/plugins/manifest) describes each `plugin.json` field.

## Project layout

```
plugin.json         plugin manifest
icon.png            plugin icon
screenshots/        screenshots shown on the plugins page
CHANGELOG.md        release notes
src/
  index.ts          server entry, bundled by `abinest build`
  ui.ts             panel entry, bundled by `abinest build`
  server/           code that runs in the host
    plugin.ts       plugin definition and lifecycle
    commands/       slash command handlers
    routes/         HTTP route handlers
    services/       business logic shared by commands and routes
<!-- #region storage -->
    db.ts           Prisma client factory
<!-- #endregion storage -->
  panel/            code that runs in the browser
    index.ts        panel plugin definition
    components/     Vue components
    composables/    reusable Vue composition functions
  shared/           wire contracts used by both sides
test/
  server/           server tests
  panel/            panel tests
<!-- #region storage -->
prisma/             schema and migrations
<!-- #endregion storage -->
```

`server/` and `panel/` never import from each other. Anything both need goes in `shared/`. Delete a `.gitkeep` once its folder has a file.

## Listing information

The plugins page describes your plugin with these items. The template ships placeholders, so replace them before the first release:

| Item                        | Replace with                                            | Limit                                    |
| --------------------------- | ------------------------------------------------------- | ---------------------------------------- |
| `name` in `plugin.json`     | the name users see                                      | 80 characters                            |
| `description`               | one sentence on what the plugin does                    | 200 characters                           |
| `category`                  | the closest category from the list below                | one                                      |
| `icon.png`                  | your own icon                                           | PNG, 256 KiB                             |
| `screenshots/`              | screenshots of the plugin, instead of `placeholder.png` | 1 to 8 PNG or WebP files, 2 MiB each     |

Categories: `communication`, `meetings`, `project-management`, `time-tracking`, `productivity`, `knowledge`, `developer-tools`, `devops`, `hr`, `finance`, `customer-support`, `culture`, `other`.

`pnpm run pack` fails if an item is missing or invalid. It cannot tell a placeholder from the real thing. The release notes come from `CHANGELOG.md`, which `pnpm changeset:version` writes.

Keep `engines.core` at `^0.2.0` or later: older hosts reject a manifest with these fields.

## Commands

| Command                   | Description                                          |
| ------------------------- | ---------------------------------------------------- |
| `pnpm build`              | Builds the plugin (`abinest build`)                  |
| `pnpm dev`                | Rebuilds on change (`abinest watch`)                 |
| `pnpm run pack`           | Produces `out/<id>-<version>.tgz` and `.sha256`      |
| `pnpm test`               | Runs the tests                                       |
| `pnpm lint` / `typecheck` | ESLint / type check                                  |
| `pnpm changeset`          | Adds a changeset                                     |
| `pnpm changeset:version`  | Bumps the version and CHANGELOG, syncs `plugin.json` |
| `pnpm release`            | Creates the `X.Y.Z` tag and pushes it to `origin`    |

Use `pnpm run pack`, not `pnpm pack`: the latter is pnpm's own command and builds an npm tarball.
<!-- #region storage -->

Run `pnpm run db:generate` after a fresh clone and after every change to `prisma/schema.prisma`. `abinest` never generates the Prisma client for you. Create new migrations with `pnpm exec abinest migrate --create-only --name <name>`.
<!-- #endregion storage -->

## Setup

The `@abinest/*` packages are on GitHub Packages. To install locally, sign in with a token that has `read:packages`:

```sh
export NODE_AUTH_TOKEN=<token>
echo "//npm.pkg.github.com/:_authToken=\${NODE_AUTH_TOKEN}" >> ~/.npmrc
pnpm install
```

See [Packages](https://abinest.github.io/docs/reference/packages) for details.

### Linking a local abinest checkout

To develop against unreleased `@abinest/*` packages, create a `.pnpmfile.cjs` that rewrites them to `link:` paths of your checkout. The file is gitignored, so CI never sees it.

```js
const path = require("node:path");

const repo = process.env.ABINEST_REPO ?? path.join(__dirname, "../../../abitrack");

function linkAll(deps) {
  for (const name of Object.keys(deps ?? {})) {
    if (name.startsWith("@abinest/")) {
      deps[name] = `link:${path.join(repo, "packages", name.slice("@abinest/".length))}`;
    }
  }
}

module.exports = {
  hooks: {
    readPackage(pkg) {
      linkAll(pkg.dependencies);
      linkAll(pkg.devDependencies);
      return pkg;
    },
  },
};
```

## Release

1. Add a changeset with `pnpm changeset`, pick the bump type and write the summary. Commit the generated file.
2. Run `pnpm changeset:version`. It updates `package.json` and `CHANGELOG.md`, and sets the `plugin.json` version to the same value.
3. Commit: `git commit -am "Release X.Y.Z"`. The working tree must be clean.
4. Run `pnpm release`. It stops if the `package.json` and `plugin.json` versions differ, then creates the `X.Y.Z` tag and pushes `HEAD` and the tag.
5. [`release.yml`](./.github/workflows/release.yml) calls the shared workflow in [`abinest/gh-actions`](https://github.com/abinest/gh-actions). It attaches the archive and its checksum to the GitHub Release.

To get the plugin listed in the registry, add the `abinest-plugin` topic to the repository. See [Publishing to the registry](https://abinest.github.io/docs/plugins/publishing-to-registry).

## License

[Apache-2.0](./LICENSE)
