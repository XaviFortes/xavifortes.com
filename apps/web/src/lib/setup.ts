// Reviewed, public snapshot. Keep independent of machines, routes and live discovery.
export const lab = [
  { processor: "AMD Ryzen 7 5800X", memoryGB: 64 },
  { processor: "AMD Ryzen 5 3600", memoryGB: 32 },
] as const;
export const labMemoryGB = lab.reduce(
  (total, item) => total + item.memoryGB,
  0,
);
export const cloud = { vCPU: 12, memoryGB: 24, nvmeGB: 225 } as const;

export const stack = {
  edge: { title: "Edge & traffic", tools: ["Cloudflare", "TLS", "Caching"] },
  platform: { title: "Orchestration", tools: ["Kubernetes", "Helm", "Linux"] },
  lab: { title: "Virtualization", tools: ["Proxmox VE", "KVM", "LXC"] },
  web: { title: "Web delivery", tools: ["Astro", "TypeScript", "NGINX"] },
  delivery: { title: "Releases", tools: ["GitHub Actions", "Argo CD", "Git"] },
  telemetry: { title: "Observability", tools: ["Grafana", "InfluxDB"] },
  storage: { title: "Storage", tools: ["TrueNAS", "ZFS", "Longhorn"] },
  build: {
    title: "Build & checks",
    tools: ["Docker", "BuildKit", "Trivy", "Checkov"],
  },
  provisioning: {
    title: "Provisioning",
    tools: ["OpenTofu", "Terragrunt", "Ansible"],
  },
} as const;
