let PV='base';try{const n=+(localStorage.getItem('pv')||0);localStorage.setItem('pv',n+1);PV=['base','small','copy','keep','layer','nudge','opaque','nokick','base'][n%9]}catch{}
if(PV==='small'){const d=devicePixelRatio;Object.defineProperty(window,'devicePixelRatio',{get:()=>Math.min(d,1.6)})}
{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return g.call(this,t,o&&PV==='keep'?{...o,preserveDrawingBuffer:true}:o)}}
let PX='',BADU='';
// The v2.0 home screen: two looks, one creature.
const $=s=>document.querySelector(s);
const APP=!!window.__app||!!window.ReactNativeWebView||location.hash==='#app';
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const KINDS={ // look 1 colours, face and body for each weather
 clear:{name:'Sunny',bg:'#FFB400',tip:'#FFD34A',root:'#C25A00',ink:'#3A1700',tray:'#5A2400',lit:'#FFF1C7',f:{smile:1,open:1.02,round:.1,lid:.9,low:-.62,tilt:0,blush:.9,len:.30}},
 cloud:{name:'Cloudy',bg:'#17B8A4',tip:'#7DEBDA',root:'#046358',ink:'#00312B',tray:'#00403A',lit:'#D8FFF8',f:{smile:.6,open:.98,round:.2,lid:.55,low:-1.2,tilt:0,blush:.45,len:.32}},
 rain:{name:'Rain',bg:'#2A62FF',tip:'#7FB0FF',root:'#0A2FC0',ink:'#FFFFFF',tray:'#0A1F6B',lit:'#CFE0FF',f:{smile:-.75,open:.95,round:.75,lid:.62,low:-.8,tilt:-.24,blush:.1,len:.27,wet:1,droop:.35,wobble:.25}},
 snow:{name:'Snow',bg:'#A9DBFF',tip:'#F4FBFF',root:'#6FA6DB',ink:'#082C55',tray:'#0D3B70',lit:'#FFFFFF',f:{smile:.0,open:.95,round:.7,lid:1.2,low:-1.2,tilt:0,blush:1,len:.34,snow:1,wobble:1,shiver:1}},
 heat:{name:'Heatwave',bg:'#FF4A1C',tip:'#FF9A5C',root:'#A31600',ink:'#390800',tray:'#5C0E00',lit:'#FFE0C9',f:{smile:.35,open:1.1,round:.45,lid:.22,low:-.7,tilt:-.22,blush:1,len:.22,hot:1,droop:.45}},
 smog:{name:'Smog',bg:'#C39B62',tip:'#E3C795',root:'#6B4A20',ink:'#2B1C08',tray:'#40290B',lit:'#FFEFD0',f:{smile:0,open:.9,round:.5,lid:.34,low:-.5,tilt:.22,blush:0,len:.28,mask:1}},
 storm:{name:'Storm',bg:'#5325E0',tip:'#A78BFF',root:'#220A7A',ink:'#FFFFFF',tray:'#1C0863',lit:'#FFE94D',f:{smile:-.2,open:1.05,round:1,lid:1.3,low:-1.3,tilt:0,blush:0,len:.30,stat:1,wobble:.3,pup:.55,windy:.5}},
};
const NIGHT={bg:'#8A1259',tip:'#FF9ACB',root:'#5A0838',ink:'#FFFFFF',tray:'#3D0526',lit:'#FFD9EC'};
const LINES={
 clear:['I’m warm bread today.','Just me and a few birds.'],cloud:['My cousins are visiting today.','Soft light. Good hair day.'],
 rain:['I just washed this fur.','Take an umbrella. I am one.'],snow:['Is there snow on my nose?','C-c-cold. Wear the coat.'],
 heat:['I’m melting. Water, please.','Find some shade and stay in it.'],smog:['Mask on. The air is bad.','Windows shut today, please.'],storm:['My hair did this alone.','Stay in. I’ll do the shouting.'],
 night:['Shh. Counting stars.','Five more hours, please.']};
const curve=(lo,hi)=>h=>lo+(hi-lo)*(.5+.5*Math.cos((h-15)/12*Math.PI));
function sample(k){ // one believable day for each weather
  const c={clear:[14,27],cloud:[13,21],rain:[15,20],snow:[-6,1],heat:[31,45],smog:[9,18],storm:[20,29]}[k],T=curve(...c),hs=[];
  for(let i=0;i<24;i++){const h=(6+i)%24;let kind=k,r=4;
    if(k==='rain'){r=h>=9&&h<20?88:h>=6?45:20;kind=r>40?'rain':'cloud'} if(k==='storm'){r=h>=13&&h<22?92:30;kind=r>50?'storm':'cloud'}
    if(k==='snow'){r=h>=7&&h<23?80:30} if(k==='cloud')r=18; if(k==='heat'&&(h>=21||h<8))kind='clear';
    hs.push({h,t:Math.round(T(h)),feels:Math.round(T(h)+({heat:4,snow:-5,storm:2,rain:-1}[k]||0)),rain:r,hum:({rain:88,storm:80,snow:84,heat:24,smog:62}[k]||48),uv:h>7&&h<18?Math.max(0,Math.round(({heat:11,clear:7,cloud:4}[k]||2)*Math.sin((h-6)/12*Math.PI))):0,wind:Math.round(({storm:46,snow:18,rain:16,cloud:12}[k]||7)+3*Math.sin(h)),aqi:({smog:312,rain:41,snow:38}[k]||88)+Math.round(8*Math.sin(h*2)),kind})}
  const wk={clear:'clear clear cloud rain rain clear clear',cloud:'cloud cloud rain cloud clear clear smog',rain:'rain rain storm cloud clear clear clear',snow:'snow snow cloud clear snow snow cloud',heat:'heat heat heat storm cloud clear heat',smog:'smog smog smog cloud rain clear clear',storm:'storm rain cloud clear clear heat clear'}[k].split(' '),n=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],w0=new Date().getDay();
  const days=wk.map((kind,i)=>({d:i?n[(w0+i)%7]:'Today',kind,hi:c[1]+[0,1,-2,-4,-1,2,3][i],lo:c[0]+[0,1,1,-1,-2,0,1][i],rain:({rain:85,storm:92,snow:80,cloud:20}[kind]||4),wind:({storm:48,snow:20,rain:18}[kind]||9),uv:({heat:11,clear:7,cloud:4}[kind]||2),aqi:kind==='smog'?290:92}));
  return{city:'Peshawar',days,hours:hs,at:k==='snow'?4:k==='cloud'?3:9,sample:true,rise:7,set:17}}
