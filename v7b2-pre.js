'use strict';
function install7B2(){
 const old=settingsV3,oldRender=render;
 settingsV3=()=>settingsPanel41('sync7b2','Encrypted Sync Lab','Beta 2 · dữ liệu mẫu · không kết nối máy chủ',card(`<div class="stack">${B('Chạy thử giao thức mã hóa','demo7b2')}</div>`+muted('Thử tạo, sửa, phát hiện gói cũ và dữ liệu bị sửa, khôi phục nhật ký. Không đọc giao dịch thật, không ghi kho, không gửi mạng. Đồng bộ thật vẫn dùng giao thức cũ.')))+old();
 render=()=>{oldRender();if(!locked&&!locking4){document.querySelector('.eyebrow').textContent='FINANCE PRO · 7.0 B2';document.querySelector('.security-edition').textContent='Sovereign Sync · Protocol Lab'}};
 actions.demo7b2=()=>{modal('Encrypted Sync Lab',muted('Dữ liệu giả lập. Khóa ngẫu nhiên dùng riêng cho lần chạy; không lưu hoặc gửi đi.')+'<div id="demo7b2Result" role="status">Đang kiểm thử…</div>',()=>true);let el=$('demo7b2Result');FP7B2.demo().then(r=>{if(el.isConnected&&$('dialog').open&&!locked&&!locking4)el.textContent=`${r.events} gói mã hóa · ${r.bytes} byte. Gói cũ: ${r.stale?'từ chối':'LỖI'}. Dữ liệu bị sửa: ${r.tamper?'từ chối':'LỖI'}. Khôi phục: ${r.restored?'đạt':'LỖI'}. Không thay đổi dữ liệu thật.`}).catch(()=>{if(el.isConnected)el.textContent='Kiểm thử không thành công hoặc WebCrypto không khả dụng.'})};
}
