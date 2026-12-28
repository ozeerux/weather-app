// Every sound is made live from noise and tones, so there are no audio files and no licences to buy.
class Sound{
  constructor(){this.on=true;this.kind='';this.layers=[];this.flashAt=0}
  init(ctx){this.c=ctx;const c=ctx,m=this.master=c.createGain(),k=c.createDynamicsCompressor();m.gain.value=this.on?1.25:0;m.connect(k);k.connect(c.destination);
    const n=this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    this.bed=c.createGain();this.bed.connect(m);this.fx=c.createGain();this.fx.connect(m);if(this.want)this.set(this.want)}
  wake(){if(!this.c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;this.init(new A())}if(this.c.state==='suspended'&&!document.hidden)this.c.resume().catch(()=>{})}
  sleep(){this.c&&this.c.state==='running'&&this.c.suspend().catch(()=>{})}
  mute(off){this.on=!off;if(this.c)this.master.gain.setTargetAtTime(off?0:1.25,this.c.currentTime,.08)}
  // looped noise through filters: [type,freq,q]…, gain, wobble depth and speed
  hiss(out,fl,g,wob=0,sp=.2){const c=this.c,s=c.createBufferSource();s.buffer=this.noise;s.loop=true;s.loopStart=0;let p=s;const F=fl.map(([t,f,q=.7])=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;p.connect(b);p=b;return b});
    const a=c.createGain();a.gain.value=g;p.connect(a);a.connect(out);s.start(c.currentTime,Math.random()*2);const all=[s];
    if(wob){const o=c.createOscillator(),w=c.createGain();o.frequency.value=sp;w.gain.value=g*wob;o.connect(w);w.connect(a.gain);o.start();const o2=c.createOscillator(),w2=c.createGain();o2.frequency.value=sp*.37;w2.gain.value=F[0].frequency.value*wob*.45;o2.connect(w2);w2.connect(F[0].frequency);o2.start();all.push(o,o2)}
    return all}
  tone(out,t,f0,f1,dur,g,type='sine'){const c=this.c,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+Math.min(.02,dur*.25));a.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(a);a.connect(out);o.start(t);o.stop(t+dur+.03)}
  puff(out,t,fl,dur,g,at=.004){const c=this.c,s=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();s.buffer=this.noise;b.type=fl[0];b.frequency.setValueAtTime(fl[1],t);if(fl[3])b.frequency.exponentialRampToValueAtTime(fl[3],t+dur);b.Q.value=fl[2]||1;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+at);a.gain.exponentialRampToValueAtTime(.0004,t+dur);s.connect(b);b.connect(a);a.connect(out);s.start(t,Math.random()*2);s.stop(t+dur+.05)}
  set(kind){this.want=kind;if(!this.c||kind===this.kind)return;this.kind=kind;const c=this.c,t=c.currentTime;for(const l of this.layers){l.g.gain.cancelScheduledValues(t);l.g.gain.setTargetAtTime(0,t,.5);clearInterval(l.i);setTimeout(()=>{l.s.forEach(x=>{try{x.stop()}catch{}});l.g.disconnect()},2600)}
    const g=c.createGain();g.gain.value=0;g.gain.setTargetAtTime(1,t,.7);g.connect(this.bed);const r=this.recipe(kind,g);const L={g,s:r.s,i:0};if(r.tick){let next=c.currentTime+.1;const go=()=>{while(next<c.currentTime+.6)next+=r.tick(next)};go();if(c.state!=='closed'&&c.constructor.name!=='OfflineAudioContext')L.i=setInterval(()=>{if(c.state==='running'){next=Math.max(next,c.currentTime);go()}},200);else for(;next<12;)next+=r.tick(next)}this.layers=[L]}
  recipe(k,g){const R=Math.random,h=(...a)=>this.hiss(g,...a);
    const drops=(rate,v)=>t=>{this.puff(g,t,['bandpass',1400+R()*3800,9],.03+R()*.05,v*(.3+R()));return -Math.log(R()+1e-4)/rate};
    switch(k){
      case 'rain':return{s:[...h([['highpass',900],['lowpass',7500]],.085,.25,.13),...h([['bandpass',420,.6]],.10,.2,.09)],tick:drops(26,.16)};
      case 'storm':return{s:[...h([['highpass',600],['lowpass',6500]],.12,.35,.21),...h([['bandpass',260,.7]],.30,.55,.17)],tick:drops(34,.17)};
      case 'snow':return{s:[...h([['bandpass',520,1.6]],.10,.6,.11),...h([['bandpass',1500,3]],.022,.7,.07)],tick:t=>{const f=[1568,1760,2093,2349,2637][R()*5|0];this.tone(g,t,f,f,1.6,.05);this.tone(g,t,f*2.76,f*2.76,.6,.007);return 1.2+R()*2.8}};
      case 'heat':return{s:[...h([['lowpass',170]],.16,.3,.05)],tick:t=>{const d=2.2+R()*2.4,c=this.c,s=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain(),m=c.createOscillator(),mg=c.createGain(),e=c.createGain();s.buffer=this.noise;s.loop=true;b.type='bandpass';b.frequency.value=4700+R()*900;b.Q.value=14;m.type='square';m.frequency.value=38+R()*14;mg.gain.value=.5;a.gain.value=.5;m.connect(mg);mg.connect(a.gain);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.16,t+d*.4);e.gain.linearRampToValueAtTime(0,t+d);s.connect(b);b.connect(a);a.connect(e);e.connect(g);s.start(t);m.start(t);s.stop(t+d+.1);m.stop(t+d+.1);return d*(.6+R()*.7)}};
      case 'smog':return{s:[...h([['lowpass',150]],.26,.25,.08),...h([['bandpass',90,2]],.18)],tick:t=>{this.puff(g,t,['bandpass',650,1.4,420],1.0,.16,.45);this.puff(g,t+1.5,['bandpass',480,1.4,300],1.2,.18,.35);return 4.2+R()}};
      case 'night':return{s:[...h([['bandpass',330,.8]],.035,.4,.06)],tick:t=>{const f=4150+R()*350,n=3+(R()*2|0),v=.03+R()*.05;for(let i=0;i<n;i++)this.tone(g,t+i*.055,f,f*.985,.042,v);return .45+R()*.8}};
      case 'cloud':return{s:[...h([['bandpass',360,.7]],.10,.6,.1),...h([['highpass',2600]],.008,.6,.13)],tick:t=>{this.bird(g,t,.05);return 3.5+R()*5}};
      default:return{s:[...h([['bandpass',480,.6]],.028,.5,.08)],tick:t=>{this.bird(g,t,.10);return .9+R()*2.6}};
    }}
  bird(g,t,v){const R=Math.random,b=2200+R()*2000,n=2+(R()*4|0),up=R()>.5;for(let i=0;i<n;i++){const s=t+i*(.09+R()*.05),f=b*(1+(R()-.5)*.25);this.tone(g,s,f,f*(up?1.35:.74),.06+R()*.05,v*(.5+R()*.5))}}
  thunder(near=1){if(!this.c||!this.on)return;const t=this.c.currentTime+.12+Math.random()*.5;this.puff(this.fx,t,['lowpass',2400,.5,90],.5,.5*near);this.puff(this.fx,t+.08,['lowpass',420,.6,45],3.4,.9*near,.12);this.puff(this.fx,t+.7,['lowpass',160,.7,40],3,.6*near,.5)}
  boop(){if(!this.c)return;const t=this.c.currentTime;this.tone(this.fx,t,310,620,.13,.5);this.tone(this.fx,t+.02,620,930,.09,.06)}
  tick(p=0){if(!this.c)return;const t=this.c.currentTime;this.tone(this.fx,t,900+p*900,700+p*800,.035,.09,'triangle');this.puff(this.fx,t,['bandpass',3200,3],.018,.08)}
  giggle(){if(!this.c)return;const t=this.c.currentTime;for(let i=0;i<4;i++)this.syll(t+i*.105,430-i*26+Math.random()*30,.085,.42)}
  syll(t,f,d,v){const c=this.c,o=c.createOscillator(),a=c.createGain(),b1=c.createBiquadFilter(),b2=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f*1.08,t);o.frequency.linearRampToValueAtTime(f*.93,t+d);const F=[[730,1090],[530,1840],[300,870],[570,840],[440,1020]][Math.random()*5|0];b1.type=b2.type='bandpass';b1.frequency.value=F[0];b2.frequency.value=F[1];b1.Q.value=4;b2.Q.value=6;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.012);a.gain.setTargetAtTime(0,t+d*.6,d*.18);o.connect(b1);o.connect(b2);b1.connect(a);b2.connect(a);a.connect(this.fx);o.start(t);o.stop(t+d*1.6)}
  talk(s){if(!this.c||!this.on)return;let t=this.c.currentTime+.05;const n=Math.min(14,s.replace(/[^aeiouy0-9]/gi,'').length);for(let i=0;i<n;i++){this.syll(t,270+Math.random()*90+(s.endsWith('?')&&i>n-3?90:0),.075,.26);t+=.085+(Math.random()<.18?.09:0)}}
  purr(v){if(!this.c)return;if(!this.pg){const c=this.c,m=c.createGain(),o=c.createOscillator(),og=c.createGain();this.pg=c.createGain();this.pg.gain.value=0;m.gain.value=.5;o.type='sawtooth';o.frequency.value=24;og.gain.value=.5;o.connect(og);og.connect(m.gain);o.start();this.hiss(m,[['lowpass',230,1.2]],1.1);m.connect(this.pg);this.pg.connect(this.master)}this.pg.gain.setTargetAtTime(v,this.c.currentTime,.12)}
}
