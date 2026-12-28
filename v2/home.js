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
 clear:['I’m warm bread today.','Nothing up there but blue.'],cloud:['My cousins are visiting today.','Soft light. Good hair day.'],
 rain:['I just washed this fur.','Take an umbrella. I am one.'],snow:['Is there snow on my nose?','C-c-cold. Wear the coat.'],
 heat:['I’m melting. Water, please.','Find some shade and stay in it.'],smog:['Mask on. The air is bad.','Windows shut today, please.'],storm:['My hair did this alone.','Stay in. I’ll do the shouting.'],
 night:['Shh. Counting stars.','Five more hours, please.']};
const curve=(lo,hi)=>h=>lo+(hi-lo)*(.5+.5*Math.cos((h-15)/12*Math.PI));
function sample(k){ // one believable day for each weather
  const c={clear:[14,27],cloud:[13,21],rain:[15,20],snow:[-6,1],heat:[31,45],smog:[9,18],storm:[20,29]}[k],T=curve(...c),hs=[];
  for(let i=0;i<24;i++){const h=(6+i)%24;let kind=k,r=4;
    if(k==='rain'){r=h>=9&&h<20?88:h>=6?45:20;kind=r>40?'rain':'cloud'} if(k==='storm'){r=h>=13&&h<22?92:30;kind=r>50?'storm':'cloud'}
    if(k==='snow'){r=h>=7&&h<23?80:30} if(k==='cloud')r=18; if(k==='heat'&&(h>=21||h<8))kind='clear';
    hs.push({h,t:Math.round(T(h)),feels:Math.round(T(h)+({heat:4,snow:-5,storm:2,rain:-1}[k]||0)),rain:r,wind:Math.round(({storm:46,snow:18,rain:16,cloud:12}[k]||7)+3*Math.sin(h)),aqi:({smog:312,rain:41,snow:38}[k]||88)+Math.round(8*Math.sin(h*2)),kind})}
  return{city:'Peshawar',hours:hs,at:k==='snow'?4:k==='cloud'?3:9,sample:true,rise:7,set:17}}
const S={look:'face',kind:'clear',i:0,data:sample('clear')};
const wide={x:0,y:0};let W=393,H=852,U=1;
const cur={},tgt={};let badal,last=0,time=0,line='',lineT=0,used=false;
const ptr={x:0,y:0,on:false,t:-9,vx:0,vy:0,over:false},spr={yaw:0,vy:0,pitch:0,vp:0,sq:0,vs:0,roll:0};
let pet=0,blink=0,nextBlink=2,joy=0,flash=0,nextFlash=1,touchK=0,tx=0,ty=0;
const isNight=h=>h<S.data.rise-.5||h>=S.data.set+1;
const clock=h=>h===0?'midnight':h===12?'noon':(h%12||12)+(h<12?' am':' pm');
const now=()=>S.data.hours[S.i];

function say(s,ms=4200){line=s;lineT=time+ms/1000;paintLine(s)}
function paintLine(s){const e=$('#line');if(e.textContent!==s){e.textContent=s;e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}}
function baseLine(){if(S.wait)return S.wait;const h=now(),L=isNight(h.h)&&(h.kind==='clear'||h.kind==='cloud')?LINES.night:LINES[h.kind];return L[(S.i>>2)%L.length]}

