import { lab, labMemoryGB, cloud, stack } from "./setup";
import { connections, journey, nodes, type Alias } from "./explorer";

const root = document.querySelector<HTMLElement>("#explorer")!;
const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
const all = (selector: string) =>
  Array.from(root.querySelectorAll<HTMLElement>(selector));
const machines = all("[data-alias]");
const input = root.querySelector<HTMLInputElement>("#command")!;
const compact = matchMedia("(max-width:980px)");
const reduced = matchMedia("(prefers-reduced-motion:reduce)");
let selected: Alias = "atlas";
let step = -1;

function pause(paused: boolean) {
  root.toggleAttribute("data-paused", paused);
  const label = paused ? "Resume animation" : "Pause animation";
  one("#motion").setAttribute("aria-label", label);
  one("#motion").title = label;
}
pause(reduced.matches);
reduced.addEventListener("change", () => pause(reduced.matches));
one("#motion").onclick = () => pause(!root.hasAttribute("data-paused"));

function layer(name: string, visible: boolean) {
  one(`[data-toggle="${name}"]`).setAttribute("aria-expanded", String(visible));
  for (const element of all(`[data-layer="${name}"]`)) {
    if (element.matches(".wire,.machine-btn"))
      element.toggleAttribute("hidden", !visible);
  }
}
function select(id: Alias) {
  const node = nodes.find((n) => n.id === id)!;
  selected = id;
  if (node.layer !== "edge") layer(node.layer, true);
  for (const machine of machines)
    machine.setAttribute("aria-pressed", String(machine.dataset.alias === id));
  for (const profile of all("[data-profile]"))
    profile.hidden = profile.dataset.profile !== id;
  for (const wire of all(".wire")) {
    const { from, to } = wire.dataset;
    const onPath =
      (from === "sentinel" && to === "atlas" && step !== 1) ||
      (to === "orion" && step !== 0);
    wire.classList.toggle("returning", step >= 2 && onPath);
    wire.classList.toggle("dim", step >= 0 && !onPath);
    wire.classList.toggle("lit", step < 0 ? from === id || to === id : onPath);
    wire.classList.toggle("traced", step >= 0 && onPath);
  }
}
function stopTrace() {
  step = -1;
  one("#journey").hidden = true;
  one("#trace").setAttribute("aria-pressed", "false");
  one(".layer-bar").hidden = false;
  select(selected);
}
type View = "map" | "terminal" | "setup";
function showView(view: View) {
  const terminal = view === "terminal";
  const setup = view === "setup";
  stopTrace();
  one("#terminal").hidden = !terminal;
  one("#map").hidden = terminal;
  one("#motion").hidden = view !== "map";
  one(".workspace").hidden = setup;
  one("#setup").hidden = !setup;
  root.dataset.view = view;
  if (setup || location.hash === "#setup") {
    history.replaceState(history.state, "", setup ? "#setup" : "#explorer");
  }
  for (const button of all("[data-view-mode]"))
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.viewMode === root.dataset.view),
    );
  if (terminal) input.focus({ preventScroll: true });
}
function focusPanel() {
  const panel = one("#inspector");
  panel.focus({ preventScroll: true });
  if (compact.matches) panel.scrollIntoView({ block: "start" });
}
function inspect(id: Alias) {
  stopTrace();
  select(id);
  if (compact.matches) focusPanel();
}
for (const machine of machines)
  machine.onclick = () => inspect(machine.dataset.alias as Alias);
for (const link of all("[data-target]"))
  link.onclick = () => {
    inspect(link.dataset.target as Alias);
    focusPanel();
  };
for (const button of all("[data-toggle]"))
  button.onclick = () => {
    const name = button.dataset.toggle!;
    const expand = button.getAttribute("aria-expanded") !== "true";
    layer(name, expand);
    if (!expand && nodes.find((n) => n.id === selected)!.layer === name)
      select("sentinel");
  };
for (const button of all("[data-view-mode]"))
  button.onclick = () => showView(button.dataset.viewMode as View);

function openSetup() {
  showView("setup");
  one("[data-view-mode=setup]").focus({ preventScroll: true });
  root.scrollIntoView({ block: "start" });
}
one(".setup-link").onclick = openSetup;
function followFragment() {
  if (location.hash === "#setup") openSetup();
  else if (
    (location.hash === "#explorer" || !location.hash) &&
    root.dataset.view === "setup"
  )
    showView("map");
}
window.addEventListener("hashchange", followFragment);
followFragment();
function adjacent(delta: number) {
  const index = nodes.findIndex((n) => n.id === selected);
  inspect(nodes[(index + delta + nodes.length) % nodes.length].id);
}
one("#previous-node").onclick = () => adjacent(-1);
one("#next-node").onclick = () => adjacent(1);
one("#return").onclick = () => {
  root.scrollIntoView({ block: "start" });
  const destination =
    root.dataset.view === "map" ? one(`[data-alias="${selected}"]`) : input;
  destination.focus({ preventScroll: true });
};

