const lerp=(a,b,k)=>a+(b-a)*k, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const hex=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)/255);
const mixc=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
// Badal on the phone: sharp pictures of his fur, moved by one cheap WebGL pass. The fur bends under a finger, his head
// turns, and his eyes and eyelids are drawn live. The pictures come from the full renderer (engine.js, tools/bake.py).
const PVS=`attribute vec2 a;uniform vec2 uRes,uC,uR0,uR1;uniform float uR;varying vec2 p;void main(){p=mix(uR0,uR1,a);vec2 s=uC+vec2(p.x,-p.y)*uR;gl_Position=vec4(s.x/uRes.x*2.-1.,1.-s.y/uRes.y*2.,0.,1.);}`;
const PFS=`precision highp float;varying vec2 p;
uniform sampler2D uA,uB,uAm,uBm,uF,uTx;uniform vec2 uB0,uB1,uT,uSq,uTurn;uniform vec4 uE,uM;uniform vec3 uLook,uIris,uIris2,uLid,uLidC,uLidC2,uTint,uTcol;
uniform float uMix,uCare,uTime,uWind,uPress,uRoll,uPup,uText,uFlash,uSmile,uKnot,uEyeB;
vec2 uv(vec2 q){return vec2((q.x-uB0.x)/(uB1.x-uB0.x),(q.y-uB0.y)/(uB1.y-uB0.y));}
float inb(vec2 u){return step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
vec4 eye(vec2 q,vec3 iris,vec3 lidc){vec4 o=vec4(0.);
  for(int i=0;i<2;i++){float k=i==0?-1.:1.;vec2 d=(q-vec2(uE.x*k,uE.y))/uE.z;float r=dot(d,d);if(r>1.)continue;
    vec3 l=vec3(d,sqrt(1.-r)),L=normalize(uLook);float a=acos(clamp(dot(l,L),-1.,1.)),pu=.50*uPup;vec3 c=vec3(1.,.985,.96)*(.78+.22*smoothstep(-.9,.6,l.y));
    vec3 ic=mix(iris*1.35,iris*.45,smoothstep(pu,.74,a));ic*=.88+.12*sin(atan(l.y-uLook.y,l.x-uLook.x)*26.);ic+=iris*.7*smoothstep(.0,-.6,l.y-uLook.y);
    c=mix(c,ic,1.-smoothstep(.71,.77,a));c=mix(c,vec3(.035,.02,.04),1.-smoothstep(pu-.03,pu+.03,a));c=mix(c,c*.4,(1.-smoothstep(0.,.05,abs(a-.74)))*.7);c*=mix(.62,1.,smoothstep(1.,.72,length(d)));
    float top=uLid.x+uLid.z*k*l.x-(.10+.16*uEyeB)*l.x*l.x,bot=uLid.y-.22*l.x*l.x*step(-.95,uLid.y);c*=mix(.55,1.,smoothstep(0.,.35,top-l.y));
    c+=smoothstep(.985,.992,dot(l,normalize(uLook*.35+vec3(-.36,.42,.8))))+smoothstep(.994,.998,dot(l,normalize(uLook*.35+vec3(.34,-.30,.85))))*.7;
    float lt=smoothstep(-.02,.02,l.y-top),lb=smoothstep(.02,-.02,l.y-bot);vec3 g=lidc*(.74+.36*l.y+.26*l.z)*(.96+.04*sin(l.x*46.+sin(l.y*19.)*2.2)*sin(l.y*31.+l.x*7.));
    g=mix(g,g*.30,(1.-smoothstep(.03,.09,abs(l.y-top)))*step(top-.02,l.y));g=mix(g,g*.45,(1.-smoothstep(.02,.07,abs(l.y-bot)))*step(l.y,bot));
    o=vec4(mix(clamp(c,0.,1.),g,max(lt,lb)),1.);}
  return o;}
void main(){
  float cr=cos(uRoll),sr=sin(uRoll);vec2 b=mat2(cr,-sr,sr,cr)*p;b/=uSq;                      // lean and squash
  vec2 q=b;for(int i=0;i<2;i++){vec4 m=texture2D(uAm,uv(q));q=b-uTurn*mix(.25,m.g/max(m.a,.01),step(.02,m.a));}   // turn: what is nearer moves more
  vec4 f=texture2D(uF,uv(q));vec2 v=(f.rg-.502)*2.;float care=uCare*smoothstep(.25,.75,f.b);
  float lum=dot(texture2D(uA,uv(q)).rgb,vec3(.4));float ed=1.-texture2D(uAm,uv(q)).g;
  vec2 er=vec2(abs(q.x)-uE.x,q.y-uE.y)/uE.z;float ke=smoothstep(.9,1.7,length(er));                                  // eyes stay round
  vec2 w=vec2(sin(uTime*1.7+q.y*3.+q.x*2.),.5*cos(uTime*1.3+q.x*4.))*(.006+.034*uWind)*ed+vec2(.02*uWind*ed*sin(uTime*7.+q.y*9.),0.);
  vec2 kn=uKnot*(1.-f.b)*vec2(sin(q.y*17.+3.*sin(q.x*9.)),cos(q.x*15.+2.*sin(q.y*11.)))*.022;
  vec2 dt=q-uT;float dn=exp(-dot(dt,dt)*11.)*uPress;
  vec2 mq=(q-uM.xy)/uM.zw;float mk=exp(-dot(mq,mq)*1.1);
  q-=(v*(.10+.16*lum)+w+kn)*ke;q-=dt*dn*.20*ke;q.y-=uSmile*mk*(mq.x*mq.x-.35)*.16;
  vec2 u=uv(q);float ok=inb(u);float mx=max(uMix,care);
  vec4 A=texture2D(uA,u)*ok,B=texture2D(uB,u)*ok,C=mix(A,B,mx);float mo=mix(texture2D(uAm,u).r,texture2D(uBm,u).r,mx)*ok;
  float gr=dot(v,vec2(-.35,.8));C.rgb*=1.+clamp(gr,-.6,.6)*.34*ke*(1.-mo)-dn*.16*(1.-mo);
  if(uText>0.){vec2 t=(q-uM.xy)/vec2(uM.z,uM.z*.5)*.5+.5;if(inb(t)>.5){float s=texture2D(uTx,t+vec2(0.,.03)).a,x=texture2D(uTx,t).a;C.rgb=mix(C.rgb,C.rgb*.4,s*mo*.55*uText);C.rgb=mix(C.rgb,uTcol*C.a,x*mo*uText);}}
  C.rgb*=uTint;
  if(length(er)<1.05){vec4 e=mix(eye(q,uIris,uLidC),eye(q,uIris2,uLidC2),mx);e.rgb*=mix(vec3(1.),uTint,.6);C=C+e*(1.-C.a);}
  if(length(er)<1.25)C=C+vec4(mix(uLidC,uLidC2,mx)*.30*uTint,1.)*(1.-C.a);
  C.rgb+=C.a*uFlash*.4;gl_FragColor=C;}`;
