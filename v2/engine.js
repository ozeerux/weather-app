// Badal: a live furry creature (WebGL2 shell fur). No library.
// Everything is laid out in CSS px of the screen element; R = px per world unit.
const VS=`#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aF; layout(location=3) in vec2 aUV;
uniform vec2 uRes,uC; uniform float uR,uT,uLen,uWet,uStatic,uWind,uDroop,uShellN; uniform mat3 uM; uniform vec3 uSq;
uniform vec4 uTouch; uniform vec2 uTV; uniform int uMode; uniform vec3 uOff,uScl;
out vec3 vN; out vec2 vF,vUV; out float vH; out vec3 vL; out vec3 vW;
float n1(vec3 p){return sin(p.x*3.1+uT*.9)*sin(p.y*2.7-uT*.7)+sin(p.z*4.+p.x*2.+uT*1.3)*.5;}
void main(){
  vec3 p=aP,n=aN; float h=0.;
  if(uMode==0){
    h=float(gl_InstanceID)/uShellN;
    vec3 out2=normalize(vec3(aF.x,aF.y+.12,.0)+1e-4); vec3 flow=out2-n*dot(out2,n);
    vec3 g=vec3(0.,-1.,0.); g-=n*dot(g,n);
    vec3 w=vec3(1.,.12,0.); w-=n*dot(w,n);
    float gust=.5+.5*sin(uT*1.7+p.x*2.5+p.y*1.5);
    vec3 c=flow*.55*(1.-uStatic)+g*(uDroop+uWet*.9)+w*uWind*(.45+gust*.9);
    c+=vec3(sin(p.y*7.+p.x*3.),cos(p.x*8.-p.y*2.),0.)*.16*(1.-uStatic);
    c+=vec3(n1(p),n1(p.yzx),0.)*.07;
    vec2 d=p.xy-uTouch.xy; float k=exp(-dot(d,d)*14.)*uTouch.z*step(0.,p.z);
    c+=vec3(normalize(d+1e-4)*1.1+uTV,-.4)*k;
    float L=uLen*(1.-uWet*.18+uStatic*.35)*(1.-.35*k);
    p+=n*L*h*(1.-.25*dot(c,c)*h*.5)+c*L*h*h;
    n=normalize(n+c*h*.45);
  } else { vL=aP; p=uOff+aP*uScl; }
  p*=uSq; vW=uM*p; vN=uM*n; vF=aF; vUV=aUV; vH=h;
  float pr=5.2/(5.2-vW.z); vec2 s=uC+vec2(vW.x,-vW.y)*uR*pr;
  gl_Position=vec4(s.x/uRes.x*2.-1.,1.-s.y/uRes.y*2.,-vW.z*.3,1.);
}`;
const FS=`#version 300 es
precision highp float; precision highp int;
in vec3 vN,vL,vW; in vec2 vF,vUV; in float vH; out vec4 o;
uniform float uT,uWet,uSnow,uStatic,uDens,uBlush,uHot,uFlash; uniform int uMode,uMask;
uniform vec3 uRoot,uTip,uRim,uSun,uAmb,uSunDir,uIris; uniform vec4 uEye,uMouth,uMS;
uniform vec3 uLook; uniform vec4 uLid; uniform float uPup; uniform vec3 uNose; uniform sampler2D uTex; uniform float uText,uBake;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// mouth: >0 inside. uMouth = cx,cy,halfW,halfH ; uMS = smile,open,round,wobble
vec2 mou(vec2 f){vec2 u=(f-uMouth.xy)/uMouth.zw; u.y+=sin(u.x*9.+uT*uMS.w*6.)*.09*uMS.w; float a=1.-u.x*u.x; if(a<=0.)return vec2(-1.,0.);
  float c=uMS.x*.55*u.x*u.x, e=sqrt(a); float T=c+.5*uMS.z*e, B=c-(uMS.y-.5*uMS.z)*e; return vec2(min(T-u.y,u.y-B),(u.y-B)/max(T-B,.001));}
float maskD(vec2 f){vec2 q=abs(f-uMouth.xy)-uMouth.zw*vec2(1.05,.98)+.13; return .13-length(max(q,0.))-min(max(q.x,q.y),0.);}
vec3 light(vec3 n,vec3 c){float d=dot(n,uSunDir); return c*(uAmb+uSun*smoothstep(-.55,1.,d))+c*uFlash;}
void main(){
  vec3 n=normalize(vN);
  if(uMode==0){
    vec2 e=vec2(abs(vF.x),vF.y)-uEye.xy; float ed=length(e*vec2(1.,.96));
    float len=smoothstep(uEye.z*.86,uEye.z*1.75,ed)*.85+.15*step(uEye.z*.9,ed);
    float nd=length((vF-uNose.xy)*vec2(.8,1.2)); len*=mix(.04,1.,smoothstep(uNose.z*.95,uNose.z*2.6,nd));
    vec2 m=mou(vF); float md; bool front=vW.z>-.2;
    if(uMask==1){md=maskD(vF); len*=1.-smoothstep(-.03,.0,md);} 
    else {md=m.x; if(front) len*=mix(1.,.0,smoothstep(-.10,.015,md))*.8+.2*(1.-smoothstep(-.02,.0,md));}
    float strap=0.; if(uMask==1){float sy=vF.y-uMouth.y-.12+.0*vF.x; strap=step(uMouth.z,abs(vF.x))*(1.-smoothstep(.012,.022,abs(sy-(abs(vF.x)-uMouth.z)*.35))); len*=1.-strap*.8;}
    if(uBake>.5&&uBake<1.5&&ed<uEye.z*1.0&&vH<.001)discard;
    if(vH<.001){
      if(uBake>1.5){o=vec4(front&&md>0.?1.:0.,clamp(vW.z/1.25,0.,1.),0.,1.);return;}
      vec3 c=uRoot*.75;
      if(front&&md>0.){
        vec2 u=(vF-uMouth.xy)/uMouth.zw;
        if(uMask==1){ c=mix(vec3(.80,.90,.95),vec3(.93,.97,1.),smoothstep(-.8,.9,u.y)); c*=1.-.10*smoothstep(.35,.5,abs(fract(u.y*2.2)-.5)); c*=.72+.28*smoothstep(0.,.07,md); c=light(n,c)*1.05; }
        else { float dp=smoothstep(0.,.55,md); c=mix(vec3(.16,.015,.05),vec3(.33,.03,.09),1.-dp);
          vec2 tq=(u-vec2(sin(uT*.8)*.03,-uMS.y+.5*uMS.z+.04-.16*uHot))/vec2(.56,.50+uHot*.12); float td=1.-length(tq);
          float tg=smoothstep(0.,.05,td)*step(.12,uMS.y); vec3 tc=mix(vec3(.80,.16,.25),vec3(1.,.42,.46),smoothstep(0.,.6,td)); tc*=1.-.18*(1.-smoothstep(0.,.03,abs(tq.x)))*step(.15,td);
          c=mix(c,tc,tg*.92); c*=.55+.45*smoothstep(0.,.16,md); }
        if(uText>1.5){ vec2 q=(vF-uMouth.xy-vec2(0.,-uMouth.w*.40))/.21; float sd=length(q); // only for the app icon: a cloud that swallowed the sun
          c+=vec3(1.,.42,.04)*exp(-max(sd-1.,0.)*1.9); vec3 sc=mix(vec3(1.,.98,.75),vec3(1.,.69,.04),smoothstep(.1,1.15,length(q-vec2(-.28,.34)))); c=mix(c,sc,1.-smoothstep(.95,1.02,sd)); }
        else if(uText>0.){ vec2 tuv=vec2(u.x/1.5+.5,.5-(u.y+(uMask==1?0.:uMS.y*.5-.5*uMS.z-.1*uMS.x-.02))/1.5*uMouth.w/uMouth.z*2.); // texture is 2:1
          if(tuv.x>0.&&tuv.x<1.&&tuv.y>0.&&tuv.y<1.){float a=texture(uTex,tuv).a; vec3 tcol=uMask==1?vec3(.10,.16,.22):vec3(1.,.97,.90); float sh=texture(uTex,tuv-vec2(0.,.022)).a; c=mix(c,c*.35,sh*.6*(uMask==1?0.:1.)); c=mix(c,tcol,a);} }
      } else if(strap>.5) c=vec3(.9,.95,1.)*.85;
      o=vec4(c,1.); return;
    }
    float cl=mix(1.6,5.5,uWet); vec2 q=vUV*uDens*mix(1.,.72,uWet);
    q+=(vec2(vn(vUV*uDens*.17),vn(vUV*uDens*.17+7.3))-.5)*vH*cl*2.;
    q+=(vec2(vn(vUV*uDens*.45+3.),vn(vUV*uDens*.45+11.))-.5)*vH*cl*.8;
    vec2 id=floor(q); float r1=hash(id),r2=hash(id+17.),r3=hash(id+41.);
    vec2 c0=vec2(.5)+(vec2(r2,r3)-.5)*.5; float d=length(fract(q)-c0);
    float L=len*(.52+.48*r1)*(.8+.4*vn(vUV*5.)); float t=vH/max(L,.001); if(t>1.)discard;
    float gz=1.-abs(n.z); float rad=(.62+.5*gz*gz)*pow(1.-t,.55); float aa=fwidth(q.x)*.9+.02; float a=1.-smoothstep(rad-aa,rad+aa,d);
    a*=smoothstep(1.,.72,t); if(a<.04)discard;
    if(uBake>1.5){o=vec4(0.,clamp(vW.z/1.25,0.,1.),0.,1.)*a;return;}
    float tipk=smoothstep(.0,.95,vH/max(len,.25));
    vec3 col=mix(uRoot,uTip,pow(tipk,.85)); col*=.86+.28*r2; 
    vec2 ch=vec2(abs(vF.x),vF.y)-vec2(uEye.x+.17,uEye.y-uEye.z*1.55); col=mix(col,vec3(1.,.36,.36),uBlush*.62*exp(-dot(ch,ch)*85.)*tipk);
    float ao=mix(.42,1.,smoothstep(0.,.7,vH+(1.-len)*.35)); col*=ao; 
    if(uMask==0){col*=mix(1.,.72,smoothstep(-.16,0.,md));}
    col=mix(col,pow(col,vec3(1.35))*.86,uWet);
    vec3 lit=light(n,col);
    vec3 v=vec3(0,0,1); float fr=pow(1.-clamp(dot(n,v),0.,1.),2.6); lit+=uRim*fr*tipk*.55;
    float sp=pow(max(dot(reflect(-uSunDir,n),v),0.),22.); lit+=uSun*sp*uWet*tipk*(.5+r1)*.55;
    float sn=uSnow*smoothstep(.30,.72,n.y+(vn(vUV*9.)-.5)*.5+ (r1-.5)*.25)*smoothstep(.35,.6,vH/max(len,.3)); lit=mix(lit,light(n,vec3(.90,.95,1.))*(.78+.3*r2)*(.8+.2*tipk),sn);
    lit+=vec3(.75,.85,1.)*uStatic*.25*step(.8,t)*step(.86,r3)*(.5+.5*sin(uT*30.+r1*40.));
    o=vec4(lit,1.)*a; return;
  }
  if(uMode==1){ // eye
    vec3 l=normalize(vL); float a=acos(clamp(dot(l,normalize(uLook)),-1.,1.));
    float ir=.74,pu=.50*uPup; vec3 c=vec3(1.,.985,.96)*(.78+.22*smoothstep(-.9,.6,l.y));
    vec3 ic=mix(uIris*1.35,uIris*.45,smoothstep(pu,ir,a)); float an=atan(l.y-uLook.y,l.x-uLook.x); ic*=.88+.12*sin(an*26.); ic+=uIris*.7*smoothstep(.0,-.6,l.y-uLook.y);
    c=mix(c,ic,1.-smoothstep(ir-.03,ir+.03,a)); c=mix(c,vec3(.035,.02,.04),1.-smoothstep(pu-.03,pu+.03,a)); c=mix(c,c*.4,(1.-smoothstep(.0,.05,abs(a-ir)))*.7);
    c*=mix(.62,1.,smoothstep(1.,.72,length(l.xy))); 
    float top=uLid.x+uLid.z*l.x-.10*l.x*l.x; float bot=uLid.y-.22*l.x*l.x*step(-.95,uLid.y);
    c*=mix(.55,1.,smoothstep(0.,.35,top-l.y));
    c+=smoothstep(.985,.992,dot(l,normalize(uLook*.35+vec3(-.36,.42,.8))))*1.; c+=smoothstep(.994,.998,dot(l,normalize(uLook*.35+vec3(.34,-.30,.85))))*.7;
    float lt=smoothstep(-.012,.012,l.y-top), lb=smoothstep(.012,-.012,l.y-bot);
    vec3 lid=light(n,mix(uRoot,uTip,.55))*(.9+.1*vn(l.xy*40.)); lid=mix(lid,lid*.35,(1.-smoothstep(.02,.07,abs(l.y-top)))*step(top,l.y)); lid=mix(lid,lid*.45,(1.-smoothstep(.02,.06,abs(l.y-bot)))*step(l.y,bot));
    c=mix(c,lid,max(lt,lb)); o=vec4(c,1.); return; }
  if(uBake>1.5){o=vec4(0.,clamp(vW.z/1.25,0.,1.),0.,1.);return;}
  // nose
  vec3 c=light(n,mix(uRoot*.28,vec3(.10,.05,.08),.5)); float s=pow(max(dot(reflect(-uSunDir,n),vec3(0,0,1)),0.),18.); c+=s*.8+smoothstep(.93,.97,dot(n,normalize(vec3(-.3,.6,.7))))*.35;
  c=mix(c,vec3(.95,.98,1.)*(.7+.3*n.y),uSnow*smoothstep(.22,.32,n.y+(vn(vL.xy*6.)-.5)*.2)); o=vec4(c,1.);
}`;