const S={look:'face',kind:'clear',i:0,data:sample('clear'),view:'',day:0,prog:0};
let P={look:'face',f:false,mute:false,remind:null,brush:null};const snd=new Sound();
const keep=o=>{Object.assign(P,o);post({prefs:P});if(!APP)try{localStorage.setItem('badal',JSON.stringify(P))}catch{}};
const deg=t=>Math.round(P.f?t*9/5+32:t)+'°',fluff=()=>Math.min(14,streakNow(P.brush,brushDay(new Date())));
const wide={x:0,y:0};let W=393,H=852,U=1;
const cur={},tgt={};let badal,last=0,time=0,line='',lineT=0,used=false;
const ptr={x:0,y:0,on:false,t:-9,vx:0,vy:0,over:false},spr={vr:0,yaw:0,vy:0,pitch:0,vp:0,sq:0,vs:0,roll:0};
let pats=0,pet=0,blink=0,nextBlink=2,joy=0,flash=0,nextFlash=1,touchK=0,tx=0,ty=0;
const isNight=h=>h<S.data.rise-.5||h>=S.data.set+1;
const now=()=>S.data.hours[S.i],dark=o=>o.night??isNight(o.h),hm=h=>{const m=Math.floor(h*60+.001)%1440;return`${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')} ${m<720?'am':'pm'}`};
/* Care: what today's weather did to him, and the thing that fixes it. */
const CARE={clear:{t:'comb',ask:'Comb out my knots.',do:'Comb him'},cloud:{t:'comb',ask:'Comb out my knots.',do:'Comb him'},rain:{t:'towel',ask:'I’m soaked. Dry me off?',do:'Rub him dry'},storm:{t:'towel',ask:'Soaked and full of static.',do:'Rub him dry'},snow:{t:'comb',ask:'Get this snow off me.',do:'Brush the snow off'},heat:{t:'fan',ask:'Too hot. Fan me, please.',do:'Fan him'},smog:{t:'sponge',ask:'I’m full of dust. Wash me?',do:'Wash the dust out'}};
const hurt=()=>S.data.days[0].kind;
/** The hour being drawn. On the care screen it is the whole day's weather, and sunny again once he is fixed. */
const here=()=>S.view==='care'?{...S.data.hours[S.data.at],h:12,night:false,wind:S.done?8:hurt()==='storm'?40:8,kind:S.done?'clear':hurt()}:now();

function say(s,ms=4200){line=s;snd.talk(s);lineT=time+ms/1000;paintLine(s)}
function paintLine(s){const e=$('#line');if(e.textContent!==s){e.textContent=s;e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}}
function baseLine(){if(S.wait)return S.wait;if(told===2&&!S.view)return'Zzz.';if(S.view==='care')return S.done?S.done:CARE[hurt()].ask;const h=now(),L=dark(h)&&(h.kind==='clear'||h.kind==='cloud')?LINES.night:LINES[h.kind];return L[(S.i>>2)%L.length]}

/* ---------- colours ---------- */
const DARK=hex('#07092B');
function skin(){const h=here(),n=dark(h)?1:0,own=n&&(h.kind==='clear'||h.kind==='cloud'),k=own?NIGHT:KINDS[h.kind],G=(c,a)=>mixc(hex(c),DARK,own?0:a*n);
  const dusk=clamp(1-Math.abs(h.h-S.data.set)/1.6,0,1)+clamp(1-Math.abs(h.h-S.data.rise)/1.6,0,1);
  if(S.look==='face'&&S.view==='care'&&h.kind==='smog')k.now={tip:mixc(hex('#B0925C'),hex('#FFE3A8'),S.prog),root:mixc(hex('#4A3212'),hex('#B07A2A'),S.prog)};else k.now=null;
  if(S.look==='face')return{bg:G(k.bg,.62),tip:k.now?k.now.tip:G(k.tip,.42),root:k.now?k.now.root:G(k.root,.55),rim:mixc(hex(k.lit),[.4,.5,1],n*.6),sun:n?[.45,.5,.75]:h.kind==='snow'?[.42,.42,.42]:[.78,.76,.72],amb:n?[.55,.56,.66]:[.52,.53,.58],ink:n?[1,1,1]:hex(k.ink),tray:G(k.tray,.5),lit:hex(k.lit),iris:hex(({rain:'#2FA4FF',snow:'#3C7DD9',storm:'#FFD21F',heat:'#7A2A00',cloud:'#0A8E7F',smog:'#7A5A1E'})[own?'clear':h.kind]||'#A8480B')};
  const g=({rain:.55,storm:.9,cloud:.25,smog:.3,snow:.1})[h.kind]||0;
  let tip=mixc([1,1,1],[.50,.53,.66],g),root=mixc([.60,.70,.90],[.19,.20,.36],g);if(h.kind==='smog'&&S.view==='care'){const d=S.prog;tip=mixc([.80,.68,.47],[1,1,1],d);root=mixc([.38,.28,.16],[.60,.70,.90],d)}else if(h.kind==='smog'){tip=[.93,.85,.70];root=[.52,.42,.28]}
  const late=h.h===S.data.set+1;const sun=late?[.75,.40,.42]:n?[.40,.46,.68]:mixc([.44,.42,.36],[.80,.36,.20],dusk),amb=late?[.58,.42,.55]:n?[.42,.45,.62]:mixc([.55,.58,.64],[.62,.45,.60],dusk);
  return{bg:[0,0,0],tip,root,rim:n?[.35,.45,.95]:mixc([.55,.75,1],[1,.55,.35],dusk),sun,amb,ink:[1,1,1],tray:[0,0,0],lit:[1,1,1],iris:hex('#2C6BD6')};}
const SKY={night:['#060B2E','#141C5C','#3A3F92'],dawn:['#3E6FC4','#F2A98F','#FFD9A0'],day:['#0E6FE0','#3E9BF5','#A6DBFF'],dusk:['#2B2A7C','#D7527A','#FFA25A']};
const WASH={rain:['#1D3A66','#42648F','#7E9AB5'],storm:['#120F33','#2C2760','#5B4C93'],snow:['#5E86B8','#93B7DC','#D5E8F7'],cloud:['#3F7CB8','#76A9D6','#BBD8EA'],smog:['#8C6D3F','#B79257','#DDBE86'],heat:['#E8590C','#FF9130','#FFD27A']};
function sky(){const o=here(),h=o.h,r=S.data.rise,s=S.data.set;let a='day',b='day',k=0;
  if(h<r-1||h>=s+2)a=b='night';else if(h<r+1){a='dawn';b='dawn'}else if(h<r+2){a='dawn';b='day';k=.5}else if(h>=s-1&&h<s){a='day';b='dusk';k=.55}else if(h>=s){a=b='dusk'}
  let c=SKY[a].map((x,i)=>mixc(hex(x),hex(SKY[b][i]),k));const w=WASH[o.kind];if(w)c=c.map((x,i)=>mixc(x,hex(w[i]),isNight(h)?.35:.88));return c}
const css=c=>`rgb(${c.map(v=>Math.round(v*255)).join(' ')})`;

/* ---------- static parts ---------- */
function layout(){const r=$('#screen').getBoundingClientRect();W=$('#screen').clientWidth;H=$('#screen').clientHeight;U=W/393;$('#screen').style.setProperty('--u',U+'px');
  fit();ui()}
/* Graphics memory is tight in Android's web view: ask for too much and it silently draws nothing. So his canvas covers only
   the part of the screen he can reach, never more than about 1.4 million dots, and rain and snow use a lighter one. */
let kick=0,q=1,band={t:0,h:0};function fit(){const g=geo(),X=BOX[S.look==='face'?'face':'sky'],all=!!window.__studio,t=all?0:Math.max(0,Math.floor(H*(S.look==='face'?.535:.56)-g.R*(X[1][1]+.2)-8)),b=all?H:Math.min(H,Math.ceil(H*(S.look==='face'?.56:.575)-g.R*(X[0][1]-.2)+8));band={t,h:b-t};
  let d=Math.min(devicePixelRatio||1,2.6);const px=W*band.h*d*d;if(px>1.4e6)d*=Math.sqrt(1.4e6/px);d*=q;
  const c=$('#gl');c.style.top=t+'px';c.style.height=band.h+'px';c.width=Math.round(W*d);c.height=Math.round(band.h*d);const f=$('#fx'),e=Math.min(devicePixelRatio||1,1.4);f.width=W*e;f.height=H*e;f.getContext('2d').setTransform(e,0,0,e,0,0)}
