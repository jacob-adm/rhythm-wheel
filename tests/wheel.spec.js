const {test,expect,needsSoundOutput}=require('./silent');
const path=require('path');
const URL='file://'+path.resolve(process.env.PAGE||path.join(__dirname,'../site/index.html'));
// Written out by hand, separately from the page's own data: the steps each part lands on when solved.
const ALL=n=>[...Array(n).keys()];
const D={
 Samba:{n:16,sub:4,bar:2,bpm:96,parts:{Feet:[0,3,4,8,11,12],Surdo:[4,12],Tamborim:[0,2,5,7,9,12,14]}},
 Salsa:{n:16,sub:2,bar:8,bpm:180,parts:{Feet:[0,2,4,8,10,12],Clave:[2,4,8,11,14],Conga:[2,6,7,10,14,15]}},
 'Cha-cha':{n:16,sub:2,bar:4,bpm:118,parts:{Feet:[0,2,4,6,7,8,10,12,14,15],'Güiro':[0,2,3,4,6,7,8,10,11,12,14,15],Conga:[2,6,7,10,14,15]}},
 Cumbia:{n:16,sub:4,bar:4,bpm:92,parts:{Feet:[0,4,8],Llamador:[2,6,10,14],Guacharaca:[0,2,3,4,6,7,8,10,11,12,14,15]}},
 Milonga:{n:8,sub:4,bar:2,bpm:92,parts:{Feet:[0,4],'Habanera bass':[0,3,4,6]}},
 Swing:{n:18,sub:3,bar:6,bpm:140,parts:{Feet:[0,2,3,6,8,9,12,15],'Ride cymbal':[0,3,5,6,9,11,12,15,17],'Hi-hat':[3,9,15]}},
 Waltz:{n:12,sub:2,bar:3,bpm:90,parts:{Feet:[0,2,4,6,8,10],'Bass note':[0,6],Chords:[2,4,8,10]}},
 Gavotte:{n:16,sub:2,bar:4,bpm:120,parts:{Feet:[0,2,4,6,8,10,12,14],Tune:[0,4,6,8,12,14],Bass:[0,4,8,12]}},
 Farandole:{n:12,sub:3,bar:2,bpm:116,parts:{Feet:[0,3,6,9],Galoubet:[0,1,2,3,6,7,8,9],Tambourin:[0,3,6,9]}},
 Tarantella:{n:12,sub:3,bar:2,bpm:138,parts:{Feet:[0,2,3,6,8,9],'Tambourine shake':ALL(12),'Tambourine strike':[9]}},
 Jig:{n:12,sub:3,bar:2,bpm:112,parts:{Feet:[0,2,3,5,6,8,9,11],Tune:[0,2,3,5,6,8,9,11],Drum:[0,3,6,9]}}};
// Parts that fill every slot evenly are only placed by their louder (larger) hits.
const BIG={Waltz:{Feet:[0,6]},Gavotte:{Feet:[4,12],Bass:[0,8]},Farandole:{Feet:[0,6],Tambourin:[0,6]},Tarantella:{'Tambourine shake':[0,3,6,9]},Jig:{Feet:[0,6],Drum:[0,6]}};
const NAMES=Object.keys(D);
// Which synth sound each part must use, named by its starting pitch or noise band.
const VOICE={Feet:'step',Surdo:'low',Tamborim:'high',Clave:'click',Conga:'mid','Güiro':'scrape',Llamador:'mid',Guacharaca:'scrape','Habanera bass':'low','Ride cymbal':'click','Hi-hat':'scrape','Bass note':'low',Chords:'high',Tune:'flute',Bass:'low',Galoubet:'flute',Tambourin:'low','Tambourine shake':'scrape','Tambourine strike':'mid',Drum:'low'};
const SYL={4:['','e','&','a'],3:['','+','a'],2:['','&']};
const sorted=a=>[...a].sort((x,y)=>x-y), mod=(a,n)=>((a%n)+n)%n;

