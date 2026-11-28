'use strict';
// Three-way reconciliation; no automatic deletion or last-writer-wins.
const FP7B=(()=>{
 const copy=x=>JSON.parse(JSON.stringify(x));
 function canon(x){if(x===undefined)return 'undefined';if(x===null||typeof x!=='object')return JSON.stringify(x);if(Array.isArray(x))return '['+x.map(canon).join(',')+']';return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}'}
 const eq=(a,b)=>canon(a)===canon(b);
 function index(n){if(!Array.isArray(n?.transactions))throw Error('Thiếu danh sách giao dịch');let m=new Map();for(const t of n.transactions){if(!t||typeof t.id!=='string'||m.has(t.id))throw Error('ID giao dịch không hợp lệ hoặc trùng');m.set(t.id,t)}return m}
 const fields=new Set(['id','type','amount','date','note','wallet','category','to','tags','project','fund']);
 const simple=t=>t&&Object.keys(t).every(k=>fields.has(k))&&!t.project&&!t.fund&&['income','expense','transfer'].includes(t.type);
 function refs(n){let out=new Set();function walk(x){if(typeof x==='string'){out.add(x);return}if(x&&typeof x==='object'){for(let [k,v] of Object.entries(x)){out.add(k);walk(v)}}}for(let [k,v] of Object.entries(n)){if(k==='transactions')continue;if(k==='pro'){for(let [p,z] of Object.entries(v||{})){if(p==='p60'){for(let [j,q] of Object.entries(z||{})){if(j!=='history')walk(q);else for(let h of q||[]){if(h.kind==='delete')out.add(h.id)}}}else if(p==='v4'){for(let [j,q] of Object.entries(z||{}))if(j!=='audit')walk(q)}else walk(z)}}else walk(v)}for(let t of n.transactions)for(let [k,v] of Object.entries(t))if(k!=='id')walk(v);return out}
 function contextOK(t,l,r){let lw=l.wallets?.find(w=>w.id===t.wallet),rw=r.wallets?.find(w=>w.id===t.wallet);if(!lw||!rw||!eq(lw,rw))return false;if(t.type==='transfer'){let a=l.wallets?.find(w=>w.id===t.to),b=r.wallets?.find(w=>w.id===t.to);return !!a&&!!b&&eq(a,b)}let a=l.categories?.[t.type]?.find(c=>c.id===t.category),b=r.categories?.[t.type]?.find(c=>c.id===t.category);return !!a&&!!b&&eq(a,b)}
 function plan(base,local,remote){let b=index(base),l=index(local),r=index(remote),lr=refs(local),rr=refs(remote),br=refs(base),rows=[];for(let id of new Set([...b.keys(),...l.keys(),...r.keys()])){let x=b.get(id),y=l.get(id),z=r.get(id),kind;if(eq(y,z))kind='same';else if(eq(z,x))kind='local';else if(!eq(y,x))kind='conflict';else if(!z)kind='remote-delete';else if(!simple(z)||(x&&!simple(x))||lr.has(id)||rr.has(id)||br.has(id)||!contextOK(z,local,remote)||(x&&!contextOK(x,local,remote)))kind='linked';else kind=x?'remote-edit':'remote-add';rows.push({id,kind,base:x,local:y,remote:z})}return rows}
 function apply(base,local,remote,ids){if(!Array.isArray(ids)||new Set(ids).size!==ids.length)throw Error('Danh sách chọn không hợp lệ');let rows=plan(base,local,remote),map=new Map(rows.map(x=>[x.id,x])),out=copy(local),tx=index(out);for(let id of ids){let row=map.get(id);if(!row||!['remote-add','remote-edit'].includes(row.kind))throw Error('Không thể hợp nhất mục đã chọn');tx.set(id,copy(row.remote))}out.transactions=[...tx.values()];return out}
 return {plan,apply,eq};
})();
if(typeof module!=='undefined')module.exports=FP7B;
