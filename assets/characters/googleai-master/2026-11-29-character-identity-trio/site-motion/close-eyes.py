# Closes Uul's eyes on a transparent pose PNG: smooth diffusion fill of the eye area from the surrounding skin, then antialiased lash arcs.
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, math
def close_eyes(src, eyes, rx=17, ry=16, curve=1, lash=11, thick=1.7, mirror=False):
    im=Image.open(src).convert("RGBA");a=np.array(im).astype(float);h,w,_=a.shape
    m=np.zeros((h,w),bool)
    yy,xx=np.mgrid[0:h,0:w]
    for cx,cy in eyes: m|=((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1
    f=a[...,:3].copy()
    if mirror:
        for cx,cy in eyes:
            for y in range(cy+1,cy+ry+10):
                for x in range(cx-rx-10,cx+rx+11):
                    ys=2*cy-y
                    if 0<=ys<h: f[y,x]=a[ys,x,:3]
    # initialise masked pixels with the mean of unmasked neighbours, then diffuse
    known=~m
    for _ in range(900):
        g=f.copy()
        s=np.zeros_like(f);c=np.zeros((h,w))
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            ys=np.clip(yy+dy,0,h-1);xs=np.clip(xx+dx,0,w-1)
            s+=f[ys,xs]*1;c+=1
        avg=s/c[...,None]
        f=np.where(m[...,None],avg,f)
    rng=np.random.default_rng(3);f=f+np.where(m[...,None],rng.normal(0,1.2,(h,w,1)),0)
    soft=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    fill=Image.fromarray(np.dstack([np.clip(f,0,255).astype(np.uint8),a[...,3].astype(np.uint8)]),"RGBA")
    out=im.copy();out.paste(fill,(0,0),soft)
    SS=4;ov=Image.new("RGBA",(w*SS,h*SS),(0,0,0,0));d=ImageDraw.Draw(ov)
    for cx,cy in eyes:
        pts=[((cx-lash+2*lash*t)*SS,(cy+3-curve*8.5*math.sin(math.pi*t))*SS) for t in np.linspace(0,1,40)]
        for i in range(len(pts)-1):
            wd=(1.1+thick*math.sin(math.pi*i/39))*SS;d.line([pts[i],pts[i+1]],fill=(70,40,32,255),width=int(wd))
            r=wd/2;d.ellipse((pts[i][0]-r,pts[i][1]-r,pts[i][0]+r,pts[i][1]+r),fill=(70,40,32,255))
    out.alpha_composite(ov.resize((w,h),Image.LANCZOS));return out
