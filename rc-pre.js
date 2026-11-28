'use strict';
function install7RC(){
 const previous=settingsV3, previousRender=render;
 settingsV3=()=>settingsPanel41('engineering7rc','Engineering Center','RC1 · kiểm tra bộ phát hành ngoại tuyến',card(`<div class="stack">${B('Kiểm tra bộ phát hành','releaseCheck7rc')}</div>`+muted('Đọc cache ứng dụng, không đọc giao dịch, không gửi mạng, không xóa dữ liệu.')))+previous();
 render=()=>{previousRender();if(!locked&&!locking4){document.querySelector('.eyebrow').textContent='FINANCE PRO · 7.0 RC1';document.querySelector('.security-edition').textContent='Sovereign Engineering · RC1'}};
 actions.releaseCheck7rc=async()=>{
   if(locked||locking4)return;
   modal('Engineering Center',card('<h3>Phiên bản 7.0 RC1</h3><p id="releaseCheck7rc" role="status">Đang kiểm tra…</p>'+muted('So sánh SHA-256 của tài nguyên cache với manifest của cùng bản phát hành. Không phải chữ ký số, không chứng minh nguồn phát hành đáng tin cậy.')),()=>true);
   const el=$('releaseCheck7rc');
   try{
     if(!window.isSecureContext||!window.caches||!crypto.subtle)throw Error('unsupported');
     const base=navigator.serviceWorker?.controller?.scriptURL;
     if(!base)throw Error('no controller');
     const r=await FP7RC.checkCache(caches,new URL('./',base).href);
     if(!el.isConnected||locked||locking4)return;
     el.textContent=`${r.good}/${r.total} tài nguyên khớp · ${r.missing.length} thiếu · ${r.mismatched.length} khác. `+(r.good===r.total?'Cache khớp manifest.':'Mở lại khi có mạng và kiểm tra phiên bản.');
   }catch{if(el.isConnected&&!locked&&!locking4)el.textContent='Chưa xác minh được cache RC1. Mở lại ứng dụng khi có mạng. Không có dữ liệu nào bị thay đổi.';}
 };
}
