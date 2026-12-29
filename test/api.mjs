// server/Code.gs のしくみを確かめる（先に node test/server.mjs 8799 を動かしておく）
import fs from 'node:fs'; import assert from 'node:assert/strict';
const u = `http://127.0.0.1:${process.argv[2] || 8799}`, img = fs.readFileSync(new URL('../images/bg-street.jpg', import.meta.url)).toString('base64');
const c = async (action, b = {}) => (await fetch(process.env.API || u + '/api', { method: 'POST', body: JSON.stringify({ action, ...b }) })).json();
const code = process.env.JOIN || '123456', h = { code: process.env.HOST || 'test-host' };
assert.equal((await c('teams', { code: 'x' })).error, 'code'); assert.equal((await c('constructor')).error, 'unknown');
assert.deepEqual((await c('teams', { code: code.replace(/[0-9]/g, (d) => String.fromCharCode(d.charCodeAt(0) + 0xFEE0)) })).teams, []);
const a = await c('join', { code, name: '=1+1', team: '1/2' }), b = await c('join', { code, name: '007', team: '1/2' }), z = await c('join', { code, name: 'Z', team: '別' });
assert.equal((await c('join', { code, name: '007', team: '1/2' })).error, 'name'); assert.equal((await c('join', { code, name: ' ', team: 'x' })).error, 'empty');
assert.deepEqual((await c('teams', { code })).teams, ['1/2', '別']);
assert.equal((await c('sync', { token: '' })).error, 'auth'); assert.equal((await c('board', { code })).error, 'auth'); assert.equal((await c('board')).error, 'auth');
const P = (t, id, key = 'shujin', data = img) => c('photo', { token: t.token, id, key, label: '場所', data });
assert.equal((await P(a, 'photo-001', 'x')).error, 'bad'); assert.equal((await P(a, 'photo-001', 'shujin', 'PGh0')).error, 'image');
assert.equal((await P(a, 'photo-001')).places.shujin.status, '確認中');
assert.equal((await P(b, 'photo-002')).places.shujin.id, 'photo-001'); // 確認中は2枚目を増やさない
assert.deepEqual((await c('sync', { token: z.token })).places, {});
assert.equal((await c('image', { token: z.token, id: 'photo-001' })).error, 'none'); // ほかのチームの写真は見られない
assert.equal((await c('image', { token: b.token, id: 'photo-001' })).data, img);
assert.equal((await c('judge', { code, id: 'photo-001', mark: '○' })).error, 'auth');
assert.ok((await c('judge', { ...h, id: 'photo-001', mark: '×' })).ok);
assert.equal((await P(a, 'photo-001')).places.shujin.status, '×'); // 同じ写真の送り直しは増えない
assert.equal((await P(b, 'photo-003')).places.shujin.id, 'photo-003');
assert.equal((await c('judge', { ...h, id: 'photo-001', mark: '○' })).error, 'late');
assert.ok((await c('judge', { ...h, id: 'photo-003', mark: '○' })).ok);
assert.equal((await c('judge', { ...h, id: 'photo-003', mark: '×' })).error, 'late');
assert.equal((await c('sync', { token: a.token, at: '1 主人', page: '5/34', hint: 'まだ', miss: 2 })).places.shujin.status, '○');
await P(a, 'photo-004', 'walk'); await P(a, 'photo-004', 'walk');
const d = await c('board', h);
assert.deepEqual(d.photos.map((p) => p.id + p.status), ['photo-001×', 'photo-003○', 'photo-004']);
assert.deepEqual([d.members[0].name, d.members[1].name, d.members[0].page, d.members[0].miss], ['=1+1', '007', '5/34', 2]);
assert.equal(d.members[0].token, undefined);
console.log('すべて正常');
