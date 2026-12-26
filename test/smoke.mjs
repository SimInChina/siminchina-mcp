import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entry = path.resolve(__dirname, '../src/index.mjs');

function getShingles(text, k = 3) {
  const words = (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const set = new Set();
  for (let i = 0; i <= words.length - k; i++) {
    set.add(words.slice(i, i + k).join(' '));
  }
  return set;
}

function jaccardSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection++;
  }
  return intersection / (setA.size + setB.size - intersection);
}

const child = spawn(process.execPath, [entry], { stdio: ['pipe', 'pipe', 'inherit'] });

const responses = new Map();
let buffer = '';

child.stdout.on('data', (chunk) => {
  buffer += chunk.toString('utf8');
  let idx;
  while ((idx = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined) {
      const resolver = responses.get(msg.id);
      if (resolver) {
        responses.delete(msg.id);
        resolver(msg);
      }
    }
  }
});

function rpc(id, method, params = {}) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${method}`)), 5000);
    responses.set(id, (msg) => {
      clearTimeout(timer);
      resolve(msg);
    });
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
}

try {
  // 1. initialize & ping
  const initRes = await rpc(1, 'initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'siminchina-smoke-test', version: '1.0.0' },
  });
  assert.equal(initRes.result.serverInfo.name, 'siminchina-mcp');

  const pingRes = await rpc(2, 'ping');
  assert.deepEqual(pingRes.result, {});

  // 2. tools/list + Glama TDQS Grade-A quality checks
  const listRes = await rpc(3, 'tools/list');
  const tools = listRes.result.tools;
  assert.equal(tools.length, 9, `Expected 9 tools, got ${tools.length}`);

  const shingleSets = [];
  let maxOverlap = 0;
  for (const tool of tools) {
    assert.ok(tool.description.length >= 50, `Tool ${tool.name} description < 50 chars`);
    assert.equal(tool.annotations?.readOnlyHint, true, `Tool ${tool.name} missing readOnlyHint: true`);
    const props = tool.inputSchema?.properties || {};
    const keys = Object.keys(props);
    assert.ok(keys.length >= 1, `Tool ${tool.name} must expose >= 1 inputSchema property for Glama TDQS`);
    for (const k of keys) {
      assert.ok((props[k]?.description || '').trim().length >= 10, `Tool ${tool.name}.${k} description < 10 chars`);
    }
    shingleSets.push({ name: tool.name, shingles: getShingles(tool.description, 3) });
  }
  for (let i = 0; i < shingleSets.length; i++) {
    for (let j = i + 1; j < shingleSets.length; j++) {
      const sim = jaccardSimilarity(shingleSets[i].shingles, shingleSets[j].shingles);
      if (sim > maxOverlap) maxOverlap = sim;
      assert.ok(
        sim <= 0.4,
        `Glama TDQS overlap > 40% between ${shingleSets[i].name} and ${shingleSets[j].name}: ${(sim * 100).toFixed(1)}%`,
      );
    }
  }

  // 3. resources/list & resources/read
  const resList = await rpc(4, 'resources/list');
  assert.equal(resList.result.resources.length, 4);
  const plansRes = await rpc(5, 'resources/read', { uri: 'siminchina://dataset/plans' });
  const parsedPlans = JSON.parse(plansRes.result.contents[0].text);
  assert.equal(parsedPlans.length, 12);

  // 4. All 9 tools/call with factual assertions aligned to 4a3796f
  const calls = [
    ['compare_china_esims', { category: 'all', tripDays: 10, needTikTokOrAi: false }],
    ['calculate_roaming_breakeven', { country: 'US', carrier: 'AT&T', tripDays: 14, needTikTokOrAi: true }],
    ['evaluate_china_connectivity_route', { tripDays: 10, country: 'US', carrier: 'Verizon', tierName: 'TravelPass', deviceQuery: 'A3713', needTikTokOrAi: true, needPlus86: false }],
    ['check_app_plus86_requirement', { query: 'didi' }],
    ['check_phone_china_compatibility', { query: 'A3518' }],
    ['get_airport_sim_counters', { airportCode: 'CAN', overnightArrival: true }],
    ['check_exit_ip_routing', { service: 'chatgpt', exitGateway: 'all' }],
    ['get_whatsapp_china_troubleshooting', { topic: 'hotel_wifi_drop' }],
    ['get_methodology_and_sources', { section: 'all' }],
  ];

  const outputs = {};
  let id = 10;
  for (const [name, args] of calls) {
    const res = await rpc(id++, 'tools/call', { name, arguments: args });
    assert.equal(res.result.isError, false, `Tool ${name} returned isError=true`);
    const payload = JSON.parse(res.result.content[0].text);
    assert.ok(payload && typeof payload === 'object', `Tool ${name} returned invalid JSON`);
    outputs[name] = payload;
  }

  // Verify 4a3796f exact factual alignment
  assert.equal(outputs.compare_china_esims.catalogSummary.travelEsims, 8);
  assert.equal(outputs.compare_china_esims.catalogSummary.totalTrackedPlans, 12);
  const holafly = outputs.compare_china_esims.plans.find((p) => p.id === 'holafly-china');
  assert.ok(holafly.hotspotPolicy.fupThrottleSpec.includes('pooled at 1GB per purchased day'), 'Holafly pooled hotspot mismatch');
  assert.equal(outputs.calculate_roaming_breakeven.comparisons[0].estimatedRoamingUsd, 120, 'AT&T 14-day billing-cycle cap should be $120');
  assert.equal(outputs.check_phone_china_compatibility.devices[0].supportsMainlandCarrierEsim, true, 'A3518 must be Mainland whitelist true');
  assert.equal(outputs.get_airport_sim_counters.desks[0].full24hSimIssue, true, 'CAN T2/T3 24/7 check');
  assert.equal(outputs.get_methodology_and_sources.verification_status.handsOnTestedPlansCount, 0);

  console.log(
    `SMOKE TEST PASSED: initialize + ping + tools/list (9 tools, max 3-gram overlap ${(maxOverlap * 100).toFixed(1)}% <= 40%) + resources (4) + 9/9 tools/call + 4a3796f factual checks OK`,
  );
} finally {
  child.kill();
}