/* ---------- colours ---------- */
const DARK=hex('#07092B');
function skin(){const h=now(),n=isNight(h.h)?1:0,own=n&&(h.kind==='clear'||h.kind==='cloud'),k=own?NIGHT:KINDS[h.kind],G=(c,a)=>mixc(hex(c),DARK,own?0:a*n);
  const dusk=clamp(1-Math.abs(h.h-S.data.set)/1.6,0,1)+clamp(1-Math.abs(h.h-S.data.rise)/1.6,0,1);
  if(S.look==='face')return{bg:G(k.bg,.62),tip:G(k.tip,.42),root:G(k.root,.55),rim:mixc(hex(k.lit),[.4,.5,1],n*.6),sun:n?[.45,.5,.75]:h.kind==='snow'?[.42,.42,.42]:[.78,.76,.72],amb:n?[.55,.56,.66]:[.52,.53,.58],ink:n?[1,1,1]:hex(k.ink),tray:G(k.tray,.5),lit:hex(k.lit),iris:hex(({rain:'#2FA4FF',snow:'#3C7DD9',storm:'#FFD21F',heat:'#7A2A00',cloud:'#0A8E7F',smog:'#7A5A1E'})[own?'clear':h.kind]||'#A8480B')};
  const g=({rain:.55,storm:.9,cloud:.25,smog:.3,snow:.1})[h.kind]||0;
  let tip=mixc([1,1,1],[.50,.53,.66],g),root=mixc([.60,.70,.90],[.19,.20,.36],g);if(h.kind==='smog'){tip=[.93,.85,.70];root=[.52,.42,.28]}
  const late=h.h===S.data.set+1;const sun=late?[.75,.40,.42]:n?[.40,.46,.68]:mixc([.44,.42,.36],[.80,.36,.20],dusk),amb=late?[.58,.42,.55]:n?[.42,.45,.62]:mixc([.55,.58,.64],[.62,.45,.60],dusk);
  return{bg:[0,0,0],tip,root,rim:n?[.35,.45,.95]:mixc([.55,.75,1],[1,.55,.35],dusk),sun,amb,ink:[1,1,1],tray:[0,0,0],lit:[1,1,1],iris:hex('#2C6BD6')};}
const SKY={night:['#060B2E','#141C5C','#3A3F92'],dawn:['#3E6FC4','#F2A98F','#FFD9A0'],day:['#0E6FE0','#3E9BF5','#A6DBFF'],dusk:['#2B2A7C','#D7527A','#FFA25A']};
const WASH={rain:['#1D3A66','#42648F','#7E9AB5'],storm:['#120F33','#2C2760','#5B4C93'],snow:['#5E86B8','#93B7DC','#D5E8F7'],cloud:['#3F7CB8','#76A9D6','#BBD8EA'],smog:['#8C6D3F','#B79257','#DDBE86'],heat:['#E8590C','#FF9130','#FFD27A']};
function sky(){const o=now(),h=o.h,r=S.data.rise,s=S.data.set;let a='day',b='day',k=0;
  if(h<r-1||h>=s+2)a=b='night';else if(h<r+1){a='dawn';b='dawn'}else if(h<r+2){a='dawn';b='day';k=.5}else if(h>=s-1&&h<s){a='day';b='dusk';k=.55}else if(h>=s){a=b='dusk'}
  let c=SKY[a].map((x,i)=>mixc(hex(x),hex(SKY[b][i]),k));const w=WASH[o.kind];if(w)c=c.map((x,i)=>mixc(x,hex(w[i]),isNight(h)?.35:.88));return c}
const css=c=>`rgb(${c.map(v=>Math.round(v*255)).join(' ')})`;

/* ---------- static parts ---------- */
function layout(){const r=$('#screen').getBoundingClientRect();W=$('#screen').clientWidth;H=$('#screen').clientHeight;U=W/393;$('#screen').style.setProperty('--u',U+'px');
  fit();ui()}
let q=1;function fit(){let d=Math.min(devicePixelRatio||1,2)*q;const px=W*H*d*d,cap=APP?1.05e6:1.5e6;if(px>cap)d*=Math.sqrt(cap/px);
  const c=$('#gl');c.width=Math.round(W*d);c.height=Math.round(H*d);const f=$('#fx'),e=Math.min(devicePixelRatio||1,2);f.width=W*e;f.height=H*e;f.getContext('2d').setTransform(e,0,0,e,0,0)}