let combFor=null;
function ui(){const D=S.data,o=now(),z=here(),sk=skin(),st=$('#screen').style;
  $('#screen').dataset.look=S.look;$('#screen').dataset.view=S.view;$('#screen').classList.toggle('done',!!S.done);$('#nights').textContent=fluff()?`Care · ${fluff()}`:'Care';$('#screen').dataset.night=dark(z)?1:0;$('#screen').dataset.sky=z.kind;
  st.setProperty('--ink',css(sk.ink));st.setProperty('--tray',css(sk.tray));st.setProperty('--lit',css(sk.lit));st.setProperty('--sheet',S.look==='face'?css(sk.tray):dark(o)?'#11184F':'#0B3A78');
  if(S.look==='face')st.setProperty('--bg',css(sk.bg));else{const c=sky();st.setProperty('--s1',css(c[0]));st.setProperty('--s2',css(c[1]));st.setProperty('--s3',css(c[2]));const lum=c[2][0]*.3+c[2][1]*.6+c[2][2]*.1;st.setProperty('--low',lum>.5?'#0A2347':'#fff')}
  $('#city').textContent=D.city;$('#temp').textContent=deg(o.t);$('#when').textContent=S.i===D.at?(APP&&D.sample&&!S.wait?'Pretend weather':D.clock==null||S.wait?'Now':'Now, '+hm(D.clock)):clock(o.h);
  $('#f1').textContent=deg(o.feels);$('#f2').textContent=o.rain+'%';$('#f3').textContent=o.wind+' km/h';$('#f4').textContent=o.aqi??'–';if(S.wait){$('#temp').textContent='...';for(const k of[1,2,3,4])$('#f'+k).textContent='–'}
  $('#screen').classList.toggle('wait',!!S.wait);badal&&badal.setText(S.wait?'...':S.view==='care'?'':deg(o.t));snd.set(S.wait?'cloud':dark(z)&&(z.kind==='clear'||z.kind==='cloud')?'night':z.kind);$('#rl').textContent=o.kind==='snow'?'Snow':'Rain';if(S.look==='sky')$('#hint').textContent=`Drag the ${dark(o)?'moon':'sun'} to change the hour`;
  if(combFor!==D){combFor=D;const lo=Math.min(...D.hours.map(x=>x.t)),hi=Math.max(...D.hours.map(x=>x.t));
    $('#teeth').replaceChildren(...D.hours.map((x,i)=>{const b=document.createElement('i');b.style.height=34+58*(x.t-lo)/Math.max(1,hi-lo)+'%';if(x.rain>=40)b.className='w';return b}));
    $('#marks').replaceChildren(...[0,6,12,18].map(i=>{const b=document.createElement('span');b.textContent=clock(D.hours[i].h);b.style.left=(i+.5)/24*100+'%';return b}));$('#hour').max=D.hours.length-1}
  [...$('#teeth').children].forEach((b,i)=>b.classList.toggle('on',i===S.i));
  $('#hour').value=S.i;$('#hour').setAttribute('aria-valuetext',`${clock(o.h)}, ${deg(o.t)}, ${KINDS[o.kind].name}`);
  $('#live').textContent=`${D.city}, ${clock(o.h)}. ${deg(o.t)}, feels like ${deg(o.feels)}. ${KINDS[o.kind].name}. Rain ${o.rain} percent.`;
  still0();placeSun();if(time>=lineT)paintLine(baseLine());
  document.querySelectorAll('[data-look]').forEach(b=>b.tagName==='BUTTON'&&b.setAttribute('aria-pressed',b.dataset.look===S.look));
  document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',(S.live?'live':S.kind)===b.dataset.kind))}
function sunPos(hf){const r=S.data.rise,s=S.data.set+1,n=S.i===S.data.at&&S.live?dark(now()):now().h===Math.floor(hf)?dark(now()):isNight(Math.floor(hf));let k;if(!n)k=(hf-r+.5)/(s-r+.5);else{const L=24-(s-r+.5);k=((hf-s+24)%24)/L}
  k=clamp(k,0,1);const a=Math.PI*(1-k);return{x:W/2+Math.cos(a)*W*.405,y:H*.395-Math.sin(a)*H*.27,n}}
function placeSun(){const p=sunPos(S.i===S.data.at&&S.data.clock!=null&&S.live?S.data.clock:now().h),e=$('#sun');e.style.transform=`translate(${p.x}px,${p.y}px)`;e.classList.toggle('moon',p.n);
  const c=now().kind;e.style.opacity=({rain:.35,storm:.18,smog:.75,snow:.6})[c]||1;S.sun=p}
function setHour(i,by){i=clamp(Math.round(i),0,S.data.hours.length-1);if(i===S.i)return;const k=now().kind,nn=dark(now());S.i=i;if(by&&!used){used=true;$('#hint').classList.add('gone')}
  if(k!==now().kind||nn!==dark(now())){lineT=0;spr.vs+=2.4}else spr.vs+=.25;ui();if(by){const T=S.data.hours.map(x=>x.t);snd.tick((now().t-Math.min(...T))/Math.max(1,Math.max(...T)-Math.min(...T)));post({tick:1})}}
function setData(d,kind){S.data=d;S.kind=kind;S.i=d.at;combFor=null;lineT=0;spr.vs+=3;joy=0;ui()}
function setLook(l){S.look=l;S.snap=true;fit();lineT=0;spr.vs=4;parts=[];beads=[];$('#hint').textContent=l==='face'?'Comb him to change the hour':'Drag the sun to change the hour';ui();warm=0}
const post=o=>window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify(o));

