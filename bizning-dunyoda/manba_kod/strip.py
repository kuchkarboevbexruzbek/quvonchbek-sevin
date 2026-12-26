# python3 strip.py out.jpg id id ... -> tayyor kadrlardan harakat varag'i
from PIL import Image
import json,os,sys
tl=json.load(open('timeline.json'))['shots'];n=9;ids=sys.argv[2:];im=Image.new('RGB',(n*200,len(ids)*356))
for r,i in enumerate(ids):
    s=next(x for x in tl if x['id']==i);a=round(s['start']*30);d=round(s['dur']*30)
    for c in range(n):
        p=f'frames/{a+round(c*(d-1)/(n-1)):05d}.jpg'
        if os.path.exists(p):im.paste(Image.open(p).resize((198,352)),(c*200,r*356))
im.save(sys.argv[1],quality=85)
