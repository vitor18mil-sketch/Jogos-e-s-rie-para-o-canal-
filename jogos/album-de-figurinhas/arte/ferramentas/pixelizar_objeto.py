import sys
from PIL import Image
import numpy as np
from scipy import ndimage
O='/home/user/Jogos-e-s-rie-para-o-canal-/jogos/album-de-figurinhas/arte/originais/'
def pix(arq,F,saida,cores=48,escuro=.3):
    im=np.array(Image.open(O+arq).convert('RGB')).astype(np.float32)
    r,g,b=im[...,0],im[...,1],im[...,2]
    bg=(r>170)&(g<120)&(b>170)&(np.abs(r-b)<80)
    fg=ndimage.binary_opening(~bg,iterations=2)
    ys,xs=np.where(fg);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    c=im[y0:y1,x0:x1];m=fg[y0:y1,x0:x1].astype(np.float32)
    W,H=max(1,round((x1-x0)/F)),max(1,round((y1-y0)/F))
    num=np.stack([np.array(Image.fromarray(c[...,k]*m,'F').resize((W,H),Image.BOX)) for k in range(3)],-1)
    den=np.array(Image.fromarray(m,'F').resize((W,H),Image.BOX))[...,None]
    rgb=np.clip(num/np.maximum(den,1e-3),0,255).astype(np.uint8)
    a=den[...,0]>.45
    dk=((c.mean(-1)<55)&(m>0)).astype(np.float32);fd=np.array(Image.fromarray(dk,'F').resize((W,H),Image.BOX))
    q=np.array(Image.fromarray(rgb).quantize(cores,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')).astype(int)
    tint=(q[...,0]+q[...,2])/2-q[...,1];q[(tint>45)&(q[...,2]>q[...,1]+30)&a]=(30,20,24)
    q[(fd>escuro)&a]=(30,20,24)
    Image.fromarray(np.dstack([q,a*255]).astype(np.uint8),'RGBA').save(saida);print(saida,W,H)
pix('vassoura.png',52,'obj/vassoura.png',24)
pix('pa-de-lixo.png',100,'obj/pa.png',16)
pix('tapete.png',30,'obj/tapete.png',32,.45)
pix('fachada-aberta.png',12,'obj/fachada_aberta.png',64,.4)
pix('fachada-fechada-noite.png',12,'obj/fachada_noite.png',64,.85)
