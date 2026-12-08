from PIL import Image
import numpy as np, os, json
from scipy import ndimage
O='/home/user/Jogos-e-s-rie-para-o-canal-/jogos/album-de-figurinhas/arte/originais/'
H=33
SEL={ # nome: (arquivo, índice)
 'frente':('menino-poses-1.jpg',0),'costas':('menino-vassoura.jpg',1),'lado':('menino-poses-1.jpg',2),
 'costas_a':('menino-andar.jpg',2),'costas_b':('menino-andar.jpg',3),'lado_andar':('menino-andar.jpg',5),
 'caixa_frente':('menino-caixa.jpg',3),'caixa_costas':('menino-caixa.jpg',0),'caixa_lado':('menino-caixa.jpg',1),'caixa_lado_andar':('menino-caixa.jpg',7),
 'vassoura_frente':('menino-vassoura.jpg',7),'vassoura_lado':('menino-vassoura.jpg',9),
}
cache={}
def comps(f):
    if f in cache: return cache[f]
    im=np.array(Image.open(O+f).convert('RGB')).astype(np.float32)
    r,g,b=im[...,0],im[...,1],im[...,2]
    bg=(r>170)&(g<120)&(b>170)&(np.abs(r-b)<80)
    fg=ndimage.binary_opening(~bg,iterations=2)
    fgc=ndimage.binary_closing(fg,iterations=3)
    lab,n=ndimage.label(fgc);out=[]
    for s in ndimage.find_objects(lab):
        h=s[0].stop-s[0].start;w=s[1].stop-s[1].start
        if h*w<3000: continue
        out.append(s)
    out.sort(key=lambda s:(s[0].start//150,s[1].start))
    cache[f]=(im,fg,out);return cache[f]
os.makedirs('kid',exist_ok=True)
raw={}
for n,(f,i) in SEL.items():
    im,fg,out=comps(f);s=out[i]
    c=im[s];m=fg[s].astype(np.float32)
    F=(s[0].stop-s[0].start)/H
    W,Hh=max(1,round(c.shape[1]/F)),H
    num=np.stack([np.array(Image.fromarray(c[...,k]*m,'F').resize((W,Hh),Image.BOX)) for k in range(3)],-1)
    den=np.array(Image.fromarray(m,'F').resize((W,Hh),Image.BOX))[...,None]
    rgb=np.clip(num/np.maximum(den,1e-3),0,255)
    a=(den[...,0]>.45)
    lum=c.mean(-1);dk=((lum<60)&(m>0)).astype(np.float32)
    fd=np.array(Image.fromarray(dk,'F').resize((W,Hh),Image.BOX))
    raw[n]=(rgb,a,fd)
# paleta comum
allpx=np.concatenate([rgb[a] for rgb,a,_ in raw.values()]).astype(np.uint8)
pal=Image.fromarray(allpx.reshape(1,-1,3)).quantize(colors=24,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
info={}
for n,(rgb,a,fd) in raw.items():
    q=np.array(Image.fromarray(rgb.astype(np.uint8)).quantize(palette=pal,dither=Image.Dither.NONE).convert('RGB')).astype(int)
    tint=(q[...,0]+q[...,2])/2-q[...,1];fr=(tint>45)&(q[...,2]>q[...,1]+30)
    q[fr&a]=(30,20,24)
    lum=q.mean(-1);q[(lum<48)&a]=(30,20,24)
    q[(fd>0.3)&a]=(30,20,24)
    # contorno escuro de 1px onde falta (borda do alfa)
    if n=='vassoura_frente':
        sk=tuple(q[10,15])
        q[9,16]=sk
        for yy in (8,9):
            for xx in (14,18): q[yy,xx]=(30,20,24)
    o=np.dstack([q,a*255]).astype(np.uint8)
    img=Image.fromarray(o,'RGBA');img.save(f'kid/{n}.png');info[n]=img.size
json.dump(info,open('kid/tam.json','w'));print(info)
