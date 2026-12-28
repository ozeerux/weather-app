# Cuts the six markhor pictures into movable parts (assets/rig). Needs torch 2.6, opencv and the big-lama.pt fill model next to it.
# The folders below are from the machine that made them: change SRC and OUT first.
import cv2,numpy as np,torch,json,os,sys
SRC='/home/claude/weather-app/assets/kid/';OUT='/home/claude/rig/parts/';os.makedirs(OUT,exist_ok=True)
H,W=968,760
net=torch.jit.load('lama.pt',map_location='cpu').eval();torch.set_num_threads(2)
def fill(bgr,mask):
    m=(mask>0).astype(np.uint8)
    ph,pw=(8-H%8)%8,(8-W%8)%8
    I=np.pad(bgr[...,::-1],((0,ph),(0,pw),(0,0)),mode='reflect').astype(np.float32)/255;M=np.pad(m,((0,ph),(0,pw)),mode='reflect').astype(np.float32)
    with torch.no_grad(): o=net(torch.from_numpy(I.copy()).permute(2,0,1)[None],torch.from_numpy(M)[None,None])[0].permute(1,2,0).numpy()[:H,:W]
    o=(o.clip(0,1)*255)[...,::-1];return np.where(m[...,None]>0,o,bgr).astype(np.uint8)
def poly(*p): m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA);return m
def ell(x,y,rx,ry): m=np.zeros((H,W),np.uint8);cv2.ellipse(m,(int(x),int(y)),(int(rx),int(ry)),0,0,360,255,-1,cv2.LINE_AA);return m
soft=lambda m,s=1.2:cv2.GaussianBlur(m,(0,0),s)
def dil(m,k): return cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*k+1,)*2))
def ero(m,k): return cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*k+1,)*2))
def biggest(m):
    n,l,s,_=cv2.connectedComponentsWithStats((m>127).astype(np.uint8));k=1+np.argmax(s[1:,4]);r=((l==k)*255).astype(np.uint8)
    return cv2.min(cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((7,7))),255*np.ones_like(m))
YY,XX=np.mgrid[:H,:W]
def load(m):
    im=cv2.imread(SRC+m+'.webp',cv2.IMREAD_UNCHANGED);c,a=im[...,:3].copy(),im[...,3].copy()
    f=c.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2]
    keep=np.zeros((H,W),bool)
    if m=='heat': keep=poly((180,560),(320,545),(320,760),(225,760),(180,640))>0
    # green studio light left on his fur: pull green under red
    bad=(g>r*.9)&(b<g*.86)&~keep&(r<215);tan=np.where(bad,r*.86,g);c[...,1]=np.where(bad,tan,g);c[...,0]=np.where(bad,np.maximum(b,r*.62),b)
    L,R=((244,348),(390,493)) if m=='rain' else ((259,339),(399,473))
    foot=(YY>930)&~(((XX>L[0])&(XX<L[1]))|((XX>R[0])&(XX<R[1])));foot&=~((m=='storm')&(XX>450)&(YY<935));a[foot]=0
    if m=='pleasant': a[(poly((205,478),(250,512),(246,535),(236,532))>0)]=0
    return c,a
IM={m:load(m) for m in['pleasant','rain','heat','smog','cold','storm']}
def lab(c): return cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(np.float32)
def notred(c,t=147): return ((lab(c)[...,1]<t)*255).astype(np.uint8)
man={}
def put(m,name,c,a,pivot=None):
    a=a.astype(np.uint8).copy();n_,l_,st_,_c=cv2.connectedComponentsWithStats((a>20).astype(np.uint8))
    for i_ in range(1,n_):
        if st_[i_,4]<(1500 if name=='body' else 160): a[l_==i_]=0
    a[a<14]=0
    ys,xs=np.where(a>6);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    cv2.imwrite(f'{OUT}{m}-{name}.webp',np.dstack([c,a])[y0:y1,x0:x1],[cv2.IMWRITE_WEBP_QUALITY,88])
    man.setdefault(m,{})[name]=dict(r=[int(x0),int(y0),int(x1-x0),int(y1-y0)],**({'p':pivot} if pivot else {}))
