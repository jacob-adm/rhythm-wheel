// Draws the icon (the solved waltz) and writes site/icon.svg and the PNG sizes. Usage: node scripts/icons.js
const {chromium}=require('@playwright/test'),fs=require('fs'),path=require('path');
const site=path.join(__dirname,'..','site');
const dots=(steps,r,size,c)=>steps.map(s=>{const a=s/12*2*Math.PI;return `<circle cx="${(256+r*Math.sin(a)).toFixed(1)}" cy="${(256-r*Math.cos(a)).toFixed(1)}" r="${size}" fill="${c}"/>`}).join('');
const wheel='<circle cx="256" cy="256" r="196" fill="#21173f"/>'+
 [152,98].map(r=>`<circle cx="256" cy="256" r="${r}" fill="none" stroke="#fff6e0" stroke-opacity=".16" stroke-width="40"/>`).join('')+
 dots([2,4,8,10],152,23,'#2f78e0')+dots([0,6],98,25,'#e8402f')+'<circle cx="256" cy="256" r="38" fill="#ffc633"/>';
const svg=rx=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${rx}" fill="#ffc633"/>${wheel}</svg>`;
(async()=>{
 fs.writeFileSync(path.join(site,'icon.svg'),svg(112)+'\n');
 const b=await chromium.launch({channel:'chrome'}),p=await b.newPage();
 for(const [name,size,rx] of [['icon-180',180,0],['icon-192',192,112],['icon-512',512,112],['icon-maskable-512',512,0]]){
  await p.setViewportSize({width:size,height:size});await p.setContent(`<style>body{margin:0}svg{display:block;width:100vw}</style>${svg(rx)}`);
  await p.screenshot({path:path.join(site,name+'.png'),omitBackground:true})}
 await b.close()})();