const BOX={face:[[-1.17,-1.40],[1.17,1.72]],sky:[[-1.75,-1.55],[1.75,1.65]]},GX=26,GY=34;
class Puppet{
  constructor(cv){this.cv=cv;const o={alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:!!window.__keep},gl=this.gl=cv.getContext('webgl2',o)||cv.getContext('webgl',o);if(!gl){this.dead=true;return}
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,PVS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,PFS));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
    this.u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;this.u[a]=gl.getUniformLocation(p,a)}
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    ['uA','uB','uAm','uBm','uF','uTx'].forEach((n,i)=>gl.uniform1i(this.u[n],i));this.tex={};this.field=this.mk();this.txt=null;this.tt=this.mk();this.tc=document.createElement('canvas');this.tc.width=512;this.tc.height=256;
    this.vx=new Float32Array(GX*GY);this.vy=new Float32Array(GX*GY);this.m=new Float32Array(GX*GY);this.fb=new Uint8Array(GX*GY*4);this.mix=0;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);this.setText('')}
  mk(){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t}
  up(t,img,pre){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)}
  /** Hands over the two pictures of one weather. */
  async add(n,fur,map){if(this.tex[n])return;const L=s=>new Promise((y,x)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>y(i));i.onerror=x;i.src=s});const[a,b]=await Promise.all([L(fur),L(map)]);if(this.dead)return;const t={f:this.mk(),m:this.mk()};this.up(t.f,a,true);this.up(t.m,b,true);this.tex[n]=t}
  setText(s){if(this.dead||s===this.txt)return;this.txt=s;const c=this.tc.getContext('2d');c.clearRect(0,0,512,256);let z=172;c.font=`${z}px "Bagel Fat One"`;const w=c.measureText(s).width;if(w>400)z*=400/w;c.font=`${z}px "Bagel Fat One"`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#fff';const m=c.measureText(s.replace(/[°-]/g,'')||'0');c.fillText(s,256+(s.endsWith('°')?z*.10:0),128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);this.up(this.tt,this.tc,true)}
  clearCare(){this.m.fill(0)}
  /** The finger drags the fur along; it springs back slowly. Returns how much of him has been looked after. */
  rub(dt,box,x,y,vx,vy,on,all){const[a,b]=box,k=Math.exp(-dt*1.5),R2=1/(.36*.36);let done=0,n=0;const sp=Math.hypot(vx,vy),q=on?Math.min(1,dt*9):0,lx=clamp(vx,-3,3)*.42,ly=clamp(vy,-3,3)*.42;
    for(let j=0,i=0;j<GY;j++)for(let g=0;g<GX;g++,i++){const cx=a[0]+(b[0]-a[0])*(g+.5)/GX,cy=a[1]+(b[1]-a[1])*(j+.5)/GY;this.vx[i]*=k;this.vy[i]*=k;
      if(q){const d=((cx-x)**2+(cy-y)**2)*R2,w=Math.exp(-d*1.5);if(w>.02){this.vx[i]+=(lx-this.vx[i])*q*w;this.vy[i]+=(ly-this.vy[i])*q*w;if(sp>.25)this.m[i]=Math.min(1,this.m[i]+w*dt*5)}}
      if(all)this.m[i]=Math.min(1,this.m[i]+dt*2.2);const o=i*4;this.fb[o]=128+clamp(this.vx[i],-1,1)*127;this.fb[o+1]=128+clamp(this.vy[i],-1,1)*127;this.fb[o+2]=this.m[i]*255;this.fb[o+3]=255;if((cx/.85)**2+((cy-.05)/.95)**2<1){const z=clamp((this.m[i]-.25)*2,0,1);done+=z*z*(3-2*z);n++}}
    return done/n}
  draw(s){const gl=this.gl,u=this.u;if(this.dead)return;gl.viewport(0,0,this.cv.width,this.cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    const want=this.tex[s.pic]?s.pic:null;if(want&&want!==this.cur){if(this.cur&&this.cur[0]===want[0]&&!s.snap){this.old=this.cur;this.mix=1}else{this.old=want;this.mix=0}this.cur=want}
    if(!this.cur)return;this.mix=Math.max(0,this.mix-s.dt*3.2);const A=this.tex[this.cur],care=s.fix&&this.tex[s.fix]&&this.cur!==s.fix?1:0,B=care?this.tex[s.fix]:this.tex[this.mix>0?this.old:this.cur];
    const bind=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.field);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,GX,GY,0,gl.RGBA,gl.UNSIGNED_BYTE,this.fb);
    bind(0,A.f);bind(1,B.f);bind(2,A.m);bind(3,B.m);bind(5,this.tt);
    const f=(k,v)=>gl.uniform1f(u[k],v),v2=(k,a,b)=>gl.uniform2f(u[k],a,b),v3=(k,a)=>gl.uniform3fv(u[k],a),v4=(k,a)=>gl.uniform4fv(u[k],a),X=BOX[s.look0],z=this.mix*this.mix*(3-2*this.mix);
    v2('uRes',...s.res);v2('uC',...s.c);f('uR',s.R);v2('uR0',X[0][0]-.12,X[0][1]-.12);v2('uR1',X[1][0]+.12,X[1][1]+.12);v2('uB0',...X[0]);v2('uB1',...X[1]);
    f('uMix',care?0:z);f('uCare',care);f('uTime',s.t);f('uWind',s.wind);f('uRoll',-s.roll);v2('uSq',s.sq[0],s.sq[1]);v2('uTurn',s.yaw*1.0,-s.pitch*1.0);v2('uT',s.touch[0],s.touch[1]);f('uPress',s.touch[2]);f('uKnot',s.knot);
    v4('uE',s.eyes);v4('uM',s.tbox);v3('uLook',s.look);f('uPup',s.pup);v3('uLid',[s.lidL,s.low,s.tilt]);f('uEyeB',s.bliss);v3('uIris',s.iris);v3('uIris2',s.iris2);v3('uLidC',s.lid);v3('uLidC2',s.lid2);v3('uTint',s.tint);v3('uTcol',s.tcol);f('uText',s.text?1:0);f('uFlash',s.flash);f('uSmile',s.grin);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
}