test.beforeEach(async({page})=>{
 page.errs=[];page.on('pageerror',e=>page.errs.push(e.message));
 await page.addInitScript(()=>{
  window.__ev=[];window.__lit=[];
  const freq=new WeakMap(),to=new WeakMap(),PITCH={95:'low',120:'low',240:'mid',340:'mid',720:'high',1900:'click',1700:'click',784:'flute',659:'flute',5200:'scrape',1500:'tick',1000:'tick',500:'step'};
  const set=AudioParam.prototype.setValueAtTime;AudioParam.prototype.setValueAtTime=function(v,t){if(!freq.has(this))freq.set(this,v);return set.call(this,v,t)};
  const con=AudioNode.prototype.connect;AudioNode.prototype.connect=function(x,...r){to.set(this,x);
   if(x===this.context.destination){const c=this.context;if(!window.__an){window.__ctx=c;window.__an=c.createAnalyser()}con.call(this,window.__an)}
   return con.call(this,x,...r)};
  const os=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(t){window.__ev.push({t,v:PITCH[freq.get(this.frequency)]||'?'});return os.call(this,t)};
  const bs=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(t){window.__ev.push({t,v:PITCH[to.get(this).frequency.value]||'?'});return bs.call(this,t)};
 });
 await page.goto(URL);if(!/hint|newcomer/.test(test.info().title))await page.locator('#hints').click();if(!/opens on/.test(test.info().title))await page.locator('#r-Samba').click();
});
test.afterEach(async({page})=>expect(page.errs).toEqual([]));

const pick=(page,n)=>page.getByRole('button',{name:n,exact:true}).click();
const speed=(page,v)=>page.locator('#bpm').fill(String(v));
// Ring positions measured from where the dots are actually drawn.
const dots=(page,i,n)=>page.evaluate(([i,n])=>{document.querySelectorAll('.turn').forEach(g=>g.style.transition='none');const b=document.getElementById('wheel').getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;
 return [...document.querySelectorAll(`#g${i} circle`)].map(c=>{const r=c.getBoundingClientRect(),a=Math.atan2(r.left+r.width/2-cx,-(r.top+r.height/2-cy))/(2*Math.PI)*n;return ((a%n)+n)%n})},[i,n]);
const snapped=async(page,i,n)=>{const d=await dots(page,i,n);for(const x of d)expect(Math.abs(x-Math.round(x))).toBeLessThan(.05);return sorted(d.map(x=>Math.round(x)%n))};
// Ring positions read back from the sentence the player sees.
const told=async(page,i,q)=>{const s=(await page.locator('#w'+i).textContent()).match(/ on (.*?)\. (?:\d+ of|All on)/)[1];
 return sorted(s.split('; ').flatMap((b,k)=>{const m=b.match(/^bar (\d): (.*)/),bar=m?+m[1]-1:0,l=m?m[2]:b;return l==='silent'?[]:l.split(', ').map(w=>{const[,num,sy]=w.match(/^(\d)(.*)$/);const k=SYL[q.sub].indexOf(sy);expect(k).toBeGreaterThan(-1);return (bar*q.bar+ +num-1)*q.sub+k})}))};
const inPlace=page=>page.locator('.ok').allTextContents();
// Sounds scheduled over one full turn, as {voice:[steps]}.
async function listen(page,q,bpm){const d=60/bpm/q.sub;await page.evaluate(()=>window.__ev.length=0);await page.locator('#play').click();
 await page.waitForFunction(([s])=>window.__ev.length&&window.__ctx.currentTime>window.__ev[0].t+s,[d*(q.n+2)],{timeout:20000});await page.locator('#play').click();
 return page.evaluate(()=>window.__ev.slice())}
const heard=(ev,t0,q,bpm)=>{const d=60/bpm/q.sub,o={};for(const e of ev){const s=(e.t-t0)/d;expect(Math.abs(s-Math.round(s))).toBeLessThan(.02);if(Math.round(s)<q.n)(o[e.v]??=[]).push(Math.round(s))}for(const k in o)o[k]=sorted(o[k]);return o};

test('every button on the page is one these tests cover',async({page})=>{
 for(const n of NAMES){await pick(page,n);const ids=await page.locator('button').evaluateAll(b=>b.map(x=>x.id));
  const parts=Object.keys(D[n].parts).length,steps=D[n].parts.Feet.length;
  const want=[...NAMES.map(x=>'r-'+x),'play','mix','solve','target','check','mode-learn','mode-ear','lv-one','lv-all','lv-blind','tick','hints','go',...ALL(parts).flatMap(i=>['b'+i,'f'+i,'m'+i]),...ALL(steps).map(j=>'s'+j)];
  expect(ids.sort()).toEqual(want.sort())}
});