let combFor=null;
function ui(){const D=S.data,o=now(),sk=skin(),st=$('#screen').style;
  $('#screen').dataset.look=S.look;$('#screen').dataset.night=isNight(o.h)?1:0;
  st.setProperty('--ink',css(sk.ink));st.setProperty('--tray',css(sk.tray));st.setProperty('--lit',css(sk.lit));
  if(S.look==='face')st.setProperty('--bg',css(sk.bg));else{const c=sky();st.setProperty('--s1',css(c[0]));st.setProperty('--s2',css(c[1]));st.setProperty('--s3',css(c[2]));const lum=c[2][0]*.3+c[2][1]*.6+c[2][2]*.1;st.setProperty('--low',lum>.5?'#0A2347':'#fff')}
  $('#city').textContent=D.city;$('#temp').textContent=o.t+'°';$('#when').textContent=S.i===D.at?'Now':clock(o.h);
  $('#f1').textContent=o.feels+'°';$('#f2').textContent=o.rain+'%';$('#f3').textContent=o.wind+' km/h';$('#f4').textContent=o.aqi??'–';if(S.wait){$('#temp').textContent='...';for(const k of[1,2,3,4])$('#f'+k).textContent='–'}
  $('#screen').classList.toggle('wait',!!S.wait);badal&&badal.setText(S.wait?'...':o.t+'°');$('#rl').textContent=o.kind==='snow'?'Snow':'Rain';if(S.look==='sky')$('#hint').textContent=`Drag the ${isNight(o.h)?'moon':'sun'} to change the hour`;
  if(combFor!==D){combFor=D;const lo=Math.min(...D.hours.map(x=>x.t)),hi=Math.max(...D.hours.map(x=>x.t));
    $('#teeth').replaceChildren(...D.hours.map((x,i)=>{const b=document.createElement('i');b.style.height=34+58*(x.t-lo)/Math.max(1,hi-lo)+'%';if(x.rain>=40)b.className='w';return b}));
    $('#marks').replaceChildren(...[0,6,12,18].map(i=>{const b=document.createElement('span');b.textContent=clock(D.hours[i].h);b.style.left=(i+.5)/24*100+'%';return b}));$('#hour').max=D.hours.length-1}
  [...$('#teeth').children].forEach((b,i)=>b.classList.toggle('on',i===S.i));
  $('#hour').value=S.i;$('#hour').setAttribute('aria-valuetext',`${clock(o.h)}, ${o.t} degrees, ${KINDS[o.kind].name}`);
  $('#live').textContent=`${D.city}, ${clock(o.h)}. ${o.t} degrees, feels like ${o.feels}. ${KINDS[o.kind].name}. Rain ${o.rain} percent.`;
  placeSun();if(time>=lineT)paintLine(baseLine());
  document.querySelectorAll('[data-look]').forEach(b=>b.tagName==='BUTTON'&&b.setAttribute('aria-pressed',b.dataset.look===S.look));
  document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',(S.live?'live':S.kind)===b.dataset.kind))}
function sunPos(hf){const r=S.data.rise,s=S.data.set+1,n=isNight(Math.floor(hf));let k;if(!n)k=(hf-r+.5)/(s-r+.5);else{const L=24-(s-r+.5);k=((hf-s+24)%24)/L}
  k=clamp(k,0,1);const a=Math.PI*(1-k);return{x:W/2+Math.cos(a)*W*.405,y:H*.43-Math.sin(a)*H*.305,n}}
function placeSun(){const p=sunPos(now().h),e=$('#sun');e.style.transform=`translate(${p.x}px,${p.y}px)`;e.classList.toggle('moon',p.n);
  const c=now().kind;e.style.opacity=({rain:.35,storm:.18,smog:.75,snow:.6})[c]||1;S.sun=p}
function setHour(i,by){i=clamp(Math.round(i),0,S.data.hours.length-1);if(i===S.i)return;const k=now().kind,nn=isNight(now().h);S.i=i;if(by&&!used){used=true;$('#hint').classList.add('gone')}
  if(k!==now().kind||nn!==isNight(now().h)){lineT=0;spr.vs+=2.4}else spr.vs+=.25;ui();if(APP&&by)post({tick:1})}
function setData(d,kind){S.data=d;S.kind=kind;S.i=d.at;combFor=null;lineT=0;spr.vs+=3;joy=0;ui()}
function setLook(l){S.look=l;lineT=0;spr.vs=4;parts=[];beads=[];$('#hint').textContent=l==='face'?'Comb him to change the hour':'Drag the sun to change the hour';ui();warm=0}
const post=o=>window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify(o));

