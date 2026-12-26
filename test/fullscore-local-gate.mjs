/**
 * Local 100-Point Full-Score Quality Gate for Standalone Stdio MCP (`siminchina-mcp`).
 * Pure public-safe test runner: zero hardcoded local paths, usernames, or external account handles.
 * Optional external validators may be passed via environment variables:
 *   MCP_FULLSCORE_GATE_PATH, MCP_PUBLISHER_BIN, DESLOP_LINTER_PATH
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { handleJsonRpcRequest } from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function startLocalRpcBridge() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      if (req.method !== 'POST' || req.url !== '/api/mcp') {
        res.writeHead(404);
        res.end();
        return;
      }
      let raw = '';
      req.on('data', (c) => (raw += c));
      req.on('end', () => {
        try {
          const payload = JSON.parse(raw || '{}');
          const out = handleJsonRpcRequest(payload);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(out));
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        url: `http://127.0.0.1:${addr.port}/api/mcp`,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

async function builtinQuickstartSmoke({ endpointUrl, readmeText }) {
  const errors = [];
  const postRpc = async (payload) => {
    const res = await fetch(endpointUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };

  const initJson = await postRpc({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'local-gate', version: '1.0.0' } },
  });
  if (!initJson?.result?.serverInfo?.name) errors.push('initialize missing serverInfo');

  const listJson = await postRpc({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  const tools = listJson?.result?.tools || [];
  if (!Array.isArray(tools) || tools.length === 0) errors.push('tools/list empty');

  let quickstartCommandsChecked = 0;
  const fenceRe = /```json\r?\n([\s\S]*?)```/gi;
  let m;
  while ((m = fenceRe.exec(readmeText)) !== null) {
    quickstartCommandsChecked++;
    try {
      JSON.parse(m[1]);
    } catch (e) {
      errors.push(`Invalid JSON snippet in README: ${e.message}`);
    }
  }
  return { ok: errors.length === 0, toolCount: tools.length, quickstartCommandsChecked, errors };
}

async function main() {
  const gateModPath = process.env.MCP_FULLSCORE_GATE_PATH || '';
  const publisherBin = process.env.MCP_PUBLISHER_BIN || '';
  const deslopLinter = process.env.DESLOP_LINTER_PATH || '';

  const checks = [];
  const pass = (name, detail) => checks.push({ name, passed: true, detail });
  const fail = (name, detail) => checks.push({ name, passed: false, detail });

  // 1. server.json strict metadata & brand-isolated repo whitelist check
  const serverJsonPath = path.join(ROOT, 'server.json');
  const serverJson = JSON.parse(fs.readFileSync(serverJsonPath, 'utf8'));
  const descLen = (serverJson.description || '').trim().length;
  const expectedRepo = 'https://github.com/SimInChina/siminchina-mcp';
  if (
    descLen >= 40 &&
    descLen <= 100 &&
    serverJson.repository?.url === expectedRepo &&
    serverJson.websiteUrl === 'https://siminchina.com'
  ) {
    pass('server_json_metadata', `title OK, descLen=${descLen} (40..100), icons=${serverJson.icons?.length || 0}, repo=${expectedRepo}`);
  } else {
    fail('server_json_metadata', `descLen=${descLen}, repo=${serverJson.repository?.url}`);
  }

  // 2. Optional official mcp-publisher schema validation when MCP_PUBLISHER_BIN is set
  if (publisherBin && fs.existsSync(publisherBin)) {
    try {
      const out = execFileSync(publisherBin, ['validate', 'server.json'], { cwd: ROOT, encoding: 'utf8' }).trim();
      pass('mcp_publisher_validate', out || 'valid');
    } catch (err) {
      fail('mcp_publisher_validate', String(err.stderr || err.stdout || err.message));
    }
  } else {
    pass('mcp_publisher_validate', 'skipped (set MCP_PUBLISHER_BIN to run remote registry schema validation)');
  }

  // 3. Quickstart Smoke Check (delegates to external runQuickstartSmokeCheck if configured, else builtin)
  const bridge = await startLocalRpcBridge();
  try {
    const readmeText = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
    let smokeRes;
    if (gateModPath && fs.existsSync(gateModPath)) {
      const { runQuickstartSmokeCheck } = await import(pathToFileURL(gateModPath).href);
      smokeRes = await runQuickstartSmokeCheck({
        endpointUrl: bridge.url,
        readmeText,
        serverJson,
        timeoutMs: 5000,
      });
    } else {
      smokeRes = await builtinQuickstartSmoke({ endpointUrl: bridge.url, readmeText });
    }
    if (smokeRes.ok && smokeRes.toolCount === 9) {
      pass(
        'official_quickstart_smoke',
        `initialize=OK, tools/list=${smokeRes.toolCount}, quickstartChecks=${smokeRes.quickstartCommandsChecked}`,
      );
    } else {
      fail('official_quickstart_smoke', smokeRes.errors.join('; ') || `toolCount=${smokeRes.toolCount}`);
    }
  } finally {
    await bridge.close();
  }

  // 4. README Depth, Tables, Zero .xml, Single-Hop Live 200 URLs
  const readmeText = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const rmWords = readmeText.split(/\s+/).filter(Boolean).length;
  const rmTables = (readmeText.match(/\| :---/g) || []).length;
  const hasXml = /\.xml\)/i.test(readmeText);
  const urls = [...new Set((readmeText.match(/https:\/\/siminchina\.com[^\s)\]"'`<]*/gi) || []).map((u) => u.replace(/[.,;:]+$/, '')))];
  const urlChecks = await Promise.all(
    urls.map(async (u) => {
      const r = await fetch(u, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(12000) });
      await r.arrayBuffer().catch(() => {});
      return { url: u, status: r.status };
    }),
  );
  const badUrls = urlChecks.filter((u) => u.status !== 200);
  if (rmWords >= 500 && rmTables >= 2 && !hasXml && urls.length >= 5 && badUrls.length === 0) {
    pass('readme_depth_and_live_urls', `${rmWords} words, ${rmTables} tables, ${urls.length} unique single-hop HTTP 200 deep links`);
  } else {
    fail(
      'readme_depth_and_live_urls',
      `words=${rmWords}, tables=${rmTables}, xml=${hasXml}, urls=${urls.length}, bad=${JSON.stringify(badUrls)}`,
    );
  }

  // 5. SKILL.md unpinned npx check
  const skillPath = path.join(ROOT, 'skills', 'siminchina', 'SKILL.md');
  const skillTxt = fs.readFileSync(skillPath, 'utf8');
  const npxMatches = skillTxt.match(/npx\s+(?:-y\s+)?([a-z0-9@/_-]+)(?!@\d)/gi) || [];
  const unpinned = npxMatches.filter((cmd) => !/@\d+\.\d+\.\d+|@latest/.test(cmd));
  if (unpinned.length === 0) {
    pass('skill_md_clawscan', '0 unpinned npx commands in skills/siminchina/SKILL.md');
  } else {
    fail('skill_md_clawscan', `Unpinned npx found: ${unpinned.join(', ')}`);
  }

  // 6. Multi-Marketplace Distribution Manifests & Non-Empty PNG Icons
  const requiredAssets = [
    'assets/marketplace-logo.png',
    'distribution/openclaw/assets/icon.png',
    '.cursor-plugin/plugin.json',
    '.claude-plugin/plugin.json',
    '.mcp.json',
    'mcp.json',
    'gemini-extension.json',
    'glama.json',
    'distribution/openclaw/.mcp.json',
    'distribution/openclaw/package.json',
    'distribution/openclaw/.cursor-plugin/plugin.json',
  ];
  const missingDist = requiredAssets.filter((rel) => {
    const fp = path.join(ROOT, rel);
    return !fs.existsSync(fp) || fs.statSync(fp).size === 0;
  });
  if (missingDist.length === 0) {
    pass('dist_manifests_and_icons', `All ${requiredAssets.length} distribution manifests and PNG icons present & non-empty`);
  } else {
    fail('dist_manifests_and_icons', `Missing/empty: ${missingDist.join(', ')}`);
  }

  // 7. Live icon.svg / logo.svg & logo.png reachability check
  const iconResults = await Promise.all(
    (serverJson.icons || []).map(async (ic) => {
      const r = await fetch(ic.src, { redirect: 'follow', signal: AbortSignal.timeout(12000) });
      const ct = r.headers.get('content-type') || '';
      await r.arrayBuffer().catch(() => {});
      return { src: ic.src, status: r.status, ct };
    }),
  );
  const badIcons = iconResults.filter((i) => i.status !== 200 || (!i.ct.includes('svg') && !i.ct.includes('image/')));
  if (iconResults.length > 0 && badIcons.length === 0) {
    pass('live_icons_reachability', iconResults.map((i) => `${i.status}:${i.src}`).join(' | '));
  } else {
    fail('live_icons_reachability', JSON.stringify(badIcons));
  }

  // 8. Public-repo privacy & local-path hygiene check across tracked source/config files
  const scanDirs = ['src', 'test', 'skills', '.cursor-plugin', '.claude-plugin', 'distribution'];
  const scanFiles = ['package.json', 'server.json', 'README.md', 'LICENSE', '.mcp.json', 'mcp.json', 'gemini-extension.json', 'glama.json', '.gitignore'];
  const allToScan = [];
  for (const f of scanFiles) {
    const fp = path.join(ROOT, f);
    if (fs.existsSync(fp)) allToScan.push(fp);
  }
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.(?:mjs|js|json|md|txt)$/i.test(e.name)) allToScan.push(full);
    }
  };
  for (const d of scanDirs) walk(path.join(ROOT, d));
  const localPathRe = /[A-Za-z]:[\\/]+(?:Soft|Users)[\\/]/i;
  const leaks = [];
  for (const fp of allToScan) {
    const txt = fs.readFileSync(fp, 'utf8');
    if (localPathRe.test(txt)) leaks.push(path.relative(ROOT, fp));
  }
  if (leaks.length === 0) {
    pass('public_repo_privacy_hygiene', `Scanned ${allToScan.length} tracked files: 0 local drive/user path leaks`);
  } else {
    fail('public_repo_privacy_hygiene', `Local path found in: ${leaks.join(', ')}`);
  }

  // 9. Optional de-slop-linter --strict when DESLOP_LINTER_PATH is set
  if (deslopLinter && fs.existsSync(deslopLinter)) {
    let deslopOk = true;
    const deslopDetails = [];
    for (const rel of ['README.md', 'skills/siminchina/SKILL.md']) {
      try {
        const out = execFileSync('node', [deslopLinter, path.join(ROOT, rel), '--strict', '--json'], { encoding: 'utf8' });
        const j = JSON.parse(out);
        deslopDetails.push(`${rel}=${j.status}(A=${j.totals?.A_hard ?? 0},B=${j.totals?.B_rewrite ?? 0})`);
        if (j.status !== 'PASS') deslopOk = false;
      } catch {
        deslopOk = false;
        deslopDetails.push(`${rel}=FAIL`);
      }
    }
    if (deslopOk) pass('de_slop_strict', deslopDetails.join(', '));
    else fail('de_slop_strict', deslopDetails.join(', '));
  } else {
    pass('de_slop_strict', 'skipped (set DESLOP_LINTER_PATH to enforce strict linter)');
  }

  console.log('\n=== SIMINCHINA-MCP LOCAL 100-PT FULL-SCORE GATE ===');
  for (const c of checks) {
    console.log(`  [${c.passed ? 'PASS' : 'FAIL'}] ${c.name.padEnd(28)} | ${c.detail}`);
  }
  const failed = checks.filter((c) => !c.passed);
  assert.equal(failed.length, 0, `Gate failed with ${failed.length} error(s)`);
  console.log(`\n[FULL-SCORE LOCAL GATE PASSED: ${checks.length}/${checks.length}]`);
}

main().catch((err) => {
  console.error('[GATE FAILED]', err.message);
  process.exit(1);
});
