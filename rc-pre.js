'use strict';
function install7RC(){
 const previous=settingsV3, previousRender=render;
 settingsV3=()=>settingsPanel41('engineering7rc','Engineering Center','RC3 · kiểm tra phát hành và khôi phục',card(`<div class="stack">${B('Kiểm tra bộ phát hành','releaseCheck7rc')}${B('Diễn tập khôi phục mẫu','recoveryDrill7rc')}</div>`+muted('Kiểm tra cache và mật mã với dữ liệu mẫu. Không đọc giao dịch thật hoặc ghi đè kho.')))+previous();
 render=()=>{previousRender();if(!locked&&!locking4){document.querySelector('.eyebrow').textContent='FINANCE PRO · 7.0 RC3';document.querySelector('.security-edition').textContent='Sovereign Engineering · RC3'}};
 actions.recoveryDrill7rc=async()=>{
   if(locked||locking4)return;
   modal('Diễn tập khôi phục mẫu',card('<p id="recoveryDrill7rc" role="status">Đang chạy WebCrypto trên thiết bị…</p>'+muted('Chỉ dùng dữ liệu mẫu và khóa ngẫu nhiên trong bộ nhớ. Không ghi IndexedDB, không gửi mạng, không kiểm thử bản sao thật.')),()=>true);
   const el=$('recoveryDrill7rc');
   try{
     if(!window.isSecureContext||!window.crypto?.subtle)throw Error('unsupported');
     const r=await FP70.recoveryDrill();
     if(!el.isConnected||locked||locking4)return;
     const checks=[['Mở bằng mật khẩu',r.password],['Mở bằng Recovery Key',r.recoveryKey],['Từ chối mật khẩu sai',r.wrongPassword],['Từ chối Recovery Key sai',r.wrongKey],['Phát hiện bản mã hóa bị sửa',r.tamper]];
     el.textContent=checks.filter(x=>x[1]===true).length+'/5 kiểm tra đạt. '+checks.map(x=>x[0]+': '+(x[1]===true?'đạt':'không đạt')).join(' · ')+'. Chưa khôi phục kho thật.';
   }catch{if(el.isConnected&&!locked&&!locking4)el.textContent='Không hoàn thành diễn tập WebCrypto trên thiết bị này. Không thay đổi kho dữ liệu.';}
 };
 actions.releaseCheck7rc=async()=>{
   if(locked||locking4)return;
   modal('Engineering Center',card('<h3>Phiên bản 7.0 RC3</h3><p id="releaseUpdate7rc" role="status">Đang kiểm tra trạng thái cập nhật…</p><p id="releaseCheck7rc" role="status">Đang kiểm tra…</p>'+muted('So sánh SHA-256 của tài nguyên cache với manifest của cùng bản phát hành. Không phải chữ ký số, không chứng minh nguồn phát hành đáng tin cậy.')),()=>true);
   const el=$('releaseCheck7rc'), update=$('releaseUpdate7rc');
   try{const reg=await navigator.serviceWorker?.getRegistration();if(update.isConnected)update.textContent=reg?.waiting?'Có bản cập nhật chờ. Đóng toàn bộ cửa sổ Finance Pro rồi mở lại khi có mạng.':reg?.installing?'Đang tải và xác minh bản cập nhật.':'Không thấy bản cập nhật chờ (không xác nhận máy chủ đã mới nhất).';}catch{if(update.isConnected)update.textContent='Không đọc được trạng thái cập nhật.';}
   try{
     if(!window.isSecureContext||!window.caches||!crypto.subtle)throw Error('unsupported');
     const base=navigator.serviceWorker?.controller?.scriptURL;
     if(!base)throw Error('no controller');
     const r=await FP7RC.checkCache(caches,new URL('./',base).href);
     if(!el.isConnected||locked||locking4)return;
     el.textContent=`${r.good}/${r.total} tài nguyên khớp · ${r.missing.length} thiếu · ${r.mismatched.length} khác. `+(r.good===r.total?'Cache khớp manifest.':'Mở lại khi có mạng và kiểm tra phiên bản.');
   }catch{if(el.isConnected&&!locked&&!locking4)el.textContent='Chưa xác minh được cache RC3. Mở lại ứng dụng khi có mạng. Không có dữ liệu nào bị thay đổi.';}
 };
}
