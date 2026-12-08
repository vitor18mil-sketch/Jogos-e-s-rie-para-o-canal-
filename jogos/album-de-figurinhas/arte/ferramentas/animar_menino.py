from PIL import Image
import numpy as np
K=lambda n:Image.open(f'kid/{n}.png').convert('RGBA')
def passo(im,lado):
    """Gera um passo de frente/costas: encurta uma perna (pé levantado) e balança a mão oposta."""
    a=np.array(im).copy();h,w=a.shape[:2];mid=w//2
    cols=slice(0,mid) if lado=='e' else slice(mid,w)
    leg=a[27:h,cols].copy()
    a[27:h,cols]=0
    a[27:h-1,cols]=leg[1:]          # sobe a perna 1px (pé levantado)
    # mão oposta desce 1px
    oc=slice(mid+4,w) if lado=='e' else slice(0,mid-4)
    arm=a[16:23,oc].copy();a[16:24,oc]=0;a[17:24,oc]=arm
    return Image.fromarray(a)
def desce(im,d=1):
    a=np.array(im);b=np.zeros_like(a);b[d:]=a[:-d];return Image.fromarray(b)
espelha=lambda im:im.transpose(Image.FLIP_LEFT_RIGHT)
A={}
f,c,l,la=K('frente'),K('costas'),K('lado'),K('lado_andar')
A['frente']=[passo(f,'e'),f,passo(f,'d'),f]
A['costas']=[K('costas_a'),c,K('costas_b'),c]
A['dir']=[la,l,la,l];A['esq']=[espelha(x) for x in A['dir']]
cf,cc,cl,cla=K('caixa_frente'),K('caixa_costas'),K('caixa_lado'),K('caixa_lado_andar')
A['cx_frente']=[passo(cf,'e'),cf,passo(cf,'d'),cf]
A['cx_costas']=[passo(cc,'e'),cc,passo(cc,'d'),cc]
A['cx_dir']=[cla,cl,cla,cl];A['cx_esq']=[espelha(x) for x in A['cx_dir']]
vf=K('vassoura_frente');A['varrer']=[vf,espelha(vf)]
# folha de quadros
S=6;rows=list(A.items());W=max(sum(i.width*S+6 for i in fr) for _,fr in rows)+12
sh=Image.new('RGBA',(W,len(rows)*(33*S+8)+8),(55,45,62,255))
for r,(n,fr) in enumerate(rows):
    x=6
    for im in fr: sh.alpha_composite(im.resize((im.width*S,im.height*S),Image.NEAREST),(x,8+r*(33*S+8)));x+=im.width*S+6
sh.save('menino_quadros.png')
# ---------- animação na lojinha ----------
bg=Image.open('fundo.png').convert('RGBA');OX=10
limpo=bg.copy()
reg=bg.crop((OX+98+16,OX+117,OX+108+16,OX+125));limpo.paste(reg,(OX+98,OX+117))
frames=[];x,y=98.0,168.0;t=0
def quadro(img,sujo=True):
    base=(bg if sujo else limpo).copy()
    base.alpha_composite(img,(int(round(OX+x-img.width/2)),int(round(OX+y-img.height))))
    frames.append(base.resize((base.width*4,base.height*4),Image.NEAREST).convert('RGB'))
def anda(tx,ty,ani,vel=1.0):
    global x,y,t
    while abs(tx-x)>0.01 or abs(ty-y)>0.01:
        dx,dy=tx-x,ty-y;d=(dx*dx+dy*dy)**.5;st=min(vel,d);x+=dx/d*st;y+=dy/d*st;t+=1
        quadro(A[ani][(t//4)%4])
def para(img,n,sujo=True):
    for _ in range(n): quadro(img,sujo)
anda(98,100,'costas');anda(128,100,'dir');anda(128,72,'costas')
para(A['costas'][1],8);para(A['cx_costas'][1],6)
anda(128,96,'cx_frente');anda(124,96,'cx_esq');para(A['cx_costas'][1],10);para(A['costas'][1],6)
anda(124,126,'frente');anda(106,126,'esq')
for i in range(16): para(A['varrer'][(i//3)%2],1,sujo=i<10)
para(A['frente'][1],14,sujo=False)
frames[0].save('menino_lojinha.gif',save_all=True,append_images=frames[1:],duration=60,loop=0,optimize=True)
print(len(frames),'quadros')
