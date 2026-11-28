'use strict';
function install7B3(){
 const previous=settingsV3, previousRender=render;
 settingsV3=()=>settingsPanel41('cloud7b3','Sovereign Cloud','Beta 3 · phòng thử nghiệm máy chủ độc lập',card(`<div class="stack">${B('Xem trạng thái kiến trúc','cloudStatus7b3')}</div>`+muted('Đồng bộ thật vẫn dùng bản chụp D1 cũ. API thiết bị, thu hồi phiên và kho phiên bản mã hóa chỉ có trong bộ Cloud Lab chạy trên máy tính; không kết nối từ website.')))+previous();
 render=()=>{previousRender();if(!locked&&!locking4){document.querySelector('.eyebrow').textContent='FINANCE PRO · 7.0 RC2';document.querySelector('.security-edition').textContent='Sovereign Cloud · Sandbox'}};
 actions.cloudStatus7b3=()=>modal('Sovereign Cloud',card('<h3>Ứng dụng hiện tại</h3>'+muted('Kho mã hóa, D1 và thông báo giữ giao thức cũ. Không cấp hoặc thu hồi phiên thật tại đây.'))+card('<h3>Cloud Lab trên máy tính</h3>'+muted('API HTTP loopback: thiết bị, phiên có hạn, thu hồi, nhật ký và bản mã hóa có phiên bản. Chỉ dùng dữ liệu mẫu.'))+card('<h3>Chưa triển khai</h3>'+muted('R2 thật, Cloudflare API mới, phân phối khóa thiết bị, tên miền riêng và đồng bộ từng thay đổi thật. Không có chi phí mới.')),()=>true);
}
