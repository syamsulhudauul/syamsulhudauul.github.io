# Manual rig for Zaff from the canon front pose (zaff-0): hand-drawn arm polygons -> arm layers, body with arms filled, eyes-closed layer.
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, math
S="/private/tmp/claude-501/-Users-syamsulhudauul-orca-workspaces-syamsulhudauul-github-io-lamprey/e4097646-972b-4a4e-9a37-c88bad6c80b0/scratchpad/"
base=Image.open(S+"seq/zaff-0-n.png").convert("RGBA");W,H=base.size
a=np.array(base).astype(float)
bgrow=np.median(np.concatenate([a[:,:14,:3],a[:,-14:,:3]],axis=1),axis=1)
def D(pts): return [(230+x/3,30+y/3) for x,y in pts]
R=D([(588,455),(625,462),(672,518),(698,600),(706,680),(690,737),(655,760),(626,750),(604,702),(597,640),(595,560),(586,500)])
L=D([(158,455),(112,466),(70,520),(40,610),(30,690),(48,742),(80,776),(112,762),(132,700),(140,620),(144,540),(152,495)])
def mask_of(poly,blur=1.0,grow=0):
    m=Image.new("L",(W,H),0);ImageDraw.Draw(m).polygon(poly,fill=255)
    if grow: m=m.filter(ImageFilter.MaxFilter(grow*2+1))
    return m.filter(ImageFilter.GaussianBlur(blur)),m
def fgmask():
    d=np.abs(a[...,:3]-bgrow[:,None,:]).sum(2);return d>34
FG=fgmask()
def arm_layer(poly):
    _,hard=mask_of(poly,0,grow=2);m=(np.array(hard)>0)&FG
    from scipy import ndimage as ndi
    m=ndi.binary_fill_holes(ndi.binary_opening(m,iterations=1));m=ndi.binary_erosion(m,iterations=1)
    al=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))
    lay=Image.new("RGBA",(W,H),(0,0,0,0));lay.paste(base,(0,0),al);return lay,m
def body_without(polys,sides,arms):
    px=a.copy()
    for poly,side,(lay,am) in zip(polys,sides,arms):
        _,hard=mask_of(poly,0,grow=3);reg=np.array(hard)>0;ys,xs=np.nonzero(reg)
        for y in range(ys.min(),ys.max()+1):
            row=np.nonzero(reg[y])[0]
            if len(row)==0:continue
            x0,x1=row.min(),row.max();inner=x0 if side=="R" else x1;outer=x1 if side=="R" else x0
            ob=a[y,(outer+3):(outer+9),:3].mean(0) if side=="R" else a[y,(outer-9):(outer-3),:3].mean(0)
            bodyc=a[y,(inner-10):(inner-3),:3].mean(0) if side=="R" else a[y,(inner+4):(inner+11),:3].mean(0)
            # body silhouette edge = inner boundary of the arm mask in this row
            arm=np.nonzero(am[y])[0]
            if len(arm)==0:continue
            edge=(arm.min() if side=="R" else arm.max()) if len(arm) else inner
            for x in row:
                t=(x-edge)*(1 if side=="R" else -1)
                px[y,x,:3]=bodyc if t<0 else ob
    return Image.fromarray(px.astype(np.uint8),"RGBA")
if __name__=="__main__":
    (ra,rm),(la,lm)=arm_layer(R),arm_layer(L)
    body=body_without([R,L],["R","L"],[(ra,rm),(la,lm)])
    # check rest composite
    rest=body.copy();rest.alpha_composite(ra);rest.alpha_composite(la)
    diff=np.abs(np.array(rest).astype(int)-np.array(base).astype(int)).sum(2).max();print("rest max diff",diff)
    body.convert("RGB").save(S+"rig/body.png");ra.save(S+"rig/arm-r.png");la.save(S+"rig/arm-l.png")
    def rot(layer,pivot,ang):
        return layer.rotate(ang,resample=Image.BICUBIC,center=pivot)
    pivR=D([(610,490)])[0];pivL=D([(135,490)])[0]
    pose=body.copy();pose.alpha_composite(rot(ra,pivR,-150 if False else 150));pose.alpha_composite(la)
    pose2=body.copy();pose2.alpha_composite(ra);pose2.alpha_composite(rot(la,pivL,-125))
    B=Image.new("RGB",(3*400,420));
    for i,im in enumerate((body,pose,pose2)):B.paste(im.convert("RGB").crop((200,20,560,380)).resize((400,400)),(i*400,10))
    B.save(S+"rig/rig-test.png")
