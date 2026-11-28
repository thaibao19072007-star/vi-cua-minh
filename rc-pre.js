'use strict';
function install7RC(){
 let storageRunning=false, uiLastView=null;
 const previous=settingsV3, previousRender=render;
 settingsV3=()=>settingsPanel41('engineering7rc','Engineering Center','RC4 UI2 · kiểm tra phát hành và khôi phục',card(`<div class="stack">${B('Kiểm tra bộ phát hành','releaseCheck7rc')}${B('Diễn tập khôi phục mẫu','recoveryDrill7rc')}${B('Diễn tập lưu trữ IndexedDB','storageDrill7rc')}</div>`+muted('Kiểm tra cache và mật mã với dữ liệu mẫu. Không đọc giao dịch thật hoặc ghi đè kho.')))+previous();
 render=()=>{previousRender();if(!locked&&!locking4){document.querySelector('.eyebrow').textContent='FINANCE PRO · 7.0 RC4 UI2';document.querySelector('.security-edition').textContent='AURORA BANKING · UI 02';const privacy=document.querySelector('header [data-act=privacy]');privacy.setAttribute('aria-pressed',String(!!data.pro.hide));privacy.setAttribute('aria-label',data.pro.hide?'Hiện số dư':'Ẩn số dư');const main=$('main');if(view==='home'){for(const h of main.querySelectorAll('h2'))if(h.textContent.trim()==='Report Studio')h.closest('.card')?.classList.add('aurora-report')}if(uiLastView!==view){uiLastView=view;if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&main.animate)main.animate([{opacity:.76,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'})}}};
 actions.storageDrill7rc=async()=>{
   if(locked||locking4||storageRunning)return;
   storageRunning=true;
   try{
     modal('Diễn tập lưu trữ IndexedDB',card('<p id="storageDrill7rc" role="status">Đang kiểm tra cơ sở dữ liệu mẫu…</p>'+muted('Dùng cơ sở dữ liệu ngẫu nhiên riêng, chỉ ghi bản mã mẫu. Không truy cập kho tài chính, không gửi mạng. Dọn dữ liệu thử nghiệm khi kết thúc.')),()=>true);
     const el=$('storageDrill7rc');
     if(!window.isSecureContext||!window.indexedDB||!window.crypto?.subtle){el.textContent='Không có môi trường bảo mật hoặc IndexedDB để kiểm thử. Kho thật không bị thay đổi.';return;}
     const r=await FP7RC.storageDrill(indexedDB);
     if(!el.isConnected||locked||locking4)return;
     const checks=[['Ghi bản mã',r.committed],['Đọc lại sau khi đóng DB',r.reopened],['Hủy giao dịch ghi',r.rollback],['Giải mã dữ liệu đọc lại',r.decrypted],['Dọn DB mẫu',r.cleaned]];
     el.textContent=checks.filter(x=>x[1]===true).length+'/5 kiểm tra đạt. '+checks.map(x=>x[0]+': '+(x[1]===true?'đạt':'không đạt')).join(' · ')+'. Không kiểm chứng lưu trữ sau khi iOS đóng app hoặc khôi phục kho thật.'+(!r.cleaned?' Có thể còn DB mẫu mã hóa không có khóa sử dụng. Không xóa dữ liệu website.':'');
   }catch{const el=$('storageDrill7rc');if(el?.isConnected&&!locked&&!locking4)el.textContent='Không hoàn thành diễn tập lưu trữ. Không xóa kho thật.';}
   finally{storageRunning=false;}
 };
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
   modal('Engineering Center',card('<h3>Phiên bản 7.0 RC4 UI2</h3><p id="releaseUpdate7rc" role="status">Đang kiểm tra trạng thái cập nhật…</p><p id="releaseCheck7rc" role="status">Đang kiểm tra…</p>'+muted('So sánh SHA-256 của tài nguyên cache với manifest của cùng bản phát hành. Không phải chữ ký số, không chứng minh nguồn phát hành đáng tin cậy.')),()=>true);
   const el=$('releaseCheck7rc'), update=$('releaseUpdate7rc');
   try{const reg=await navigator.serviceWorker?.getRegistration();if(update.isConnected)update.textContent=reg?.waiting?'Có bản cập nhật chờ. Đóng toàn bộ cửa sổ Finance Pro rồi mở lại khi có mạng.':reg?.installing?'Đang tải và xác minh bản cập nhật.':'Không thấy bản cập nhật chờ (không xác nhận máy chủ đã mới nhất).';}catch{if(update.isConnected)update.textContent='Không đọc được trạng thái cập nhật.';}
   try{
     if(!window.isSecureContext||!window.caches||!crypto.subtle)throw Error('unsupported');
     const base=navigator.serviceWorker?.controller?.scriptURL;
     if(!base)throw Error('no controller');
     const r=await FP7RC.checkCache(caches,new URL('./',base).href);
     if(!el.isConnected||locked||locking4)return;
     el.textContent=`${r.good}/${r.total} tài nguyên khớp · ${r.missing.length} thiếu · ${r.mismatched.length} khác. `+(r.good===r.total?'Cache khớp manifest.':'Mở lại khi có mạng và kiểm tra phiên bản.');
   }catch{if(el.isConnected&&!locked&&!locking4)el.textContent='Chưa xác minh được cache RC4 UI2. Mở lại ứng dụng khi có mạng. Không có dữ liệu nào bị thay đổi.';}
 };
}