/* ---------- weather in front of him ---------- */
let parts=[],beads=[],warm=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
function fx(dt,g){const c=$('#fx').getContext('2d');c.clearRect(0,0,W,H);const k=here().kind,face=S.look==='face',dirt=S.view==='care'?1-S.prog:1,want=still?0:({rain:face?70:90,storm:face?90:110,snow:face?60:70,smog:26})[k]*(S.view==='care'?(k==='smog'?dirt:0):1)|0;
  const top=()=>face?rnd(-60,-10):g.cy+g.R*rnd(.35,.8),X=()=>face?rnd(-40,W+20):g.cx+g.R*rnd(-1.25,1.25);
  while(parts.length<want){const s=rnd(.5,1);parts.push({x:X(),y:warm?top():face?rnd(-40,H):rnd(g.cy,H),s,p:rnd(0,6),k})}
  if(parts.length>want)parts.length=want;warm=1;const wind=k==='storm'?.42:k==='rain'?.10:.0;
  for(const p of parts){if(p.k!==k){p.k=k;p.x=X();p.y=top()}
    if(k==='rain'||k==='storm'){const v=950*p.s*U*dt;p.y+=v;p.x-=v*wind;const l=(face?30:22)*p.s*U;c.strokeStyle=face?`rgba(225,236,255,${.25+.45*p.s})`:`rgba(215,232,255,${.35+.4*p.s})`;c.lineWidth=2.2*p.s*U;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+l*wind,p.y-l);c.stroke()}
    else if(k==='snow'){p.y+=62*p.s*U*dt;p.x+=Math.sin(time*1.3+p.p)*18*dt;c.fillStyle=`rgba(255,255,255,${.6+.4*p.s})`;c.beginPath();c.arc(p.x,p.y,(1.6+4.2*p.s*p.s)*U,0,7);c.fill()}
    else{p.x+=14*p.s*dt;if(p.x>W+90)p.x=-90;const r=(60+70*p.s)*U,y=(p.p/6)*H;const gr=c.createRadialGradient(p.x,y,0,p.x,y,r);gr.addColorStop(0,face?'rgba(120,92,48,.15)':'rgba(120,92,48,.07)');gr.addColorStop(1,'rgba(120,92,48,0)');c.fillStyle=gr;c.fillRect(p.x-r,y-r,2*r,2*r)}
    if(p.y>H+30||p.x<-60){p.x=X();p.y=top()}}
  // beads that run down his face: rain, or sweat
  const bw=still?0:S.view==='care'&&S.prog>.6?0:k==='rain'?9:k==='heat'?5:0;if(beads.length<bw&&Math.random()<dt*3)beads.push({x:rnd(-.62,.62),y:rnd(.55,.9),v:0,w:rnd(.7,1.25),z:rnd(.2,1.2)});
  beads=beads.filter(b=>{b.z-=dt;if(b.z<0){b.v=Math.min(.9,b.v+dt*rnd(0,1.3));b.y-=b.v*dt;if(Math.random()<dt*1.2){b.z=rnd(.1,.6);b.v*=.2}}
    for(const s of[-1,1]){const dx=b.x-s*g.ex*1.12,dy=b.y-g.ey;if(Math.abs(dx)<g.er*1.35&&dy>0&&dy<g.er*1.6)b.x+=Math.sign(dx||1)*dt*b.v*.9}
    const x=g.cx+(b.x+g.yaw*.8)*g.R*1.05,y=g.cy-(b.y+g.sq*.1)*g.R,r=6.4*b.w*U*(face?1:.7);if(x<-20||x>W+20)return false;
    c.save();c.translate(x,y);const st=1+b.v*.9;c.beginPath();c.moveTo(0,-r*1.5*st);c.bezierCurveTo(r*.5,-r*.5,r,-.1*r,r,.35*r);c.arc(0,.35*r,r,0,Math.PI);c.bezierCurveTo(-r,-.1*r,-r*.5,-r*.5,0,-r*1.5*st);
    const gr=c.createLinearGradient(0,-r,0,r*1.4);gr.addColorStop(0,'rgba(255,255,255,.15)');gr.addColorStop(1,'rgba(235,246,255,.75)');c.fillStyle=gr;c.fill();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(-r*.35,r*.15,r*.2,r*.32,.4,0,7);c.fill();c.restore();
    return b.y>-.75&&bw>0});
  zs=zs.filter(z=>(z.a+=dt*.42)<1);for(const z of zs){c.save();c.globalAlpha=Math.sin(z.a*Math.PI);c.fillStyle='#fff';c.strokeStyle='rgba(20,10,40,.45)';c.lineWidth=5*U;c.lineJoin='round';c.font=`${(22+26*z.a)*z.s*U}px "Bagel Fat One"`;const zx=g.cx+g.R*(.42+.30*z.a+.05*Math.sin(z.a*9)),zy=g.cy-g.R*(.55+.62*z.a);c.translate(zx,zy);c.rotate(.2);c.strokeText('z',0,0);c.fillText('z',0,0);c.restore()}
  if(flash>.02){c.fillStyle=`rgba(255,250,225,${flash*.55})`;c.fillRect(0,0,W,H)}
}

/* ---------- one frame ---------- */
/** Is this point on him, ears included? Touches that start on him never change the hour. */
const onBody=(x,y,g)=>{const f=S.look==='face',a=(x-g.cx)/g.R/(f?1.3:1.78),b=((g.cy-y)/g.R-.08)/1.62;return a*a+b*b<1};
const geo0=l=>l==='face'?{ex:.285,ey:.20,er:.178}:{ex:.25,ey:.14,er:.192};
var geo=function(){const f=S.look==='face';return f?{cx:W/2,cy:H*(S.view==='care'?.56:.535),R:Math.min(W*.51,H*.25),ex:.285,ey:.20,er:.178}:{cx:W/2,cy:H*(S.view==='care'?.56:.575)+(still?0:Math.sin(time*.9)*5*U),R:Math.min(W*.315,H*.155),ex:.25,ey:.14,er:.192}};
/* Android can open the page before it has a size. Dividing by that size gives "not a number", which would then stay in his
   springs for good and make him invisible. So nothing moves without a size, and a bad number never survives a frame. */
