import { getCustomDashboards } from "@/utils/dashboards";

const SCRIPT_ID = "custom-dashboards";

export default defineBackground(() => {
  let queue = Promise.resolve();

  function scheduleSync() {
    queue = queue.then(syncContentScript).catch((err) => {
      console.error("Failed to register the custom dashboards:", err);
    });
  }

  // Browsers drop registered content scripts when the extension updates.
  browser.runtime.onInstalled.addListener(scheduleSync);
  browser.permissions.onAdded.addListener(scheduleSync);
  browser.permissions.onRemoved.addListener(scheduleSync);
  browser.storage.local.onChanged.addListener(scheduleSync);

  (browser.action ?? browser.browserAction).onClicked.addListener(() => {
    browser.runtime.openOptionsPage();
  });
});

async function syncContentScript() {
  const matches: string[] = [];

  for (const match of await getCustomDashboards()) {
    if (await browser.permissions.contains({ origins: [match] })) {
      matches.push(match);
    }
  }

  const registered = await browser.scripting.getRegisteredContentScripts({
    ids: [SCRIPT_ID],
  });
  if (registered.length > 0) {
    await browser.scripting.unregisterContentScripts({ ids: [SCRIPT_ID] });
  }
  if (matches.length === 0) return;

  await browser.scripting.registerContentScripts([
    {
      id: SCRIPT_ID,
      js: ["content-scripts/content.js"],
      matches,
      persistAcrossSessions: true,
    },
  ]);
}
