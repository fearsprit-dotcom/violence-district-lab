# Membuat tekstur bercak darah asli (bukan salinan gambar pihak lain).
import random, math
from PIL import Image, ImageDraw
random.seed(7)
W,H,S=1200,1800,2
im=Image.new('RGB',(W*S,H*S),(10,9,10)); d=ImageDraw.Draw(im)
def blob(x,y,r,c):
    pts=[(x+math.cos(a)*r*random.uniform(.65,1.35),y+math.sin(a)*r*random.uniform(.65,1.35)) for a in [i*math.tau/18 for i in range(18)]]
    d.polygon([(px*S,py*S) for px,py in pts],fill=c)
def dot(x,y,r,c): d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=c)
for cx,cy,size in [(1110,90,60),(40,620,38),(1180,900,45),(90,1500,70),(900,1740,52),(620,30,22)]:
    c=(random.randint(90,125),4,8); blob(cx,cy,size,c)
    for _ in range(260):
        a=random.uniform(0,math.tau); k=random.random()**2*7*size
        r=max(.8,random.random()**3*size*.28*(1-k/(8*size)))
        dot(cx+math.cos(a)*k,cy+math.sin(a)*k,r,c)
    for _ in range(7):
        a=random.uniform(0,math.tau); L=random.uniform(2,5)*size
        for t in range(24):
            f=t/24; dot(cx+math.cos(a)*L*f,cy+math.sin(a)*L*f,max(1,size*.13*(1-f)),c)
for _ in range(1500): dot(random.uniform(0,W),random.uniform(0,H),random.random()**4*3+.5,(random.randint(45,80),3,6))
im.resize((W,H),Image.LANCZOS).save('public/splatter.jpg',quality=72)
