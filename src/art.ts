// The markhor, drawn in code. kid(mood) returns the full character on a 360 x 412 canvas.
import type { Mood } from './weather';
const F='#cf9560',FD='#b27743',CR='#f6e5cf',DK='#3a2418',RD='#b3293a',RS='#8d1c2d',GO='#f2b632';
const horn=(s:number)=>{const L:number[][]=[],R:number[][]=[],mid:number[][]=[];for(let i=0;i<=44;i++){const t=i/44,o=Math.sin(t*Math.PI*5)*8*(1-t*.55),w=13*(1-t)+2.5,x=180+s*(24+t*58+o),y=132-t*124;L.push([x-w,y]);R.push([x+w,y]);mid.push([x,y,w])}
 const p=[...L,...R.reverse()].map(q=>q.map(n=>n.toFixed(1)).join()).join(' ');
 let r='';for(let i=3;i<40;i+=5){const a=mid[i],b=mid[Math.min(44,i+4)];r+=`<path d="M${a[0]-s*a[2]} ${a[1]}Q${(a[0]+b[0])/2} ${a[1]+2} ${b[0]+s*b[2]} ${b[1]}"/>`}
 return `<polygon points="${p}" fill="#6d4a36" stroke="#6d4a36" stroke-width="3" stroke-linejoin="round"/><g fill="none" stroke="#a97f5d" stroke-width="3.5" stroke-linecap="round">${r}</g>`};
const HORNS=horn(-1)+horn(1);
const hand=(x:number,y:number)=>`<circle cx="${x}" cy="${y}" r="13" fill="${F}"/><path d="M${x-9} ${y+3}a10 10 0 0 0 19 0z" fill="${DK}"/>`;
const arm=(x1:number,y1:number,x2:number,y2:number,c:string)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="28" stroke-linecap="round"/>`+hand(x2,y2);
const cup=(x:number,y:number)=>`<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M${x-7} ${y-28}q-7-9 0-17t0-15M${x+8} ${y-28}q-7-9 0-17t0-15"/></g><path d="M${x-19} ${y-20}h38l-5 34h-28z" fill="#fff"/><path d="M${x-19} ${y-20}h38l-1 7h-36z" fill="#b8703a"/><path d="M${x-17} ${y-4}h34" stroke="#2c7fb8" stroke-width="4"/><path d="M${x+18} ${y-12}q15 3 0 18" fill="none" stroke="#fff" stroke-width="5"/>`;
const eye=(x:number,k:string)=>{
 if(k=='happy')return `<path d="M${x-12} 184q12-16 24 0" fill="none" stroke="${DK}" stroke-width="6" stroke-linecap="round"/>`;
 const big=k=='wide';
 let s=`<g>${big?`<ellipse cx="${x}" cy="180" rx="17" ry="19" fill="#fff"/>`:''}<ellipse cx="${x}" cy="181" rx="${big?8:12}" ry="${big?9:14}" fill="${DK}"/><circle cx="${x+3}" cy="${big?178:175}" r="${big?3:4.5}" fill="#fff"/></g>`;
 if(k=='tired')s+=`<path d="M${x-15} 182v-18h30v18q-15-7-30 0z" fill="${F}"/><path d="M${x-14} 181q14-6 28 0" fill="none" stroke="${DK}" stroke-width="4" stroke-linecap="round"/>`;
 return s};