function shape(kind){ // cloud-like body: ellipsoid + soft puffs
  const face=kind==='face';
  const S=face?[1.13,1.04,.92]:[1.22,.98,.95];
  const P=face?[[-.60,.80,.05,.50,.24],[.60,.80,.05,.50,.24],[-.10,1,.12,.15,.20],[.14,1,.2,.10,.16],[-.95,-.1,.3,.08,.35],[.95,-.1,.3,.08,.35],[0,-.9,.45,.08,.4]]
   :[[-.56,.80,.05,.46,.24],[.56,.80,.05,.46,.24],[-.06,1,.1,.20,.22],[-1,.10,.1,.34,.27],[1,.10,.1,.34,.27],[-.80,-.66,.15,.30,.25],[.80,-.66,.15,.30,.25],[-.02,-1,.15,.24,.28]];
  const dirs=P.map(p=>{const l=Math.hypot(p[0],p[1],p[2]);return[p[0]/l,p[1]/l,p[2]/l,p[3],p[4]]});
  const at=(x,y,z)=>{let k=1;for(const q of dirs){const d=2-2*(x*q[0]+y*q[1]+z*q[2]);k+=q[3]*Math.exp(-d/(q[4]*q[4]))}return[x*S[0]*k,y*S[1]*k,z*S[2]*k]};
  return at;
}
function buildBody(at){
  const RN=72,SN=132,v=[],ix=[],TH=2.35;
  const pt=(th,ph)=>{const s=Math.sin(th);return at(s*Math.cos(ph),s*Math.sin(ph),Math.cos(th))};
  for(let i=0;i<=RN;i++)for(let j=0;j<=SN;j++){const th=Math.max(.0008,i/RN*TH),ph=j/SN*Math.PI*2,e=.012;
    const p=pt(th,ph),a=pt(th+e,ph),b=pt(th,ph+e/Math.max(.05,Math.sin(th)));
    const u=a.map((x,k)=>x-p[k]),w=b.map((x,k)=>x-p[k]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);
    if(i===0)n=[0,0,1];
    const rr=2*Math.sin(th/2);v.push(...p,...n,Math.sin(th)*Math.cos(ph),Math.sin(th)*Math.sin(ph),rr*Math.cos(ph),rr*Math.sin(ph));}
  // back to front rings are drawn first so that near fur covers far fur
  for(let i=RN-1;i>=0;i--)for(let j=0;j<SN;j++){const a=i*(SN+1)+j,b=a+SN+1;ix.push(a,b,a+1,a+1,b,b+1)}
  return[new Float32Array(v),new Uint16Array(ix)];
}
function buildBall(){const v=[],ix=[],A=28,B=40;for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){const t=i/A*Math.PI,p=j/B*Math.PI*2,x=Math.sin(t)*Math.cos(p),y=Math.cos(t),z=Math.sin(t)*Math.sin(p);v.push(x,y,z,x,y,z,0,0,0,0)}
  for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=i*(B+1)+j,b=a+B+1;ix.push(a,b,a+1,a+1,b,b+1)}return[new Float32Array(v),new Uint16Array(ix)]}