function trace(index: number) {
  showView("map");
  step = index;
  layer("platform", true);
  one(".layer-bar").hidden = true;
  one("#trace").setAttribute("aria-pressed", "true");
  const frame = journey[index];
  select(frame.id);
  one("#journey").hidden = false;
  one("#progress").textContent =
    `Simulation · ${index + 1}/${journey.length} · ${frame.id}`;
  one("#explanation").textContent = frame.text;
  one("#prev").toggleAttribute("disabled", index === 0);
  one("#next").textContent =
    index === journey.length - 1 ? "Replay ↻" : "Next →";
  one("#next").focus({ preventScroll: true });
  one("#journey").scrollIntoView({ block: "nearest" });
}
one("#trace").onclick = () => (step < 0 ? trace(0) : stopTrace());
one("#exit").onclick = () => {
  stopTrace();
  one("#trace").focus();
};
one("#next").onclick = () => trace((step + 1) % journey.length);
one("#prev").onclick = () => trace(step - 1);
root.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (step >= 0) {
      stopTrace();
      one("#trace").focus();
    } else if (root.dataset.view !== "map") {
      showView("map");
      one("[data-view-mode=map]").focus();
    }
  }
});

// All output is built from the model or the already-rendered public summary.
const output = one("#output");
const commands: string[] = [];
let cursor = 0;
function print(text: string) {
  const line = document.createElement("p");
  if (text.startsWith("❯ ")) line.classList.add("entered");
  line.textContent = text + "\n";
  output.append(line);
  if (output.childElementCount > 40) output.firstElementChild?.remove();
  output.scrollTop = output.scrollHeight;
}
function execute(line: string) {
  const [cmd, arg, extra] = line.trim().toLowerCase().split(/\s+/);
  if (!cmd) return;
  commands.push(line);
  if (commands.length > 25) commands.shift();
  cursor = commands.length;
  print("❯ " + line);
  if (extra || (arg && cmd !== "inspect" && cmd !== "links"))
    return print("Unexpected argument. Try help.");
  switch (cmd) {
    case "ls":
      return print(nodes.map((n) => n.id.padEnd(10) + n.role).join("\n"));
    case "inspect":
    case "links": {
      const node = nodes.find((n) => n.id === (arg || selected));
      if (!node) return print("Unknown alias. Try ls.");
      if (cmd === "links")
        return print(
          node.id +
            " ↔ " +
            connections
              .filter(([a, b]) => a === node.id || b === node.id)
              .map(([a, b]) => (a === node.id ? b : a))
              .join(", "),
        );
      select(node.id);
      return print(
        [
          node.id + " / " + node.role,
          "Simulated role · type hardware for my setup",
          stack[node.category].tools.join(" · "),
          node.purpose,
          node.decision,
        ].join("\n"),
      );
    }
    case "hardware":
      return print(
        [
          "Homelab · " + labMemoryGB + " GB RAM",
          ...lab.map((cpu) => cpu.processor + " · " + cpu.memoryGB + " GB"),
          "Cloud cluster · " +
            cloud.vCPU +
            " vCPU · " +
            cloud.memoryGB +
            " GB RAM · " +
            cloud.nvmeGB +
            " GB NVMe",
        ].join("\n"),
      );
    case "stack":
      return print(
        Object.values(stack)
          .map(({ title, tools }) => title + " · " + tools.join(", "))
          .join("\n"),
      );
    case "health": {
      const data = Array.from(
        document.querySelectorAll("#health dd"),
        (element) => element.textContent?.trim(),
      );
      return print(
        data[0] && data[0] !== "—"
          ? `Public homepage · ${data[0]} passed · ${data[1]} mean · ${data[2]} checks`
          : "Public measurements unavailable.",
      );
    }
    case "trace":
      return trace(0);
    case "clear":
      return output.replaceChildren();
    case "map":
      showView("map");
      one(`[data-alias="${selected}"]`).focus();
      return;
    case "help":
      return print(
        "ls             List simulated nodes\nhardware       My hardware\nstack          Tools by function\ninspect NAME   Show details\nlinks NAME     List neighbors\ntrace          Walk a request\nhealth         Public site only\nmap            Return to map\nclear          Clear output",
      );
    default:
      print("Unknown command. Type help.");
  }
}
one("#prompt").onsubmit = (event) => {
  event.preventDefault();
  const line = input.value;
  input.value = "";
  execute(line);
};
input.onkeydown = (event) => {
  if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
  event.preventDefault();
  cursor = Math.min(
    commands.length,
    Math.max(0, cursor + (event.key === "ArrowUp" ? -1 : 1)),
  );
  input.value = commands[cursor] || "";
};
for (const button of all("[data-cmd]"))
  button.onclick = () => execute(button.dataset.cmd!);
execute("ls");
