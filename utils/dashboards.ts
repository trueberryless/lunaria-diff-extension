export const KNOWN_DASHBOARDS = [
  "https://aspire.dev/i18n*",
  "https://i18n.docs.astro.build/*",
  "https://i18n.docs.studiocms.dev/*",
  "https://i18n.starlight.astro.build/*",
  "https://mutanuq.netlify.app/lunaria*",
  "https://tauri.app/contribute/translate-status*",
  "https://v2.tauri.app/contribute/translate-status*",
];

// Match patterns of the dashboards added on the options page.
export const CUSTOM_DASHBOARDS_KEY = "customDashboards";

export async function getCustomDashboards(): Promise<string[]> {
  const items = await browser.storage.local.get(CUSTOM_DASHBOARDS_KEY);

  return (items[CUSTOM_DASHBOARDS_KEY] as string[] | undefined) ?? [];
}