for(const n of NAMES){const q=D[n],names=Object.keys(q.parts);
 test.describe(n,()=>{
  test.beforeEach(async({page})=>{await pick(page,n)});

  test('dance button loads the dance, scrambled, at its own speed',async({page})=>{
   await expect(page.locator('#name')).toHaveText(n);
   expect(await page.locator('#pick button[aria-pressed=true]').allTextContents()).toEqual([n]);
   expect((await page.locator('.part h3').allTextContents()).map(s=>s.trim())).toEqual(names);
   expect(await inPlace(page)).toEqual(names.map(()=>''));
   await expect(page.locator('#bpmv')).toHaveText(q.bpm+' beats a minute');
   await expect(page.locator('#bpm')).toHaveValue(String(q.bpm));
  });

  test('Show me puts every ring where it belongs, in the drawing and in the words',async({page})=>{
   await page.locator('#solve').click();
   expect(await inPlace(page)).toEqual(names.map(()=>'in place'));
   for(let i=0;i<names.length;i++){expect(await snapped(page,i,q.n)).toEqual(q.parts[names[i]]);expect(await told(page,i,q)).toEqual(q.parts[names[i]])}
   await expect(page.locator('#status')).toContainText('That’s');
  });

  test('both arrows on every ring move that ring one step and no other',async({page})=>{
   for(let i=0;i<names.length;i++)for(const[b,by]of[['f',1],['b',-1]]){
    const before=[];for(let k=0;k<names.length;k++)before.push(await snapped(page,k,q.n));
    await page.locator('#'+b+i).click();
    for(let k=0;k<names.length;k++){const want=k===i?sorted(before[k].map(s=>mod(s+by,q.n))):before[k];expect(await snapped(page,k,q.n)).toEqual(want);expect(await told(page,k,q)).toEqual(want)}}
  });

  test('can be solved with the arrows, and counts the turns',async({page})=>{
   let c=0;for(let i=0;i<names.length;i++)while(await page.locator('#k'+i).textContent()===''){await page.locator('#f'+i).click();expect(++c).toBeLessThan(q.n*names.length)}
   await expect(page.locator('#status')).toContainText(`You got there in ${c} turn`);
  });

  test('Scramble never leaves a ring in place',async({page})=>{
   for(let k=0;k<25;k++){await page.locator('#mix').click();expect(await inPlace(page)).toEqual(names.map(()=>''))}
   await expect(page.locator('#status')).toContainText(names.length+' rings to turn');
  });

  test('Play sounds each part on its own steps, and each Mute silences only its part',async({page})=>{needsSoundOutput();
   await page.locator('#solve').click();await speed(page,220);
   const want=Object.fromEntries(names.map(p=>[VOICE[p],q.parts[p]]));expect(Object.keys(want).length).toBe(names.length);
   let ev=await listen(page,q,220);expect(heard(ev,ev[0].t,q,220)).toEqual(want);
   for(let i=0;i<names.length;i++){await page.locator('#m'+i).click();await expect(page.locator('#m'+i)).toHaveAttribute('aria-pressed','true');
    ev=await listen(page,q,220);expect(new Set(ev.map(e=>e.v))).toEqual(new Set(names.filter((_,k)=>k!==i).map(p=>VOICE[p])));
    await page.locator('#m'+i).click();await expect(page.locator('#m'+i)).toHaveAttribute('aria-pressed','false')}
   ev=await listen(page,q,220);expect(heard(ev,ev[0].t,q,220)).toEqual(want);
  });

  test('every step button shows the foot its words describe',async({page})=>{
   await page.locator('#solve').click();const c=q.parts.Feet.length;
   const feet=()=>page.evaluate(()=>Object.fromEntries(['L','R'].map(s=>{const g=document.getElementById('foot'+s),[x,y]=g.getAttribute('transform').match(/-?[\d.]+(?:e-?\d+)?/g).map(Number);return[s,{x,y:-y,lit:g.querySelector('path').getAttribute('fill')==='#ffc633',up:+g.getAttribute('opacity')<1}]})));
   for(let j=0;j<c;j++){await page.locator('#s'+mod(j-1,c)).click();const was=await feet();await page.locator('#s'+j).click();const f=await feet(),t=await page.locator('#s'+j+' span').textContent();
    expect(await page.locator('#steps .now').count()).toBe(1);await expect(page.locator('#s'+j)).toHaveClass('now');
    if(/both/.test(t)){expect(f.L.lit&&f.R.lit&&!f.L.up&&!f.R.up).toBe(true);continue}
    const m=/^Left|(onto|on) the left foot/.test(t)?'L':'R',o=m==='L'?'R':'L';expect(f[m].lit,t).toBe(true);expect(f[o].lit,t).toBe(false);expect(f[o].up,t).toBe(/hop|Skip/.test(t));
    if(/forward/.test(t))expect(f[m].y,t).toBeGreaterThan(f[o].y);
    if(/ back$|rocks back/.test(t))expect(f[m].y,t).toBeLessThan(f[o].y);
    if(/to the side/.test(t))expect(Math.abs(f[m].x-was[m].x),t).toBeGreaterThan(.4);
    if(/in front/.test(t))expect(f[m].y,t).toBeGreaterThan(f[o].y);
    if(/centre/.test(t))expect(Math.abs(f[m].y),t).toBe(0);
    expect(f.L.x,'feet do not overlap: '+t).not.toBe(f.R.x);
    for(const s of'LR'){expect(Math.abs(f[s].x)).toBeLessThan(5.5);expect(Math.abs(f[s].y)).toBeLessThan(2.7)}}
  });

  test('the highlighted step follows the sound, and the list is in step with the ring',async({page})=>{needsSoundOutput();
   await page.locator('#solve').click();
   // the audio time of each frame drawn, so a frame the browser drew late is not blamed on the page
   await page.evaluate(()=>{window.__frames=[];const f=()=>{window.__frames.push(window.__ctx?.currentTime??0);requestAnimationFrame(f)};requestAnimationFrame(f);new MutationObserver(()=>{const b=document.querySelector('#steps .now');if(!b)return;const k=b.id;if(window.__lit.at(-1)?.k!==k)window.__lit.push({k,w:b.querySelector('b').textContent,s:b.querySelector('span').textContent,t:window.__ctx?.currentTime??0,before:window.__frames.at(-2)??0})}).observe(document.getElementById('steps'),{subtree:true,attributes:true,childList:true,characterData:true})});
   const ev=await listen(page,q,q.bpm),d=60/q.bpm/q.sub,lit=await page.evaluate(()=>window.__lit.filter(x=>x.t>0));
   expect(lit.length).toBeGreaterThanOrEqual(q.parts.Feet.length-1);
   for(const l of lit){const[,bar,num,sy]=l.w.match(/^(?:Bar (\d): |Beat )(\d)(.*)$/);const step=((bar?bar-1:0)*q.bar+ +num-1)*q.sub+SYL[q.sub].indexOf(sy);expect(q.parts.Feet).toContain(step);
    const at=(l.t-ev[0].t)/d,late=mod(at-step,q.n);expect(late*d,`${l.w} lit late`).toBeLessThan(Math.max(.12,l.t-l.before+.05))}
  });
 });
}