function heal(){for(const o of[spr,cur,ptr])for(const k in o)if(typeof o[k]==='number'&&!Number.isFinite(o[k])){if(o===cur&&k in tgt)delete o[k];else o[k]=0}if(!Number.isFinite(tx+ty))tx=ty=0;if(!Number.isFinite(touchK))touchK=0}
function frame(t){if(!(W>1&&H>1)){layout();if(!(W>1&&H>1))return}heal();const dt=Math.min(.12,t-last||.016);last=t;time+=dt;const f=KINDS[here().kind].f,o=here(),night=dark(o),face=S.look==='face',g=geo();
  const calm=night&&(o.kind==='clear'||o.kind==='cloud');
  // targets
  joy=Math.max(0,joy-dt*.55);pet=Math.max(0,pet-dt*.5);
  const pvx=ptr.on&&dt?(ptr.x-(ptr.px??ptr.x))/g.R/dt:0,pvy=ptr.on&&dt?-(ptr.y-(ptr.py??ptr.y))/g.R/dt:0;ptr.px=ptr.on?ptr.x:undefined;ptr.py=ptr.y;ptr.wx=lerp(ptr.wx||0,pvx,.45);ptr.wy=lerp(ptr.wy||0,pvy,.45);
  const onHim=ptr.on&&dragging===undefined&&onBody(ptr.x,ptr.y,g),rubbing=onHim&&Math.hypot(ptr.wx,ptr.wy)>.12&&S.view!=='care';
  if(rubbing)calm2+=dt*.42;else calm2-=dt*(ptr.on?.05:calm2>.9?.16:.34);calm2=clamp(calm2,0,1.35);const bliss=sm(.12,.75,calm2);nap(rubbing);
  const happy=clamp(joy+pet*.9,0,1)*(1-bliss*.5);
  Object.assign(tgt,{smile:lerp(f.smile,1.15,happy),open:face?lerp(f.open,1.12,happy):lerp(({storm:.7,heat:.6,snow:.32,rain:.2,clear:.5})[o.kind]??.12,.75,happy),round:lerp(face?f.round:({storm:.7,snow:.32,heat:.3})[o.kind]||0,.1,happy),lid:lerp(calm?.12:f.lid,.75,happy),low:lerp(f.low,-.12,happy),tilt:lerp(f.tilt,0,happy),
    blush:Math.max(f.blush,happy),len:f.len*(face?1:.92)*(1+.02*fluff()+(S.view==='care'?S.prog*.12:0)),wet:f.wet||0,snow:f.snow||0,stat:f.stat||0,hot:f.hot||0,droop:f.droop||.12,wobble:(f.wobble||0)*(1-happy),pup:f.pup||(night?1.18:1)+happy*.12,wind:clamp((o.wind-10)/45,0,.9)+(f.windy||0)*.4,shiver:f.shiver||0});
  if(S.view==='care'&&!S.done){const d=1-S.prog;for(const k of['wet','snow','stat','hot','droop','shiver'])tgt[k]*=d;if(o.kind==='heat'&&ptr.on)tgt.wind=.8;tgt.lid=lerp(tgt.lid,.8,S.prog);tgt.smile=lerp(tgt.smile,.9,S.prog*S.prog);if(o.kind==='storm')tgt.wet=.8*d}
  const slow={snow:S.view==='care'?6:.9,wet:S.view==='care'?6:1.6};for(const k in tgt)cur[k]=cur[k]===undefined?tgt[k]:lerp(cur[k],tgt[k],1-Math.exp(-dt*(slow[k]||7)));
  if(!cur.c)cur.c=skin();{const s=skin(),k=1-Math.exp(-dt*6);for(const n in s)cur.c[n]=mixc(cur.c[n],s[n],k)}
  // pointer, or the sun in look 2, or a lazy wander
  const idle=time-ptr.t>2.5;let lx,ly;if(!idle){lx=(ptr.x-g.cx)/(g.R*1.3);ly=-(ptr.y-(g.cy-g.ey*g.R))/(g.R*1.5)}
  else if(!face&&S.sun&&Math.sin(time*.35)>-.5){lx=(S.sun.x-g.cx)/(g.R*1.4);ly=(g.cy-S.sun.y)/(g.R*2.2)}
  else{const a=Math.floor(time/2.3);lx=Math.sin(a*12.9)*.55;ly=Math.sin(a*7.7)*.22}
  lx=clamp(lx,-1,1);ly=clamp(ly,-.8,.8);cur.lx=lerp(cur.lx||0,lx,1-Math.exp(-dt*14));cur.ly=lerp(cur.ly||0,ly,1-Math.exp(-dt*14));
  const sp=(k,v,to,s,d)=>{for(let n=Math.ceil(dt/.017),h=dt/n;n--;){spr[v]+=((to-spr[k])*s-spr[v]*d)*h;spr[k]+=spr[v]*h}};const lean=onHim?bliss:0;sp('yaw','vy',lx*(face?.26:.34)*(1-bliss*.4),60,9);sp('pitch','vp',lerp(-ly*.2,.10+Math.sin(time*1.1)*.03,bliss),lerp(60,16,bliss),lerp(9,6,bliss));sp('roll','vr',lean*clamp((ptr.x-g.cx)/g.R,-1,1)*.20+(1-lean)*bliss*.09,22,7);sp('sq','vs',0,210,11);
  snd.purr(rubbing||calm2>.5?clamp(calm2,.15,1)*.75:0);
  // blink
  if(time>nextBlink){blink=1;nextBlink=time+rnd(1.8,5)}blink=Math.max(0,blink-dt*7);const bl=still?0:Math.sin(Math.min(1,blink)*Math.PI);
  const shut=v=>lerp(v,-1.05,bl),lidR=lerp(shut(cur.lid),-.10,bliss),lowR=lerp(lerp(cur.low,-.2,bl*.6),-.06,bliss);
  // storm
  if(o.kind==='storm'&&!still&&!(S.view==='care')){if(time>nextFlash){flash=1;S.view||snd.thunder();nextFlash=time+rnd(2.4,6);spr.vs-=3;joy=0}}flash=Math.max(0,flash-dt*3.2);
  touchK=lerp(touchK,ptr.on||(!idle&&ptr.over)?1:0,1-Math.exp(-dt*9));ptr.vx*=.9;ptr.vy*=.9;
  const hx=(ptr.x-g.cx)/g.R*.92-spr.yaw*.9,hy=-(ptr.y-g.cy)/g.R*.92+spr.pitch*.9;if(!idle){tx=hx;ty=hy}
  const br=still?0:Math.sin(time*lerp(1.9,1.25,bliss))*lerp(.012,.022,bliss),sh=cur.shiver&&!still?Math.sin(time*46)*.006*cur.shiver:0,b=spr.sq*.05;
  const sun=face||!S.sun?[-.35,.72,.6]:(()=>{const x=(S.sun.x-g.cx)/(W*.5),y=(g.cy-S.sun.y)/(H*.45),l=Math.hypot(x,y,.55);return[x/l,y/l,.55/l]})();
  const mask=!!f.mask,st={shape:S.look==='face'?'face':'cloud',t:time,res:[W,band.h],c:[g.cx+sh*g.R*2,g.cy-band.t],R:g.R,len:cur.len,wet:cur.wet,snow:cur.snow,stat:cur.stat,wind:cur.wind,droop:cur.droop,hot:cur.hot,flash:flash*.5,blush:cur.blush,
    sq:[1+br-b,1-br+b,1],yaw:spr.yaw,pitch:spr.pitch,roll:(still?0:Math.sin(time*.7)*.02)+spr.yaw*.12+spr.roll,touch:[tx,ty,touchK,0],tv:[clamp(ptr.vx*.05,-1.2,1.2),clamp(-ptr.vy*.05,-1.2,1.2)],dens:face?62:46,
    ...cur.c,sunDir:sun,mask,ex:g.ex,ey:g.ey,er:g.er,el:1,erK:1,lidL:lidR,lidR:lidR,low:lowR,tilt:cur.tilt,look:[cur.lx*.52,cur.ly*.42,.8],pup:cur.pup,
    mouth:face?[0,mask?-.36:-.235,mask?.47:.47,mask?.29:.36]:[0,mask?-.26:-.20,mask?.30:.17,mask?.19:.18],smile:cur.smile,open:cur.open,round:cur.round,wobble:cur.wobble,ny:face?-.055:-.065,nr:face?.072:.066,text:face};
  if(badal.rub)puppet(st,dt,g,o,f,face,happy,bliss,onHim);
  const soft=badal.dead||(badal.rub&&(!badal.cur||(APP&&seen<3)));if(soft!==S.soft){S.soft=soft;document.documentElement.classList.toggle('nogl',soft);if(!soft){fit();kick=time+1.2}if(!soft||badal.dead)post({drawn:1})}
  if(kick&&time>kick){kick=0;if(PV!=='nokick')fit();} // Android can keep showing an empty canvas until its size is set again
  if(soft){const z=g.R*(face?3.08:3.82),e=$('#still');e.style.width=z+'px';e.style.transform=`translate(${g.cx-z/2+spr.yaw*g.R*.35}px,${g.cy-z*(face?.545:.515)+spr.pitch*g.R*.25}px) rotate(${st.roll}rad) scale(${st.sq[0]},${st.sq[1]})`}
  if(face&&soft){const m=$('#temp');m.style.top=g.cy+g.R*({rain:.45,storm:.45,snow:.40,smog:.42}[o.kind]||.37)-33*U+'px';m.style.left=spr.yaw*g.R*.5+'px'}else if($('#temp').style.top)$('#temp').style.top=$('#temp').style.left='';
  badal.draw(st);PD(st);fx(dt,{...g,yaw:spr.yaw,sq:spr.sq});
  if(lineT&&time>lineT){lineT=0;paintLine(baseLine())}
}
/* What the phone draws: which pictures, where his eyes and mouth are in them, and how the finger moves his fur. */
let dragging,calm2=0,buzz=0,zs=[],nextZ=0,told=0;const sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const EYES=/*EYES*/{face:[.33,.22,.23,0],sky:[.33,.15,.24,0]},NUM={face:{y:-.44,rain:-.42,storm:-.40,snow:-.42,smog:-.45},sky:{y:-.2}};
const pic1=(l,k,n)=>(l==='face'?'f_':'s_')+(n&&(k==='clear'||k==='cloud')?'night':k);
function puppet(st,dt,g,o,f,face,happy,bliss,onHim){const care=S.view==='care',late=o.h===S.data.set+1&&!face&&!care,n=dark(o),c=cur.c,lid=(k,nn)=>{const a=face?(nn?NIGHT:KINDS[k]):null;return mixc(a?hex(a.root):[.55,.62,.80],a?hex(a.tip):nn?[.55,.62,.95]:k==='rain'||k==='storm'?[.42,.45,.56]:k==='smog'?[.75,.66,.48]:[.92,.95,1],.80)};
  const own=n&&(o.kind==='clear'||o.kind==='cloud');st.look0=S.look==='face'?'face':'sky';st.pic=pic1(S.look,o.kind,n);st.dt=dt;st.fix=care&&!S.done?pic1(S.look,'clear'):null;st.snap=S.snap;S.snap=false;
  need(st.pic);st.fix&&need(st.fix);st.knot=care&&!S.done&&(o.kind==='clear'||o.kind==='cloud')?1:0;
  const k=badal.rub(dt,BOX[st.look0],tx,ty,ptr.wx||0,ptr.wy||0,onHim,care&&S.done);if(care&&!S.done){S.prog=Math.max(S.prog,Math.min(1,k/.78));$('#fill').style.width=S.prog*100+'%';if(S.prog>=1)brushDone()}
  st.eyes=EYES[st.look0];const y=NUM[st.look0];st.tbox=[0,y[o.kind]??y.y,face?.46:.2,face?.42:.2];st.tcol=o.kind==='smog'?[.10,.16,.22]:[1,.97,.90];st.lid=lid(o.kind,own);st.lid2=lid('clear');st.iris2=face?hex('#A8480B'):st.iris;
  st.tint=late?[1,.80,.80]:n&&!own&&!care?[.62,.66,.86]:[1,1,1];st.grin=still?0:clamp(happy*.8+bliss*.35,0,1);st.bliss=bliss;st.touch=[tx,ty,touchK*(onHim?1:.35)];st.wind=clamp(st.wind,0,1)*(still?0:1);
  if(face&&(o.kind==='heat'&&care&&ptr.on))st.wind=.8}