BG=np.array([170,150,125],np.uint8)
def comp(c,a): al=a[...,None]/255.;return (c*al+BG*(1-al)).astype(np.uint8)
EARL=poly((219,300),(219,390),(205,428),(202,440),(80,456),(70,280),(200,283));EARR=poly((515,300),(515,390),(531,428),(536,440),(660,456),(665,280),(530,283))
ARM_R=poly((405,705),(437,672),(470,655),(520,652),(540,675),(533,706),(508,733),(472,745),(457,762),(428,754),(410,737))
ARM={
 'pleasant':dict(armL=(poly((40,385),(58,346),(112,340),(122,360),(262,562),(256,582),(287,620),(348,706),(345,727),(325,746),(296,741),(243,692),(215,712),(184,698),(181,662),(203,628),(222,612),(196,602),(184,596)),[200,672]),armR=(ARM_R,[524,676])),
 'rain':dict(armR=(ARM_R,[524,676])),
 'smog':dict(armL=(poly((196,692),(203,664),(258,624),(295,610),(338,616),(343,646),(333,682),(302,692),(285,708),(245,718),(212,713)),[212,686]),armR=(poly((396,622),(410,612),(441,616),(482,640),(522,668),(533,700),(517,717),(470,714),(430,692),(405,684),(396,657)),[522,688])),
 'heat':dict(armL=(poly((186,600),(193,573),(222,563),(252,573),(260,597),(289,590),(294,551),(309,555),(304,594),(317,600),(309,747),(290,752),(250,752),(231,742),(231,720),(212,720),(178,702),(170,680),(183,650),(203,636),(190,618)),[196,652]),armR=(poly((478,545),(508,556),(537,615),(550,690),(556,752),(543,776),(543,802),(525,811),(497,803),(492,776),(485,752),(487,700),(474,640),(466,592),(469,560)),[492,580])),
 'cold':dict(cup=(poly((196,692),(203,668),(228,652),(285,652),(306,664),(304,640),(314,626),(345,620),(400,620),(426,628),(431,642),(424,660),(450,652),(502,652),(533,675),(531,706),(500,728),(450,731),(415,727),(405,742),(390,750),(340,748),(320,728),(290,728),(255,733),(213,717)),[368,740])),
 'storm':dict(armL=(poly((196,692),(200,662),(220,637),(262,632),(287,642),(308,664),(306,692),(286,703),(262,714),(222,711)),[212,682])),
}
CUP=cv2.max(ell(367,641,61,17),poly((306,642),(430,642),(424,662),(411,728),(395,744),(370,749),(340,745),(323,730),(312,665)))
def headmask(m,c,a):
    lo=poly((190,440),(192,500),(225,527),(250,530),(290,548),(318,556),(316,580),(338,602),(360,609),(396,590),(417,563),(424,547),(452,542),(482,532),(506,517),(538,490),(538,440))
    if m=='heat': lo=poly((190,440),(198,503),(232,515),(262,536),(305,548),(318,560),(333,592),(355,609),(386,602),(406,577),(414,552),(440,547),(482,532),(516,506),(536,480),(538,440))
    if m!='heat':
        muz=ell(370,488,82,70) if m!='smog' else ell(362,480,125,76)
        red=(lab(c)[...,1]>149)&(YY>492)&(muz==0);lo[red]=0
        gold=(YY>560)&((XX<322)|(XX>418));lo[gold]=0
        if m=='rain': lo[(YY>520)&(XX>270)&(XX<298)]=0
        if m=='cold': lo[(YY>545)&(XX>402)]=0
        lo=biggest(lo)
    up=(((YY<=470))*255).astype(np.uint8);h=cv2.max(up,lo)
    if m!='rain':
        h=cv2.subtract(h,cv2.max(EARL,EARR))
        if m=='pleasant': h[(XX<205)&(YY<470)&(YY>300)]=0; h[poly((40,340),(130,340),(262,560),(180,600),(40,400))>0]=0
        if m=='storm': h[(XX>528)&(YY>430)]=0
    return cv2.min(soft(h,1.3),a)
