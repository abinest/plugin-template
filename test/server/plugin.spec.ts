import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type PluginAppCtx, type PluginCommand, type PluginRoute } from "@abinest/plugin-sdk-server";

// #region storage
import type { PrismaClient } from "../../src/server/generated/prisma/client.js";
// #endregion storage
import { createPluginTemplatePlugin } from "../../src/server/plugin.ts";

const noopLog = {
  info() {
    return;
  },
  warn() {
    return;
  },
  error() {
    return;
  },
};

function unused(): never {
  throw new Error("not used by this plugin");
}

async function startPlugin() {
  const sends: { roomId: string; body: string }[] = [];
  const routes: PluginRoute[] = [];
  const commands: PluginCommand[] = [];
  // #region storage
  const created: unknown[] = [];
  const prisma = {
    pluginTemplateEntry: {
      create: async (args: { data: unknown }) => {
        created.push(args.data);
        return args.data;
      },
    },
    $disconnect: async () => undefined,
  } as unknown as PrismaClient;
  // #endregion storage
  const plugin = createPluginTemplatePlugin(
    // #region storage
    () => prisma,
    // #endregion storage
  );
  const app: PluginAppCtx = {
    pluginId: "plugin-template",
    version: "0.0.1",
    root: "/plugins/plugin-template",
    db: {
      url: "postgresql://abinest:abinest@127.0.0.1:5432/abinest?schema=p_plugin_template",
      schema: "p_plugin_template",
      migrate: false,
    },
    log: noopLog,
    routes: {
      register(route) {
        routes.push(route);
      },
    },
    commands: {
      register(command) {
        commands.push(command);
      },
    },
    messages: {
      send(input) {
        sends.push(input);
        return input;
      },
    },
    users: { get: unused, search: unused },
    projects: { get: unused, members: unused },
    rooms: { registerType: unused, get: unused, participants: unused },
    embeds: { create: unused },
    realtime: { registerChannel: unused, publish: unused, kick: unused, close: unused },
  };
  await plugin.start(app);
  return {
    plugin,
    routes,
    commands,
    sends,
    // #region storage
    created,
    // #endregion storage
  };
}

const command = {
  name: "plugin-template",
  args: "there",
  roomId: "room-1",
  messageId: "msg-1",
  userId: "user-1",
};

describe("plugin-template", () => {
  it("answers GET /ping with the session user id", async () => {
    const { routes } = await startPlugin();
    const ping = routes.find((route) => route.method === "GET" && route.path === "/ping");
    assert.ok(ping);
    assert.equal(ping.auth, "session");
    const result = await ping.handle({
      auth: { user: { userId: "user-1", email: "ada@example.com", role: "USER" } },
      query: {},
      body: {},
      room: null,
      embed: null,
    });
    assert.deepEqual(result, { userId: "user-1" });
  });

  it("throws when the session route has no user", async () => {
    const { routes } = await startPlugin();
    const ping = routes.find((route) => route.path === "/ping");
    assert.ok(ping);
    await assert.rejects(async () =>
      ping.handle({ auth: { user: null }, query: {}, body: {}, room: null, embed: null }),
    );
  });

  it("replies to the plugin-template command in the room", async () => {
    const { commands, sends } = await startPlugin();
    const handler = commands.find((entry) => entry.name === "plugin-template");
    assert.ok(handler);
    await handler.handle(command);
    assert.deepEqual(sends, [{ roomId: "room-1", body: "Plugin Template received: there" }]);
  });

  // #region storage
  it("stores the call before replying", async () => {
    const { commands, sends, created } = await startPlugin();
    const handler = commands.find((entry) => entry.name === "plugin-template");
    assert.ok(handler);
    await handler.handle(command);
    assert.deepEqual(created, [{ userId: "user-1", args: "there" }]);
    assert.equal(sends.length, 1);
  });
  // #endregion storage
});
