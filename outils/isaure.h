// Isaure, la Souffleuse de verre. A : 0 robe pâle, 1 manteau, 2 cape complète. rage : larmes ardentes.
static v wl(v p);
static int rage;static float caB=20,caF=22;
static void isaureSetup(void){
 biped(28,3.1f,13.5f,5.5f,14.5f,18,8,3.5f);caB=20;caF=22;float ph=T*6.2832f;
 if(an<2){if(an==1){che.x+=1.5f;hed.x+=1.2f;}hed.x+=.2f;hed.z+=1.1f; // port de tête droit
  float b=an==1?cosf(ph):.25f*sinf(ph);hR=ad(che,V(8-b*1.5f,-8.4f,-6.5f));frame(V(.16f+.05f*b,-.05f,1),V(1,0,0));hL=ad(che,V(an==1?3+3.5f*b:5.5f,an==1?8.6f:4.2f,an==1?-10:-6.5f));}
 if(an==2){ // elle porte la canne à ses lèvres et souffle
  float u=ez(cl(T/.35f,0,1)),w=ez(cl((T-.8f)/.2f,0,1)),k=u*(1-w),bl=T>.4f&&T<.75f?1:0;che.x+=-2*u*(1-bl)+2.5f*bl;hed.x+=1+2*bl;
  v m=ad(hed,V(5,0,-2.6f));hR=lp(ad(che,V(8,-8.4f,-6.5f)),ad(m,V(12,-.8f,-1)),k);hL=lp(ad(che,V(5.5f,4.2f,-6.5f)),ad(m,V(6,1.2f,-1)),k);
  frame(lp(V(.16f,-.05f,1),V(1,.02f,-.1f),k),V(0,0,1));caB=20+(12-20)*k;caF=22+(25-22)*k;}
 if(an==3){hR=ad(che,V(9,-9,-3-4*T));hL=ad(che,V(6,7,-6));frame(V(.4f+T*.6f,-.3f,1-T),V(1,0,0));}
 arms(9);
}
static void cane(v p,int k){v q=wl(p);
 U(cap(q,V(-caB,0,0),V(caF-5,0,0),k==2?1.05f:.85f,k==2?1.05f:.85f),k==0?IRON:k==1?COPPER:OBSID);U(cap(q,V(-caB-.5f,0,0),V(-caB+3,0,0),1.25f,1),k==0?COPPER:GOLD);
 U(cap(q,V(-3,0,0),V(3.5f,0,0),1.3f,1.3f),LEATHER);U(mx(hypotf(q.y,q.z)-1.6f,fabsf(q.x-7)-.6f),k==0?COPPER:GOLD);
 U(cap(q,V(caF-5,0,0),V(caF-1,0,0),.95f,1.5f),EMBER);
 v g=sb(q,V(caF+1.2f,0,0));float r=k==0?2.7f:k==1?3.1f:3.6f;U(el(g,V(0,0,0),V(r*1.25f,r,r)),HOT);
 if(k)for(int i=0;i<3+k*2;i++){float a=i*6.2832f/(3+k*2);U(cap(g,V(-3,cosf(a)*1.6f,sinf(a)*1.6f),V(3.5f+k,cosf(a)*(r+2),sinf(a)*(r+2)),.8f,.15f),TEAR);}}
