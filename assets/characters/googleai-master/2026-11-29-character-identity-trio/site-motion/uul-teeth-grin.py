# Replaces Uul's open-mouth smile with a closed-teeth grin ("hehe"): diffusion-fill the mouth with skin, then draw a lens of teeth with a lip outline.
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, math
def teeth_grin(im, cx=147.5, cy=125, rx=25, ry=14):
    a=np.array(im.convert("RGBA")).astype(float);h,w,_=a.shape
    yy,xx=np.mgrid[0:h,0:w];m=((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1
    f=a[...,:3].copy()
    for _ in range(700):
        s=np.zeros_like(f)
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)): s+=f[np.clip(yy+dy,0,h-1),np.clip(xx+dx,0,w-1)]
        f=np.where(m[...,None],s/4,f)
    soft=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    out=im.convert("RGBA").copy()
    fill=Image.fromarray(np.dstack([np.clip(f,0,255).astype(np.uint8),a[...,3].astype(np.uint8)]),"RGBA");out.paste(fill,(0,0),soft)
    SS=6;ov=Image.new("RGBA",(w*SS,h*SS),(0,0,0,0));d=ImageDraw.Draw(ov)
    x0,x1=129.0,166.0
    def up(t):  # upper edge of teeth, t in 0..1
        x=x0+(x1-x0)*t;return x,120.2+3.4*math.sin(math.pi*t)
    def lo(t):
        x=x0+(x1-x0)*t;return x,120.2+11.6*math.sin(math.pi*t)**0.9
    pu=[up(t) for t in np.linspace(0,1,60)];pl=[lo(t) for t in np.linspace(1,0,60)]
    poly=[(x*SS,y*SS) for x,y in pu+pl]
    d.polygon(poly,fill=(252,247,239,255))
    # tooth divider (teeth meet)
    mid=[((x0+(x1-x0)*t)*SS,(120.2+6.7*math.sin(math.pi*t))*SS) for t in np.linspace(0.06,0.94,50)]
    d.line(mid,fill=(214,200,188,255),width=int(1.1*SS))
    # soft shade under upper lip
    outline=(140,66,58,255)
    for pts,wd in ((pu,1.7),(pl,1.9)):
        for i in range(len(pts)-1):
            ww=(wd+0.9*math.sin(math.pi*min(i,len(pts)-1)/(len(pts)-1)))*SS*0.8
            d.line([(pts[i][0]*SS,pts[i][1]*SS),(pts[i+1][0]*SS,pts[i+1][1]*SS)],fill=outline,width=int(ww))
    for x,y in (pu[0],pu[-1]): d.ellipse(((x-1.1)*SS,(y-1.1)*SS,(x+1.1)*SS,(y+1.1)*SS),fill=outline)
    ov=ov.resize((w,h),Image.LANCZOS);out.alpha_composite(ov);return out
