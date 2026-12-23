// Records a captioned demo of site/index.html with its own sound. Usage: node demo/record.js [dark|light]  (default dark; needs Chrome and ffmpeg)
const {chromium}=require('@playwright/test'),{execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const theme=process.argv[2]==='light'?'light':'dark',here=__dirname,raw=path.join(here,'raw.webm'),out=path.join(here,`rhythm-wheel-demo-${theme}.mp4`);
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:!process.env.HEADED,ignoreDefaultArgs:['--mute-audio'],args:['--autoplay-policy=no-user-gesture-required','--auto-accept-this-tab-capture']});
 const page=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5,colorScheme:theme});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 // same scramble every time; __q lets the script choose the next values
 await page.addInitScript(()=>{let s=7;window.__q=[];Math.random=()=>{if(window.__q.length)return window.__q.shift();s=(s*16807)%2147483647;return s/2147483647}});
 await page.goto('file://'+path.join(here,'..','site','index.html'));
 await page.addStyleTag({content:`html{scroll-behavior:smooth}body{padding-bottom:90px!important}
 #cap{position:fixed;left:0;right:0;bottom:0;height:64px;display:flex;align-items:center;justify-content:center;${theme==='dark'?'background:#ffc633;color:#21173f':'background:#21173f;color:#fff6e0'};font:700 25px system-ui;z-index:99;pointer-events:none}
 #cur{position:fixed;left:0;top:0;width:30px;height:30px;z-index:100;pointer-events:none}`});
 await page.evaluate(()=>{const c=document.createElement('div');c.id='cap';document.body.append(c);
  const m=document.createElement('div');m.id='cur';m.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 2l7 19 3-8 8-3z" fill="#fff" stroke="#000" stroke-width="1.8"/></svg>';document.body.append(m);
  addEventListener('pointermove',e=>m.style.transform=`translate(${e.clientX-3}px,${e.clientY-2}px)`,true)});
 const wait=ms=>page.waitForTimeout(ms),cap=t=>page.evaluate(t=>{document.getElementById('cap').textContent=t},t),marks=[];let t0=0,mx=900,my=600;
 const snap=async n=>{marks.push([n,((Date.now()-t0)/1000).toFixed(1)])};
 const glide=async(x,y,ms=550)=>{const k=Math.ceil(ms/16),a=mx,c=my;for(let i=1;i<=k;i++){const e=i/k,q=e*e*(3-2*e);await page.mouse.move(a+(x-a)*q,c+(y-c)*q);await wait(10)}mx=x;my=y};
 const click=async id=>{const l=page.locator('#'+id);await l.scrollIntoViewIfNeeded();const o=await l.boundingBox();await glide(o.x+o.width/2,o.y+o.height/2);await wait(120);await page.mouse.down();await wait(70);await page.mouse.up()};
 // drag ring i to the nearest place that is a whole turn (or 1/sym of one) from its solved position
 const drag=async(i,sym=1)=>{const g=await page.evaluate(i=>{const w=document.getElementById('wheel').getBoundingClientRect();return{x:w.left+w.width/2,y:w.top+w.height/2,k:w.width/600,r:+document.getElementById('t'+i).getAttribute('r'),deg:parseFloat(document.getElementById('g'+i).style.transform.slice(7))}},i);
  const per=360/sym,d=Math.round(g.deg/per)*per-g.deg,R=g.r*g.k,p=a=>[g.x+R*Math.sin(a*Math.PI/180),g.y-R*Math.cos(a*Math.PI/180)],s=d>0?20:60;
  await glide(...p(s));await page.mouse.down();const k=Math.max(40,Math.round(Math.abs(d)*.7));
  for(let j=1;j<=k;j++){const e=j/k,q=e*e*(3-2*e);[mx,my]=p(s+d*q);await page.mouse.move(mx,my);await wait(12)}await wait(150);await page.mouse.up()};
 const status=()=>page.locator('#status').textContent();
 const need=async t=>{const s=await status();if(!s.includes(t))throw Error(`expected "${t}", page says "${s}"`)};

 await cap('Every dance is a few simple parts that fit together.');await page.mouse.move(mx,my);
 await page.evaluate(async()=>{const s=await navigator.mediaDevices.getDisplayMedia({preferCurrentTab:true,video:{frameRate:{ideal:60},width:{ideal:1920},height:{ideal:1080},cursor:'never'},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,suppressLocalAudioPlayback:true}});
  if(!s.getAudioTracks().length)throw Error('no audio track');window.__c=[];window.__m=new MediaRecorder(s,{mimeType:'video/webm;codecs=vp9,opus',videoBitsPerSecond:16e6,audioBitsPerSecond:192e3});__m.ondataavailable=e=>__c.push(e.data);__m.start(500)});
 t0=Date.now();await wait(2500);

 await cap('This waltz is scrambled. Press play and it sounds wrong.');await click('play');await wait(4500);await snap('waltz scrambled');
 await cap('Drag each ring round until it goes green.');await drag(1,2);await wait(900);await drag(2,2);await wait(900);await drag(0,1);await need('That’s a waltz');
 await cap('Now it’s a waltz.');await wait(5000);await snap('waltz solved');
 await cap('And here are the steps that go with it.');await click('go');await wait(7500);await snap('waltz feet');

 await cap('Pick another dance. This is samba, in pieces.');await page.evaluate(()=>scrollTo(0,0));await wait(900);await click('r-Samba');await wait(300);await click('play');await wait(3500);
 await cap('Turn the parts into place.');await drag(1,2);await wait(500);await drag(2,1);await wait(500);await drag(0,1);await need('That’s samba');
 await cap('The big drum lands on 2, not 1. That’s the pull you feel.');await wait(6500);await snap('samba solved');

 await page.evaluate(()=>scrollTo(0,0));await cap('Ready for more? Match a rhythm by ear.');await click('r-Tarantella');await wait(200);
 await page.evaluate(()=>{window.__q=[.9,.1,.1,.3,.6]});await click('mode-ear');await wait(900);
 await cap('This is the target.');await click('target');await wait(4800);
 await cap('This is yours. One part is in the wrong place.');await click('play');await wait(4800);await snap('ear wrong');
 await cap('Turn it until the two sound the same, then check.');await drag(2,1);await wait(2500);await click('check');await need('You matched it by ear');
 await cap('Matched.');await wait(4000);await snap('ear solved');
 await cap('Rhythm Wheel. Eleven dances, one page.');await wait(3000);await click('play');await wait(1500);

 const data=await page.evaluate(()=>new Promise(ok=>{__m.onstop=()=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',').pop());f.readAsDataURL(new Blob(__c))};__m.stop()}));
 await b.close();if(errors.length)throw Error(errors.join('; '));fs.writeFileSync(raw,Buffer.from(data,'base64'));
 // tab capture delivers sound about 85 ms after the picture (measured), so trim that much off the front
 execFileSync('ffmpeg',['-y','-v','error','-i',raw,'-vf','fps=60,scale=1920:1080:flags=lanczos','-c:v','libx264','-crf','19','-preset','slow','-pix_fmt','yuv420p','-af','atrim=start=0.085,asetpts=PTS-STARTPTS,volume=-2dB','-c:a','aac','-b:a','192k','-movflags','+faststart',out],{stdio:'inherit'});
 fs.unlinkSync(raw);console.log(JSON.stringify(marks));console.log(out);
})().catch(e=>{console.error(e);process.exit(1)});
