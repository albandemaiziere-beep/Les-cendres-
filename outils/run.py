import subprocess,sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
def fr(l): return ' '.join('%d:%.2f'%(a,t)+' '*0 for a,t in l)
def render(name,E,A,cw,ch,den,ax,ay,frames,dirs,layer=1,hold=0,save=None,q=88):
    s=fr(frames)
    subprocess.run(['./s',*map(str,[E,A,cw,ch,den,ax,ay,len(frames),dirs,layer]),f'out/{name}.raw',s,str(hold)],check=True)
    im=Image.frombytes('RGBA',(cw*len(frames),ch*dirs),open(f'out/{name}.raw','rb').read())
    import os;os.remove(f'out/{name}.raw')
    if save!=False: im.save(f'out/{name}.webp',quality=q,method=5)
    return im
if __name__=='__main__':
    P=[(0,.25),(1,.12),(2,.5),(3,1)]
    jobs=[('t0',0,0),('t1',0,1),('t2',0,2),('t3',1,0),('t4',2,0),('t5',3,0),('t6',4,0),('t7',5,0),('t8',6,0)]
    def j(x):
        n,E,A=x; c=200 if E==6 else 150
        return render(n,E,A,c,c,1.5 if E==6 else 2,c/2,c*.78,P,2,save=False)
    with ThreadPoolExecutor(2) as ex: ims=list(ex.map(j,jobs))
    W=Image.new('RGB',(1800,1000),(62,58,52));x=y=0
    for i,im in enumerate(ims):
        if x+im.width>1800:x=0;y+=300
        W.paste(im,(x,y),im);x+=im.width
    W.save('out/t.png')
