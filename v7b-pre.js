'use strict';
function install7B(){
 const prevSettings=settingsV3,prevRender=render;
 settingsV3=()=>settingsPanel41('sync7b','Sovereign Sync','Đối chiếu ba phiên bản · Beta Preview',card(`<div class="stack">${B('Đối chiếu thay đổi từng giao dịch','compare7b')}${B('Lưu riêng bản máy chủ (.json)','exportRemote4')}${B('Kiểm tra bản sao máy chủ','verifyCloud50')}${B('Lịch sử bản sao','historyCloud4')}</div>`+muted('Không tự ghi lên máy chủ. Dùng bản gốc từ lần đồng bộ trước; nếu không còn lịch sử, dừng để bảo vệ dữ liệu.')))+prevSettings();
 render=()=>{prevRender();if(!locked&&!locking4){document.querySelector('.eyebrow').textContent='FINANCE PRO · 7.0 RC1';document.querySelector('.security-edition').textContent='Sovereign Sync · Beta Preview'}};
 Object.assign(actions,{compare7b:()=>{
  if(data.pro.hide)return notify('Tắt ẩn số dư để xem rõ dữ liệu trước khi đối chiếu.');
  if(locked||locking4||blocked||failed4||syncBusy4)return notify('Mở kho và chờ lưu/đồng bộ hoàn tất trước.');
  if(!confirm('Tạm dừng đồng bộ tự động để đối chiếu. Hãy lưu riêng bản cục bộ và bản máy chủ trước khi chọn áp dụng. Tiếp tục?'))return;
  auto4=false;cloudPass4=null;autoStatus4('Đã tạm dừng để đối chiếu.');
  modal('Đối chiếu ba phiên bản',field('Mật khẩu mã hóa đám mây','pass7b','password','','required minlength="12" autocomplete="off"')+muted('Bản gốc là revision lưu trên thiết bị. Không dùng bản lịch sử tùy ý để suy đoán. Không tự xóa giao dịch.'),async()=>{
   let marker=$('pass7b'),pass=marker.value,c=readLocal(cloudKey);if(!c.rev||!c.hash4||c.hashVersion42!==1)throw Error('Không có mốc đồng bộ gốc đáng tin cậy. Dùng so sánh hai bản và sao lưu riêng.');
   const active=()=>!locked&&!locking4&&!blocked&&!failed4&&$('dialog').open&&$('pass7b')===marker;
   const sameConfig=()=>{let x=readLocal(cloudKey);return x.url===c.url&&x.token===c.token&&x.rev===c.rev&&x.hash4===c.hash4};
   await seq4;if(!active()||!sameConfig())throw Error('Phiên đã thay đổi');let local=await snapshotFull(),hash=await hashSnap4(local),remote=await api('/vault');if(!remote.blob)throw Error('Máy chủ chưa có bản sao');
   if(!active()||!sameConfig())throw Error('Phiên đã thay đổi');let old=remote.rev===c.rev?remote:await api('/history/'+encodeURIComponent(c.rev));if(!old.blob||old.rev!==c.rev)throw Error('Không còn bản gốc. Không thể đối chiếu ba phiên bản an toàn.');
   let base=await unseal(old.blob,pass),other=await unseal(remote.blob,pass);pass=null;
   // Require known hash, not merely a matching server revision. Earlier versions can differ in normalization: fail closed.
   if(await hashSnap4(base)!==c.hash4)throw Error('Bản gốc không khớp dấu vân tay đã lưu. Dùng công cụ so sánh hai bản.');
   let bn=checkSnap42(base),ln=checkSnap42(local),rn=checkSnap42(other),plan=FP7B.plan(bn,ln,rn);
   if(!active()||!sameConfig()||await hashSnap4(await snapshotFull())!==hash||!active())throw Error('Dữ liệu hoặc phiên đã thay đổi.');
   let counts=Object.fromEntries(['same','local','remote-add','remote-edit','remote-delete','linked','conflict'].map(k=>[k,plan.filter(x=>x.kind===k).length]));
   let labels={'same':'Giống nhau','local':'Chỉ thay đổi trên máy','remote-add':'Máy chủ thêm','remote-edit':'Máy chủ sửa','remote-delete':'Máy chủ xóa (không áp dụng)','linked':'Có liên kết / khác cấu hình','conflict':'Hai bên khác nhau'};
   let candidate=plan.filter(x=>['remote-add','remote-edit'].includes(x.kind)).slice(0,100),review=plan.filter(x=>['remote-delete','linked','conflict'].includes(x.kind)).slice(0,50),id=crypto.randomUUID();
   const desc=t=>t?(data.pro.hide?'••••':E(t.note||t.id)+' · '+E(t.date)+' · '+E(t.type)+' · '+E(t.wallet)+(t.to?' → '+E(t.to):' / '+E(t.category))+' · '+money(t.amount)):'Không có';
   marker.value='';$('dialog').close();
   modal('Kết quả đối chiếu',`<div id="mergeMarker7b" data-marker="${id}"></div>`+Object.keys(labels).map(k=>row(muted(labels[k]),String(counts[k]))).join('')+muted('Chọn tối đa 100 khoản đơn giản. Chỉ thay đổi dữ liệu trên máy; không tải lên server. Không tự áp dụng xóa, giao dịch có liên kết hoặc xung đột. Các cài đặt khác giữ nguyên trên máy.')+candidate.map(x=>`<label class="pick42"><input type="checkbox" data-merge7b="${E(x.id)}"><span>${labels[x.kind]}<br>Máy: ${desc(x.local)}<br>Server: ${desc(x.remote)}</span></label>`).join('')+review.map(x=>`<div class="divider">${E(labels[x.kind])}<br><small>Gốc: ${desc(x.base)}<br>Máy: ${desc(x.local)}<br>Server: ${desc(x.remote)}</small></div>`).join('')+`<label class="check60"><input type="checkbox" id="backed7b">Đã lưu cả hai bản và kiểm tra các khoản được chọn.</label>`,async()=>{
    let ids=[...document.querySelectorAll('[data-merge7b]:checked')].map(x=>x.dataset.merge7b);if(!ids.length)return true;
    const valid=()=>!locked&&!locking4&&!blocked&&!failed4&&!syncBusy4&&sameConfig()&&$('dialog').open&&$('mergeMarker7b')?.dataset.marker===id;
    if(!$('backed7b').checked||!valid())throw Error('Cần sao lưu và giữ phiên mở');
    let now=await api('/vault');if(!valid()||now.rev!==remote.rev||!FP70.matchBlob(remote.blob,now.blob)||await hashSnap4(await snapshotFull())!==hash||!valid())throw Error('Một trong hai bản đã thay đổi. Đối chiếu lại.');
    let next=validate(FP7B.apply(bn,validate(data),rn,ids));if(!confirm('Áp dụng '+ids.length+' giao dịch đã chọn lên iPhone? Không ghi lên máy chủ.'))return false;
    if(!valid())throw Error('Phiên đã thay đổi');if(!commit(n=>{n.transactions=next.transactions},'Đang lưu thay đổi…'))throw Error('Không ghi được thay đổi');await seq4;if(failed4)throw Error('Kho chưa lưu thành công. Hãy xuất bản sao riêng.');autoStatus4('Đã đối chiếu cục bộ. Đồng bộ vẫn tạm dừng.');notify('Đã lưu cục bộ. Kiểm tra số dư trước khi sao lưu lên máy chủ.');return true;
   });return false;
  });
 }});
}
