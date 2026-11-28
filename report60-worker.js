'use strict';
importScripts('./v60-core.js?v=742');
self.onmessage=e=>{try{const {rows,start,end}=e.data;self.postMessage({ok:true,result:FP60.report(rows,start,end)})}catch{self.postMessage({ok:false})}};