const brow=(a:number)=>`<g stroke="#6b3f22" stroke-width="6" stroke-linecap="round"><path d="M137 ${156+a}L160 ${156-a}"/><path d="M223 ${156+a}L200 ${156-a}"/></g>`;
const EY:Record<Mood,string>={pleasant:'open',rain:'happy',heat:'tired',smog:'open',cold:'open',storm:'wide'};
const MO:Record<Mood,string>={
 pleasant:`<path d="M162 230q18 20 36 0z" fill="#7c2a2a" stroke="${DK}" stroke-width="4" stroke-linejoin="round"/>`,
 rain:`<path d="M160 229q20 26 40 0z" fill="#7c2a2a" stroke="${DK}" stroke-width="4" stroke-linejoin="round"/>`,
 heat:`<path d="M163 233q17-8 34 0" fill="none" stroke="${DK}" stroke-width="4" stroke-linecap="round"/><path d="M178 231h17v15a8.500 8.500 0 0 1-17 0z" fill="#ec7a83"/>`,
 smog:'',cold:`<path d="M162 233l6-4 6 5 6-5 6 5 6-5 6 4" fill="none" stroke="${DK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
 storm:`<ellipse cx="180" cy="235" rx="9" ry="11" fill="#7c2a2a" stroke="${DK}" stroke-width="4"/>`};
export function kid(m:Mood){
 const heat=m=='heat',cold=m=='cold',storm=m=='storm',sl=heat?F:RD;
 const boot=m=='rain';
 let back='',front='';
 if(m=='rain')back=`<path d="M278 296V60" stroke="#4b2f20" stroke-width="7"/><path d="M52 106C60 22 300 22 330 106q-23-15-46 0-23-15-46 0-24-15-47 0-23-15-46 0-24-15-47 0-23-15-46 0z" fill="${GO}"/><path d="M98 106C104 62 150 42 191 42c-28 16-44 36-46 64q-24-15-47 0zM238 106c-2-28-18-48-47-64 41 0 87 20 93 64q-23-15-46 0z" fill="#e2952a"/>`;
 if(m=='pleasant')front=`<g transform="rotate(20 284 300)"><rect x="279" y="284" width="11" height="44" rx="5" fill="#2f6fb0"/><path d="M271 284V190q0-12 13-12t13 12v94q-13 9-26 0z" fill="#f0cf94"/><path d="M288 280V182q9 2 9 10v90z" fill="#d9ad67"/></g><circle cx="62" cy="386" r="14" fill="#e6402e"/><path d="M53 377q11 8 18 18" stroke="#fff" stroke-width="3" fill="none"/>`;
 if(heat){back=`<g><path d="M46 392V262" stroke="#46606e" stroke-width="9"/><path d="M18 400q28-20 56 0z" fill="#46606e"/><circle cx="46" cy="242" r="43" fill="#e9f7fb" stroke="#46606e" stroke-width="6"/><circle cx="46" cy="242" r="8" fill="#46606e"/></g><path d="M70 402q14-22 54-18h118q50-2 58 18 0 10-114 10T70 402z" fill="${FD}"/>`;
  front=`<path d="M291 252l12-30" stroke="${RD}" stroke-width="6" stroke-linecap="round"/><path d="M264 250h42l-6 58h-30z" fill="#e9f7fb"/><path d="M267 266h36l-4 42h-28z" fill="#9ccf3f"/><rect x="274" y="272" width="12" height="12" rx="3" fill="#dff1c0"/>`;}
 if(cold)front=cup(276,292);
 if(storm)front=`<circle cx="284" cy="332" r="58" fill="#ffd766" opacity=".28"/><path d="M268 306q16-24 32 0" fill="none" stroke="#2b2f3f" stroke-width="5"/><rect x="266" y="304" width="36" height="8" rx="3" fill="#2b2f3f"/><rect x="269" y="312" width="30" height="36" rx="7" fill="#ffe9a6"/><path d="M284 320q11 13 0 23-11-10 0-23z" fill="#f08a1d"/><rect x="264" y="346" width="40" height="11" rx="4" fill="#2b2f3f"/>`;
 const legs=[142,196].map(x=>`<rect x="${x}" y="360" width="22" height="34" fill="${FD}"/>`+(boot?`<path d="M${x-4} 366h30v36h-34q-2-13 4-15z" fill="#2c7fb8"/><path d="M${x-4} 366h30v8h-30z" fill="#bfe3f5"/>`:`<path d="M${x-3} 386h28l3 16h-34z" fill="${DK}"/>`)).join('');
 const body=heat?`<path d="M130 250C104 290 100 340 108 376q72 22 144 0c8-36 4-86-22-126z" fill="${F}"/><path d="M144 250C120 290 112 330 112 362q68 20 136 0c0-32-8-72-32-112l-14 0q-22 34-44 0z" fill="#fff"/><path d="M180 372q34 0 68-10 0-32-10-60-10 40-58 70z" fill="#dfe7ec"/>`
 :`${storm?`<path d="M232 262C280 236 312 262 350 232q-6 36 2 52-46-4-116 34z" fill="${RS}"/>`:''}<path d="M128 250C98 290 88 340 92 374h176c4-34-6-84-36-124z" fill="${RD}"/><path d="M232 250c30 40 40 90 36 124H196c30-34 44-80 36-124z" fill="${RS}"/><path d="M93 348h174l1 15H92z" fill="${GO}"/><path d="M${Array.from({length:11},(_,i)=>`${100+i*15} 355.500l5-5 5 5-5 5z`).join('M')}" fill="${RS}"/><path d="M${Array.from({length:15},(_,i)=>`${96+i*12} 374v9`).join('M')}" stroke="${GO}" stroke-width="4" stroke-linecap="round"/>`;
 const rx=m=='rain'?278:storm?284:276,ry=storm?302:m=='rain'?292:298;
 const ear=heat||m=='smog'?26:storm?-22:0;
 const ears=[[1,0],[-1,360]].map(([s,o])=>`<g transform="translate(${o} 0) scale(${s} 1) rotate(${-ear} 126 164)"><path d="M130 152C96 140 66 158 58 182c26 12 58 6 74-10z" fill="${FD}"/><path d="M122 160c-22-6-40 2-50 17 18 5 38 1 50-8z" fill="#e9a78f"/></g>`).join('');
 const beard=`<path d="M156 240q-2 34 12 48 2-8 5-10 3 14 9 24 5-10 7-23 4 3 5 9 13-16 10-48z" fill="${CR}"/>`;
 const mask=m=='smog'?`<path d="M140 214L118 184M220 214L242 184" stroke="#fff" stroke-width="4"/><path d="M138 210q42-22 84 0l-5 30q-37 34-74 0z" fill="#fff"/><path d="M146 224q34-12 68 0M147 237q33 14 66 0" fill="none" stroke="#b9ccd6" stroke-width="3.500"/><circle cx="204" cy="231" r="8" fill="#c9dbe4"/>`:'';
 const hood=cold?`<path d="M112 214c-14 34 10 60 68 60s82-26 68-60c-12 28-34 40-68 40s-56-12-68-40z" fill="${RS}"/><path d="M106 238c10 34 40 46 74 46s64-12 74-46c4 40-20 62-74 62s-78-22-74-62z" fill="${RD}"/><path d="M112 268q68 44 136 0" fill="none" stroke="${GO}" stroke-width="6" stroke-dasharray="3 9" stroke-linecap="round"/>`:'';
 return `<g>${back}${legs}${body}${arm(116,292,96,cold?322:326,sl)}${arm(240,290,rx,ry,sl)}${front}${hand(rx,ry+ (storm?0:6))}
 ${HORNS}${ears}
 <path d="M116 166C116 116 244 116 244 166c0 36-14 48-24 70-10 26-70 26-80 0-10-22-24-34-24-70z" fill="${F}"/>
 <path d="M206 132c24 6 38 16 38 34 0 36-14 48-24 70-5 13-22 19-40 19 30-22 44-70 26-123z" fill="${FD}" opacity=".45"/>
 ${beard}<path d="M168 134q12 40 12 66 0-26 12-66z" fill="${CR}"/><path d="M146 138q10-26 34-26t34 26q-12-8-17 6-8-12-17 8-8-20-17-8-6-14-17-6z" fill="#7a4a2c"/>
 <ellipse cx="180" cy="225" rx="36" ry="25" fill="${CR}"/>
 <g fill="${cold?'#e8505a':'#e98a78'}" opacity=".6"><ellipse cx="135" cy="205" rx="11" ry="8"/><ellipse cx="225" cy="205" rx="11" ry="8"/></g>
 <path d="M166 210q14-9 28 0-3 13-14 13t-14-13z" fill="${cold?'#d8444f':DK}"/>${MO[m]}
 ${eye(150,EY[m])}${eye(210,EY[m])}${m=='smog'?brow(5):storm?brow(4):cold?brow(4):m=='pleasant'?brow(-1):''}${mask}${hood}
 ${heat?`<g fill="#7fd0f2"><path d="M124 132q10 14 0 20-10-6 0-20zM244 196q10 14 0 20-10-6 0-20zM104 218q8 12 0 17-8-5 0-17z"/></g>`:''}
 </g>`}

const svg = (vb: string, inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${inner}</svg>`;
const MOODS: Mood[] = ['pleasant', 'rain', 'heat', 'smog', 'cold', 'storm'];
const each = (f: (m: Mood) => string) => Object.fromEntries(MOODS.map(m => [m, f(m)])) as Record<Mood, string>;
export const KID = each(m => svg('0 0 360 412', kid(m)));
/** Just the face, used as the timeline handle. */
export const FACE = each(m => svg('54 0 252 262', kid(m)));
/** Fan blades are separate so the app can spin them. */
export const BLADES = svg('6 202 80 80', `<g fill="#3f9ec4"><ellipse cx="46" cy="222" rx="10" ry="17"/><ellipse cx="46" cy="222" rx="10" ry="17" transform="rotate(120 46 242)"/><ellipse cx="46" cy="222" rx="10" ry="17" transform="rotate(240 46 242)"/></g>`);
export const FUR = F;