static void isaure(v p){int ar=A;float ph=T*6.2832f,wk=an==1;int te=rage?HOT:TEAR;
 // jupe : elle traîne un peu en marchant
 {v q=p;float h=pel.z+4,u=cl((h-q.z)/h,0,1);q.x+=u*u*(wk?4.5f:1.2f)-pel.x-(che.x-pel.x)*(1-u)*.3f;q.y-=wk?sinf(ph)*1.1f*u:0;float a=atan2f(q.y,q.x),r=3.7f+4.9f*u*u+1.5f*u+(.9f*sinf(a*7+u*2+(wk?sinf(ph):0))+.35f*sinf(a*13))*u;
  U(mx(hypotf(q.x*(1-.05f*u),q.y)-r,mx(1.1f+.6f*sinf(a*5)-q.z,q.z-h))*.7f,MIST);
  U(mx(mx(fabsf(hypotf(q.x*(1-.05f*u),q.y)-r-.1f)-.3f,fabsf(q.z-2.6f)-.35f),-1)*.7f,TEAR);
  float da=mx(fabsf(hypotf(q.x*(1-.05f*u),q.y)-r-.55f)-.55f,mx(fabsf(q.y)-(3.6f+u*2.2f),mx(mx(9-q.z+1.2f*sinf(q.y*.9f),q.z-h),-q.x)));U(da*.7f,LEATHER);} // tablier
 for(int i=0;i<2;i++){v f=i?fL:fR;U(el(p,ad(f,V(2.6f,0,-1)),V(4,1.9f,1.7f)),WOOD2);}
 // buste
 S(cap(p,ad(pel,V(0,0,2.5f)),ad(che,V(0,0,-1)),3.5f,3.8f),MIST,2);S(cap(p,ad(che,V(0,-3,2)),ad(che,V(0,3,2)),2.7f,2.7f),MIST,2);S(cap(p,ad(che,V(1.9f,-1.9f,-.6f)),ad(che,V(1.9f,1.9f,-.6f)),2.3f,2.3f),MIST,1.5f);
 {v q=sb(p,lp(pel,che,.55f));U(mx(fabsf(hypotf(q.x,q.y*.96f)-4.2f)-.55f,mx(fabsf(q.z+2.2f)-5.4f,mx(-q.x+1.2f,fabsf(q.y)-3.3f+q.z*.1f)))*.8f,LEATHER);
  v w=sb(p,ad(pel,V(0,0,3.4f)));U(mx(fabsf(hypotf(w.x,w.y)-4.2f)-.7f,fabsf(w.z)-1)*.9f,WOOD2);U(cap(p,ad(pel,V(4.5f,3.4f,2.5f)),ad(pel,V(5.4f,4,-3.5f)),.9f,.6f),IRON);U(cap(p,ad(pel,V(4.8f,-3.2f,2.5f)),ad(pel,V(5.6f,-3.6f,-1.5f)),1.4f,1.7f),GLASS);}
 // bras fins, manches évasées
 for(int i=0;i<2;i++){v s=i?sL:sR,e=i?eL:eR,h=i?hL:hR;S(cap(p,s,e,2.1f,1.6f),MIST,1.2f);v w=lp(e,h,.72f);U(cap(p,e,w,1.6f,2.7f),MIST);X(cap(p,lp(e,h,.7f),lp(e,h,.95f),2.1f,3),IVORY);U(cap(p,lp(e,h,.4f),h,1.15f,1),IVORY);U(sph(p,h,1.55f),IVORY);}
 // cape d'écailles de verre
 {v q=sb(p,ad(che,V(-.6f,0,0)));float z=q.z,len=ar==2?31:ar==1?25:19,u=cl((5-z)/len,0,1);q.x+=u*(wk?5.5f:1.8f);float a=atan2f(q.y,-q.x),row=floorf((5-z)/2.9f),fz=(5-z)/2.9f-row;float cw_=.42f,cell=a/cw_+.5f*fmodf(row,2),fa=cell-floorf(cell)-.5f;
  float edge=fz-(1-3.2f*fa*fa);float r=4.9f+u*len*.15f+(fz*.85f)-(edge>0?.75f:0)+.5f*sinf(a*4+(wk?ph:0))*u;
  float d=mx(fabsf(hypotf(q.x,q.y*.86f)-r)-.65f,mx(z-5,-(len-5)-z+1.4f*fa*fa*4));d=mx(d,(fabsf(a)-(ar==2?1.95f:1.6f))*5);U(d*.55f,hs((int)(floorf(cell)+40),(int)row+9,3)>.8f?TEAR:SCALE);
  for(int i=0;i<7;i++){float g=(i-3)*.5f;U(cap(p,ad(che,V(-.5f-4.6f*cosf(g),5.4f*sinf(g),4.6f)),ad(che,V(-1.2f-6*cosf(g),6.9f*sinf(g),7+.6f*(i%2))),1.5f,.5f),ar?GLASS:SCALE);}}
 if(ar==1)for(int s=-1;s<2;s+=2)U(cap(p,ad(che,V(2,s*4.4f,4)),ad(pel,V(4.6f,s*4.6f,-9)),1.7f,2.1f),NAVY);
 if(ar==2)for(int s=-1;s<2;s+=2){v h=s<0?sR:sL;U(el(p,ad(h,V(0,s*.6f,1.4f)),V(3.7f,3.4f,2.7f)),GLASS);for(int i=0;i<3;i++)U(cap(p,ad(h,V((i-1)*2,s*1.5f,2.6f)),ad(h,V((i-1)*3.2f-1,s*4,8.2f-fabsf(i-1.f)*2)),1,.12f),TEAR);}
 // tête : visage jeune et lisse, mâchoire fine
 v h=hed;S(cap(p,che,h,1.7f,1.5f),IVORY,1);S(el(p,ad(h,V(0,0,.5f)),V(3.8f,3.4f,4.1f)),IVORY,1);S(el(p,ad(h,V(1.7f,0,-2.4f)),V(2,2,2.1f)),IVORY,2.2f);S(cap(p,ad(h,V(3.55f,0,.2f)),ad(h,V(4.05f,0,-.8f)),.28f,.4f),IVORY,.7f);
 U(el(p,ad(h,V(3.55f,0,-2.35f)),V(.42f,.85f,.4f)),REDC);
 for(int s=-1;s<2;s+=2){v e=ad(h,V(3.3f,s*1.5f,.15f));U(el(p,e,V(.55f,.82f,.6f)),BLACK);U(sph(p,ad(h,V(3.8f,s*1.6f,.35f)),.24f),te);U(cap(p,ad(h,V(3.72f,s*.8f,1.75f)),ad(h,V(2.95f,s*2.3f,1.5f)),.2f,.14f),AUB);
  v a=ad(e,V(.4f,s*.1f,-.6f)),b=ad(h,V(3.35f,s*1.75f,-1.9f)),c=ad(h,V(2.5f,s*1.75f,-3.9f));U(cap(p,a,b,.24f,.3f),te);U(cap(p,b,c,.3f,.42f),te);
  {float t=T*(an==1?2:1)+(s>0?.5f:0);t-=floorf(t);if(an!=3)U(sph(p,ad(h,V(3.4f-t*1.2f,s*(1.9f+t*1.3f),-4.6f-t*17)),.8f-.2f*t),te);}}
 // longs cheveux châtains, demi-chignon tenu par l'épingle, une mèche blanche
 {float w=wk?1.4f*sinf(ph):.3f*sinf(ph);S(el(p,ad(h,V(-1.1f,0,1.5f)),V(4.1f,3.95f,4.2f)),AUB,.3f);U(el(p,ad(h,V(-4,0,3.4f)),V(2.5f,2.7f,2.4f)),AUB);
  S(cap(p,ad(h,V(-2.6f,-1.6f,0)),ad(h,V(-5.4f-(wk?2:0),-2.2f+w,-13)),2.7f,1.1f),AUB,1.5f);S(cap(p,ad(h,V(-2.6f,1.6f,0)),ad(h,V(-5.6f-(wk?2.4f:0),2.4f+w,-15)),2.7f,1),AUB,1.5f);
  U(cap(p,ad(h,V(-4.4f,-6,6)),ad(h,V(-3.8f,5.6f,1.2f)),.45f,.3f),te);U(sph(p,ad(h,V(-4.4f,-6.4f,6.3f)),1),te);
  for(int s=-1;s<2;s+=2){int m=s<0?SILV:AUB;U(cap(p,ad(h,V(2.1f,s*2,3.7f)),ad(h,V(1.7f,s*3.5f,-.8f)),.85f,.75f),m);U(cap(p,ad(h,V(1.7f,s*3.5f,-.8f)),ad(h,V(2.2f,s*3.7f,-8)),.75f,.2f),m);}}
}
