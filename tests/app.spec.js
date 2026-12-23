// The page as an installed app: links to a rhythm, its own files only, and opening with no network.
const {test,expect}=require('@playwright/test');
const http=require('http'),fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..','site');
const TYPES={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
let server,base;
// served from a folder below the root, as GitHub Pages does
test.beforeEach(async()=>{server=http.createServer((q,s)=>{const p=new URL(q.url,'http://x').pathname;if(!p.startsWith('/rhythm-wheel/')){s.writeHead(404);return s.end()}
  const f=path.join(SITE,p.slice(14)||'index.html');if(!f.startsWith(SITE)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
  s.writeHead(200,{'content-type':TYPES[path.extname(f)]||'text/plain'});s.end(fs.readFileSync(f))});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${server.address().port}/rhythm-wheel/`});
const stop=()=>new Promise(r=>{server.close(r);server.closeAllConnections()});
test.afterEach(async()=>{if(server.listening)await stop()});
const chosen=page=>page.locator('#pick button[aria-pressed=true]');
const LINKS={samba:'Samba',salsa:'Salsa','cha-cha':'Cha-cha',cumbia:'Cumbia',milonga:'Milonga',swing:'Swing',waltz:'Waltz',gavotte:'Gavotte',farandole:'Farandole',tarantella:'Tarantella',jig:'Jig'};

test('a link opens its rhythm, in any letter case, and an unknown one opens the waltz',async({page})=>{
 for(const [link,name] of Object.entries(LINKS)){await page.goto('about:blank');await page.goto(base+'#'+link);await expect(chosen(page)).toHaveText(name);await expect(page.locator('#name')).toHaveText(name)}
 for(const [link,name] of [['SAMBA','Samba'],['polka','Waltz'],['','Waltz']]){await page.goto('about:blank');await page.goto(base+'#'+link);await expect(chosen(page)).toHaveText(name)}
});
test('choosing a rhythm puts its link in the address, and changing the address changes the rhythm',async({page})=>{
 await page.goto(base);
 for(const [link,name] of Object.entries(LINKS)){await page.getByRole('button',{name,exact:true}).click();expect(new URL(page.url()).hash).toBe('#'+link)}
 await page.evaluate(()=>{location.hash='#samba'});await expect(chosen(page)).toHaveText('Samba');
});
test('uses only its own files, and its own fonts load',async({page})=>{
 const other=[],failed=[];page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))other.push(r.url())});page.on('response',r=>{if(!r.ok())failed.push(r.url())});
 await page.goto(base);await page.evaluate(()=>document.fonts.ready);
 expect(await page.evaluate(()=>[...document.fonts].map(f=>f.family.replace(/"/g,'')+' '+f.status).sort())).toEqual(['Figtree loaded','Shrikhand loaded']);
 expect(other).toEqual([]);expect(failed).toEqual([]);
});
test('the manifest names icons that exist at the size it gives',async({page})=>{
 await page.goto(base);const m=await page.evaluate(async()=>(await fetch(document.querySelector('link[rel=manifest]').href)).json());
 expect(m.display).toBe('standalone');
 for(const i of m.icons){const w=await page.evaluate(async s=>{const g=new Image;g.src=s;await g.decode();return g.naturalWidth+'x'+g.naturalHeight},i.src);if(i.sizes!=='any')expect(w).toBe(i.sizes)}
});
test('opens and plays with the server gone, also from a link not opened before',async({page})=>{
 await page.goto(base);await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.waitForFunction(()=>navigator.serviceWorker.controller);await stop();
 for(const [link,name] of [['','Waltz'],['?from=post#jig','Jig']]){await page.goto('about:blank');await page.goto(base+link);await expect(chosen(page)).toHaveText(name)}
 await page.evaluate(()=>document.fonts.ready);
 expect(await page.evaluate(()=>[...document.fonts].every(f=>f.status==='loaded'))).toBe(true);
 await page.locator('#solve').click();await page.locator('#play').click();await expect(page.locator('#play')).toHaveText('Stop');
});
test('a new version is shown on the next visit, and other caches on the host are left alone',async({page})=>{
 await page.goto(base);await page.evaluate(()=>caches.open('someone-else'));await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.waitForFunction(()=>navigator.serviceWorker.controller);
 const real=fs.readFileSync;fs.readFileSync=(f,...a)=>String(f)===path.join(SITE,'index.html')?real(f,'utf8').replace('<h1>Rhythm Wheel','<h1>New version'):real(f,...a);
 try{await page.goto('about:blank');await page.goto(base);await expect(page.locator('h1')).toHaveText('New version')}finally{fs.readFileSync=real}
 expect(await page.evaluate(()=>caches.keys())).toContain('someone-else');
});