/** Falling asleep under your hand: he purrs, dozes, and wakes up a little embarrassed. */
function nap(rub){if(rub&&calm2>.12&&time>buzz){buzz=time+.14;post({purr:calm2>.7?2:1})}
  if(calm2>.42&&told<1){told=1;say(['Right there. Don’t stop.','Mmm. A bit to the left.'][Math.random()*2|0],3200)}
  if(calm2>1&&told<2){told=2;lineT=0;say('Zzz.',6000)}if(told===2&&calm2>.6&&time>nextZ){nextZ=time+.9;zs.push({x:0,y:0,a:0,s:rnd(.8,1.3)})}
  if(told&&calm2<.08){if(told===2){lineT=0;blink=1;spr.vs-=2.5;say('What? I was awake.',2600)}told=0}}
let asked={};function need(n){if(!badal.rub||badal.dead||badal.tex[n])return;if(asked[n]&&time-asked[n]<8)return;asked[n]=time||.01;const l=Object.keys(badal.tex);for(const x of l)if(l.length>5&&x!==badal.cur&&x!==badal.old&&x!=='f_clear'&&x!=='s_clear'){for(const t of Object.values(badal.tex[x]))badal.gl.deleteTexture(t);delete badal.tex[x];delete asked[x];break}
  if(APP)post({fur:n});else window.fur(n,`fur/${n}.webp`,`fur/${n}.map.webp`)}
window.fur=(n,a,b)=>badal.add(n,a,b).catch(()=>{delete asked[n]});
/* Speed. A new frame is only drawn once the phone has finished the last one, so a slow phone shows fewer frames and never
   gets stuck. He stays sharp: battery saver (30 frames a second) or a busy moment is no reason to blur him. Only a phone that
   needs more than a fifth of a second for one frame gets a slightly smaller picture, and it gets the sharp one back when it can. */
const LEVELS=[.42,.60,.80,1],TOP=3;let seen=0,frames=0,warmup=3,level=TOP,fence=null,sent=0,took=0,slowSum=0,slowN=0,easy=0;
function setLevel(n){level=clamp(n,0,TOP);q=LEVELS[level];fit();slowSum=slowN=easy=0}
function still0(){if(!badal)return;const o=here(),src=PICS[pic1(S.look,o.kind,dark(o))];if($('#still').src!==src)$('#still').src=src}
function done(ms){const gl=badal.gl;if(!fence)return true;if(gl.getSyncParameter(fence,gl.SYNC_STATUS)!==gl.SIGNALED&&ms-sent<4000)return false;gl.deleteSync(fence);fence=null;took=ms-sent;frames++;if(badal.cur)seen++; // the simple picture stays until real ones are finished
  if(warmup>0){warmup--;return true}slowSum+=Math.min(took,1000);slowN++;easy=took<70?easy+1:0;
  const a=slowSum/slowN;if(slowN>=3&&a>500&&level)setLevel(level-2);else if(slowN>=12){if(a>200&&level)setLevel(level-1);else slowSum=slowN=0}
  if(easy>150&&level<TOP)setLevel(level+1);return true}
let odd=0;function loop(ms){requestAnimationFrame(loop);if(document.hidden)return;
  if(!badal.dead&&badal.gl.isContextLost())return;if(!badal.dead&&!done(ms))return; // looked at on every tick, so a skipped frame is never mistaken for a slow one
  if(APP&&time-ptr.t>4&&calm2<=0&&(odd^=1))return; // half the frames when nobody is touching him, to save battery
  frame(ms/1000);if(badal.dead)return;const gl=badal.gl;if(gl.fenceSync){fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();sent=ms}}

/* ---------- hands ---------- */
function poke(x,y){const g=geo(),px=(x-g.cx)/g.R-spr.yaw*.9,py=-(y-g.cy)/g.R,o=now(),e=Math.hypot(Math.abs(px)-g.ex*1.1,py-g.ey*1.05)<g.er*1.15;spr.vs-=4.5;
  if(!onBody(x,y,g))return;if(S.wait){post({retry:1});return}snd.boop();
  if(e){blink=1;say(['Ow. That’s my eye.','I need that one.'][Math.random()*2|0])}
  else if(Math.hypot(px,py+.06)<.13){joy=1;say(o.aqi==null?'I can’t smell the air here.':o.aqi>150?`Air is ${o.aqi}. Wear a mask.`:o.aqi>100?`Air is ${o.aqi}. So-so to breathe.`:`Air is ${o.aqi}. Take a deep one.`)}
  else if(py>.34){calm2=Math.min(1.1,calm2+.24);joy=.35;spr.vs-=4;if(++pats%4===2)say(['Hehe. Pat pat.','More of that.','I like you.'][Math.random()*3|0],2600);else snd.syll&&snd.c&&snd.syll(snd.c.currentTime,300,.12,.3)}
  else if(py>9){joy=.6;say(o.wind>30?`Wind ${o.wind}. Hold on to your hat.`:`Wind ${o.wind}. Hair stays put.`)}
  else if(py<-.1&&Math.abs(px)<.5){joy=.8;say(o.feels===o.t?'It feels just like it says.':`It feels like ${deg(o.feels)}, really.`)}
  else{joy=1;snd.giggle();lineT=0;say(['Hehe. Again.','That tickles.','Yes, I’m real fluff.'][Math.random()*3|0])}post({tick:2})}
