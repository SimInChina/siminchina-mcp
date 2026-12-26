#!/usr/bin/env node
/**
 * SimInChina Read-Only Standalone Stdio MCP Server (Zero Dependencies, Zero API Keys)
 * Canonical Reference: https://siminchina.com/ | https://siminchina.com/llms-full.txt
 */

import readline from 'node:readline';
import { MCP_TOOLS, executeMcpTool } from './mcp-tools.mjs';
import { CARRIERS, CHINA_APPS, DEVICES, PLANS } from './engine.mjs';

const SERVER_PKG_NAME = 'siminchina-mcp';
const SERVER_INFO = {
  name: SERVER_PKG_NAME,
  version: '1.0.0',
};

const PROTOCOL_VERSION = '2024-11-05';

const RESOURCES = [
  {
    uri: 'siminchina://dataset/plans',
    name: 'China Connectivity Plans (12 records)',
    description: '8 travel eSIMs, 2 mainland physical +86 SIM cards, and 2 overseas pocket Wi-Fi services verified 2026-12-25.',
    mimeType: 'application/json',
  },
  {
    uri: 'siminchina://dataset/roaming-carriers',
    name: 'Home Carrier Roaming Tariffs (15 carriers)',
    description: 'International roaming schedules for China across US, UK, AU, SG, and MY carriers.',
    mimeType: 'application/json',
  },
  {
    uri: 'siminchina://dataset/china-apps',
    name: 'China App +86 Matrix (20 apps)',
    description: 'Foreign-number compatibility and Alipay/WeChat mini-program workarounds across 20 China apps.',
    mimeType: 'application/json',
  },
  {
    uri: 'siminchina://dataset/devices',
    name: 'Smartphone Hardware Compatibility (35 devices)',
    description: 'Regional eSIM support, SIM trays, China 5-model carrier eSIM whitelist, and Pixel VoLTE profiles.',
    mimeType: 'application/json',
  },
];

export function handleJsonRpcRequest(req) {
  const { id, method, params } = req || {};
  if (method === 'notifications/initialized') return null;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {}, resources: {} },
        serverInfo: SERVER_INFO,
      },
    };
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const toolArgs = params?.arguments || {};
    const data = executeMcpTool(toolName, toolArgs);
    return {
      jsonrpc: '2.0',
      id,
      result: {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        isError: Boolean(data?.error),
      },
    };
  }

  if (method === 'resources/list') {
    return { jsonrpc: '2.0', id, result: { resources: RESOURCES } };
  }

  if (method === 'resources/read') {
    const uri = params?.uri;
    const payloadMap = {
      'siminchina://dataset/plans': PLANS,
      'siminchina://dataset/roaming-carriers': CARRIERS,
      'siminchina://dataset/china-apps': CHINA_APPS,
      'siminchina://dataset/devices': DEVICES,
    };
    if (!Object.prototype.hasOwnProperty.call(payloadMap, uri)) {
      return { jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown resource URI: ${uri}` } };
    }
    return {
      jsonrpc: '2.0',
      id,
      result: {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(payloadMap[uri], null, 2),
          },
        ],
      },
    };
  }

  if (id !== undefined) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  }
  return null;
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());
if (isMain) {
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let req;
    try {
      req = JSON.parse(trimmed);
    } catch {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      return;
    }

    try {
      const response = handleJsonRpcRequest(req);
      if (response) send(response);
    } catch (err) {
      if (req.id !== undefined) {
        send({
          jsonrpc: '2.0',
          id: req.id,
          error: { code: -32603, message: err?.message || 'Internal error' },
        });
      }
    }
  });
}