test('salsa accepts both claves and names them',async({page})=>{
 await pick(page,'Salsa');await page.locator('#solve').click();await expect(page.locator('#w1')).toContainText('2-3 son clave');
 for(let k=0;k<8;k++)await page.locator('#f1').click();
 await expect(page.locator('#w1')).toContainText('3-2 son clave');await expect(page.locator('#k1')).toHaveText('in place');expect(await snapped(page,1,16)).toEqual([0,3,6,10,12]);
});

test('cumbia feet swap sides on the second time round',async({page})=>{needsSoundOutput();
 await pick(page,'Cumbia');await page.locator('#solve').click();await speed(page,220);await page.locator('#play').click();
 // read in one go, because the next step is under a third of a second away
 const lit=side=>page.waitForFunction(s=>{const b=document.getElementById('s0');return b.className==='now'&&b.querySelector('span').textContent===s+' foot steps back'&&['L','R'].map(f=>document.querySelector(`#foot${f} path`).getAttribute('fill')).join()},side,{timeout:15000}).then(h=>h.jsonValue());
 expect(await lit('Left')).toBe('#ffc633,#fff6e0');expect(await lit('Right')).toBe('#fff6e0,#ffc633');
});

test('Play and the wheel’s centre both start and stop, with real signal and a moving hand',async({page})=>{needsSoundOutput();
 for(const b of['#play','#hub']){await page.locator(b).click();await expect(page.locator('#play')).toHaveText('Stop');
  const peak=await page.evaluate(async()=>{let m=0;const a=new Float32Array(2048);for(const end=performance.now()+15000;m<=.05&&performance.now()<end;){await new Promise(r=>setTimeout(r,20));window.__an?.getFloatTimeDomainData(a);for(const v of a)m=Math.max(m,Math.abs(v))}return m});
  expect(peak).toBeGreaterThan(.05);
  const h1=await page.locator('#hand').getAttribute('transform');await page.waitForTimeout(150);expect(await page.locator('#hand').getAttribute('transform')).not.toBe(h1);
  await page.locator(b).click();await expect(page.locator('#play')).toHaveText('Play');const c=await page.evaluate(()=>window.__ev.length);await page.waitForTimeout(500);expect(await page.evaluate(()=>window.__ev.length)).toBe(c)}
});

