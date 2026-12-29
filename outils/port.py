from run import *
P=Image.new('RGBA',(720,240))
for i,(A,z) in enumerate(((20,39),(21,38),(11,40))):
    d=8.2;P.paste(render('p%d'%i,9,A,240,240,d,112,120+z*.866*d*1.018,[(0,0)],1,save=False),(i*240,0))
P.save('out/spr-portraits.webp',quality=88)
