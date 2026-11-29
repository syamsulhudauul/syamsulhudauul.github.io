from PIL import Image, ImageDraw, ImageFilter
import numpy as np
S='/private/tmp/claude-501/-Users-syamsulhudauul-orca-workspaces-syamsulhudauul-github-io-lamprey/1c7a5df0-93ca-4c86-9301-5f580b58963b/scratchpad'
im=Image.open('static/art/hero/zaff-idle.webp').convert('RGBA')
A=np.array(im).astype(float)
eyes=[(72.8,68.8,13.2,13.8),(146.5,69.2,13.4,14.2)]  # cx,cy,rx,ry of mask
yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]]
out=A.copy()
for cx,cy,rx,ry in eyes:
    d=np.hypot((xx-cx)/rx,(yy-cy)/ry)
    mask=d<=1.25
    ann=(d>1.4)&(d<2.0)
    # exclude non-skin in annulus (nose/brow/dark) by colour: keep yellow-ish
    rgb=A[:,:,:3]
    base=ann&(rgb[:,:,0]>190)&(rgb[:,:,2]<170)&(rgb[:,:,1]>140)
    med=np.median(rgb[base],axis=0)
    skin=base&(np.abs(rgb-med).max(2)<22)&(yy<cy+9)
    X=np.stack([np.ones(skin.sum()),xx[skin]-cx,yy[skin]-cy],1)
    Xm=np.stack([np.ones(mask.sum()),xx[mask]-cx,yy[mask]-cy],1)
    for c in range(3):
        w,*_=np.linalg.lstsq(X,rgb[:,:,c][skin],rcond=None)
        fit=Xm@w
        wgt=np.clip((1.25-d[mask])/0.3,0,1)
        out[:,:,c][mask]=A[:,:,c][mask]*(1-wgt)+fit*wgt
    print(skin.sum(),mask.sum())
# feather the fill edge: blend original ring
res=Image.fromarray(np.clip(out,0,255).astype(np.uint8),'RGBA')
# lid arcs, supersampled
K=8
big=Image.new('RGBA',(im.width*K,im.height*K),(0,0,0,0));g=ImageDraw.Draw(big)
col=(88,52,40,255)
for cx,cy,rx,ry in eyes:
    # gentle downward-sagging closed lid: ends up, middle low
    n=40;pts=[]
    for i in range(n+1):
        t=i/n*2-1
        x=cx+t*9.2
        y=cy+0.6+ (1-t*t)*3.6 - 1.4
        pts.append((x*K,y*K))
    for i in range(n):
        t=abs(i/n*2-1)
        wd=(2.6-1.2*t**2)*K
        g.line([pts[i],pts[i+1]],fill=col,width=int(wd))
    for p in (pts[0],pts[-1]):
        r=1.0*K;g.ellipse([p[0]-r,p[1]-r,p[0]+r,p[1]+r],fill=col)
lid=big.resize(im.size,Image.LANCZOS)
res.alpha_composite(lid)
# keep original alpha
arr=np.array(res);arr[:,:,3]=A[:,:,3].astype(np.uint8);res=Image.fromarray(arr,'RGBA')
res.save(S+'/zaff-closed-lid.png')
res.save('static/art/hero/zaff-closed.webp',quality=95,method=6)
def view(i,n):
    bg=Image.new('RGBA',i.size,(250,240,220,255));bg.alpha_composite(i);return bg.crop((50,45,170,100)).resize((960,440),Image.LANCZOS)
c=Image.new('RGB',(960,880));c.paste(view(im,0),(0,0));c.paste(view(res,1),(0,440));c.save(S+'/lidcmp.png')
