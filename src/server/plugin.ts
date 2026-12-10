import {
  definePlugin,
  // #region storage
  runPrismaMigration,
  type PluginDb,
  // #endregion storage
} from "@abinest/plugin-sdk-server";

import { type PingResponse } from "../shared/contract.ts";

// #region storage
import type { PrismaClient } from "./generated/prisma/client.js";
// #endregion storage

export function createPluginTemplatePlugin(
  // #region storage
  createPrisma: (db: PluginDb) => PrismaClient,
  // #endregion storage
) {
  // #region storage
  let prisma: PrismaClient | undefined;
  // #endregion storage

  return definePlugin({
    async start(app) {
      // #region storage
      await runPrismaMigration(app);
      prisma = createPrisma(app.db);
      // #endregion storage

      app.routes.register({
        method: "GET",
        path: "/ping",
        auth: "session",
        handle: (req): PingResponse => {
          const user = req.auth.user;
          if (!user) {
            throw new Error("session route missing user");
          }
          app.log.info(`[PING]: ping from ${user.userId}`);
          return { userId: user.userId };
        },
      });

      app.commands.register({
        name: "plugin-template",
        handle: async (cmd) => {
          // #region storage
          const client = prisma;
          if (!client) {
            throw new Error("plugin-template prisma is not started");
          }
          await client.pluginTemplateEntry.create({
            data: { userId: cmd.userId, args: cmd.args },
          });
          // #endregion storage
          return app.messages.send({
            roomId: cmd.roomId,
            body: `Plugin Template received: ${cmd.args || "(no arguments)"}`,
          });
        },
      });
    },
    // #region storage
    async stop() {
      await prisma?.$disconnect();
      prisma = undefined;
    },
    // #endregion storage
  });
}
