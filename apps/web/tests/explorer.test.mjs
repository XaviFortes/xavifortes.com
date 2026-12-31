import { test } from "node:test";
import assert from "node:assert/strict";
import { cloud, lab, labMemoryGB, stack } from "../src/lib/setup.ts";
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
    assert.ok(stack[node.category].tools.length > 0);
    assert.ok(!("specs" in node));
  }
  assert.ok(journey.every((frame) => aliases.has(frame.id)));
});

test("model data contains no addresses, URLs or domain names", () => {
  const model = JSON.stringify({
    nodes,
    connections,
    journey,
    cloud,
    lab,
    stack,
  });
  assert.doesNotMatch(model, /:\/\/|\w+\.\w+|@|\b[\da-f]*::[\da-f]+/i);
});

test("real specs stay independent of model nodes and private inventory", () => {
  assert.deepEqual(Object.keys(cloud).sort(), ["memoryGB", "nvmeGB", "vCPU"]);
  assert.ok(Object.values(cloud).every((v) => Number.isInteger(v) && v > 0));
  for (const cpu of lab) {
    assert.deepEqual(Object.keys(cpu).sort(), ["memoryGB", "processor"]);
    assert.ok(Number.isInteger(cpu.memoryGB) && cpu.memoryGB > 0);
    assert.ok(!JSON.stringify(nodes).includes(cpu.processor));
  }
  assert.equal(labMemoryGB, 96);
  for (const { title, tools } of Object.values(stack)) {
    assert.ok(title && tools.length);
    assert.ok(tools.every((tool) => !/[0-9]/.test(tool)));
  }
  const hardware = JSON.stringify({ cloud, lab, stack }).toLowerCase();
  assert.ok(nodes.every((n) => !hardware.includes('"' + n.id + '"')));
});
