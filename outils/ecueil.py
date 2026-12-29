src=open('sols.py').read();exec(src[:src.index("for f,n,k in ((heath")])
def reef():  # basalte mouillé, lichen, flaques, sel
    f=fbm(7,500);d=fbm(70,510,3);w=fbm(5,520,4);cr=ridged(9,530,4);p,i=pebbles(420,.8,3.2,41);wet=np.clip((w-.55)*9,0,1);li=np.clip((fbm(11,540,4)-.55)*8,0,1);gh,gc=strands(3800,5,11,540);gm=(gh>.18)*(fbm(6,550,3)>.57)*(wet<.4)
    crack=np.clip((cr-.80)*9,0,1);step=np.floor(f*7)/7;c=mix((34,36,42),(86,88,94),np.clip((f-.3)*2.2,0,1))*(.68+.6*d)[...,None]
    c=c*(1-li[...,None]*.6)+mix((92,96,62),(140,132,88),d)*li[...,None]*.6;c=np.where(gm[...,None]>0,mix((44,56,34),(104,112,66),gc)*(.55+.32*gh)[...,None],c)
    m=(p>.2)&(gm==0)&(wet<.3);c[m]=(np.array((108,108,112))*(.5+.7*i[...,None]))[m];pool=mix((12,20,26),(28,42,50),d);c=c*(1-wet[...,None])+pool*wet[...,None];foam=np.clip(1-np.abs(wet-.3)*7,0,1)*np.clip(fbm(60,560,2)*2-.5,0,1);c=c+foam[...,None]*46;c=c*(1-.6*crack*(1-wet))[...,None]
    return relight((step*13+f*6+d*2.4-crack*2.8)*(1-wet)+p*1.1*(wet<.3)+gh*gm*1.2,c,wet*.9+.12)
def tiles():  # carreaux noirs et blancs du phare, usés
    S=32;r=np.random.default_rng(77).random((16,16));X=(xx+S/2)%U;Y=(yy+S/2)%U;ii=(X/S).astype(int);jj=(Y/S).astype(int);u=X%S;v_=Y%S;d=fbm(64,610,3);f=fbm(9,620);e=np.minimum(np.minimum(u,S-u),np.minimum(v_,S-v_))+(fbm(40,630,2)-.5)*1.6
    ck=np.clip((ridged(6,640,5)-.85)*15,0,1)*(r[jj,ii]>.45);dark=((ii+jj)%2)[...,None];tone=(.75+.35*r[jj,ii]+.4*(d-.5))[...,None];c=np.where(dark,np.array((52,54,60)),np.array((150,144,128)))*tone
    gr=np.clip((fbm(6,650,4)-.45)*4,0,1);c=c*(1-gr*.45)[...,None];rust=np.clip((fbm(7,660,4)-.6)*8,0,1);c=c*(1-rust[...,None]*.4)+np.array((104,58,30))*rust[...,None]*.4;c=np.where((e<.9)[...,None],np.array((18,17,18)),c)*(1-ck*.65)[...,None];wet=np.clip((fbm(5,670,4)-.56)*8,0,1);c=c*(1-wet*.3)[...,None]
    h=np.clip(e-.7,0,1.8)*.9+(r[jj,ii]-.5)*.8+d*1.0+f*1.6-ck*2;return relight(h,c,.25+wet*.5)
for f,n,k in ((reef,'ecueil',1.5),(tiles,'carreaux',1.35)):
    x=np.clip(f(),0,None)*k;cells(x/(1+(x/255)**3*.35),n);print(n)
