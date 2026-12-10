// Server entry: `abinest build` bundles this path. The server plugin lives in `src/server`.
// #region storage
import { createPluginTemplatePrisma } from "./server/db.js";
// #endregion storage
import { createPluginTemplatePlugin } from "./server/plugin.js";

// #region storage
export { createPluginTemplatePrisma } from "./server/db.js";
// #endregion storage
export { createPluginTemplatePlugin } from "./server/plugin.js";

export default createPluginTemplatePlugin(
  // #region storage
  createPluginTemplatePrisma,
  // #endregion storage
);