class Badal{
  constructor(cv){
    const gl=this.gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:!!window.__keep});
    this.cv=cv;if(!gl){this.dead=true;return}
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
    const p=this.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
    this.u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;this.u[a]=gl.getUniformLocation(p,a)}
    const mk=([v,ix])=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
      let o=0;[3,3,2,2].forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o);o+=n*4});
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);return{a,n:ix.length}};
    this.at={face:shape('face'),cloud:shape('cloud')};
    this.body={face:mk(buildBody(this.at.face)),cloud:mk(buildBody(this.at.cloud))};this.ball=mk(buildBall());
    this.tex=gl.createTexture();this.tc=document.createElement('canvas');this.tc.width=512;this.tc.height=256;this.setText('');
    this.shells=48;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  }
  setText(s){if(this.dead||s===this.txt)return;this.txt=s;const c=this.tc.getContext('2d');c.clearRect(0,0,512,256);let z=226;c.font=`${z}px "Bagel Fat One"`;const w=c.measureText(s).width;if(w>490)z*=490/w;c.font=`${z}px "Bagel Fat One"`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#fff';const m=c.measureText(s.replace(/[°-]/g,'')||'0');c.fillText(s,256+(s.endsWith('°')?z*.10:0),128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
    const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.tc);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)}
  draw(s){ // s: every number for this frame
    if(this.dead)return;const gl=this.gl,u=this.u,at=this.at[s.shape];
    gl.viewport(0,0,this.cv.width,this.cv.height);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const f=(k,v)=>gl.uniform1f(u[k],v),i=(k,v)=>gl.uniform1i(u[k],v),v2=(k,a)=>gl.uniform2fv(u[k],a),v3=(k,a)=>gl.uniform3fv(u[k],a),v4=(k,a)=>gl.uniform4fv(u[k],a);
    const[cy,sy,cx,sx,cz,sz]=[Math.cos(s.yaw),Math.sin(s.yaw),Math.cos(s.pitch),Math.sin(s.pitch),Math.cos(s.roll),Math.sin(s.roll)];
    const M=[cz*cy+sz*sx*sy,sz*cx,-cz*sy+sz*sx*cy,-sz*cy+cz*sx*sy,cz*cx,sz*sy+cz*sx*cy,cx*sy,-sx,cx*cy];
    gl.uniformMatrix3fv(u.uM,false,M);this.M=M;
    v2('uRes',s.res);v2('uC',s.c);f('uR',s.R);f('uT',s.t);f('uLen',s.len);f('uWet',s.wet);f('uSnow',s.snow);f('uStatic',s.stat);f('uWind',s.wind);f('uDroop',s.droop);f('uShellN',this.shells);
    v3('uSq',s.sq);v4('uTouch',s.touch);v2('uTV',s.tv);f('uDens',s.dens);f('uBlush',s.blush);f('uHot',s.hot);f('uFlash',s.flash);i('uMask',s.mask?1:0);
    v3('uRoot',s.root);v3('uTip',s.tip);v3('uRim',s.rim);v3('uSun',s.sun);v3('uAmb',s.amb);v3('uSunDir',s.sunDir);v3('uIris',s.iris);
    v4('uEye',[s.ex,s.ey,s.er,0]);v4('uMouth',s.mouth);v4('uMS',[s.smile,s.open,s.round,s.wobble]);v3('uNose',[0,s.ny,s.nr]);f('uText',+s.text||0);f('uBake',s.bake||0);
    gl.bindTexture(gl.TEXTURE_2D,this.tex);
    const B=this.body[s.shape];gl.bindVertexArray(B.a);i('uMode',0);
    gl.drawElementsInstanced(gl.TRIANGLES,B.n,gl.UNSIGNED_SHORT,0,1);
    gl.bindVertexArray(this.ball.a);const on=(x,y)=>at(x,y,Math.sqrt(Math.max(0,1-x*x-y*y)));
    i('uMode',1);v3('uLook',s.look);f('uPup',s.pup);
    for(const k of s.bake?[]:[-1,1]){const p=on(k*s.ex,s.ey),q=s.er*1.12*(k<0?s.el:s.erK);v3('uOff',[p[0],p[1],p[2]-q*.52]);v3('uScl',[q,q,q]);v4('uLid',[k<0?s.lidL:s.lidR,s.low,s.tilt*k,0]);gl.drawElements(gl.TRIANGLES,this.ball.n,gl.UNSIGNED_SHORT,0)}
    i('uMode',2);{const p=on(0,s.ny);v3('uOff',[p[0],p[1],p[2]+.02]);v3('uScl',[s.nr*1.25,s.nr*.86,s.nr*.8]);gl.drawElements(gl.TRIANGLES,this.ball.n,gl.UNSIGNED_SHORT,0)}
    gl.bindVertexArray(B.a);i('uMode',0);gl.drawElementsInstanced(gl.TRIANGLES,B.n,gl.UNSIGNED_SHORT,0,this.shells);
  }
}
