// Takes the README pictures from the page itself. Usage: node scripts/screenshots.js
const {chromium}=require('@playwright/test'),path=require('path');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 for(const theme of ['light','dark']){
  const p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1.5,colorScheme:theme});
  await p.goto('file://'+path.join(__dirname,'..','site','index.html')+'#samba');await p.evaluate(()=>document.fonts.ready);
  await p.locator('#solve').click();await p.waitForTimeout(400);
  await p.screenshot({path:path.join(__dirname,'..','docs',`samba-${theme}.png`)});await p.close()}
 await b.close()})();
