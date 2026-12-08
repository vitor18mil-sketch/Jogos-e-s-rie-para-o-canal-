from PIL import Image, ImageDraw
import numpy as np, random, os, subprocess, shutil
random.seed(3)
K=lambda n:Image.open(f'kid/{n}.png').convert('RGBA')
L=lambda p:Image.open(p).convert('RGBA')
esp=lambda im:im.transpose(Image.FLIP_LEFT_RIGHT)
def passo(im,lado):
    a=np.array(im).copy();h,w=a.shape[:2];mid=w//2
    cols=slice(0,mid) if lado=='e' else slice(mid,w);leg=a[27:h,cols].copy();a[27:h,cols]=0;a[27:h-1,cols]=leg[1:]
    oc=slice(mid+4,w) if lado=='e' else slice(0,mid-4);arm=a[16:23,oc].copy();a[16:24,oc]=0;a[17:24,oc]=arm
    return Image.fromarray(a)
A={}
f,c,l=K('frente'),K('costas'),K('lado')
A['frente']=[K('frente_andar'),f,esp(K('frente_andar')),f]
A['costas']=[K('costas_a'),c,K('costas_b'),c]
A['dir']=[K('lado_a'),l,K('lado_b'),l];A['esq']=[esp(x) for x in A['dir']]
cf,cc,cl,cla=K('caixa_frente'),K('caixa_costas'),K('caixa_lado'),K('caixa_lado_andar')
A['cx_frente']=[passo(cf,'e'),cf,passo(cf,'d'),cf];A['cx_costas']=[passo(cc,'e'),cc,passo(cc,'d'),cc]
A['cx_dir']=[cla,cl,cla,cl];A['cx_esq']=[esp(x) for x in A['cx_dir']]
VF,VC=K('vassoura_frente'),K('vassoura_costas');REPOR=K('repor')
# ---------- letreiro ----------
G={'M':['101','111','111','101','101'],'E':['111','100','110','100','111'],'R':['110','101','110','101','101'],'C':['011','100','100','100','011'],
'A':['010','101','111','101','101'],'D':['110','101','101','101','110'],'I':['111','010','010','010','111'],'N':['101','111','111','111','101'],
'H':['101','101','111','101','101'],'O':['010','101','101','101','010'],'S':['011','100','010','001','110'],'Q':['010','101','101','110','011'],'U':['101','101','101','101','111'],' ':['000']*5}
def escreve(img,txt,cx,y,cor):
    w=len(txt)*4-1;x=cx-w//2;d=img.load()
    for ch in txt:
        for j,row in enumerate(G[ch]):
            for i,b in enumerate(row):
                if b=='1': d[x+i,y+j]=cor
        x+=4
