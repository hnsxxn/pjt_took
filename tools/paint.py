"""Original layered scenery for the mobile app. Run from repository root."""
from PIL import Image, ImageDraw,ImageColor
import numpy as np, math, random as R
rgb=lambda h:ImageColor.getrgb('#'+h)
u=R.uniform
def mix(a,b,f):
 return tuple(int(i+(j-i)*f) for i,j in zip(a,b))
def oval(x,y,w,h,c):
 d.ellipse((x-w,y-h,x+w,y+h),fill=c)
def line(a,b,c,w):
 d.line((a,b),fill=c,width=max(1,int(w)))
def save(name):
 a=np.array(im)
 grain=np.random.default_rng(27).normal(0,3.7,(*a.shape[:2],1))
 a[:,:,:3]=np.clip(a[:,:,:3]+grain,0,255)
 out=Image.fromarray(a).resize((im.width//2,im.height//2),Image.Resampling.LANCZOS)
 if im.mode=='RGB':out.save('art/'+name+'.jpg',quality=92)
 else:out.save('art/'+name+'.png')
def tuft(x,y,r,c):
 oval(x,y,r,r*.75,c)
 for _ in range(105):
  t=u(0,6.28);f=u(.6,1.1)
  oval(x+math.cos(t)*f*r,y+math.sin(t)*f*r*.75,r*u(.02,.2),r*u(.03,.15),c)
for mode,pal in enumerate([
'CCE4DF FFF6DA FFFCE7 D4D9BC B9CBB4 92AD96 668E79 B7C982 668E58',
'BDBED4 FFD6A2 FFF4C5 EAB991 D39B80 AC8275 856D69 DBA965 986F58',
'172945 637899 FFF3CE 546B85 435774 344862 243651 486673 20374B']):
 R.seed(12)
 top,light,sun,*colors,grass,shade=map(rgb,pal.split())
 im=Image.new('RGB',(1600,1600));d=ImageDraw.Draw(im)
 for y in range(1600):line((0,y),(1600,y),mix(top,light,min(1,y/920)),1)
 for i in range(170):
  x=u(0,1600);y=u(0,900);r=u(1,5)
  if mode==2:oval(x,y,r,r,sun)
 for r in range(300,83,-1):
  for j in range(0,360,1):
   t=j*.017453;x=1170+r*math.cos(t);y=505+r*math.sin(t)
   oval(x,y,3,3,mix(mix(top,light,y/920),sun,.48*((300-r)/216)**2))
 oval(1170,505,85,85,sun)
 if mode==2:oval(1139,479,75,75,mix(top,light,.48))
 for x,y in [(0,428),(380,620),(1480,290),(1350,701)]:
  for _ in range(36):
   a=u(-220,220);oval(x+a,y+u(-16,16),u(70,180),u(6,37),mix(mix(top,light,y/920),sun,.13 if mode==2 else .45))
 for x,y,k in [(510,554,1),(430,498,.65),(570,478,.48)]:
  for s in (-1,1):d.arc((x+min(s,0)*58*k,y-16*k,x+max(s,0)*58*k,y+30*k),192,344,colors[-1],4)
 for i,c in enumerate(colors):
  h=0
  for x in range(0,1600,2):
   h=.97*h+u(-4,4)
   y=720+i*115+math.sin(x/230+i*4)*79+math.sin(x/80+i*2)*20+min(800,800-abs(x-800))*.27+h
   line((x,y),(x,1600),c,3)
   if i>=1 and R.random()<.3:
    length=u(10,34)*i*(1+abs(800-x)/800)
    line((x,y),(x,y-length),c,3)
    for j in range(19):
     t=j/19;w=length*t*u(.06,.21);b=y-length*(1-t)
     d.polygon([(x,b-12),(x-w,b+w*.4),(x+w,b+w*.43)],c)
 def hill(x):return 1200+65*math.cos((x-80)/243)+.045*(x-800)
 for x in range(1600):
  y=int(hill(x))
  line((x,y),(x,1600),grass,1)
 for j in range(420):
  y=1180+j
  for _ in range(12):
   x=u(0,1600)
   if y>hill(x):oval(x,y,u(12,90),u(1,7),mix(grass,shade,min(1,(j/445)*u(.32,1.2))))
 for _ in range(6300):
  x=u(0,1600);y=u(hill(x),1600);h=u(3,36)*(1+abs(x-800)/930)
  c=mix(shade,grass,u(0,1))
  line((x,y),(x+h*.36,y-h),c,u(2,5))
  if R.random()<.035 and abs(x-800)>180:
   oval(x+h*.36,y-h,u(3,8),u(4,9),R.choice([sun,rgb('F6B563'),rgb('F7EAD3')]))
 save(['day','dusk','night'][mode])
for name,pal in [('oak','315B48 558353 87AA53 BBD46E'),('bloom','9B565B D4807D F1A398 FFD7BF'),('maple','843F31 BD5733 E58838 FFC255'),('winter','45626A 839999 ADCCC6 E7F2EA')]:
 R.seed(88)
 im=Image.new('RGBA',(1200,1200));d=ImageDraw.Draw(im)
 colors=list(map(rgb,pal.split()))
 bark=rgb('654936')
 def branch(x,y,a,l,w):
  X=x+math.sin(a)*l;Y=y-math.cos(a)*l
  line((x,y),(X,Y),bark,w);oval(X,Y,w*.45,w*.45,bark)
  line((x-w*.24,y),(X-w*.24,Y),rgb('946C48'),w*.21)
  if w>6:
   for o in [-1,1]:branch(X,Y,a*.78+o*u(.27,.95),l*.75,w*.62)
 for x,y,r in [(347,553,204),(609,470,327),(870,571,194)]:tuft(x,y,r,colors[0])
 d.polygon([(538,1130),(585,1030),(575,730),(622,730),(630,1060),(676,1130)],bark)
 branch(606,1095,-.035,286,58)
 for x,y,r in [(320,550,205),(862,535,222),(642,487,208),(408,386,205),(762,349,237),(534,259,190),(241,502,122),(544,574,107)]:
  for i in range(60):
   t=u(0,6.28);f=u(.12,.93);a=math.cos(t)*f;b=math.sin(t)*f
   c=mix(colors[1],colors[0],u(0,.78))
   if b<.2:c=mix(colors[1],colors[2],u(.12,1))
   if b<-.42:c=mix(colors[2],colors[3],u(.18,1))
   tuft(x+a*r,y+b*r*.78,r*u(.12,.38),c)
  for i in range(240):
   a=u(-1,1);b=u(-1,1)
   if a*a+b*b<1:oval(x+a*r,y+b*r*.84,u(2,10),u(2,7),R.choice(colors[1:]))
 save(name)
for name,c in [('cream','F8F7F3'),('dark','212621')]:
 gradient=Image.new('RGBA',(8,256))
 for i in range(256):
  for x in range(8):gradient.putpixel((x,i),(*rgb(c),int(255*(1-i/255)**1.4)))
 gradient.save('art/'+name+'.png')
