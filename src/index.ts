// #region storage
import { createPluginTemplatePrisma } from "./db.js";
// #endregion storage
import { createPluginTemplatePlugin } from "./plugin.js";

// #region storage
export { createPluginTemplatePrisma } from "./db.js";
// #endregion storage
export { createPluginTemplatePlugin } from "./plugin.js";

export default createPluginTemplatePlugin(
  // #region storage
  createPluginTemplatePrisma,
  // #endregion storage
);
