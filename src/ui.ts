import { definePanelPlugin } from "@abinest/plugin-sdk-panel";

import PluginTemplateButton from "./PluginTemplateButton.vue";

export default definePanelPlugin({
  setup(ctx) {
    ctx.slots.register("room.header.actions", PluginTemplateButton);
  },
});