def letreiro(fach):
    a=np.array(fach);wh=(a[...,:3].min(-1)>200)&(a[...,3]>0);wh[a.shape[0]//4:]=False;ys,xs=np.where(wh)
    y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();cx=(x0+x1)//2;h=y1-y0+1
    top=y0+(h-11)//2
    escreve(fach,'MERCADINHO',cx,top,(46,92,60,255));escreve(fach,'DA ESQUINA',cx,top+6,(170,50,40,255))
FA=L('obj/fachada_aberta.png');letreiro(FA)
FN=L('obj/fachada_noite.png');letreiro(FN)
# escurece um pouco o letreiro da noite
# ---------- rua ----------
W,H=196,186
def rua():
    im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
    d.rectangle([0,0,W,100],fill=(92,140,62))
    for _ in range(260):
        x,y=random.randrange(W),random.randrange(100);d.point((x,y),fill=random.choice([(78,124,52),(110,160,72),(70,112,48)]))
    for _ in range(25):
        x,y=random.randrange(W),random.randrange(90);d.line([(x,y+3),(x+1,y),(x+2,y+3)],fill=(60,104,44))
    # muros vizinhos
    for x0,x1 in [(0,26),(172,W)]:
        d.rectangle([x0,52,x1,100],fill=(214,196,160));d.rectangle([x0,50,x1,53],fill=(150,130,100));d.line([(x0,100),(x1,100)],fill=(60,40,30))
        for _ in range(30): d.point((random.randint(x0,x1),random.randint(55,98)),fill=(196,178,140))
    # calçada
    d.rectangle([0,98,W,116],fill=(150,148,142))
    for x in range(0,W,22): d.line([(x,98),(x,116)],fill=(112,110,106))
    d.line([(0,107),(W,107)],fill=(120,118,112))
    d.rectangle([0,116,W,118],fill=(176,174,168));d.line([(0,119),(W,119)],fill=(60,58,60))
    # asfalto
    d.rectangle([0,120,W,160],fill=(70,70,78))
    for _ in range(500): d.point((random.randrange(W),random.randint(120,160)),fill=random.choice([(62,62,70),(80,80,88)]))
    for x in range(4,W,18): d.rectangle([x,139,x+9,140],fill=(222,190,70))
    d.line([(0,161),(W,161)],fill=(60,58,60));d.rectangle([0,162,W,164],fill=(176,174,168));d.rectangle([0,165,W,H],fill=(150,148,142))
    for x in range(11,W,22): d.line([(x,165),(x,H)],fill=(112,110,106))
    # poste
    d.rectangle([182,70,184,112],fill=(70,70,76));d.rectangle([176,68,185,70],fill=(70,70,76));d.rectangle([174,70,179,72],fill=(230,220,170))
    d.ellipse([178,110,190,114],fill=(0,0,0,60))
    return im
RUA=rua()
_fa=np.array(FA)[-7:-2];_px=_fa[_fa[...,3]>0][:,:3];_v,_c=np.unique(_px,axis=0,return_counts=True);_cor=tuple(int(v) for v in _v[_c.argmax()]);_lin=tuple(int(v*0.78) for v in _cor)
print('calçada',_cor)
_d=ImageDraw.Draw(RUA);_d.rectangle([0,98,W,116],fill=_cor)
for _x in range(0,W,20): _d.line([(_x,98),(_x,116)],fill=_lin)
_d.line([(0,108),(W,108)],fill=_lin)
FX,FY=29,8  # posição da fachada
def cena_rua(noite,flick=0):
    im=RUA.copy()
    if noite:
        a=np.array(im).astype(float);a[...,:3]*=np.array([.32,.36,.55]);im=Image.fromarray(a.clip(0,255).astype(np.uint8))
        im.alpha_composite(FN,(FX,FY+0))
        # luz da lâmpada e do poste (pixelada)
        gl=Image.new('RGBA',(W,H));g=ImageDraw.Draw(gl)
        for r,al in [(26,28),(18,34),(11,40)]:
            g.ellipse([FX+93-r,FY+28-r//2,FX+93+r,FY+28+r],fill=(255,210,120,int(al*(1+flick))))
            g.ellipse([176-r,72-r//3,176+r,110+r//3],fill=(255,220,140,int(al*.8*(1+flick))))
        im.alpha_composite(gl)
    else:
        im.alpha_composite(FA,(FX,FY))
    return im
# ---------- interior ----------
OX=10
IB=L('int_base.png')
PB=L('f7/prateleira_baixa.png');PBV=PB.copy();a=np.array(PBV);a[5:10,3:27,:3]=(143,52,9);a[5,3:27,:3]=(108,35,7);PBV=Image.fromarray(a)
CX=L('f7/caixa2.png');VA=L('f7/vassoura.png')
SUJ={(100,120):1.0,(60,140):1.0,(130,100):1.0,(30,96):1.0}
st={'vassoura':True,'caixa':True,'cheia':False}
def sombra(im,o,x,yb):
    d=ImageDraw.Draw(im);d.rectangle([OX+x+2,OX+yb-2,OX+x+o.width,OX+yb],fill=(60,20,40,70))
def cena_int():
    im=IB.copy()
    for (x,y),v in SUJ.items():
        if v>0:
            g=Image.new('RGBA',im.size);d=ImageDraw.Draw(g);al=int(150*v)
            d.rectangle([OX+x,OX+y,OX+x+4,OX+y+1],fill=(110,70,40,al));d.rectangle([OX+x+1,OX+y-1,OX+x+3,OX+y+2],fill=(110,70,40,al));d.point((OX+x+2,OX+y),fill=(80,50,30,al))
            im.alpha_composite(g)
    if st['vassoura']: im.alpha_composite(VA,(OX+36,OX+100-VA.height))
    if st['caixa']: sombra(im,CX,140,60);im.alpha_composite(CX,(OX+140,OX+60-CX.height))
    p=PB if st['cheia'] else PBV;sombra(im,p,110,86);im.alpha_composite(p,(OX+110,OX+86-p.height))
    return im
# ---------- gravação ----------
os.makedirs('vq',exist_ok=True);[os.remove('vq/'+x) for x in os.listdir('vq')]
N=[0];x=y=0.0;t=[0];modo=['rua'];noite=[False];fade=[1.0]
def grava(spr=None):
    base=cena_rua(noite[0],random.random()*.25) if modo[0]=='rua' else cena_int()
    if spr is not None:
        o=OX if modo[0]=='int' else 0
        sh=Image.new('RGBA',base.size);ImageDraw.Draw(sh).ellipse([o+x-6,o+y-2,o+x+6,o+y+1],fill=(40,20,30,80));base.alpha_composite(sh)
        base.alpha_composite(spr,(int(round(o+x-spr.width/2)),int(round(o+y-spr.height))))
    a=np.array(base.convert('RGB')).astype(float)*fade[0]
    Image.fromarray(a.astype(np.uint8)).resize((W*4,H*4),Image.NEAREST).save(f'vq/{N[0]:05d}.png');N[0]+=1
def anda(tx,ty,ani,vel=1.4):
    global x,y
    while abs(tx-x)>.01 or abs(ty-y)>.01:
        dx,dy=tx-x,ty-y;d=(dx*dx+dy*dy)**.5;s=min(vel,d);x+=dx/d*s;y+=dy/d*s;t[0]+=1;grava(A[ani][(t[0]//4)%4])
def para(spr,n):
    for _ in range(n): grava(spr)
def fadeout(spr,n=10):
    for i in range(n): fade[0]=1-(i+1)/n;grava(spr)
def fadein(spr,n=10):
    for i in range(n): fade[0]=(i+1)/n;grava(spr)
# 1) rua de dia
modo[0]='rua';x,y=210.0,110.0;fade[0]=0
fadein(None,12);anda(FX+92,110,'esq');para(A['costas'][1],8);anda(FX+92,96,'costas');fadeout(A['costas'][1],10)
# 2) dentro da loja
modo[0]='int';x,y=88.0,168.0;fadein(A['costas'][1],8)
anda(88,124,'costas');anda(40,124,'esq');anda(40,114,'costas');para(A['costas'][1],6);st['vassoura']=False;para(A['costas'][1],6)
anda(140,114,'dir');anda(140,104,'costas')
for i in range(30):
    SUJ[(130,100)]=max(0,1-i/22);grava(VF if (i//4)%2==0 else esp(VF))
para(A['frente'][1],4);anda(140,124,'frente');anda(96,124,'esq')
for i in range(30):
    SUJ[(100,120)]=max(0,1-i/22);grava(VC if (i//4)%2==0 else esp(VC))
anda(40,124,'esq');anda(40,114,'costas');para(A['costas'][1],5);st['vassoura']=True;para(A['costas'][1],5)
anda(148,114,'dir');anda(148,74,'costas');para(A['costas'][1],6);st['caixa']=False;para(A['cx_costas'][1],8)
anda(148,98,'cx_frente');anda(125,98,'cx_esq');para(A['cx_costas'][1],4);para(REPOR,16);st['cheia']=True;para(A['costas'][1],10)
anda(125,124,'frente');anda(88,124,'esq');anda(88,170,'frente');fade[0]=0;grava(None)
# 3) rua à noite
modo[0]='rua';noite[0]=True;x,y=FX+92,98.0;fadein(A['frente'][1],12)
anda(FX+92,110,'frente');anda(-20,110,'esq');para(None,30);fadeout(None,14)
print(N[0],'quadros')
subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','15','-i','vq/%05d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart','lojinha_completa.mp4'],check=True)
grava_foto=lambda: None
