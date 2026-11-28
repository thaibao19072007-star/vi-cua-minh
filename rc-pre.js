'use strict';
function install7RC(){
 const previous=settingsV3, previousRender=render;
 settingsV3=()=>settingsPanel41('engineering7rc','Engineering Center','RC2 · kiểm tra bộ phát hành ngoại tuyến',card(`<div class="stack">${B('Kiểm tra bộ phát hành','releaseCheck7rc')}</div>`+muted('Đọc cache ứng dụng, không đọc giao dịch, không gửi mạng, không xóa dữ liệu.')))+previous();
 render=()=>{previousRender();if(!locked&&!locking4){document.querySelector('.eyebrow').textContent='FINANCE PRO · 7.0 RC2';document.querySelector('.security-edition').textContent='Sovereign Engineering · RC2'}};
 actions.releaseCheck7rc=async()=>{
   if(locked||locking4)return;
   modal('Engineering Center',card('<h3>Phiên bản 7.0 RC2</h3><p id="releaseUpdate7rc" role="status">Đang kiểm tra trạng thái cập nhật…</p><p id="releaseCheck7rc" role="status">Đang kiểm tra…</p>'+muted('So sánh SHA-256 của tài nguyên cache với manifest của cùng bản phát hành. Không phải chữ ký số, không chứng minh nguồn phát hành đáng tin cậy.')),()=>true);
   const el=$('releaseCheck7rc'), update=$('releaseUpdate7rc');
   try{const reg=await navigator.serviceWorker?.getRegistration();if(update.isConnected)update.textContent=reg?.waiting?'Có bản cập nhật chờ. Đóng toàn bộ cửa sổ Finance Pro rồi mở lại khi có mạng.':reg?.installing?'Đang tải và xác minh bản cập nhật.':'Không thấy bản cập nhật chờ (không xác nhận máy chủ đã mới nhất).';}catch{if(update.isConnected)update.textContent='Không đọc được trạng thái cập nhật.';}
   try{
     if(!window.isSecureContext||!window.caches||!crypto.subtle)throw Error('unsupported');
     const base=navigator.serviceWorker?.controller?.scriptURL;
     if(!base)throw Error('no controller');
     const r=await FP7RC.checkCache(caches,new URL('./',base).href);
     if(!el.isConnected||locked||locking4)return;
     el.textContent=`${r.good}/${r.total} tài nguyên khớp · ${r.missing.length} thiếu · ${r.mismatched.length} khác. `+(r.good===r.total?'Cache khớp manifest.':'Mở lại khi có mạng và kiểm tra phiên bản.');
   }catch{if(el.isConnected&&!locked&&!locking4)el.textContent='Chưa xác minh được cache RC2. Mở lại ứng dụng khi có mạng. Không có dữ liệu nào bị thay đổi.';}
 };
}
