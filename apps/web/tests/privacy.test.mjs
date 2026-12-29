import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { isIP } from "node:net";

test("portfolio output has no literal network addresses or private deployment references", () => {
  for (const file of readdirSync("dist", { recursive: true })) {
    if (!/\.(html|js|json|xml|svg|css)$/.test(file)) continue;
    const source = readFileSync("dist/" + file, "utf8");
    const detail =
      /\b(?:localhost|[\w-]+\.cluster\.local|[\w-]+\.internal|[\w-]+\.xavifortes\.com|ghcr\.io|kubeconfig|kube-system)\b/i;
    assert.ok(
      !detail.test(source),
      "Review infrastructure reference in " + file,
    );
    // Research write-ups and feeds can include third-party indicators.
    if (file.startsWith("research/")) continue;
    const addresses =
      source.match(
        /\b(?:\d{1,3}\.){3}\d{1,3}\b|(?<![\w:])[\da-f:]*:[\da-f:]+(?![\w:])/gi,
      ) || [];
    assert.ok(
      !addresses.some((value) => value !== "::" && isIP(value)),
      "Review possible IP in " + file,
    );
  }
});