/* ---------- weather in front of him ---------- */
let parts=[],beads=[],warm=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
function fx(dt,g){const c=$('#fx').getContext('2d');c.clearRect(0,0,W,H);const k=now().kind,face=S.look==='face',want=still?0:({rain:face?70:90,storm:face?90:110,snow:face?60:70,smog:26})[k]||0;
  const top=()=>face?rnd(-60,-10):g.cy+g.R*rnd(.35,.8),X=()=>face?rnd(-40,W+20):g.cx+g.R*rnd(-1.25,1.25);
  while(parts.length<want){const s=rnd(.5,1);parts.push({x:X(),y:warm?top():face?rnd(-40,H):rnd(g.cy,H),s,p:rnd(0,6),k})}
  if(parts.length>want)parts.length=want;warm=1;const wind=k==='storm'?.42:k==='rain'?.10:.0;
  for(const p of parts){if(p.k!==k){p.k=k;p.x=X();p.y=top()}
    if(k==='rain'||k==='storm'){const v=950*p.s*U*dt;p.y+=v;p.x-=v*wind;const l=(face?30:22)*p.s*U;c.strokeStyle=face?`rgba(225,236,255,${.25+.45*p.s})`:`rgba(215,232,255,${.35+.4*p.s})`;c.lineWidth=2.2*p.s*U;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+l*wind,p.y-l);c.stroke()}
    else if(k==='snow'){p.y+=62*p.s*U*dt;p.x+=Math.sin(time*1.3+p.p)*18*dt;c.fillStyle=`rgba(255,255,255,${.6+.4*p.s})`;c.beginPath();c.arc(p.x,p.y,(1.6+4.2*p.s*p.s)*U,0,7);c.fill()}
    else{p.x+=14*p.s*dt;if(p.x>W+90)p.x=-90;const r=(60+70*p.s)*U,y=(p.p/6)*H;const gr=c.createRadialGradient(p.x,y,0,p.x,y,r);gr.addColorStop(0,face?'rgba(120,92,48,.15)':'rgba(120,92,48,.07)');gr.addColorStop(1,'rgba(120,92,48,0)');c.fillStyle=gr;c.fillRect(p.x-r,y-r,2*r,2*r)}
    if(p.y>H+30||p.x<-60){p.x=X();p.y=top()}}
  // beads that run down his face: rain, or sweat
  const bw=still?0:k==='rain'?9:k==='heat'?5:0;if(beads.length<bw&&Math.random()<dt*3)beads.push({x:rnd(-.62,.62),y:rnd(.55,.9),v:0,w:rnd(.7,1.25),z:rnd(.2,1.2)});
  beads=beads.filter(b=>{b.z-=dt;if(b.z<0){b.v=Math.min(.9,b.v+dt*rnd(0,1.3));b.y-=b.v*dt;if(Math.random()<dt*1.2){b.z=rnd(.1,.6);b.v*=.2}}
    for(const s of[-1,1]){const dx=b.x-s*g.ex*1.12,dy=b.y-g.ey;if(Math.abs(dx)<g.er*1.35&&dy>0&&dy<g.er*1.6)b.x+=Math.sign(dx||1)*dt*b.v*.9}
    const x=g.cx+(b.x+g.yaw*.8)*g.R*1.05,y=g.cy-(b.y+g.sq*.1)*g.R,r=6.4*b.w*U*(face?1:.7);if(x<-20||x>W+20)return false;
    c.save();c.translate(x,y);const st=1+b.v*.9;c.beginPath();c.moveTo(0,-r*1.5*st);c.bezierCurveTo(r*.5,-r*.5,r,-.1*r,r,.35*r);c.arc(0,.35*r,r,0,Math.PI);c.bezierCurveTo(-r,-.1*r,-r*.5,-r*.5,0,-r*1.5*st);
    const gr=c.createLinearGradient(0,-r,0,r*1.4);gr.addColorStop(0,'rgba(255,255,255,.15)');gr.addColorStop(1,'rgba(235,246,255,.75)');c.fillStyle=gr;c.fill();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(-r*.35,r*.15,r*.2,r*.32,.4,0,7);c.fill();c.restore();
    return b.y>-.75&&bw>0});
  if(flash>.02){c.fillStyle=`rgba(255,250,225,${flash*.55})`;c.fillRect(0,0,W,H)}
}

