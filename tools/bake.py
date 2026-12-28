# Makes the sharp pictures the phone uses (v2/fur/*.webp) with the full fur renderer.
# node scripts/build-home.mjs /tmp/studio.html studio && python3 tools/bake.py [name ...]
# WIDE=<folder> makes the big face with its whole round outline, for the widget.
import base64,io,os,sys
from PIL import Image
from playwright.sync_api import sync_playwright
OUT=os.environ.get('WIDE') or 'v2/fur';WIDE='WIDE' in os.environ;os.makedirs(OUT,exist_ok=True);only=sys.argv[1:]
K=['clear','cloud','rain','snow','heat','smog','storm','night']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1024,'height':1400});pg.set_default_timeout(120000);pg.on('pageerror',lambda e:print('ERR',e))
    pg.add_init_script('window.__manual=true;window.__keep=true;window.__app=1;window.__studio=1');pg.goto('file:///tmp/studio.html');pg.wait_for_timeout(500)
    if WIDE:pg.evaluate('BOX.face=[[-1.66,-1.52],[1.66,1.74]]')
    for look in(('face',) if WIDE else ('face','sky')):
        for k in K:
            n=('f_' if look=='face' else 's_')+k
            if only and n not in only:continue
            r=pg.evaluate('''([l,k])=>{demo(l,k==='night'?'clear':k);if(k==='night')setHour(17);for(const n in cur)delete cur[n];const X=BOX[l],w=1024,h=Math.round(w*(X[1][1]-X[0][1])/(X[1][0]-X[0][0])),R=w/(X[1][0]-X[0][0]);
              badal.shells=60;const c=$('#gl');window.geo=(g=>()=>({...g,cx:-X[0][0]*R,cy:X[1][1]*R,R}))(geo0(l));let z=time;nextFlash=1e9;const D=Badal.prototype.draw;badal.draw=()=>{};for(let i=0;i<90;i++){z+=.05;frame(z)}flash=0;blink=0;nextBlink=1e9;
              const out=[];let st;badal.draw=s=>{st=s};frame(z+.02);const T=w/1024;for(const bake of[1,2]){c.width=w*T;c.height=h*T;D.call(badal,{...st,res:[w,h],c:[-X[0][0]*R,X[1][1]*R],R,yaw:0,pitch:0,roll:0,sq:[1,1,1],touch:[0,0,0,0],text:false,flash:0,t:3,dens:l==='face'?62:46,bake});out.push(c.toDataURL())}
              return[...out,JSON.stringify({mouth:st.mouth})]}''',[look,k])
            a,m=[Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGBA') for x in r[:2]]
            a.save(OUT+f'/{n}.webp',quality=80,alpha_quality=80,method=6);m.resize((m.width//2,m.height//2),Image.LANCZOS).save(OUT+f'/{n}.map.webp',quality=84,alpha_quality=80,method=6)
            print(n,a.size,os.path.getsize(OUT+f'/{n}.webp')//1024,os.path.getsize(OUT+f'/{n}.map.webp')//1024,flush=True)
