import { test } from "node:test";
import assert from "node:assert/strict";
import { connections, nodes, journey } from "../src/lib/explorer.ts";

test("all aliases, links and simulation steps refer to the public model", () => {
  const aliases = new Set(nodes.map((n) => n.id));
  assert.equal(aliases.size, nodes.length);
  for (const [from, to] of connections) {
    assert.ok(aliases.has(from) && aliases.has(to));
    assert.notEqual(from, to);
  }
  for (const node of nodes) {
    assert.match(node.id, /^[a-z]+$/);
    assert.ok(connections.some((link) => link.includes(node.id)));
    assert.equal(node.specs.length, 3);
  }
  assert.ok(journey.every((frame) => aliases.has(frame.id)));
});

test("model data contains no addresses, URLs or domain names", () => {
  const model = JSON.stringify({ nodes, connections, journey });
  assert.doesNotMatch(model, /:\/\/|\w+\.\w+|@|\b[\da-f]*::[\da-f]+/i);
});