/* ---------- one frame ---------- */
var geo=function(){const f=S.look==='face';return f?{cx:W/2,cy:H*.56,R:Math.min(W*.51,H*.25),ex:.285,ey:.20,er:.178}:{cx:W/2,cy:H*.625+(still?0:Math.sin(time*.9)*5*U),R:Math.min(W*.315,H*.155),ex:.25,ey:.14,er:.192}};
function frame(t){const dt=Math.min(.05,t-last||.016);last=t;time+=dt;const f=KINDS[now().kind].f,o=now(),night=isNight(o.h),face=S.look==='face',g=geo();
  const calm=night&&(o.kind==='clear'||o.kind==='cloud');
  // targets
  joy=Math.max(0,joy-dt*.55);pet=Math.max(0,pet-dt*.5);const happy=clamp(joy+pet*.9,0,1);
  Object.assign(tgt,{smile:lerp(f.smile,1.15,happy),open:face?lerp(f.open,1.12,happy):lerp(({storm:.7,heat:.6,snow:.32,rain:.2,clear:.5})[o.kind]??.12,.75,happy),round:lerp(face?f.round:({storm:.7,snow:.32,heat:.3})[o.kind]||0,.1,happy),lid:lerp(calm?.12:f.lid,.75,happy),low:lerp(f.low,-.12,happy),tilt:lerp(f.tilt,0,happy),
    blush:Math.max(f.blush,happy),len:f.len*(face?1:.92),wet:f.wet||0,snow:f.snow||0,stat:f.stat||0,hot:f.hot||0,droop:f.droop||.12,wobble:(f.wobble||0)*(1-happy),pup:f.pup||(night?1.18:1)+happy*.12,wind:clamp((o.wind-10)/45,0,.9)+(f.windy||0)*.4,shiver:f.shiver||0});
  const slow={snow:.9,wet:1.6};for(const k in tgt)cur[k]=cur[k]===undefined?tgt[k]:lerp(cur[k],tgt[k],1-Math.exp(-dt*(slow[k]||7)));
  if(!cur.c)cur.c=skin();{const s=skin(),k=1-Math.exp(-dt*6);for(const n in s)cur.c[n]=mixc(cur.c[n],s[n],k)}
  // pointer, or the sun in look 2, or a lazy wander
  const idle=time-ptr.t>2.5;let lx,ly;if(!idle){lx=(ptr.x-g.cx)/(g.R*1.3);ly=-(ptr.y-(g.cy-g.ey*g.R))/(g.R*1.5)}
  else if(!face&&S.sun&&Math.sin(time*.35)>-.5){lx=(S.sun.x-g.cx)/(g.R*1.4);ly=(g.cy-S.sun.y)/(g.R*2.2)}
  else{const a=Math.floor(time/2.3);lx=Math.sin(a*12.9)*.55;ly=Math.sin(a*7.7)*.22}
  lx=clamp(lx,-1,1);ly=clamp(ly,-.8,.8);cur.lx=lerp(cur.lx||0,lx,1-Math.exp(-dt*14));cur.ly=lerp(cur.ly||0,ly,1-Math.exp(-dt*14));
  const sp=(k,v,to,s,d)=>{spr[v]+=((to-spr[k])*s-spr[v]*d)*dt;spr[k]+=spr[v]*dt};sp('yaw','vy',lx*(face?.26:.34),60,9);sp('pitch','vp',-ly*.2,60,9);sp('sq','vs',0,210,11);
  // blink
  if(time>nextBlink){blink=1;nextBlink=time+rnd(1.8,5)}blink=Math.max(0,blink-dt*7);const bl=still?0:Math.sin(Math.min(1,blink)*Math.PI);
  const shut=v=>lerp(v,-1.05+.9*0,bl),lidR=shut(cur.lid);
  // storm
  if(o.kind==='storm'&&!still){if(time>nextFlash){flash=1;nextFlash=time+rnd(2.4,6);spr.vs-=3;joy=0}}flash=Math.max(0,flash-dt*3.2);
  touchK=lerp(touchK,ptr.on||(!idle&&ptr.over)?1:0,1-Math.exp(-dt*9));ptr.vx*=.9;ptr.vy*=.9;
  const hx=(ptr.x-g.cx)/g.R*.92-spr.yaw*.9,hy=-(ptr.y-g.cy)/g.R*.92+spr.pitch*.9;if(!idle){tx=hx;ty=hy}
  const br=still?0:Math.sin(time*1.9)*.012,sh=cur.shiver&&!still?Math.sin(time*46)*.006*cur.shiver:0,b=spr.sq*.05;
  const sun=face||!S.sun?[-.35,.72,.6]:(()=>{const x=(S.sun.x-g.cx)/(W*.5),y=(g.cy-S.sun.y)/(H*.45),l=Math.hypot(x,y,.55);return[x/l,y/l,.55/l]})();
  const mask=!!f.mask,st={shape:S.look==='face'?'face':'cloud',t:time,res:[W,H],c:[g.cx+sh*g.R*2,g.cy],R:g.R,len:cur.len,wet:cur.wet,snow:cur.snow,stat:cur.stat,wind:cur.wind,droop:cur.droop,hot:cur.hot,flash:flash*.5,blush:cur.blush,
    sq:[1+br-b,1-br+b,1],yaw:spr.yaw,pitch:spr.pitch,roll:(still?0:Math.sin(time*.7)*.02)+spr.yaw*.12,touch:[tx,ty,touchK,0],tv:[clamp(ptr.vx*.05,-1.2,1.2),clamp(-ptr.vy*.05,-1.2,1.2)],dens:face?62:46,
    ...cur.c,sunDir:sun,mask,ex:g.ex,ey:g.ey,er:g.er,el:1,erK:1,lidL:lidR,lidR:lidR,low:lerp(cur.low,-.2,bl*.6),tilt:cur.tilt,look:[cur.lx*.52,cur.ly*.42,.8],pup:cur.pup,
    mouth:face?[0,mask?-.36:-.235,mask?.47:.47,mask?.29:.36]:[0,mask?-.26:-.20,mask?.30:.17,mask?.19:.18],smile:cur.smile,open:cur.open,round:cur.round,wobble:cur.wobble,ny:face?-.055:-.065,nr:face?.072:.066,text:face};
  badal.draw(st);fx(dt,{...g,yaw:spr.yaw,sq:spr.sq});
  if(lineT&&time>lineT){lineT=0;paintLine(baseLine())}
}
/* keep it smooth: fewer pixels, then fewer hairs, when a phone is slow */
let acc=0,cnt=0;function watch(ms){acc+=ms;if(++cnt<45&&acc<1600)return;const a=acc/cnt;acc=cnt=0;if(a>24){const k=a>90?.6:.82;if(badal.shells>26)badal.shells-=a>90?16:6;else if(q>.42){q*=k;fit()}else if(badal.shells>14)badal.shells-=4}}
let prev=0,odd=0;function loop(ms){requestAnimationFrame(loop);if(document.hidden)return;const d=ms-prev;prev=ms;if(d<2000&&!badal.dead)watch(d);
  if(APP&&time-ptr.t>4&&(odd^=1))return; // half the frames when nobody is touching him, to save battery
  frame(ms/1000)}