test('the tests send silence to the speakers while the page is playing',async({page})=>{needsSoundOutput();
 await page.locator('#play').click();
 const m=await page.evaluate(async()=>{const peak=(n,m)=>{const a=new Float32Array(2048);n?.getFloatTimeDomainData(a);return a.reduce((x,v)=>Math.max(x,Math.abs(v)),m)};let made=0,sent=0;
  for(const end=performance.now()+15000;made<=.05&&performance.now()<end;){await new Promise(r=>setTimeout(r,20));made=peak(window.__an,made);sent=peak(window.__speakers,sent)}return{made,sent,tapped:!!window.__speakers}});
 expect(m.made).toBeGreaterThan(.05);expect(m.tapped).toBe(true);expect(m.sent).toBe(0);
});

test('the speed slider changes the beat while playing, by mouse value and by keyboard',async({page})=>{needsSoundOutput();
 await pick(page,'Milonga');await page.locator('#solve').click();await page.locator('#m0').click();await page.locator('#play').click();
 const gap=async()=>{await page.waitForTimeout(400);await page.evaluate(()=>window.__ev.length=0);await page.waitForFunction(()=>window.__ev.length>=9,null,{timeout:20000});return page.evaluate(()=>window.__ev[8].t-window.__ev[0].t)};
 for(const v of[60,120,220]){await speed(page,v);await expect(page.locator('#bpmv')).toHaveText(v+' beats a minute');expect(await gap()).toBeCloseTo(4*60/v,2)}
 await page.locator('#bpm').focus();await page.keyboard.press('ArrowLeft');await expect(page.locator('#bpmv')).toHaveText('219 beats a minute');
});

test('turning a ring while playing changes what is heard',async({page})=>{needsSoundOutput();
 await pick(page,'Milonga');await page.locator('#solve').click();await page.locator('#f1').click();await speed(page,220);
 const ev=await listen(page,D.Milonga,220);expect(heard(ev,ev[0].t,D.Milonga,220)).toEqual({step:[0,4],low:[1,4,5,7]});
 await page.locator('#play').click();await page.locator('#b1').click();await page.waitForTimeout(300);await page.evaluate(()=>window.__ev.length=0);await page.waitForTimeout(2500);
 const e=await page.evaluate(()=>window.__ev.slice()),d=60/220/4,t0=e.find((x,i)=>x.v==='step').t;const low=new Set(e.filter(x=>x.v==='low').map(x=>mod(Math.round((x.t-t0)/d),4)));expect([...low].every(x=>[0,2,3].includes(x))).toBe(true);
});

test('choosing another dance while playing stops the sound and clears mutes',async({page})=>{
 await page.locator('#m0').click();await page.locator('#play').click();await page.waitForTimeout(200);await pick(page,'Waltz');
 await expect(page.locator('#play')).toHaveText('Play');const c=await page.evaluate(()=>window.__ev.length);await page.waitForTimeout(400);expect(await page.evaluate(()=>window.__ev.length)).toBe(c);
 expect(await page.locator('.part button[aria-pressed=true]').count()).toBe(0);
});

const at=async(page,i,step,n)=>{const b=await page.locator('#wheel').boundingBox(),r=+await page.locator('#t'+i).getAttribute('r')*b.width/600,a=step*2*Math.PI/n;return[b.x+b.width/2+r*Math.sin(a),b.y+b.height/2-r*Math.cos(a)]};
for(const n of NAMES)test(`${n}: every ring can be dragged and snaps to a step`,async({page})=>{
 await pick(page,n);const q=D[n],c=Object.keys(q.parts).length;
 for(let i=0;i<c;i++)for(const by of[3,-2]){await page.locator('#solve').click();const before=await snapped(page,i,q.n);
  await page.mouse.move(...await at(page,i,.5,q.n));await page.mouse.down();for(let k=1;k<=12;k++)await page.mouse.move(...await at(page,i,.5+(by+.2)*k/12,q.n));await page.mouse.up();
  expect(await snapped(page,i,q.n)).toEqual(sorted(before.map(s=>mod(s+by,q.n))));
  for(let k=0;k<c;k++)if(k!==i)expect(await snapped(page,k,q.n)).toEqual(Object.values(q.parts)[k]);
  for(let k=0;k<Math.abs(by);k++)await page.locator((by>0?'#b':'#f')+i).click();
  await expect(page.locator('#status')).toContainText('scramble to try it yourself')}
});
test('a drag that returns to the same step is not counted as a turn',async({page})=>{
 await page.locator('#solve').click();await page.mouse.move(...await at(page,0,.5,16));await page.mouse.down();await page.mouse.move(...await at(page,0,2.5,16),{steps:5});await page.mouse.move(...await at(page,0,.6,16),{steps:5});await page.mouse.up();
 await expect(page.locator('#status')).toContainText('That’s samba');
});