function bind(){const cv=$('#gl');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fence=null;seen=0;badal.cur=null});
  cv.addEventListener('webglcontextrestored',()=>{fence=null;asked={};kick=time+1.2;try{badal=new Puppet(cv);badal.txt=null;ui()}catch(e){console.error(e)}}); // Android may take the graphics away while the app is in the background
  const el=$('#stage');let sx,sy,mv,dragI,t0;const loc=e=>{const r=$('#screen').getBoundingClientRect(),k=W/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
  const move=e=>{const[x,y]=loc(e);if(ptr.t>0){ptr.vx+=x-ptr.x;ptr.vy+=y-ptr.y}if(S.view==='care')brushAt(x,y);if(ptr.on){const d=Math.hypot(x-ptr.x,y-ptr.y);mv+=d;if(dragI===undefined){pet=clamp(pet+d/420,0,1);if(false){say('Mmm. Don’t stop.')}}}
    ptr.x=x;ptr.y=y;ptr.t=time;ptr.over=true;if(dragI!==undefined)setHour(dragI+(x-sx)/(W/17),true)};
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);const[x,y]=loc(e);sx=x;sy=y;mv=0;t0=time;ptr.on=true;ptr.x=x;ptr.y=y;ptr.t=time;ptr.vx=ptr.vy=0;snd.wake();const g=geo();if(S.view==='care')brushAt(x,y);dragI=dragging=!S.view&&S.look==='sky'&&y<g.cy&&!onBody(x,y,g)?S.i:undefined});
  el.addEventListener('pointermove',move);const up=()=>{if(ptr.on&&mv<9&&dragI===undefined&&time-t0<.6&&!S.view)poke(ptr.x,ptr.y);ptr.on=false;dragI=dragging=undefined};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',()=>ptr.over=false);
  $('#hour').addEventListener('input',e=>{setHour(+e.target.value,true);ptr.t=time;const r=$('#hour').getBoundingClientRect(),s=$('#screen').getBoundingClientRect(),k=W/s.width;ptr.x=((r.left-s.left)+r.width*(S.i+.5)/24)*k;ptr.y=(r.top-s.top)*k;ptr.over=false});
  document.addEventListener('visibilitychange',()=>document.hidden?snd.sleep():snd.wake());document.addEventListener('pointerdown',()=>snd.wake(),true);
  document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;act(b);if(b.dataset.look){setLook(b.dataset.look);keep({look:b.dataset.look})}
    if(b.dataset.kind){if(b.dataset.kind==='live'){S.live=true;S.real?setData(S.real,'live'):post({retry:1})}else{S.live=false;S.wait='';setData(sample(b.dataset.kind),b.dataset.kind)}ui()}
  });
  let qt;$('#q').addEventListener('input',e=>{clearTimeout(qt);const v=e.target.value.trim();$('#note').textContent='';if(v.length<2){hits(CITY);return}qt=setTimeout(()=>APP?post({search:v}):hits(CITY.filter(c=>c.name.toLowerCase().startsWith(v.toLowerCase()))),APP?350:0)});
  $('#clock').addEventListener('change',e=>{if(e.target.value)remind(e.target.value)})}
window.setWeather=d=>{const w=S.wait,o=S.real;S.wait='';S.real=d;if(!S.live)return;if(w||!o||S.data!==o||o.city!==d.city)return setData(d,'live');
  const i=S.i===o.at?d.at:clamp(S.i-(d.stamp-o.stamp),0,d.hours.length-1),k=now().kind,n=dark(now());S.data=d;S.i=i;combFor=null;if(k!==now().kind||n!==dark(now()))lineT=0;ui();if(S.view==='today')today()};
window.setWait=(m,city)=>{S.wait=m;if(city)S.data.city=city;lineT=0;ui();};
window.setHits=(a,q)=>{if(q===$('#q').value.trim())hits(a)};window.setNote=t=>{$('#note').textContent=t;$('#wnote').textContent=t};window.setRemind=(v,t)=>{keep({remind:v});$('#rnote').textContent=t||'';sync()};
window.setPrefs=p=>{Object.assign(P,p||{});snd.mute(P.mute);sync();setLook(P.look)};window.back=()=>go('');window.setVersion=v=>$('#ver').textContent=v;window.openView=v=>go(v);
window.demo=(l,k,v)=>{S.snap=true;setLook(l);if(v)setTimeout(()=>go(v),900);if(k){S.live=false;S.wait='';setData(sample(k),k)}};
async function start(){if(APP){document.documentElement.classList.add('app');$('#play').append($('#kinds'));S.live=true;S.wait='Looking outside.'}else{$('[data-kind=live]').remove();try{Object.assign(P,JSON.parse(localStorage.getItem('badal')||'{}'))}catch{}S.look=P.look;snd.mute(P.mute)}
  try{await document.fonts.load('80px "Bagel Fat One"','0123°')}catch{}
  try{badal=new(window.__studio?Badal:Puppet)($('#gl'))}catch(e){console.error(e);badal={dead:true,draw(){},setText(){}}}
  if(badal.dead)document.documentElement.classList.add('nogl','dead');else setLevel(TOP);badal.txt=null;S.i=S.data.at;const h=location.hash.slice(1);if(h==='sky')S.look='sky';layout();setLook(S.look);bind();sync();hits(CITY);if(APP)snd.wake();new ResizeObserver(layout).observe($('#screen'));
  post({ready:1});if(APP)for(const t of[2,6,15,40])setTimeout(()=>post({note:`${t}s frames ${frames} level ${level} took ${Math.round(took)} size ${$('#gl').width}x${$('#gl').height} fur ${badal.cur} soft ${S.soft} turn ${spr.yaw.toFixed(2)} ${spr.roll.toFixed(2)} at ${W}x${H} err ${badal.dead?'dead':badal.gl.getError()}`}),t*1000);if(!window.__manual)requestAnimationFrame(loop)}

/* ---------- the other screens ---------- */
const CITY=['Peshawar','Lahore','Karachi','Islamabad','Quetta','Multan','Abbottabad','Skardu'].map(name=>({name}));
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const pic=(k,l=S.look)=>{const i=el('img');i.alt='';i.src=PICS[(l==='face'?'f_':'s_')+k];i.draggable=false;return i};
function go(v){if(S.view==='care'&&v!=='care'){S.done='';S.prog=0}calm2=told=0;zs=[];S.view=v;S.done='';lineT=0;document.querySelectorAll('.view').forEach(e=>{const o=e.id==='v-'+v;e.classList.toggle('open',o);e.inert=!o});post({open:!!v});
  if(v==='week'){S.day=0;week()}if(v==='today')today();if(v==='care'){S.prog=0;badal.clearCare&&badal.clearCare();$('#fill').style.width=0;$('#brushy').dataset.tool=CARE[hurt()].t;careNote();ptr.t=-9;brushAt(W*.5,H*.36)}
  ui();const f=v&&$('#v-'+v);if(f){f.tabIndex=-1;f.style.outline='none';f.scrollTop=0;f.focus({preventScroll:true})}}
function brushAt(x,y){const w=S.done?0:ptr.on?Math.sin(time*22)*(CARE[hurt()].t==='fan'?22:3):0;$('#brushy').style.transform=`translate(${x}px,${y}px) rotate(${clamp((x/W-.5)*26,-16,16)+w}deg)`}
function tomorrow(){const d=S.data.days[1];return`Tomorrow ${deg(d.hi)}. ${wear(d.kind,d.kind==='heat'?40:d.hi-1)}`}
function careNote(){const b=P.brush,t=brushDay(new Date()),n=streakNow(b,t),N=`${n} ${n>1?'days':'day'} in a row.`;$('#bnote').textContent=S.done||b&&b.last===t?`${N} ${n<14?'He gets fluffier every day.':'As fluffy as it gets.'}`:n?`${CARE[hurt()].do} and he tells you tomorrow. ${N}`:`${CARE[hurt()].do} and he tells you tomorrow.`;
  const L=(P.log||[]).slice(-14);$('#diary').replaceChildren(...Array.from({length:14},(_,i)=>{const e=el('i'),x=L[i];if(x){e.style.background=KINDS[x.k].tip;e.title=`${x.d}, ${KINDS[x.k].name}`}return e}));$('#diary').setAttribute('aria-label',`Weather he lived through: ${L.map(x=>KINDS[x.k].name).join(', ')||'none yet'}`)}
