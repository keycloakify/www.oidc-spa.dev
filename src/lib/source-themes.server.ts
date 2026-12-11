// oxlint-disable-next-line import/no-unassigned-import -- Syntax theme data must remain on the server.
import "@tanstack/react-start/server-only";
import darkPlus from "shiki/themes/dark-plus.mjs";
import lightPlus from "shiki/themes/light-plus.mjs";

// VS Code Modern inherits the Plus token rules and overrides the workbench/editor canvas.
// https://github.com/microsoft/vscode/tree/main/extensions/theme-defaults/themes
export const sourceDarkTheme = {
  ...darkPlus,
  name: "vscode-dark-modern",
  displayName: "Dark Modern",
  colors: { ...darkPlus.colors, "editor.background": "#1F1F1F", "editor.foreground": "#CCCCCC" },
};

export const sourceLightTheme = {
  ...lightPlus,
  name: "vscode-light-modern",
  displayName: "Light Modern",
  colors: { ...lightPlus.colors, "editor.background": "#FFFFFF", "editor.foreground": "#3B3B3B" },
};
