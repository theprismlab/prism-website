#!/usr/bin/env node
// Calls each API endpoint in src/utils/api.js and logs the result.
//
// Usage:
//   node scripts/call-api-endpoints.mjs                 # all GET endpoints
//   node scripts/call-api-endpoints.mjs screens cellLines   # only the named endpoints
//   node scripts/call-api-endpoints.mjs --full          # print full response bodies
//   node scripts/call-api-endpoints.mjs --first         # log only the first item of array responses
//   node scripts/call-api-endpoints.mjs --post=submission:payload.json
//                                                        # also run a POST with the given payload file
//   API_URL=https://... node scripts/call-api-endpoints.mjs   # override VITE_API_URL from .env
//
// Results are written to scripts/api-logs/<timestamp>.json

import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import axios from 'axios';
import * as api from '../src/utils/api.js';

// Record every request axios sends so each log shows exactly what went over the wire.
let requestLog = [];
axios.interceptors.request.use((config) => {
  requestLog.push({
    method: config.method?.toUpperCase(),
    url: config.url,
    headers: config.headers?.toJSON ? config.headers.toJSON() : { ...config.headers },
    body: config.data ?? null,
  });
  return config;
});

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function loadEnv() {
  const envPath = join(root, '.env');
  if (!existsSync(envPath)) return {};
  const out = {};
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && !line.trim().startsWith('#')) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return out;
}

const env = loadEnv();
const apiURL = process.env.API_URL || env.VITE_API_URL;
if (!apiURL) {
  console.error('No API URL. Set VITE_API_URL in .env or pass API_URL=...');
  process.exit(1);
}

const args = process.argv.slice(2);
const full = args.includes('--full');
const firstOnly = args.includes('--first');
const postArgs = args.filter((a) => a.startsWith('--post=')).map((a) => a.slice(7));
const selected = args.filter((a) => !a.startsWith('--'));

// name -> { fn, args } for every GET endpoint. POST endpoints are only run with --post.
const GET_ENDPOINTS = {
  submissionMessage: { fn: api.fetchSubmissionMessage, args: [] },
  submissionMessageMTS: { fn: api.fetchSubmissionMessage, args: ['MTS'] },
  collaborators: { fn: api.getCollaboratorList, args: [] },
  screens: { fn: api.findScreens, args: [] },
  cellLines: { fn: api.getCellLines, args: [] },
  screenInfo: { fn: api.getSubbmissionScreenInfo, args: [] },
  screenInfoMTS: { fn: api.getSubbmissionScreenInfo, args: ['MTS'] },
};

const POST_ENDPOINTS = {
  submission: api.postSubmission,
  nominations: api.postNominations,
};

function summarize(data) {
  if (Array.isArray(data)) {
    return { type: 'array', length: data.length, first: data[0] };
  }
  if (data && typeof data === 'object') {
    return { type: 'object', keys: Object.keys(data) };
  }
  return { type: typeof data, value: data };
}

async function run(name, fn, fnArgs) {
  const start = Date.now();
  const entry = { name, args: fnArgs, startedAt: new Date(start).toISOString() };
  requestLog = [];
  try {
    const data = await fn(apiURL, ...fnArgs);
    entry.ok = true;
    entry.ms = Date.now() - start;
    entry.summary = summarize(data);
    entry.data = data;
    console.log(`✔ ${name} (${entry.ms} ms)`);
    console.log(JSON.stringify(full ? data : entry.summary, null, 2));
  } catch (err) {
    entry.ok = false;
    entry.ms = Date.now() - start;
    entry.error = {
      message: err.message,
      status: err.response?.status,
      url: err.config?.url,
      body: err.response?.data,
    };
    console.log(`✘ ${name} (${entry.ms} ms)`);
    console.log(JSON.stringify(entry.error, null, 2));
  }
  // requests[0] is the temp_api_key fetch; the last one is the endpoint call itself.
  entry.requests = requestLog;
  console.log('request:', JSON.stringify(requestLog.at(-1), null, 2));
  console.log('');
  return entry;
}

const results = [];
console.log(`API: ${apiURL}\n`);

const names = selected.length ? selected : Object.keys(GET_ENDPOINTS);
for (const name of names) {
  const ep = GET_ENDPOINTS[name];
  if (!ep) {
    console.log(`? unknown endpoint "${name}" (known: ${Object.keys(GET_ENDPOINTS).join(', ')})\n`);
    continue;
  }
  results.push(await run(name, ep.fn, ep.args));
}

for (const spec of postArgs) {
  const [name, file] = spec.split(':');
  const fn = POST_ENDPOINTS[name];
  if (!fn || !file) {
    console.log(`? --post expects name:payload.json with name in ${Object.keys(POST_ENDPOINTS).join(', ')}\n`);
    continue;
  }
  const payload = JSON.parse(readFileSync(resolve(file), 'utf8'));
  results.push(await run(`POST ${name}`, fn, [payload]));
}

const logDir = join(root, 'scripts', 'api-logs');
mkdirSync(logDir, { recursive: true });
for (const entry of results) {
  const safeName = entry.name.replace(/[^A-Za-z0-9_-]+/g, '_');
  // Keep only the endpoint request (drop the temp_api_key fetch) and the result.
  const request = entry.requests.at(-1) ?? null;
  const out = { name: entry.name, request };
  if (entry.ok) {
    const data = entry.data;
    if (firstOnly && Array.isArray(data)) {
      out.total = data.length;
      out.response = data[0] ?? null;
    } else {
      out.response = data;
    }
  } else {
    out.error = entry.error;
  }
  writeFileSync(join(logDir, `${safeName}.json`), JSON.stringify(out, null, 2));
}

const failed = results.filter((r) => !r.ok).length;
console.log(`${results.length - failed}/${results.length} succeeded. Logs: ${logDir}/<endpoint>.json`);
process.exit(failed ? 1 : 0);
