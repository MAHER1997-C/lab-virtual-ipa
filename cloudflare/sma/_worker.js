const cookie='__Host-vli', lifetime=180*86400;
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('');
const random=()=>crypto.randomUUID().replaceAll('-','');
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store',...headers}});
const error=(message,status=400)=>json({message},status);
const session=(token,age)=>({'Set-Cookie':cookie+'='+token+'; Path=/; Max-Age='+age+'; HttpOnly; Secure; SameSite=Lax'});
async function handle(req,env){
 const url=new URL(req.url),path=url.pathname,now=Math.floor(Date.now()/1000);
 const read=['GET','HEAD'].includes(req.method);
 const db=env.DB, product='ipa-sma', admin=false;
 if(!admin&&['/admin','/admin.html','/admin/'].includes(path))return error('Tidak ditemukan.',404);
 const sql=(q,...p)=>db.prepare(q).bind(...p);
 const token=(req.headers.get('Cookie')||'').split(/; */).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1);
 const key=token?await hash(token):'';
 const current=()=>key&&db?sql('SELECT l.id,l.holder,l.expires FROM lab_sessions s JOIN licenses l ON s.license=l.id WHERE token=? AND s.product=? AND s.until_at>? AND l.revoked=0 AND (expires=0 OR expires>?)',key,product,now,now).first():null;
 async function asset(to){
   const target=new URL(req.url);target.pathname=to;
   const res=await env.ASSETS.fetch(new Request(target,req));
   const h=new Headers(res.headers);h.set('Cache-Control','private, no-store');h.set('Referrer-Policy','no-referrer');h.set('X-Content-Type-Options','nosniff');h.set('X-Frame-Options','SAMEORIGIN');
   if(['/admin','/aktivasi'].includes(to))h.set('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
   return new Response(res.body,{status:res.status,headers:h})
 }
 if(read&&['/aktivasi','/akses.js','/akses.css','/room.webp','/sw.js'].includes(path))return asset(path);
 if(read&&path==='/api/me')return json(await current()||{});
 if(path.startsWith('/api/')){
  if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return error('Permintaan ditolak.',403);
  if(!db)return error('Database lisensi belum terhubung.',503);
  if(Number(req.headers.get('Content-Length'))>4096)return error('Data terlalu panjang.');
  const b=await req.json().catch(()=>null);
  if(!b||typeof b!=='object')return error('Data tidak valid.');
  if(path==='/api/logout'){
    if(key)await sql('DELETE FROM lab_sessions WHERE token=? AND product=?',key,product).run();
    return json({ok:true},200,session('',0))
  }
  if(path==='/api/activate'){
    if(await current())return error('Profil ini sudah aktif. Lepaskan akses lama dahulu.');
    const code=String(b.code||'').toUpperCase().replace(/[\s-]/g,'');
    if(!/^VLI[A-F0-9]{32}$/.test(code))return error('Periksa kembali format kode VLI.');
    const t=random(),digest=await hash(code);
    const r=await sql('INSERT INTO lab_sessions(token,license,product,until_at) SELECT ?,l.id,g.product,? FROM licenses l JOIN grants_lab g ON g.license=l.id WHERE g.product=? AND digest IN (?,?) AND revoked=0 AND (expires=0 OR expires>?) AND (SELECT COUNT(*) FROM lab_sessions WHERE license=l.id AND product=g.product AND until_at>?) < seats',await hash(t),now+lifetime,product,digest,await hash('multi:'+code),now,now).run();
    if(!r.meta.changes)return error('Kode tidak sesuai produk, tidak aktif, masa berlaku habis, atau kuota penuh. Hubungi penjual.',403);
    return json({ok:true},200,session(t,lifetime))
  }
  return error('Tidak ditemukan.',404)
 }
 if(!read)return error('Metode ditolak.',405);
 if(!await current()){
  if(path.endsWith('.js')||path.endsWith('.css')||path.endsWith('.webp'))return error('Aktivasi diperlukan.',401);
  return asset('/aktivasi')
 }
 if(path.endsWith('.cjs')||path.endsWith('.md'))return error('Tidak ditemukan.',404);
 return asset(path)
}
export default {async fetch(req,env){try{return await handle(req,env)}catch{return error('Layanan lisensi belum siap. Periksa konfigurasi database.',503)}}}
