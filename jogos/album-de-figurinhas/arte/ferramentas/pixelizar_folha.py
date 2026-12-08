import sys,os,json
from PIL import Image
import numpy as np
from scipy import ndimage
src=sys.argv[1];F=float(sys.argv[2]);outd=sys.argv[3];os.makedirs(outd,exist_ok=True)
NOMES={0:'sala',1:'ventilador',2:'grade',3:'quadro',4:'parede_poster',5:'parede_planta',6:'porta_enrolar',7:'prateleira',8:'geladeira',9:'balcao',10:'prateleira_baixa',11:'fruteira',12:'banquinho',13:'pote1',14:'pote2',15:'pote3',16:'planta',17:'piso_grande',18:'piso',19:'parede',20:'quadro2',21:'saco_branco',22:'saco_azul',23:'saco_vermelho',24:'caixa1',25:'caixa2',26:'caixa3',27:'rodape1',28:'rodape2',29:'caixa4'}
BOX=[(20,37,648,601),(20,769,175,116),(52,1012,70,72),(48,1119,147,98),(168,731,143,281),(168,924,148,258),(217,1124,163,224),(469,735,341,303),(469,1115,165,290),(644,30,294,198),(686,350,205,160),(667,586,114,269),(834,743,92,99),(801,886,72,116),(801,975,72,116),(801,1063,72,116),(794,1169,114,139),(916,45,292,263),(976,368,121,132),(972,506,134,122),(972,691,93,132),(994,827,92,101),(996,920,82,97),(996,1006,90,97),(976,1124,55,86),(976,1196,84,86),(1069,1124,60,87),(1112,519,121,55),(1120,684,122,47),(1085,1204,66,74)]
im=np.array(Image.open(src).convert('RGB')).astype(np.float32)
r,g,b=im[...,0],im[...,1],im[...,2]
bg=(r>170)&(g<110)&(b>170)&(np.abs(r-b)<70)
fg=ndimage.binary_opening(~bg,iterations=1)
# paleta global a partir dos pixels do primeiro plano
samp=im[fg][::7].astype(np.uint8)
pal_img=Image.fromarray(samp.reshape(1,-1,3)).quantize(colors=96,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
info={}
for k,(y,x,w,h) in enumerate(BOX):
    pad=2;y0,x0=max(0,y-pad),max(0,x-pad);y1,x1=y+h+pad,x+w+pad
    c=im[y0:y1,x0:x1];m=fg[y0:y1,x0:x1].astype(np.float32)
    W,H=max(1,round((x1-x0)/F)),max(1,round((y1-y0)/F))
    # média ponderada pelo primeiro plano (o magenta não vaza na borda)
    pm=Image.fromarray((m*255).astype(np.uint8)).resize((W,H),Image.BOX)
    num=np.stack([np.array(Image.fromarray((c[...,i]*m).astype(np.float32),'F').resize((W,H),Image.BOX)) for i in range(3)],-1)
    den=np.array(Image.fromarray(m,'F').resize((W,H),Image.BOX))[...,None]
    rgb=np.clip(num/np.maximum(den,1e-3),0,255).astype(np.uint8)
    q=Image.fromarray(rgb).quantize(palette=pal_img,dither=Image.Dither.NONE).convert('RGB')
    a=(np.array(pm)>110).astype(np.uint8)*255
    qa=np.array(q).astype(int)
    # franja roxa (mistura com o magenta) vira contorno marrom escuro
    tint=(qa[...,0]+qa[...,2])/2-qa[...,1]
    franja=(tint>45)&(qa[...,2]>qa[...,1]+30)&(a>0)
    qa[franja]=(43,29,20)
    o=Image.fromarray(np.dstack([qa.astype(np.uint8),a]),'RGBA')
    # corta sobra transparente
    bb=o.getbbox();o=o.crop(bb) if bb else o
    n=NOMES[k];o.save(f'{outd}/{n}.png');info[n]=o.size
json.dump(info,open(f'{outd}/tam.json','w'))
print(info)