test('buttons work from the keyboard',async({page})=>{
 await page.locator('#r-Waltz').focus();await page.keyboard.press('Enter');await expect(page.locator('#name')).toHaveText('Waltz');
 await expect(page.locator('#r-Waltz')).toBeFocused();
 await page.locator('#solve').focus();await page.keyboard.press('Space');await expect(page.locator('#status')).toContainText('waltz');
 await page.locator('#f0').focus();await page.keyboard.press('Enter');await page.keyboard.press('Enter');await expect(page.locator('#f0')).toBeFocused();expect(await told(page,1,D.Waltz)).toEqual([0,6]);await expect(page.locator('#k0')).toHaveText('');
});

test.describe('phone',()=>{
 test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 test('a finger turns a ring without scrolling the page',async({page,browserName})=>{
  test.skip(browserName!=='chromium','real touch input can only be sent through the Chromium debugging protocol');
  await page.locator('#solve').tap();await page.evaluate(()=>scrollTo(0,60));await page.waitForTimeout(200);const y=await page.evaluate(()=>scrollY),c=await page.context().newCDPSession(page);
  const p=async s=>{const[x,y]=await at(page,0,s,16);return[{x,y}]};
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:await p(2.5)});
  for(let k=1;k<=12;k++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:await p(2.5+3.2*k/12)});
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  expect(await page.evaluate(()=>scrollY)).toBe(y);expect(await snapped(page,0,16)).toEqual(sorted([0,3,4,8,11,12].map(s=>(s+3)%16)));
 });
 test('picking a dance does not jump the menu row back to the start',async({page})=>{
  const row=page.locator('.grp').first();await row.evaluate(e=>e.scrollLeft=e.scrollWidth);const x=await row.evaluate(e=>e.scrollLeft);expect(x).toBeGreaterThan(50);
  await page.locator('#r-Swing').tap();await expect(page.locator('#name')).toHaveText('Swing');expect(await row.evaluate(e=>e.scrollLeft)).toBe(x);
 });
 test('every dance fits the width, and buttons are big enough to tap',async({page})=>{
  for(const w of[360,390,720]){await page.setViewportSize({width:w,height:844});for(const n of NAMES){await page.locator('#r-'+n).tap();await expect(page.locator('#name')).toHaveText(n);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
   expect(await page.locator('button').evaluateAll(b=>b.filter(x=>x.offsetParent).filter(x=>x.getBoundingClientRect().height<44||x.getBoundingClientRect().width<44).map(x=>x.id))).toEqual([])}}
 });
});

