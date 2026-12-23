// Synthetic local data only; no production D1 access.
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
const db = new DatabaseSync(':memory:');
db.exec(`
CREATE TABLE licenses(id TEXT PRIMARY KEY, holder TEXT, kind TEXT, seats INTEGER, expires INTEGER, issued INTEGER, digest TEXT UNIQUE, revoked INTEGER DEFAULT 0);
CREATE TABLE grants_lab(license TEXT, product TEXT, PRIMARY KEY(license,product));
CREATE TABLE lab_sessions(token TEXT PRIMARY KEY, license TEXT, product TEXT, until_at INTEGER);
`);
const code = () => 'VLI' + randomUUID().replaceAll('-', '').toUpperCase();
const digest = code => createHash('sha256').update(code).digest('hex');
const master = code(), personal = code();
db.prepare('INSERT INTO licenses VALUES(?,?,?,?,?,?,?,0)').run('master','Pemilik uji','Master',5,0,0,digest('multi:'+master));
db.prepare('INSERT INTO licenses VALUES(?,?,?,?,?,?,?,0)').run('personal','Pembeli uji','Personal',5,0,0,digest(personal));
for (const p of ['sd','smp','sma']) db.prepare('INSERT INTO grants_lab VALUES(?,?)').run('master','ipa-'+p);
db.prepare('INSERT INTO grants_lab VALUES(?,?)').run('personal','ipa-sd');
const env = {
 DB: {prepare(q) { return {bind(...params) {return {first: async () => db.prepare(q).get(...params), run: async () => ({meta:{changes:db.prepare(q).run(...params).changes}})};}};}},
 ASSETS: {fetch: async req => new Response(new URL(req.url).pathname)}
};
for (const level of ['sd','smp','sma']) {
 const worker = (await import('./'+level+'/_worker.js')).default;
 const origin = 'https://lab.test';
 const get = (path, cookie='') => worker.fetch(new Request(origin+path,{headers:{Cookie:cookie}}),env);
 const post = (path, body, cookie='', from=origin) => worker.fetch(new Request(origin+path,{method:'POST',headers:{Origin:from,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(body)}),env);
 assert.equal(await (await get('/')).text(),'/aktivasi');
 assert.equal(await (await get('/lab.html')).text(),'/aktivasi');
 assert.equal((await get('/assets/lab-shared.js')).status,401);
 assert.equal((await get('/room.webp')).status,200);
 assert.equal((await get('/admin')).status,404);
 assert.equal((await post('/api/activate',{code:'invalid'})).status,400);
 assert.equal((await post('/api/activate',{code:master},'','https://other.test')).status,403);
 let cookie;
 for(let i=0;i<5;i++) {
  const r=await post('/api/activate',{code:master});
  assert.equal(r.status,200);
  const header=r.headers.get('Set-Cookie');
  assert.match(header,/HttpOnly; Secure; SameSite=Lax/);
  cookie=header.split(';')[0];
  assert.equal(await (await get('/lab.html',cookie)).text(),'/lab.html');
 }
 assert.equal((await post('/api/activate',{code:master})).status,403);
 assert.equal((await get('/admin',cookie)).status,404);
 assert.equal((await (await get('/api/me',cookie)).json()).id,'master');
 assert.equal((await post('/api/logout',{},cookie)).status,200);
 assert.equal(await (await get('/lab.html',cookie)).text(),'/aktivasi');
 const p=await post('/api/activate',{code:personal});
 assert.equal(p.status,level==='sd'?200:403);
 const html=await readFile(new URL('./'+level+'/aktivasi.html',import.meta.url),'utf8');
 for(const id of ['activate','code','active','identity','logout','msg']) assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(html,/email atau WhatsApp/);
 console.log(level+': PASS gate, public assets, master, 5 seats/product, isolation, logout, origin, admin denied');
}