/* ---------- hands ---------- */
function poke(x,y){const g=geo(),px=(x-g.cx)/g.R-spr.yaw*.9,py=-(y-g.cy)/g.R,o=now(),e=Math.hypot(Math.abs(px)-g.ex*1.1,py-g.ey*1.05)<g.er*1.15;spr.vs-=4.5;
  if(Math.hypot(px,py)>1.35)return;if(S.wait){post({retry:1});return}
  if(e){blink=1;say(['Ow. That’s my eye.','I need that one.'][Math.random()*2|0])}
  else if(Math.hypot(px,py+.06)<.13){joy=1;say(o.aqi==null?'I can’t smell the air here.':o.aqi>150?`Air is ${o.aqi}. Wear a mask.`:o.aqi>100?`Air is ${o.aqi}. So-so to breathe.`:`Air is ${o.aqi}. Take a deep one.`)}
  else if(py>.62){joy=.6;say(o.wind>30?`Wind ${o.wind}. Hold on to your hat.`:`Wind ${o.wind}. Hair stays put.`)}
  else if(py<-.1&&Math.abs(px)<.5){joy=.8;say(o.feels===o.t?'It feels just like it says.':`It feels like ${o.feels}°, really.`)}
  else{joy=1;say(['Hehe. Again.','That tickles.','Yes, I’m real fluff.'][Math.random()*3|0])}post({tick:2})}