test.describe('by ear',()=>{
 const off=async(page,n,q=D[n])=>{const o=[],rs=await page.evaluate(()=>[...document.querySelectorAll('.turn')].map(g=>[...g.querySelectorAll('circle')].map(c=>+c.getAttribute('r'))));for(const[i,p]of Object.keys(q.parts).entries()){const big=BIG[n]?.[p],pos=await snapped(page,i,q.n),loud=big&&sorted((await dots(page,i,q.n)).map(x=>Math.round(x)%q.n).filter((_,k)=>rs[i][k]>15));if(String(pos)!==String(q.parts[p])||(big&&String(loud)!==String(big)))o.push(i)}return o};
 const run=async(page,btn,n)=>{const q=D[n];await speed(page,220);await page.evaluate(()=>window.__ev.length=0);await page.locator(btn).click();const d=60/220/q.sub;
  await page.waitForFunction(([s])=>window.__ev.length&&window.__ctx.currentTime>window.__ev[0].t+s,[d*(q.n+2)]);await page.locator(btn).click();const ev=await page.evaluate(()=>window.__ev.slice());return heard(ev,ev[0].t,q,220)};
 for(const n of NAMES)test(n+': target plays the real rhythm, yours plays your rings, and it can be won',async({page})=>{needsSoundOutput();
  await pick(page,n);await page.locator('#mode-ear').click();await page.locator('#lv-all').click();const q={...D[n],parts:{...D[n].parts}},names=Object.keys(q.parts);
  const beats=ALL(q.n/q.sub).map(b=>b*q.sub);
  const target=await run(page,'#target',n);
  if(n==='Salsa'){expect(['0,3,6,10,12','2,4,8,11,14']).toContain(String(target.click));q.parts.Clave=target.click}
  expect(await off(page,n,q)).toEqual(names.map((_,i)=>i));
  expect(target).toEqual({...Object.fromEntries(names.map(p=>[VOICE[p],q.parts[p]])),tick:beats});
  const mine={tick:beats};for(const[i,p]of names.entries())mine[VOICE[p]]=await snapped(page,i,q.n);expect(await run(page,'#play',n)).toEqual(mine);
  for(const i of names.keys())while((await off(page,n,q)).includes(i))await page.locator('#f'+i).click();
  expect(await inPlace(page)).toEqual(names.map(()=>''));await expect(page.locator('#low')).toBeHidden();
  await page.locator('#check').click();await expect(page.locator('#status')).toContainText('in 1 check.');expect(await inPlace(page)).toEqual(names.map(()=>'in place'));await expect(page.locator('#low')).toBeVisible();
 });
 test('gives nothing away before Check, then marks only the rings that match',async({page})=>{
  await page.locator('#mode-ear').click();for(let k=0;k<10;k++){await page.locator('#mix').click();expect((await off(page,'Samba')).length).toBe(1)}
  expect(await inPlace(page)).toEqual(['','','']);for(const i of[0,1,2])await expect(page.locator('#w'+i)).toHaveText('');
  const bad=await off(page,'Samba');await page.locator('#check').click();await expect(page.locator('#status')).toContainText('2 of 3 rings match');
  expect(await inPlace(page)).toEqual([0,1,2].map(i=>bad.includes(i)?'':'in place'));
  const good=[0,1,2].find(i=>!bad.includes(i));await page.locator('#f'+good).click();await expect(page.locator('#k'+good)).toHaveText('');
 });
 test('salsa target can be 2-3 or 3-2, and the other side is explained, not called wrong',async({page})=>{
  await pick(page,'Salsa');await page.locator('#mode-ear').click();const seen=new Set();
  for(let k=0;k<24&&seen.size<2;k++){await page.locator('#mix').click();await page.locator('#solve').click();seen.add(String(await snapped(page,1,16)))}
  expect([...seen].sort()).toEqual(['0,3,6,10,12','2,4,8,11,14']);
  await page.locator('#lv-one').click();let bad;do{await page.locator('#mix').click();await page.locator('#check').click();bad=await inPlace(page)}while(bad[1]==='');
  const other=bad.findIndex(x=>x==='');for(let k=0;k<8;k++)await page.locator('#f1').click();await page.locator('#check').click();
  await expect(page.locator('#status')).toContainText('1 of 3 rings match. Your clave is a real one');expect(other).not.toBe(1);
 });
 test('blind level hides dots and words until a ring is right',async({page})=>{
  await page.locator('#mode-ear').click();await page.locator('#lv-blind').click();expect((await off(page,'Samba')).length).toBe(3);
  const vis=()=>page.evaluate(()=>[...document.querySelectorAll('.dots')].map(g=>getComputedStyle(g).opacity==='1'));expect(await vis()).toEqual([false,false,false]);
  expect(await page.locator('.notch').evaluateAll(x=>x.filter(e=>getComputedStyle(e).display!=='none').length)).toBe(3);
  while((await off(page,'Samba')).includes(1))await page.locator('#f1').click();expect(await vis()).toEqual([false,false,false]);
  await page.locator('#check').click();expect(await vis()).toEqual([false,true,false]);
  await page.locator('#solve').click();expect(await vis()).toEqual([true,true,true]);
 });
 test('buttons stay put while comparing target and yours',async({page})=>{
  await page.locator('#mode-ear').click();const pos=()=>page.evaluate(()=>['target','play','check','mix','solve'].map(i=>{const b=document.getElementById(i).getBoundingClientRect();return[b.x,b.y].map(Math.round)}));
  const a=await pos();await page.locator('#target').click();expect(await pos()).toEqual(a);await page.locator('#play').click();expect(await pos()).toEqual(a);
 });
 test('the wheel’s centre repeats whichever was heard last',async({page})=>{
  await page.locator('#mode-ear').click();await page.locator('#hub').click();await expect(page.locator('#target')).toHaveText('Stop');await page.locator('#play').click();await page.locator('#hub').click();await page.locator('#hub').click();await expect(page.locator('#play')).toHaveText('Stop');
 });
 test('switching between target and yours keeps playing; level and mode buttons do what they say',async({page})=>{
  await page.locator('#mode-ear').click();await page.locator('#target').click();await expect(page.locator('#target')).toHaveText('Stop');await page.locator('#play').click();await expect(page.locator('#play')).toHaveText('Stop');await expect(page.locator('#target')).toHaveText('Hear the target');await page.locator('#play').click();await expect(page.locator('#play')).toHaveText('Hear yours');
  await page.locator('#lv-all').click();expect((await off(page,'Samba')).length).toBe(3);await page.locator('#lv-one').click();expect((await off(page,'Samba')).length).toBe(1);
  await page.locator('#solve').click();await expect(page.locator('#low')).toBeVisible();
  await page.locator('#mode-learn').click();await expect(page.locator('#target')).toBeHidden();await expect(page.locator('#check')).toBeHidden();await expect(page.locator('#play')).toHaveText('Play');
 });
 test('Beat click adds and removes the click',async({page})=>{needsSoundOutput();
  await pick(page,'Waltz');await page.locator('#solve').click();expect((await run(page,'#play','Waltz')).tick).toBeUndefined();
  await page.locator('#tick').click();await expect(page.locator('#tick')).toHaveAttribute('aria-pressed','true');expect((await run(page,'#play','Waltz')).tick).toEqual([0,2,4,6,8,10]);
  await page.locator('#tick').click();expect((await run(page,'#play','Waltz')).tick).toBeUndefined();
 });
});

