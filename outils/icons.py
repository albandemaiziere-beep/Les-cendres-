from run import *
D={**{i:2.35 for i in range(12)},**{i:2.5 for i in range(12,18)},**{i:4.6 for i in range(18,22)},**{i:3.1 for i in range(22,26)},**{i:3.1 for i in range(26,32)},32:2.25,33:2.35,34:2.25,35:2.25,36:2.5,37:2.4,38:3.6,39:4.8,40:2.9,41:3.1,42:3.1,43:3.1,44:2.3,45:2.4,46:3.8,47:2.8,48:3.1,49:2.9,**{i:2.1 for i in range(50,56)},56:2.0,57:2.5,58:3.2,59:3.1,60:3.1,61:3.1}
def one(i): return render('i%d'%i,10,i,96,96,D[i],48,48 if i not in range(18,22) else 50,[(0,0)],1,save=False)
with ThreadPoolExecutor(2) as ex: ims=list(ex.map(one,range(62)))
at=Image.new('RGBA',(768,768))
for i,im in enumerate(ims): at.paste(im,(i%8*96,i//8*96))
at.save('out/spr-icones.webp',quality=88,method=6)
