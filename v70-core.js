'use strict';
// Standalone encrypted archive. Never changes the existing V4 vault or cloud format.
const FP70=(()=>{
 const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true}),F='finance-sovereign-archive-v1',MAX=20*1024*1024,ITER=600000;
 const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
 const b64=b=>{let s='';b=new Uint8Array(b);for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(s)};
 const bytes=(s,max,exact)=>{if(typeof s!=='string'||s.length>Math.ceil(max/3)*4||s.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))throw Error('Dữ liệu mã hóa không hợp lệ');let a=Uint8Array.from(atob(s),x=>x.charCodeAt(0));if(a.length>max||(exact!==undefined&&a.length!==exact))throw Error('Kích thước không hợp lệ');return a};
 const key=b=>crypto.subtle.importKey('raw',b,{name:'AES-GCM'},false,['encrypt','decrypt']);
 const pkey=async(p,s)=>{if(typeof p!=='string'||p.length<12||p.length>1024)throw Error('Mật khẩu cần 12–1024 ký tự');let k=await crypto.subtle.importKey('raw',te.encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:s,iterations:ITER},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
 const recovery=()=>b64(rnd(32));
 const aad=(h,role)=>te.encode(JSON.stringify([F,h.id,h.created,h.codec,role]));
 async function encrypt(k,b,h,r){let iv=rnd(12);return {iv:b64(iv),ct:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(h,r)},k,b))}}
 async function decrypt(k,b,h,r,max){return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(b.iv,12,12),additionalData:aad(h,r)},k,bytes(b.ct,max+16)))}
 async function stream(b,kind,limit){let reader=new Blob([b]).stream().pipeThrough(kind==='gzip'?new CompressionStream('gzip'):new DecompressionStream('gzip')).getReader(),chunks=[],size=0;try{for(;;){let {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit)throw Error('Dữ liệu vượt giới hạn giải nén');chunks.push(value)}let out=new Uint8Array(size),p=0;for(let c of chunks){out.set(c,p);p+=c.length}return out}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}}
 function header(a){if(!a||a.format!==F||typeof a.id!=='string'||!/^[0-9a-f-]{36}$/.test(a.id)||!Number.isSafeInteger(a.created)||a.created<0||!['raw','gzip'].includes(a.codec)||a.kdf!=='PBKDF2-SHA256-600000'||!a.password||!a.recovery||!a.payload)throw Error('Không đúng định dạng Sovereign');bytes(a.salt,16,16);return {id:a.id,created:a.created,codec:a.codec}}
 async function create(snapshot,pass,recoveryCode,{compress=true}={}){let raw=te.encode(JSON.stringify(snapshot));if(raw.length>MAX)throw Error('Bản sao vượt 20 MiB dữ liệu gốc');let h={id:crypto.randomUUID(),created:Date.now(),codec:'raw'},payload=raw;if(compress&&typeof CompressionStream!=='undefined'){try{let z=await stream(raw,'gzip',MAX);if(z.length<raw.length){payload=z;h.codec='gzip'}}catch{}}let secret=rnd(32),salt=rnd(16),rk=bytes(recoveryCode,32,32);try{let dk=await key(secret);return {format:F,...h,kdf:'PBKDF2-SHA256-600000',salt:b64(salt),password:await encrypt(await pkey(pass,salt),secret,h,'password'),recovery:await encrypt(await key(rk),secret,h,'recovery'),payload:await encrypt(dk,payload,h,'payload')}}finally{secret.fill(0);rk.fill(0)}}
 async function unwrap(a,credential,mode){let h=header(a);if(!['password','recovery'].includes(mode))throw Error('Phương thức không hợp lệ');let rk=mode==='recovery'?bytes(credential.trim(),32,32):null;try{let k=mode==='password'?await pkey(credential,bytes(a.salt,16,16)):await key(rk);let d=await decrypt(k,a[mode],h,mode,32);if(d.length!==32)throw Error('Khóa không hợp lệ');return d}finally{rk?.fill(0)}}
 async function open(a,credential,mode='password'){let h=header(a),d=await unwrap(a,credential,mode);try{let p=await decrypt(await key(d),a.payload,h,'payload',MAX);if(h.codec==='gzip'){if(typeof DecompressionStream==='undefined')throw Error('Thiết bị không hỗ trợ giải nén gzip');p=await stream(p,'gunzip',MAX)}if(p.length>MAX)throw Error('Bản sao quá lớn');return JSON.parse(td.decode(p))}finally{d.fill(0)}}
 async function rewrap(a,oldCredential,mode,newPass){let h=header(a),d=await unwrap(a,oldCredential,mode),salt=rnd(16);try{await open(a,oldCredential,mode);let next={...a,salt:b64(salt),password:await encrypt(await pkey(newPass,salt),d,h,'password')};await open(next,newPass);return next}finally{d.fill(0)}}
 // Full rotation creates an independent archive with a new ID, DEK and recovery credential.
 // Prior files remain decryptable by their original credentials; no remote revocation is implied.
 async function rotate(a,credential,mode,newPass,newRecovery){
   let h=header(a),raw=bytes(newRecovery,32,32),oldKey=null;
   try{oldKey=await unwrap(a,credential,mode);let sameRecovery=false;try{let old=await decrypt(await key(raw),a.recovery,h,'recovery',32);try{sameRecovery=old.length===32&&old.every((v,i)=>v===oldKey[i])}finally{old.fill(0)}}catch{}if(sameRecovery)throw Error('Recovery Key mới phải khác khóa cũ');let samePassword=false;try{let prior=await unwrap(a,newPass,'password');try{samePassword=prior.every((v,i)=>v===oldKey[i])}finally{prior.fill(0)}}catch{}if(samePassword)throw Error('Mật khẩu mới phải khác mật khẩu cũ');let snapshot=await open(a,credential,mode);let next=await create(snapshot,newPass,newRecovery);let p=await open(next,newPass),r=await open(next,newRecovery,'recovery');if(JSON.stringify(p)!==JSON.stringify(snapshot)||JSON.stringify(r)!==JSON.stringify(snapshot))throw Error('Xác minh xoay khóa thất bại');return next}finally{raw.fill(0);oldKey?.fill(0)}
 }
 async function fingerprint(raw){if(!(raw instanceof Uint8Array)||raw.byteLength>30*1024*1024)throw Error('Tệp vượt giới hạn kiểm tra');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('')}
 function normalized(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d')}
 // Forecast is explicitly a scenario, not an automated posting engine.
 function forecast(n,now,days,delta=0){if(!Number.isInteger(days)||days<1||days>365||!Number.isSafeInteger(delta))throw Error('Kịch bản không hợp lệ');let start=Date.parse(now+'T00:00:00Z');if(!Number.isFinite(start)||new Date(start).toISOString().slice(0,10)!==now)throw Error('Ngày không hợp lệ');let bal=n.wallets.reduce((s,w)=>s+BigInt(w.opening),0n),map=new Map();const sign=t=>t.type==='income'?BigInt(t.amount):t.type==='expense'?-BigInt(t.amount):0n;for(let t of n.transactions){if(t.date<=now)bal+=sign(t);else map.set(t.date,(map.get(t.date)||0n)+sign(t))}for(let t of n.pro?.p50?.cashplans||[])if(t.date>now)map.set(t.date,(map.get(t.date)||0n)+sign(t));let rows=[],min=bal,opening=bal;for(let i=1;i<=days;i++){let d=new Date(start+i*86400000).toISOString().slice(0,10);bal+=(map.get(d)||0n)+BigInt(delta);if(bal<min)min=bal;rows.push({date:d,balance:String(bal)})}return {opening:String(opening),end:String(bal),min:String(min),rows}}
 function matchBlob(a,b){return a?.format==='finance-encrypted-v1'&&b?.format===a.format&&a.salt===b.salt&&a.iv===b.iv&&a.ciphertext===b.ciphertext}
 async function recoveryDrill(){
   const sample={format:'finance-pro-v3',data:{transactions:[{id:'sample-only',amount:25000,type:'expense',date:'2026-01-01'}]},photos:{}};
   const pass='sample-'+crypto.randomUUID(), rk=recovery(), expected=JSON.stringify(sample);
   const archive=await create(sample,pass,rk,{compress:false});
   // Simulate a file round trip, not a write to the live database.
   const read=JSON.parse(JSON.stringify(archive));
   const password=JSON.stringify(await open(read,pass))===expected;
   const recoveryKey=JSON.stringify(await open(read,rk,'recovery'))===expected;
   const reject=async(fn)=>{try{await fn();return false}catch{return true}};
   const wrongPassword=await reject(()=>open(read,pass+'-incorrect'));
   const wrongKey=await reject(()=>open(read,recovery(),'recovery'));
   const changed=JSON.parse(JSON.stringify(read));changed.payload.ct=(changed.payload.ct[0]==='A'?'B':'A')+changed.payload.ct.slice(1);
   const tamper=await reject(()=>open(changed,pass));
   return {password,recoveryKey,wrongPassword,wrongKey,tamper};
 }
 return {F,MAX,recovery,create,open,rewrap,rotate,fingerprint,forecast,normalized,matchBlob,recoveryDrill};
})();
if(typeof module!=='undefined')module.exports=FP70;
