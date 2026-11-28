'use strict';
// Experimental per-operation protocol. No production data or credentials.
const FP7B2=(()=>{
 const F='finance-delta-lab-v1', ZERO='0'.repeat(64), MAX=16384, te=new TextEncoder(), td=new TextDecoder('utf-8',{fatal:true});
 const copy=x=>JSON.parse(JSON.stringify(x));
 const canon=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canon).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';
 const eq=(a,b)=>canon(a)===canon(b), hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join(''), sha=async s=>hex(await crypto.subtle.digest('SHA-256',te.encode(s)));
 const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))), un64=s=>Uint8Array.from(atob(s),v=>v.charCodeAt(0));
 const hash=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s), uuid=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s), id=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(s);
 function exact(o,keys){return o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join('|')===keys.slice().sort().join('|')}
 function binary(s,min,max){if(typeof s!=='string'||s.length>Math.ceil(max/3)*4||s.length%4||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))throw Error('Invalid base64');let b=un64(s);if(b.length<min||b.length>max||b64(b)!==s)throw Error('Invalid binary');return b}
 function envelope(e){if(!exact(e,['format','stream','op','seq','prev','iv','ct'])||e.format!==F||!uuid(e.stream)||!uuid(e.op)||!Number.isSafeInteger(e.seq)||e.seq<1||!hash(e.prev))throw Error('Invalid envelope');binary(e.iv,12,12);binary(e.ct,17,MAX);return e}
 function tx(t){return exact(t,['id','type','amount','date','note'])&&id(t.id)&&['income','expense'].includes(t.type)&&Number.isSafeInteger(t.amount)&&t.amount>0&&typeof t.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(t.date)&&Number.isFinite(Date.parse(t.date))&&new Date(t.date+'T00:00:00Z').toISOString().slice(0,10)===t.date&&typeof t.note==='string'&&t.note.length<=120}
 function change(c){if(!exact(c,['id','before','after'])||!id(c.id)||!([c.before,c.after].every(t=>t===null||(tx(t)&&t.id===c.id)))||(c.before===null&&c.after===null)||eq(c.before,c.after))throw Error('Invalid sample operation');return c}
 const aad=e=>te.encode(canon({format:e.format,stream:e.stream,op:e.op,seq:e.seq,prev:e.prev}));
 const digest=e=>sha(canon(envelope(e))), key=()=>crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 function start(stream){if(!uuid(stream))throw Error('Invalid stream');return {stream,seq:0,head:ZERO,records:new Map(),deleted:new Set()}}
 async function seal(k,s,c){change(c);let e={format:F,stream:s.stream,op:crypto.randomUUID(),seq:s.seq+1,prev:s.head,iv:b64(crypto.getRandomValues(new Uint8Array(12)))};e.ct=b64(await crypto.subtle.encrypt({name:'AES-GCM',iv:un64(e.iv),additionalData:aad(e)},k,te.encode(canon(c))));return envelope(e)}
 async function apply(k,s,e){envelope(e);if(e.stream!==s.stream||e.seq!==s.seq+1||e.prev!==s.head)throw Error('Stale or broken chain');let raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(e.iv),additionalData:aad(e)},k,un64(e.ct));let c=change(JSON.parse(td.decode(raw))),old=s.records.get(c.id)||null;if(!eq(old,c.before)||s.deleted.has(c.id))throw Error('Conflict or deleted ID');let records=new Map(s.records),deleted=new Set(s.deleted);if(c.after===null){records.delete(c.id);deleted.add(c.id)}else records.set(c.id,copy(c.after));return {stream:s.stream,seq:e.seq,head:await digest(e),records,deleted}}
 async function replay(k,s,events,expected){let next=s;for(const e of events)next=await apply(k,next,e);if(expected&&(next.seq!==expected.seq||next.head!==expected.head))throw Error('Head mismatch');return next}
 async function demo(){let stream=crypto.randomUUID(),k=await key(),s=start(stream),t={id:'sample1',type:'expense',amount:35000,date:'2026-12-01',note:'Dữ liệu mẫu'},first=await seal(k,s,{id:t.id,before:null,after:t});let a=await apply(k,s,first),second=await seal(k,a,{id:t.id,before:t,after:{...t,amount:45000}}),b=await apply(k,a,second);let stale=false,tamper=false;try{await apply(k,b,second)}catch{stale=true}try{let bad={...second,ct:second.ct.replace(/^./,x=>x==='A'?'B':'A')};await apply(k,a,bad)}catch{tamper=true}let restored=await replay(k,start(stream),[first,second],b);return {events:2,bytes:te.encode(JSON.stringify([first,second])).length,stale,tamper,restored:restored.records.get(t.id).amount===45000}}
 return {F,ZERO,MAX,canon,envelope,digest,key,start,seal,apply,replay,demo};
})();
if(typeof module!=='undefined')module.exports=FP7B2;