test('hints button swaps each clue for the live counts and back',async({page})=>{
 await expect(page.locator('#w1')).toHaveText('Put the drum on the 2s. It is never on 1.');await page.locator('#hints').click();await expect(page.locator('#w1')).toContainText('Hits on');await page.locator('#hints').click();await expect(page.locator('#w1')).toHaveText('Put the drum on the 2s. It is never on 1.');
});
test('a newcomer sees how to read the wheel without scrolling',async({page})=>{
 for(const[w,h]of[[1280,800],[390,844]]){await page.setViewportSize({width:w,height:h});for(const i of['intro','pick','wheel'])expect(await page.locator('#'+i).evaluate(e=>e.getBoundingClientRect().bottom),i+' at '+w).toBeLessThanOrEqual(h);
  expect(await page.locator('#key').evaluate((e,w)=>e.getBoundingClientRect()[w>700?'bottom':'top'],w)).toBeLessThan(h-20)}
 for(const n of NAMES){await pick(page,n);await expect(page.locator('#key')).toContainText('clockwise');expect(await page.locator('.part small').evaluateAll(x=>x.every(e=>e.textContent.length>4&&!/undefined/.test(e.textContent)))).toBe(true)}
});
test('See the dance steps appears when solved and goes to the steps',async({page})=>{
 await expect(page.locator('#go')).toBeHidden();await page.setViewportSize({width:1000,height:600});await page.locator('#solve').click();await page.locator('#go').click();await expect(page.locator('#floor')).toBeInViewport();
});
test('no credit for turns after Show me, until the next Scramble',async({page})=>{
 await page.locator('#solve').click();await page.locator('#f0').click();await page.locator('#b0').click();await expect(page.locator('#status')).not.toContainText('You got there');
});
test('step counts are the correct ones even while the feet ring is out of place',async({page})=>{
 await page.locator('#solve').click();const a=await page.locator('#steps b').allTextContents();await page.locator('#f0').click();expect(await page.locator('#steps b').allTextContents()).toEqual(a);
});

test('opens on the waltz, the easiest place to start',async({page})=>{await expect(page.locator('#name')).toHaveText('Waltz');await expect(page.locator('#r-Waltz')).toHaveAttribute('aria-pressed','true')});
test('every “big dots” hint names the beats the big dots really land on',async({page})=>{
 let seen=0;for(const n of NAMES){await pick(page,n);const q=D[n],clues=await page.locator('.part p').allTextContents();await page.locator('#solve').click();
  for(const[i,c]of clues.entries()){expect(c.length,n).toBeGreaterThan(10);const m=c.match(/^Put the big dots? on ([\d, and]+)\./);if(!m)continue;seen++;
   const rs=await page.locator(`#g${i} circle`).evaluateAll(x=>x.map(e=>+e.getAttribute('r'))),big=(await dots(page,i,q.n)).map(x=>Math.round(x)%q.n).filter((_,k)=>rs[k]>15);
   expect(big.every(x=>x%q.sub===0),n+': '+c).toBe(true);expect([...new Set(big.map(x=>x/q.sub%q.bar+1))].sort(),n+': '+c).toEqual(m[1].match(/\d/g).map(Number))}}
 expect(seen).toBeGreaterThanOrEqual(17);
});
