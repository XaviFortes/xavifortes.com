// Hand-authored teaching model. Do not populate from inventory or monitoring.
export const nodes = [
  {
    id: "sentinel",
    role: "Edge gateway",
    layer: "edge",
    x: 380,
    y: 76,
    glyph: "M0-12 10-8V0Q10 7 0 12Q-10 7-10 0V-8ZM-4-1l3 3 6-6",
    specs: ["2 vCPU", "4 GB", "32 GB"],
    tools: ["Cloudflare", "TLS", "Caching"],
    purpose:
      "Routes a visitor to the right content. For a cached image, the entire trip can end here.",
    decision:
      "I give fingerprinted assets a long cache lifetime. A change to an image gives it a new URL, while the HTML stays fresh enough to point to the new file.",
  },
  {
    id: "atlas",
    role: "Container platform",
    layer: "platform",
    x: 222,
    y: 211,
    glyph: "M-9-6 0-11 9-6 9 5 0 11-9 5ZM-9-6 0 0 9-6M0 0v11M-5-8 5-3",
    specs: ["6 vCPU", "24 GB", "160 GB"],
    tools: ["Kubernetes", "Helm", "Terraform"],
    purpose:
      "Coordinates application workloads and decides which copies are ready to take requests.",
    decision:
      "I keep a working copy available while its replacement starts. A readiness check costs a little extra capacity during a rollout, but a slow startup won’t interrupt a visitor.",
  },
  {
    id: "forge",
    role: "Virtualization lab",
    layer: "lab",
    x: 538,
    y: 211,
    glyph: "M-12-5 0-11 12-5 0 1ZM-12 0 0 6 12 0M-12 5 0 11 12 5",
    specs: ["12 cores", "48 GB", "2 TB"],
    tools: ["Proxmox", "Linux", "Ansible"],
    purpose:
      "Gives experiments their own space. In this example I can build a temporary machine, break it and recreate it from a recipe.",
    decision:
      "Virtual machines cost more memory than containers. I use them when I need a different kernel or want to test changes to an entire operating system.",
  },
  {
    id: "orion",
    role: "Web delivery",
    layer: "platform",
    x: 80,
    y: 339,
    glyph: "M-8-11H4L9-6V11H-8ZM3-10V-5H8M-4 0H5M-4 5H3",
    specs: ["1 vCPU", "1 GB", "8 GB"],
    tools: ["Astro", "HTML", "CSS"],
    purpose:
      "Serves a prebuilt page. The same document can be read by a browser, a search engine or a visitor with JavaScript disabled.",
    decision:
      "I generate the pages when the content changes. Publishing requires a build, but each page view can be served without a database query.",
  },
  {
    id: "nova",
    role: "Release automation",
    layer: "platform",
    x: 221,
    y: 405,
    glyph:
      "M-6-4v9M-6 1Q6 1 6-5M-6-10a3 3 0 1 0 .01 0M6-11a3 3 0 1 0 .01 0M-6 5a3 3 0 1 0 .01 0",
    specs: ["4 vCPU", "8 GB", "80 GB"],
    tools: ["Git", "Argo CD", "CI/CD"],
    purpose:
      "Turns an approved change into a versioned release. Each build has an identity that can be traced back to the source change.",
    decision:
      "I record the desired release in Git. That adds an extra step to a deploy, but a rollback becomes a reviewable change with a clear history.",
  },
  {
    id: "vega",
    role: "Observability",
    layer: "platform",
    x: 363,
    y: 339,
    glyph: "M-12 1H-7L-3-10 2 10 6-3 9 1H12",
    specs: ["2 vCPU", "8 GB", "120 GB"],
    tools: ["OpenTelemetry", "Prometheus"],
    purpose:
      "Turns repeated checks into a signal about reliability. A trend helps distinguish a brief slowdown from a persistent problem.",
    decision:
      "I keep the public measurements small. Aggregating checks before publishing them gives up individual request detail while keeping the trend useful.",
  },
  {
    id: "copper",
    role: "Storage",
    layer: "lab",
    x: 507,
    y: 405,
    glyph:
      "M-10-6a10 4 0 1 0 20 0 10 4 0 1 0-20 0V6a10 4 0 0 0 20 0V-6M-10 0a10 4 0 0 0 20 0",
    specs: ["4 cores", "16 GB", "4 TB"],
    tools: ["ZFS", "Snapshots", "Replication"],
    purpose:
      "Keeps a recoverable copy of project data. Snapshots let me revisit an earlier state after a failed experiment.",
    decision:
      "Local snapshots are quick to restore, but they share the fate of the storage device. A separate backup costs more space and covers a different kind of failure.",
  },
  {
    id: "titanium",
    role: "Build sandbox",
    layer: "lab",
    x: 662,
    y: 339,
    glyph:
      "M-8-8H8V8H-8ZM-3-3H3V3H-3ZM-4-11V-8M4-11V-8M-4 8V11M4 8V11M-11-4H-8M-11 4H-8M8-4H11M8 4H11",
    specs: ["8 vCPU", "16 GB", "240 GB"],
    tools: ["Docker", "Linux", "BuildKit"],
    purpose:
      "Builds and tests changes in a disposable environment. A clean start catches dependencies that only exist on a developer’s machine.",
    decision:
      "I reuse downloaded dependencies while keeping the working directory disposable. The cache speeds up repeated builds without carrying old build output forward.",
  },
] as const;

export type Alias = (typeof nodes)[number]["id"];
export const connections: [Alias, Alias][] = [
  ["sentinel", "atlas"],
  ["sentinel", "forge"],
  ["atlas", "orion"],
  ["atlas", "nova"],
  ["atlas", "vega"],
  ["forge", "copper"],
  ["forge", "titanium"],
];

export const journey: { id: Alias; text: string }[] = [
  {
    id: "sentinel",
    text: "A browser asks for a page. In this example the edge has no fresh copy, so it passes the request on.",
  },
  {
    id: "atlas",
    text: "The platform chooses a ready workload. A replacement still starting up stays out of the rotation.",
  },
  {
    id: "orion",
    text: "The web workload reads the prebuilt HTML and returns it. The browser can start drawing the page.",
  },
  {
    id: "sentinel",
    text: "The response reaches the visitor. The next request for a versioned asset can use a cached copy.",
  },
];
