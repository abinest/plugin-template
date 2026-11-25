# plugin-template

The starting point for abinest plugins. Do not use this repository directly: create a plugin from it with the CLI, which renames the id, the Postgres schema and the identifiers for you.

```sh
pnpm dlx @abinest/cli create my-plugin
```

`abinest create` asks for a display name, whether the plugin needs storage (Prisma and its own Postgres schema), and whether to set up OpenSpec. It downloads this repository, renders it into `./my-plugin` and runs `pnpm install`. See the [CLI reference](https://abinest.github.io/docs/reference/cli).

## What is in it

A small, working plugin: a session `GET /ping` route, a slash command named after the plugin id and a room header button. With storage on, it also has a Prisma schema, a first migration and a database client.

## Doing it by hand

If you cannot run the CLI, copy this repository and replace these tokens everywhere, in file contents and in file names:

| Token               | Replace with                                   |
| ------------------- | ---------------------------------------------- |
| `plugin-template`   | your plugin id                                 |
| `p_plugin_template` | `p_` plus the id with `-` replaced by `_`      |
| `PluginTemplate`    | the id in PascalCase                           |
| `pluginTemplate`    | the id in camelCase                            |
| `Plugin Template`   | the display name                               |

Then delete `template.json`, replace `README.md` with `README.plugin.md`, and remove the `#region storage` blocks and the matching files if you do not need storage. The schema name must match the plugin's schema name or the plugin fails to start.

## How `template.json` works

`template.json` is the contract between this repository and `abinest create`. It lists the tokens above, the files only the template needs, and what the optional `storage` feature adds. Blocks between `#region storage` and `#endregion storage` markers are kept (markers removed) or dropped with the feature.

Keep this repository a working plugin: `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` must pass here.

## Releasing

Do not tag a release or add the `abinest-plugin` topic to this repository. It would publish `plugin-template` to the plugin registry.

## License

[Apache-2.0](./LICENSE)
