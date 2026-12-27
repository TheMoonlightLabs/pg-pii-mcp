#!/usr/bin/env node
import fs from 'node:fs';
import readline from 'node:readline';
import { maskRow, checkDrift } from '../src/masker.mjs';

const VERSION = '0.1.0';

function printHelp() {
  console.log(`pg-pii-mcp v${VERSION} — Zero-dep PII-Masking MCP Proxy & CI Masking-Drift Gate

Usage:
  pg-pii-mcp check <file.json> [--json]   Fail (exit 1) if unmasked PII (email/SSN/IBAN/phone) is found
  pg-pii-mcp mask <file.json>             Print PII-redacted JSON
  pg-pii-mcp serve                        Run as a stdio JSON-RPC 2.0 MCP server
  pg-pii-mcp --help                       Show this help
`);
}

function readJsonFile(filePath) {
  if (!filePath) {
    console.error('Error: missing <file.json> argument');
    process.exit(1);
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

function runCheck(args) {
  const jsonMode = args.includes('--json');
  const fileArg = args.find((a) => !a.startsWith('-'));
  const data = readJsonFile(fileArg);
  const res = checkDrift(data);
  if (jsonMode) {
    console.log(JSON.stringify(res, null, 2));
  } else if (res.ok) {
    console.log('[OK] Zero unmasked PII detected.');
  } else {
    console.error(`[FAIL] Detected ${res.leaks.length} unmasked PII leak(s):`);
    for (const l of res.leaks) console.error(`  - row ${l.row}: ${l.type}`);
  }
  if (!res.ok) process.exit(1);
}

function runMask(args) {
  const fileArg = args.find((a) => !a.startsWith('-'));
  const data = readJsonFile(fileArg);
  console.log(JSON.stringify(maskRow(data), null, 2));
}

function runMcpServer() {
  const TOOLS = [
    {
      name: 'mask_rows',
      description: 'Mask PII (emails, SSNs, IBANs, phone numbers) inline in query result rows.',
      inputSchema: {
        type: 'object',
        properties: { rows: { type: 'array', description: 'Array of row objects' } },
        required: ['rows']
      }
    },
    {
      name: 'check_pii_drift',
      description: 'Check rows for unmasked PII leaks (CI masking-drift gate).',
      inputSchema: {
        type: 'object',
        properties: { rows: { type: 'array', description: 'Array of row objects' } },
        required: ['rows']
      }
    }
  ];

  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  const send = (obj) => process.stdout.write(JSON.stringify(obj) + '\n');

  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let req;
    try { req = JSON.parse(trimmed); } catch {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      return;
    }
    if (!req || typeof req !== 'object' || Array.isArray(req) || req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
      const errId = (req && typeof req === 'object' && !Array.isArray(req) && req.id !== undefined) ? req.id : null;
      send({ jsonrpc: '2.0', id: errId, error: { code: -32600, message: 'Invalid Request' } });
      return;
    }

    const { id, method, params } = req;
    const isNotification = id === undefined;

    if (method === 'initialize') {
      if (!isNotification) {
        send({
          jsonrpc: '2.0',
          id,
          result: { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'pg-pii-mcp', version: VERSION } }
        });
      }
    } else if (method === 'notifications/initialized') {
      // no-op
    } else if (method === 'tools/list') {
      if (!isNotification) send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    } else if (method === 'tools/call') {
      if (isNotification) return;
      const toolName = params?.name;
      const rows = params?.arguments?.rows;
      if (!Array.isArray(rows)) {
        send({ jsonrpc: '2.0', id, error: { code: -32602, message: 'Invalid params: arguments.rows must be an array' } });
        return;
      }
      if (toolName === 'mask_rows') {
        send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(maskRow(rows), null, 2) }] } });
      } else if (toolName === 'check_pii_drift') {
        send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(checkDrift(rows), null, 2) }] } });
      } else {
        send({ jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown tool: ${toolName}` } });
      }
    } else if (!isNotification) {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  });
}

const [, , cmd, ...rest] = process.argv;
if (!cmd || cmd === '--help' || cmd === '-h') printHelp();
else if (cmd === 'check') runCheck(rest);
else if (cmd === 'mask') runMask(rest);
else if (cmd === 'serve') runMcpServer();
else {
  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}
