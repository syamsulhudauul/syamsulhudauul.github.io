# Builds static/art/seq/*.webp (registered pose frames on one shared cream plate) from the package expression sheets and the Uul wave loop.
# T, S, R are the paths used on the build machine; adjust them to re-run.
from PIL import Image, ImageFilter, ImageDraw
import numpy as np, subprocess, os
from scipy import ndimage as ndi
T="assets/characters/googleai-master/2026-11-29-character-identity-trio";S="/private/tmp/claude-501/-Users-syamsulhudauul-orca-workspaces-syamsulhudauul-github-io-lamprey/e4097646-972b-4a4e-9a37-c88bad6c80b0/scratchpad/seq/";R="static/art/seq/"
def panels(f):
    im=Image.open(f).convert("RGB");w,h=im.size
    return [im.crop((x,y,x+w//2,y+h//2)) for y in (0,h//2) for x in (0,w//2)]
def fix(im): w,h=im.size;return im.crop((8,8,w-8,h-8)).resize((704,384),Image.LANCZOS)
def rowbg(im):
    a=np.array(im).astype(float);return np.median(np.concatenate([a[:,:14],a[:,-14:]],axis=1),axis=1)
def fgmask(im,thr=60):
    a=np.array(im).astype(float);bg=rowbg(im);d=np.abs(a-bg[:,None,:]).sum(2)
    m=ndi.binary_opening(d>thr,iterations=2);m=ndi.binary_fill_holes(m)
    lab,n=ndi.label(m);sz=ndi.sum(m,lab,range(1,n+1));return lab==(1+int(np.argmax(sz)))
def plate_for(base,feet_cx,feet_y,wid):
    bg=rowbg(base);pl=Image.fromarray(np.repeat(bg[:,None,:],704,axis=1).astype(np.uint8)).convert("RGBA")
    sh=Image.new("L",(704,384),0);d=ImageDraw.Draw(sh);d.ellipse((feet_cx-wid//2,feet_y-8,feet_cx+wid//2,feet_y+10),fill=70)
    sh=sh.filter(ImageFilter.GaussianBlur(9));dark=Image.new("RGBA",(704,384),(90,70,40,255));dark.putalpha(sh);pl.alpha_composite(dark);return pl
def onplate(im,mask,pl):
    m=Image.fromarray((mask*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
    c=pl.copy();c.paste(im.convert("RGBA"),(0,0),m);return c.convert("RGB")
def feet(mask):
    ys,xs=np.nonzero(mask);y=ys.max();lo=mask[max(y-30,0):y+1];xx=np.nonzero(lo.any(0))[0];return int((xx.min()+xx.max())/2),int(y),int(xs.max()-xs.min())
out={}
# ZAFF
zp=[fix(p) for p in panels(T+"/zaff/expressions-zaff.png")]
masks=[fgmask(p) for p in zp]
cx,fy,wd=feet(masks[0]);pl=plate_for(zp[0],cx,fy,int(wd*0.9))
for k,n in ((0,"zaff-0"),(1,"zaff-chin"),(2,"zaff-greet"),(3,"zaff-closed")): out[n]=onplate(zp[k],masks[k],pl)
# UUL
up=[fix(p) for p in panels(T+"/uul/expressions-uul.png")]
um=[fgmask(p) for p in up]
_,fy0,wd0=feet(um[0]);ys,xs=np.nonzero(um[0]);top0=ys.min()
# shoe bottom for u0: lowest dark-blue pixel
a=np.array(up[0]).astype(int);blue=(a[...,2]>a[...,0]+25)&um[0];yb=np.nonzero(blue.any(1))[0].max()
xs_=np.nonzero(blue[yb-14:yb+1].any(0))[0];cx0=int((xs_.min()+xs_.max())/2);print("u0 top",top0,"shoe bottom",yb,"shoe cx",cx0)
pl=plate_for(up[0],cx0,yb,int(wd0*0.7))
out["uul-0"]=onplate(up[0],um[0],pl);out["uul-closed"]=onplate(up[3],um[3],pl)
wf=Image.open(T+"/loops/uul-wave-loop.webp");frs=[]
for i in range(wf.n_frames): wf.seek(i);frs.append(wf.convert("RGBA").copy())
for i,nm in ((1,"uul-wave-a"),(2,"uul-wave-b")):
    fr=frs[i];al=np.array(fr)[...,3]>40;ys,xs=np.nonzero(al);top,bot=ys.min(),ys.max()
    fa=np.array(fr).astype(int);bl=(fa[...,2]>fa[...,0]+30)&(fa[...,2]>80)&al;xx=np.nonzero(bl[bot-14:bot+1].any(0))[0];cx=(xx.min()+xx.max())/2
    sc=(yb-top0)/(bot-top);f2=fr.resize((int(fr.width*sc),int(fr.height*sc)),Image.LANCZOS)
    ox=int(round(cx0-cx*sc));oy=int(round(yb-bot*sc));print(nm,"scale %.3f"%sc,ox,oy)
    tmp=Image.new("RGBA",(704,384),(0,0,0,0));tmp.paste(f2,(ox,oy));c=pl.copy();c.alpha_composite(tmp);out[nm]=c.convert("RGB")
tot=0
for n,im in out.items():
    if n.startswith("uul"): im=im.crop((163,0,643,384))
    im.save(S+n+"-n.png");subprocess.run(["cwebp","-q","82","-quiet",S+n+"-n.png","-o",R+n+".webp"],check=True);tot+=os.path.getsize(R+n+".webp")
print("total bytes",tot)
