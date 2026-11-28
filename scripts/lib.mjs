// 이 컴퓨터(node)에서 쓰는 도구: data/ 폴더 파일을 읽고 씀. 실제 기능은 lib-core.mjs (Cloudflare 서버와 같이 씀)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STORE, ENV, setConfig } from './lib-core.mjs';
export * from './lib-core.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA = path.join(ROOT, 'data');
setConfig(JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'site.json'), 'utf8')));
Object.assign(ENV, { ONESIGNAL_APP_ID: process.env.ONESIGNAL_APP_ID, ONESIGNAL_REST_API_KEY: process.env.ONESIGNAL_REST_API_KEY, STEAM_API_KEY: process.env.STEAM_API_KEY, DRY_RUN: process.env.DRY_RUN });
STORE.read = name => { try { return fs.readFileSync(path.join(DATA, name), 'utf8'); } catch { return null; } };
STORE.write = (name, text) => { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(path.join(DATA, name), text); };