def eyeopen(c):
    c=c.astype(np.float32)
    for x,y in((282,403),(453,403)):
        rx,ry=30.5,32.5;d=np.sqrt(((XX-x)/rx)**2+((YY-y)/ry)**2);al=np.clip((1-d)*14,0,1)
        sh=1-.42*np.clip((d-.62)/.38,0,1)**1.6-.20*np.clip((y-8-YY)/24,0,1)
        c=c*(1-al[...,None])+np.array([214,224,230])*sh[...,None].clip(0,1)*al[...,None]
    return c.clip(0,255).astype(np.uint8)
def patch(src,dst,mask,name,m):
    # move another mood's artwork here, matched to this mood's light around the edge
    s,d=IM[src][0].astype(np.float32),IM[dst][0].astype(np.float32);out=np.zeros((H,W,3),np.float32);tot=np.zeros((H,W),np.uint8)
    n,l=cv2.connectedComponents((mask>20).astype(np.uint8))
    for i in range(1,n):
        reg=(l==i);ring=reg&(mask<150);df=np.median(d[ring]-s[ring],axis=0)
        out[reg]=(s+df)[reg]
    put(m,name,out.clip(0,255).astype(np.uint8),cv2.min(mask,IM[dst][1]))
EYES=soft(cv2.max(ell(283,403,41,45),ell(452,403,41,45)),3.5)
earA=cv2.min(EARL,IM["cold"][1])
only=sys.argv[1:] or list(IM)
for m in only:
    c,a=IM[m];nr=notred(c)
    hm=headmask(m,c,a)
    # ---- arms and things he holds
    rem=np.zeros((H,W),np.uint8);arms={}
    for n,(p,pv) in ARM[m].items() if m in ARM else []:
        k=p.copy()
        if m not in('heat',):
            k=cv2.min(p,nr)
            if n=='cup': k[(YY<655)&(XX>290)&(XX<445)]=0;k=cv2.max(k,CUP)
            k=biggest(k)
        k=cv2.min(soft(ero(k,1),1.0),a);arms[n]=(k,pv);rem=cv2.max(rem,k)
    if m=='storm':
        L=poly((447,746),(456,728),(476,722),(482,700),(492,692),(530,692),(541,705),(541,722),(566,732),(570,752),(574,850),(556,874),(563,905),(541,918),(468,918),(453,905),(462,872),(443,862),(440,828),(450,765))
        la=lab(c);glob=ell(507,815,47,50);inner=cv2.max(poly((466,752),(482,740),(480,770),(466,800),(462,855),(470,862),(458,840)),poly((536,745),(556,752),(562,848),(545,858),(553,810),(545,775)))
        k=L.copy();k[((la[...,1]>146)|(la[...,2]>172))&(glob==0)&(inner>0)]=0;k[(la[...,1]>150)&(glob==0)&(YY<880)]=0
        lan=cv2.min(biggest(k),a);cl=c.copy()
        for pts in([(459,742),(456,718),(461,694),(470,676),(481,664)],[(563,742),(561,716),(555,694),(547,677),(537,664)]):
            P=np.array(pts,np.float32);t=np.linspace(0,1,40);q=np.stack([np.polyval(np.polyfit(np.linspace(0,1,5),P[:,i],4),t) for i in(0,1)],1)
            w=np.zeros((H,W),np.uint8);cv2.polylines(w,[(q*16).astype(np.int32)],False,255,4,cv2.LINE_AA,4);cl[w>0]=(56,66,78);lan=cv2.max(lan,w)
        put(m,'lantern',cl,soft(lan,.7),[508,656])
        wire=cv2.max(poly((452,745),(454,700),(474,662),(487,655),(489,668),(474,690),(468,740)),poly((536,655),(556,684),(560,705),(574,742),(552,745),(548,700)));hoof=ell(509,654,30,28);wire[(hoof>0)|(la[...,1]>147)]=0
        lanrem=dil(cv2.max(lan,wire),6);lanrem[(hoof>0)|((YY<690)&(XX>478)&(XX<545))]=0;rem=cv2.max(rem,lanrem)
        T=poly((520,520),(560,505),(610,478),(690,420),(760,430),(760,625),(620,632),(560,628),(520,612));tail=cv2.min(T,a)
        ta=tail.astype(np.float32)*np.clip((XX-522)/26,0,1);put(m,'tail',c,ta.astype(np.uint8),[520,574])
    # ---- legs
    base=comp(c,a);yel=(c[...,0]<c[...,2]*.47)&(c[...,2]>95)&(YY>800)&(YY<892)&(m!='heat')
    yel=dil((yel*255).astype(np.uint8),1)
    for n,x0,x1,pv in(('legL',250,350,[300,838]),('legR',384,484,[436,838])):
        if m=='rain': x0,x1=(244,350) if n=='legL' else(384,494)
        reg=(XX>=x0)&(XX<x1);low=reg&(YY>=857)
        k=np.where(low,a,0).astype(np.uint8)
        top=poly((x0+14,790),(x1-12,790),(x1-8,866),(x0+12,866)) if m!='rain' else poly((262,790),(338,790),(341,884),(268,884)) if n=='legL' else poly((394,790),(468,790),(464,884),(392,884))
        hid=((yel>0)&reg&(YY>=855))|((top>0)&(YY<864))|(rem>40)&reg&(YY>800)
        k=cv2.max(k,cv2.min(top,(hid*255).astype(np.uint8)));k[(hid)&(top>0)]=255
        if m=='storm' and n=='legR': k=cv2.max(k,cv2.min(poly((398,790),(470,790),(470,925),(400,925)),255*np.ones_like(k)));k[(XX>471)]=0;hid|=(lanrem>0)&(XX<472)&(YY>800)
        b2=base.copy();b2[(YY<800)]=(95,130,165)
        put(m,n,fill(b2,dil((hid*255).astype(np.uint8),2)),soft(k,.8),pv)
    # ---- body: everything else, with what was hidden painted in
    ba=a.copy()
    legzone=((XX>=250)&(XX<350)|(XX>=384)&(XX<484)) if m!='rain' else ((XX>=240)&(XX<352)|(XX>=380)&(XX<496))
    if m=='heat': ba=(ba*np.where(legzone,np.clip((880-YY)/16,0,1),1)).astype(np.uint8);ba[YY>884]=0
    else: z=legzone&(YY>=846);fr=np.where((yel>0)&(YY<890),a,0).astype(np.uint8);t=np.clip((YY-856)/8,0,1);ba=np.where(z,np.maximum(soft(fr,.7),a*(1-t)),ba).astype(np.uint8);ba[YY>892]=0
    collar=poly((232,505),(262,492),(370,484),(480,492),(504,508),(520,560),(500,620),(230,620),(222,560)) if m!='heat' else poly((262,520),(300,500),(370,492),(440,500),(476,520),(480,620),(256,620))
    if m=='cold': collar=poly((214,500),(255,488),(370,482),(486,488),(518,500),(522,630),(212,630))
    # silhouette under the arms: keep a slightly slimmer torso there
    under=dil(rem,3)
    if m=='heat': torso=poly((262,530),(476,530),(486,600),(494,690),(500,800),(238,800),(236,700),(222,640),(216,600))
    else: torso=poly((235,520),(505,520),(530,580),(548,640),(546,676),(520,712),(510,730),(530,800),(205,800),(222,730),(212,708),(188,676),(186,640),(205,580))
    hm2=dil(hm,3);own=np.where((YY>612)&(YY<760)&(m not in('heat','storm')),a,0) if m!='storm' else np.where((XX<330)&(YY>620),a,0)
    ex=np.where(under>30,np.maximum(torso,own),0).astype(np.uint8)
    vis=np.where(under>30,0,ba);
    vis[(hm2>30)]=0
    if m=='pleasant': vis[(XX<172)]=0; vis[(XX<240)&(YY<520)]=0
    ba2=cv2.max(vis,cv2.max(ex,np.where((hm2>30),collar,0).astype(np.uint8)))
    ba2[YY<484]=0
    if m=='storm':
        keep=(XX>545);ba2[keep&(YY<632)]=0
        ba2=np.where((lanrem>30)&(YY>=700),np.where((XX<532+(YY-800)*.25)&(YY<835),255,0),ba2).astype(np.uint8)
    b2=base.copy();b2[YY<484]=(38,22,120) if m!='heat' else (92,128,170)
    hole=((under>30)|(hm2>30)&(YY>=478)).astype(np.uint8)*255
    # arms cast a dark shadow on the cloth: repaint a wider patch so it does not stay behind when they move
    if m!='heat' : hole=cv2.max(hole,np.where((dil(rem,13)>30)&(ba2>200)&(YY<800),255,0).astype(np.uint8))
    if m=='cold': hole=cv2.max(hole,poly((345,626),(362,590),(395,560),(410,540),(432,555),(438,585),(418,628)))
    # tell the filler that the surroundings are cloth or fur, not sky
    b2[(ba2<40)&(hole==0)&(YY>520)&(YY<800)]=b2[(ba2<40)&(hole==0)&(YY>520)&(YY<800)]
    bc=fill(b2,hole);put(m,'body',bc,ba2,[368,850])
    for n,(k,pv) in arms.items():
        cc=c
        if m=='pleasant' and n=='armL':

            cc=fill(base,cv2.min(dil(earA,3),p0:=poly((40,340),(240,340),(240,470),(40,470))));k=np.where((earA>20)&(poly((48,384),(62,350),(112,346),(122,354),(172,425),(150,470),(100,470))>0),255,k).astype(np.uint8)
        put(m,n,cc,k,pv)
    # ---- head
    hc=c.copy()
    if m=='pleasant':
        # the bat hid this cheek: borrow it from the cold picture
        z=soft(poly((150,440),(250,440),(268,545),(150,545)),5)/255.;cc_,ca_=IM['rain'];zz=((XX<262)&(YY>438)&(YY<545));ch=headmask('rain',cc_,ca_);zz2=((XX<240)&(YY>388)&(YY<=438));ch=np.where(zz2,headmask('cold',*IM['cold']),ch);cc_=np.where(zz2[...,None],IM['cold'][0],cc_);z=np.where(zz2&(XX<218),1,z);zz|=zz2
        hc=(hc*(1-z[...,None])+cc_*z[...,None]).astype(np.uint8);hm=np.where(zz,ch,hm).astype(np.uint8)
    if m in('pleasant','smog','cold','storm'): hc=eyeopen(hc)
    put(m,'head',hc,hm,[368,528])
    if m!='rain':
        ec,ea=(IM['cold'] if m=='pleasant' else (c,a))
        put(m,'earL',ec,cv2.min(soft(cv2.max(EARL,poly((205,298),(272,306),(272,392),(205,392))),1),ea),[232,348])
        put(m,'earR',c,cv2.min(soft(cv2.max(EARR,poly((529,298),(462,306),(462,392),(529,392))),1),a),[502,348])
    if m!='heat' and m!='rain': patch('heat',m,EYES,'half',m)
    if m!='rain': patch('rain',m,EYES,'shut',m)
    else: patch('pleasant',m,EYES,'wide',m)
    if m in('pleasant','rain','cold','heat'): patch('storm',m,soft(ell(370,496,73 if m!='heat' else 68,56 if m!='heat' else 60),3),'talk',m)
    if m=='storm': patch('cold',m,soft(ell(370,496,64,46),3),'talk',m)
    print(m,{k:v['r'] for k,v in man[m].items()},flush=True)
# iris: one clean disc, taken from the storm picture
c=IM['storm'][0];x,y,r=448,404,23
al=soft(ell(x,y,r-1,r-1),.8);put('all','iris',c,al)
json.dump(man,open(f'{OUT}man{"-".join(sys.argv[1:])}.json','w'))
