import { CUSTOM_DASHBOARDS_KEY, getCustomDashboards } from "@/utils/dashboards";

const form = document.querySelector("form")!;
const input = document.querySelector("input")!;
const list = document.querySelector("ul")!;

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const { hostname, protocol } = new URL(input.value);
  const match = `${protocol}//${hostname}/*`;

  // Firefox only allows the request before the first `await` of a user action.
  const isGranted = await browser.permissions.request({ origins: [match] });
  if (!isGranted) return;

  const dashboards = new Set(await getCustomDashboards()).add(match);
  await saveDashboards([...dashboards]);
  form.reset();
});

renderDashboards();

async function removeDashboard(match: string) {
  const dashboards = await getCustomDashboards();
  await saveDashboards(dashboards.filter((dashboard) => dashboard !== match));
  await browser.permissions.remove({ origins: [match] });
}

async function saveDashboards(dashboards: string[]) {
  await browser.storage.local.set({ [CUSTOM_DASHBOARDS_KEY]: dashboards });
  await renderDashboards();
}

async function renderDashboards() {
  const items = (await getCustomDashboards()).map((match) => {
    const item = document.createElement("li");

    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", () => removeDashboard(match));

    item.append(match, button);
    return item;
  });

  list.replaceChildren(...items);
}
