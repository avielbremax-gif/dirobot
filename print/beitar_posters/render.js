const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+__dirname+'/sold_bw.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:__dirname+'/ABH_נמכר_שחור_לבן_A3.pdf',width:'297mm',height:'420mm',printBackground:true});
await p.setViewportSize({width:1123,height:1588});await p.screenshot({path:__dirname+'/preview_sold_bw.png'});await b.close();})();