function brushDone(){const t=brushDay(new Date()),k=hurt(),log=(P.log||[]).filter(x=>x.d!==t);log.push({d:t,k});keep({brush:brushed(P.brush,t),log:log.slice(-60)});S.done=tomorrow();joy=1;pet=1;spr.vs+=6;snd.giggle();ui();say(S.done,9e3);post({tick:3});careNote()}
const DAYLINE={clear:'Clear and easy.',cloud:'Soft clouds.',rain:'Rain on and off.',snow:'Snow is coming.',heat:'Very hot.',smog:'The air is bad.',storm:'Storms and wind.'};
function week(){const D=S.data.days,box=$('#days'),face=S.look==='face',hi=Math.max(...D.map(d=>d.hi)),lo=Math.min(...D.map(d=>d.hi));box.className=face?'bands':'clouds';
  box.replaceChildren(...D.map((d,i)=>{const b=el('button','day'),K=KINDS[d.kind];b.dataset.day=i;b.setAttribute('aria-expanded',i===S.day);b.setAttribute('aria-label',`${d.d}, ${DAYLINE[d.kind]} High ${deg(d.hi)}, low ${deg(d.lo)}`);
    if(face){b.style.background=K.bg;b.style.color=K.ink;const m=el('span','more');m.append(el('b','',DAYLINE[d.kind]),el('span','',wear(d.kind,d.kind==='heat'?40:d.hi-1)),el('span','',`${d.kind==='snow'?'Snow':'Rain'} ${d.rain}%   Wind ${d.wind} km/h`));const n=el('span','dn');n.append(el('b','',d.d),m);const t=el('span','tt');t.append(el('b','',deg(d.hi)),el('span','',deg(d.lo)));b.append(n,pic(d.kind),t)}
    else{b.style.setProperty('--y',(hi-d.hi)/Math.max(1,hi-lo)*100);b.append(pic(d.kind),el('b','',deg(d.hi)),el('span','',deg(d.lo)),el('em','',d.d))}return b}));
  const d=D[S.day];$('#dayinfo').replaceChildren(el('b','',`${d.d}. ${DAYLINE[d.kind]}`),el('span','',wear(d.kind,d.kind==='heat'?40:d.hi-1)),el('span','',`${d.kind==='snow'?'Snow':'Rain'} ${d.rain}%, wind ${d.wind} km/h, UV ${d.uv}`))}
function today(){const o=S.data.hours[S.data.at],D=S.data,F=h=>{const m=Math.round(h%1*60);return`${Math.floor(h)%12||12}:${String(m).padStart(2,'0')} ${h<12?'am':'pm'}`};$('#peek').replaceChildren(pic(o.kind));$('#sum').textContent=outlook(D.hours.slice(D.at));$('#src').textContent=D.measured?`Now is measured at the airport near ${D.city}. Other hours are a forecast.`:'';$('#wear').textContent=wear(o.kind,o.feels);
  const rows=[['Feels like',deg(o.feels),o.feels-o.t>2?'Warmer than it says':o.t-o.feels>2?'Colder than it says':'Same as it says',null],['Air quality',o.aqi??'–',airName(o.aqi),(o.aqi??0)/300],['UV',o.uv,uvName(o.uv),o.uv/11],['Humidity',o.hum+'%',o.hum>70?'Sticky':o.hum<30?'Dry':'Comfortable',o.hum/100],['Wind',o.wind+' km/h',windName(o.wind),o.wind/70],['Sun',F(D.riseAt??D.rise),`Sets ${F(D.setAt??D.set)}`,null]];
  $('#rows').replaceChildren(...rows.map(([a,b,c,k])=>{const li=el('li'),t=el('div');t.append(el('span','',a),el('b','',b),el('small','',c));li.append(t);if(k!=null){const m=el('i'),f=el('i');f.style.width=clamp(k,.03,1)*100+'%';m.append(f);li.append(m)}return li}))}
function hits(a){$('#cities').replaceChildren(...a.map(c=>{const b=el('button','row');b.append(el('b','',c.name));if(c.region)b.append(el('span','',c.region));b.setAttribute('aria-pressed',c.name===S.data.city);b.onclick=()=>{S.live=true;if(APP)post({city:c});else{S.data.city=c.name;ui()}go('')};return b}));if(!a.length)$('#note').textContent='No city with that name.'}
function remind(v){if(APP)post({remind:v});else{keep({remind:v});$('#rnote').textContent=v?'The phone app will remind you.':'';sync()}}
function sync(){document.querySelectorAll('[data-sound]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.sound==='off')===P.mute));document.querySelectorAll('[data-unit]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.unit==='f')===P.f));document.querySelectorAll('[data-remind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.remind===(P.remind||'')));$('#clock').value=P.remind||'21:00';$('#clockwrap').hidden=!P.remind}
function act(b){const d=b.dataset;if(d.sound){const m=d.sound==='off';keep({mute:m});snd.wake();snd.mute(m);sync();if(!m)snd.boop()}
  if(d.go!==undefined)go(d.go);if(d.unit){keep({f:d.unit==='f'});sync();ui()}if(d.day!==undefined){S.day=+d.day;snd.tick(S.day/6);if(S.look==='face')document.querySelectorAll('.day').forEach((e,i)=>e.setAttribute('aria-expanded',i===S.day));else week()}
  if(d.remind!==undefined)remind(d.remind?(P.remind||'21:00'):null);if(b.id==='here'){go('');S.live=true;APP?post({here:1}):0}if(b.id==='addw')APP?post({widget:1}):$('#wnote').textContent='This works in the phone app.'}
start();

let PC;function PD(st){const gl=badal.gl,g=$('#gl');if(!gl)return;
 if(frames%20===3){const b=new Uint8Array(4),o=[];for(const y of[.35,.5,.65]){gl.readPixels(g.width*.3|0,g.height*y|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);o.push([...b].join('.'))}PX=o.join(' ');const bad=[];const w=(k,v)=>{if(typeof v==='number'){if(!Number.isFinite(v))bad.push(k)}else if(v&&typeof v==='object')for(const i in v)w(k+'.'+i,v[i])};w('',st);BADU=bad.join(',')+' c='+st.c.map(x=>x.toFixed(0))+' R='+st.R.toFixed(0)+' res='+st.res.map(x=>x.toFixed(0))+' mix='+badal.mix.toFixed(2)+' css='+getComputedStyle(g).display+JSON.stringify(g.getBoundingClientRect())}
 if(PV==='copy'){if(!PC){PC=document.createElement('canvas');PC.style.cssText='position:absolute;left:0;width:100%;pointer-events:none';g.after(PC);g.style.visibility='hidden'}if(PC.width!==g.width||PC.height!==g.height){PC.width=g.width;PC.height=g.height}PC.style.top=g.style.top;PC.style.height=g.style.height;const x=PC.getContext('2d');x.clearRect(0,0,PC.width,PC.height);x.drawImage(g,0,0)}}
if(PV==='layer')$('#gl').style.willChange='transform';
if(PV==='nudge')for(const t of[4,8])setTimeout(()=>{q=t===4?.97:1;fit()},t*1000);
if(PV==='opaque')$('#gl').style.background='#0f0';
for(const t of[3,12])setTimeout(()=>post({note:'@'+PV+' '+t+'s frames '+frames+' px '+PX+' bad '+BADU}),t*1000);
setTimeout(()=>{const e=document.createElement('b');e.textContent=PV;e.style.cssText='position:fixed;right:20px;top:190px;font-size:28px;z-index:99;color:#000;background:#fff';document.body.append(e)},3000);