function bind(){const el=$('#stage');let sx,sy,mv,dragI,t0;const loc=e=>{const r=$('#screen').getBoundingClientRect(),k=W/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
  const move=e=>{const[x,y]=loc(e);if(ptr.t>0){ptr.vx+=x-ptr.x;ptr.vy+=y-ptr.y}if(ptr.on){const d=Math.hypot(x-ptr.x,y-ptr.y);mv+=d;if(dragI===undefined){pet=clamp(pet+d/420,0,1);if(pet>.9&&mv>500&&time>lineT){say('Mmm. Don’t stop.')}}}
    ptr.x=x;ptr.y=y;ptr.t=time;ptr.over=true;if(dragI!==undefined)setHour(dragI+(x-sx)/(W/17),true)};
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);const[x,y]=loc(e);sx=x;sy=y;mv=0;t0=time;ptr.on=true;ptr.x=x;ptr.y=y;ptr.t=time;ptr.vx=ptr.vy=0;const g=geo();dragI=S.look==='sky'&&y<g.cy-g.R*.95?S.i:undefined});
  el.addEventListener('pointermove',move);const up=()=>{if(ptr.on&&mv<9&&dragI===undefined&&time-t0<.6)poke(ptr.x,ptr.y);ptr.on=false;dragI=undefined};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',()=>ptr.over=false);
  $('#hour').addEventListener('input',e=>{setHour(+e.target.value,true);ptr.t=time;const r=$('#hour').getBoundingClientRect(),s=$('#screen').getBoundingClientRect(),k=W/s.width;ptr.x=((r.left-s.left)+r.width*(S.i+.5)/24)*k;ptr.y=(r.top-s.top)*k;ptr.over=false});
  document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.look){setLook(b.dataset.look);post({look:b.dataset.look})}if(b.dataset.city){S.live=true;post({city:b.dataset.city})}
    if(b.dataset.kind){if(b.dataset.kind==='live'){S.live=true;S.real?setData(S.real,'live'):post({retry:1})}else{S.live=false;S.wait='';setData(sample(b.dataset.kind),b.dataset.kind)}ui()}
    if(b.id==='try')$('#panel').classList.toggle('open');else if(APP&&!e.target.closest('#panel'))$('#panel').classList.remove('open')})}
window.setWeather=d=>{S.wait='';S.real=d;if(S.live)setData(d,'live')};
window.setWait=(m,city)=>{S.wait=m;if(city)S.data.city=city;lineT=0;ui();document.querySelectorAll('[data-city]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.city===city))};
window.setCities=(a,on)=>{$('#cities').replaceChildren(...a.map(c=>{const b=document.createElement('button');b.dataset.city=b.textContent=c;b.setAttribute('aria-pressed',c===on);return b}));$('#cityset').hidden=false};
window.demo=(l,k)=>{setLook(l);if(k){S.live=false;S.wait='';setData(sample(k),k)}};
async function start(){if(APP){document.documentElement.classList.add('app');$('#panel').prepend($('#ctl'));S.live=true;S.wait='Looking outside.'}else $('[data-kind=live]').remove();
  try{await document.fonts.load('80px "Bagel Fat One"','0123°')}catch{}
  try{badal=new Badal($('#gl'))}catch(e){console.error(e);badal={dead:true,draw(){},setText(){}}}
  if(badal.dead)document.documentElement.classList.add('nogl');
  if(APP)badal.shells=36;badal.txt=null;S.i=S.data.at;const h=location.hash.slice(1);if(h==='sky')S.look='sky';layout();setLook(S.look);bind();new ResizeObserver(layout).observe($('#screen'));
  post({ready:1});if(!window.__manual)requestAnimationFrame(loop)}
start();
