import sys
from PIL import Image
d=sys.argv[1]; ts=['1','4','6.2','8.2','9.2']
ims=[Image.open(f'{d}/stills/t_{t}.jpg').resize((360,640)) for t in ts]
s=Image.new('RGB',(1800,640));[s.paste(im,(i*360,0)) for i,im in enumerate(ims)];s.save(f'{d}/stills/folha.jpg')
