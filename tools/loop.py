# The widget's little films: 12 pictures per weather (he sways, looks around and blinks), made with the app's own drawing.
# node scripts/build-home.mjs /home/claude/v2/site/index.html && WIDE=<site folder>/wide python3 tools/bake.py && python3 tools/loop.py <site folder>
import base64,io,os,sys,threading,http.server
from PIL import Image
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=sys.argv[1],**k)
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':600,'height':600});pg.on('pageerror',lambda e:print('ERR',e))
    pg.add_init_script('window.__manual=true;window.__keep=true');pg.goto(f'http://127.0.0.1:{sv.server_port}/');pg.wait_for_timeout(500);tot=0;pg.evaluate('BOX.face=[[-1.66,-1.52],[1.66,1.74]]')
    for l in('face','sky'):
        for k in('clear','cloud','rain','snow','heat','smog','storm','night'):
            n=('f_' if l=='face' else 's_')+k
            pg.evaluate("([l,k])=>{demo(l,k==='night'?'clear':k);if(k==='night')setHour(17);const n=pic1(S.look,here().kind,dark(here())),d=l==='face'?'wide':'fur';for(const x in badal.tex)delete badal.tex[x];badal.cur=null;window.fur(n,`${d}/${n}.webp`,`${d}/${n}.map.webp`)}",[l,k]);pg.wait_for_function("n=>badal.tex[n]",arg=n)
            fr=pg.evaluate('''()=>{const N=600,F=S.look==='face',D=Puppet.prototype.draw,c=$('#gl');for(const n in cur)delete cur[n];nextFlash=1e9;badal.txt=null;badal.setText('');let st;badal.draw=s=>{st=s};let z=time;for(let i=0;i<60;i++){z+=.05;frame(z)}flash=0;delete badal.draw;c.width=c.height=N;const out=[];
              for(let i=0;i<12;i++){const a=i/12*2*Math.PI,x=Math.sin(a);const shut=i===8?1:i===9?.55:0,L=v=>v+(-1.05-v)*shut;D.call(badal,{...st,dt:1,snap:true,text:false,res:[N,N],c:[N/2,N*((F?.545:.515)-.006*Math.sin(a*2))],R:N*(F?.325:.262),yaw:x*.20,pitch:-.03+Math.cos(a)*.05,roll:x*.045,sq:[1-.010*Math.cos(a),1+.014*Math.cos(a),1],look:[Math.sin(a+.5)*.48,Math.cos(a)*.16,.8],lidL:L(cur.lid),low:cur.low+(-.2-cur.low)*shut*.6,t:a*2,wind:Math.min(.25,st.wind),touch:[0,0,0],flash:0});out.push(c.toDataURL())}return out}''')
            for i,x in enumerate(fr):
                f=f'assets/v2/loop/{n}_{i:02d}.webp';Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGBA').resize((330,330),Image.LANCZOS).save(f,quality=68,alpha_quality=70,method=6);tot+=os.path.getsize(f)
    print('KB',tot//1024)
