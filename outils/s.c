// Rendu de figurines par champs de distance. usage: s entite variante cellule densite ax ay cols dirs sortie
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float x,y,z;}v;
#define ST (E==9||E==10)
#define WALL ((A>=14&&A<20)||(A>=30&&A<34))
#define V(a,b,c) ((v){a,b,c})
static inline v ad(v a,v b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static inline v sb(v a,v b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline v ml(v a,float k){return V(a.x*k,a.y*k,a.z*k);} static inline float dt(v a,v b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline float ln(v a){return sqrtf(dt(a,a));} static inline v nm(v a){return ml(a,1/(ln(a)+1e-6f));}
static inline v cr(v a,v b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static inline float mx(float a,float b){return a>b?a:b;} static inline float mn(float a,float b){return a<b?a:b;}
static inline v lp(v a,v b,float t){return ad(ml(a,1-t),ml(b,t));}
static float hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&65535)/65535.f;}
static float ns(v p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
#define H(i,j,k) hs(x+i,y+j,z+k)
 return (1-c)*((1-b)*((1-a)*H(0,0,0)+a*H(1,0,0))+b*((1-a)*H(0,1,0)+a*H(1,1,0)))+c*((1-b)*((1-a)*H(0,0,1)+a*H(1,0,1))+b*((1-a)*H(0,1,1)+a*H(1,1,1)));}
static __thread v LQ,SQ;
static float cap(v p,v a,v b,float r,float s){v q=sb(p,a),e=sb(b,a);float h=cl(dt(q,e)/(dt(e,e)+1e-6f),0,1);{v w=sb(q,ml(e,h));LQ=V(w.x+a.z*0,w.y,h*ln(e)+w.z*.3f);}return ln(sb(q,ml(e,h)))-(r+(s-r)*h);}
static float sph(v p,v c,float r){LQ=sb(p,c);return ln(sb(p,c))-r;}
static float el(v p,v c,v r){LQ=sb(p,c);v q=sb(p,c),a=V(q.x/r.x,q.y/r.y,q.z/r.z),b=V(a.x/r.x,a.y/r.y,a.z/r.z);float k=ln(a);return k<1e-4f?-mn(r.x,mn(r.y,r.z)):k*(k-1)/(ln(b)+1e-6f);}
static float bx(v q,v h,float r){LQ=q;v d=V(fabsf(q.x)-h.x+r,fabsf(q.y)-h.y+r,fabsf(q.z)-h.z+r);return ln(V(mx(d.x,0),mx(d.y,0),mx(d.z,0)))+mn(mx(d.x,mx(d.y,d.z)),0)-r;}
static float cone(v p,float z0,float z1,float r0,float r1){LQ=p;float h=cl((p.z-z0)/(z1-z0),0,1),r=r0+(r1-r0)*h,a=hypotf(p.x,p.y)-r,b=mx(z0-p.z,p.z-z1);return mx(a*.93f,b);}
static v rz(v p,float a){float c=cosf(a),s=sinf(a);return V(p.x*c-p.y*s,p.x*s+p.y*c,p.z);} static v ry(v p,float a){float c=cosf(a),s=sinf(a);return V(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);} static v rx(v p,float a){float c=cosf(a),s=sinf(a);return V(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
static v ik(v a,v b,float l,float m,v hint){v d=sb(b,a);float L=mn(ln(d),(l+m)*.999f);d=nm(d);float x=(l*l-m*m+L*L)/(2*L+1e-5f),h=sqrtf(mx(l*l-x*x,0));v n=nm(sb(hint,ml(d,dt(hint,d))));return ad(a,ad(ml(d,x),ml(n,h)));}
enum{SKIN,HAIR,LEATHER,FUR,STEEL,DARK,BONE,RUST,WOOL,HIDE,EMBER,HOT,EYE,ROCK,CLOTH,GOLD,WOOD,ROBE,HOOD,IRON,BARK,CANVAS,REDC,STONE,GREEN,LINEN,GREY,BLACK,WOOD2,BELL,COPPER,OBSID,GLASS,PALE,DROWN,WEED,NAVY,SHELL,SALT,LAMP,IVORY,SILV,TEAR,MIST,SCALE,AUB};
static float C[][5]={{.53,.33,.22,.15,0},{.42,.15,.06,.2,0},{.24,.14,.08,.2,0},{.36,.27,.19,.05,0},{.55,.56,.58,.9,0},{.17,.17,.2,.7,0},{.72,.66,.52,.25,0},{.4,.25,.16,.5,0},{.42,.4,.34,.03,0},{.2,.18,.15,.1,0},{1,.33,.06,0,1.1},{1,.62,.2,0,1.9},{1,.7,.25,0,2},{.36,.34,.31,.1,0},{.33,.12,.08,.05,0},{.75,.55,.22,.8,0},{.36,.23,.12,.1,0},{.21,.13,.18,.08,0},{.17,.1,.16,.06,0},{.25,.22,.22,.6,0},{.27,.23,.18,.05,0},{.45,.35,.23,.05,0},{.5,.15,.08,.05,0},{.27,.25,.28,.12,0},{.25,.31,.23,.05,0},{.7,.63,.5,.05,0},{.5,.48,.44,.1,0},{.03,.025,.03,.1,0},{.25,.15,.08,.1,0},{.66,.45,.14,.9,0},{.62,.3,.16,.8,0},{.07,.05,.09,1,0},{.25,.5,.55,1,.25},{.6,.58,.5,.3,0},{.27,.38,.36,.45,0},{.1,.19,.1,.4,0},{.09,.14,.21,.2,0},{.44,.2,.13,.5,0},{.62,.63,.6,.1,0},{.62,.9,.7,0,1.0},{1,.8,.69,.1,.17},{.85,.86,.92,.35,0},{.55,.85,.95,1,.75},{.82,.88,.95,.08,.03},{.2,.4,.5,1.4,.1},{.3,.13,.075,.4,0}};
static __thread float D;static __thread int M;
static inline void U(float d,int m){if(d<D){D=d;M=m;SQ=LQ;}}
static inline void S(float d,int m,float k){float h=mx(k-fabsf(D-d),0)/k;float o=mn(D,d)-h*h*k*.25f;if(d<D){M=m;SQ=LQ;}D=o;}
static inline void X(float d,int m){if(-d>D){D=-d;if(m>=0)M=m;}}
static int E,A,layer; static float T; static int an; // an 0 repos 1 marche 2 attaque 3 mort
static v hipL,hipR,kL,kR,fL,fR,pel,che,hed,sL,sR,eL,eR,hL,hR,wd,we,wn; static float fall,sink,sc=1;
static void frame(v d,v hint){wd=nm(d);we=nm(sb(hint,ml(wd,dt(hint,wd))));wn=cr(wd,we);}
static v key(const v*k,int n,float t){t=cl(t,0,1)*(n-1);int i=t;if(i>n-2)i=n-2;return lp(k[i],k[i+1],t-i);}
static float ez(float a){return a*a*(3-2*a);}
// squelette commun des bipèdes : hauteur de hanche, largeur, bras
static void biped(float hz,float hw,float ch,float sw,float leg,float arm,float stride,float lift){
 float ph=T*6.2832f,b=0,lean=2,walk=an==1;fall=sink=0;
 v a=V(stride*.15f,-hw,0),c=V(-stride*.15f,hw,0);
 if(walk){a=V(stride*cosf(ph),-hw,mx(0,-sinf(ph))*lift);c=V(-stride*cosf(ph),hw,mx(0,sinf(ph))*lift);b=fabsf(sinf(ph))*1.3f;lean=4;}
 if(an==0)b=sinf(ph)*.5f;
 if(an==2){lean=T<.35f?-3:T<.7f?8:4;a.x=6;c.x=-5;b=-1.5f;}
 if(an==3){fall=ez(cl(T*1.15f,0,1))*1.5f;b=-3*T;}
 fR=a;fL=c;pel=V(0,0,hz+b);che=ad(pel,V(lean,0,ch));hed=ad(che,V(lean*.6f+1,0,ch*.72f));
 hipR=ad(pel,V(0,-hw*.75f,0));hipL=ad(pel,V(0,hw*.75f,0));fR.z+=2.5f;fL.z+=2.5f;
 kR=ik(hipR,fR,leg,leg,V(1,-.15f,0));kL=ik(hipL,fL,leg,leg,V(1,.15f,0));
 float tw=walk?cosf(ph)*2.5f:0;sR=ad(che,V(-tw,-sw,ch*.32f));sL=ad(che,V(tw,sw,ch*.32f));
 hR=ad(che,V(7-tw*1.6f,-sw-3,-arm*.62f));hL=ad(che,V(3+tw*2.4f,sw+3,-arm*.8f));
 frame(V(.55f,-.15f,.83f),V(1,0,-.4f));
}
static void slash(float s,float cx){ // balayage d'arme
 v h[]={{-6,-16,8},{-9,-13,16},{9,-9,14},{20,-2,-2},{15,3,-10},{8,-12,-10}},w[]={{-.5,-.1,.86},{-.85,0,.5},{.5,0,.86},{.96,.15,-.1},{.7,.4,-.5},{.6,-.1,.6}};
 hR=ad(che,ml(key(h,6,T),s));hR.x+=cx;frame(key(w,6,T),V(.7f,0,-.7f));hL=ad(che,V(-2*s,15*s,-10*s));}
static void arms(float l){eR=ik(sR,hR,l,l,V(-.6f,-.7f,-.3f));eL=ik(sL,hL,l,l,V(-.6f,.7f,-.3f));}
// Course du héros : appui court, temps de vol, buste penché. Pied droit au sol à T=0, gauche à T=0,5.
static v pied(float ph,float y){ph-=6.2832f*floorf(ph/6.2832f);float g=2.2f,z=ph<g?0:11.5f*sinf((ph-g)/(6.2832f-g)*3.1416f);float x=ph<g?14.5f-29*ph/g:-14.5f*cosf((ph-g)/(6.2832f-g)*3.1416f);return V(x,y,z+2.5f);}
static void run(void){float ph=T*6.2832f,b=1.7f*cosf(2*ph+1.1f),tw=cosf(ph)*4.2f;fR=pied(ph,-4.2f);fL=pied(ph+3.1416f,4.2f);
 pel=V(0,0,21.6f+b);che=ad(pel,V(6,0,12.4f));hed=ad(che,V(4.4f,0,8.6f));hipR=ad(pel,V(tw*.35f,-3.9f,0));hipL=ad(pel,V(-tw*.35f,3.9f,0));
 kR=ik(hipR,fR,12.2f,12.2f,V(1,-.12f,.2f));kL=ik(hipL,fL,12.2f,12.2f,V(1,.12f,.2f));sR=ad(che,V(-tw,-9.5f,4.1f));sL=ad(che,V(tw,9.5f,4.1f));
 hR=ad(che,V(6-tw*1.7f,-12.5f,-8.5f-tw*.6f));hL=ad(che,V(6+tw*2.2f,11,-7.5f+tw*1.1f));frame(V(.62f,-.12f,.78f-tw*.03f),V(1,0,-.4f));}
#include "isaure.h"
static void setup(void){
 sc=1;if(E==10){v r=V(.7071f,-.7071f,0),u=V(-.35355f,-.35355f,.8660f);wd=nm(ad(ml(r,.62f),ml(u,.78f)));we=nm(ad(ml(r,.78f),ml(u,-.62f)));wn=cr(wd,we);hR=ml(wd,-3);return;}
 switch(E){
 case 16:isaureSetup();break;
 case 0:biped(23,5.2f,13,9.5f,12.2f,18,8.5f,5);if(an==1)run();if(an==2)slash(1,0);arms(9.5f);break;
 case 1:biped(22,4.2f,12,8,11.6f,18,7,4);if(an==2)slash(.95f,0);if(an<2){hL=ad(che,V(12,8,-4));}arms(9.3f);if(an==3){fall=T*1.55f;sink=T*4;}break;
 case 3:biped(12,6,10,10,6.5f,12,4.5f,3);if(an==2)che.x+=T<.5f?-5:4;arms(6.5f);break;
 case 4:biped(16,9,15,17,8.6f,24,6,4);if(an==2){v k[]={{4,0,14},{-2,0,24},{8,0,20},{18,0,-16},{16,0,-18}};v q=key(k,5,T);hR=ad(che,V(q.x,-10,q.z));hL=ad(che,V(q.x,10,q.z));}else{hR.z-=2;hL.z-=2;}arms(13);if(an==3){fall=T*.4f;}break;
 case 5:biped(20,4,14,7,10.5f,16,4,2);hR=ad(che,V(11,-9,an==2?4+9*sinf(T*3.14f):1));arms(9);frame(V(.1f,-.1f,1),V(1,0,0));break;
 case 11:biped(22,5,12,9,11.6f,18,5.5f,2.5f);if(an<2){che.x+=2.5f;hed.x+=4;hL=ad(che,V(11,9,-3));}if(an==2)slash(1,0);arms(9.4f);break;
 case 12:biped(24,4.4f,13,8.2f,12.6f,18,7.5f,4);frame(V(.25f,0,1),V(1,0,0));hR=ad(che,V(8,-10,-7));if(an==2){v k[]={{-6,-11,5},{-10,-11,8},{8,-9,6},{17,-8,2},{12,-9,-2}};hR=ad(che,key(k,5,T));frame(V(1,0,.12f),V(0,0,1));hL=ad(che,V(12,9,1));}arms(9.6f);break;
 case 14:biped(20,4,15,7.4f,10.5f,17,3,1);{float w=an==2?1:.25f+.1f*sinf(T*6.28f);hR=ad(che,V(9,-10-3*w,-6+18*w));hL=ad(che,V(9,10+3*w,-6+18*w));}arms(9.4f);break;
 case 17:biped(24,4.6f,13,8.6f,12.6f,18,8,4.5f);if(an<2)hL=ad(che,V(11,9,-1));if(an==2)slash(1,0);arms(9.6f);if(an!=2)frame(V(.25f,-.1f,1),V(1,0,0));break;
 case 21:biped(16,3.4f,10,6,8.4f,13,5.5f,3);arms(7);break;
 case 20:biped(32,7,24,15,17,33,9.5f,5);if(an==2)slash(1.7f,2);arms(17.5f);break;
 case 15:biped(30,8,22,16,16,32,9,5);if(an==2)slash(1.75f,2);arms(17);break;
 case 6:biped(25,10,20,21,13.5f,30,9,5);if(an==2)slash(1.75f,2);arms(17);break;}
}
static void leg2(v p,float r,int up,int lo,float br){
 S(cap(p,hipR,kR,r,r*.78f),up,2);S(cap(p,hipL,kL,r,r*.78f),up,2);U(cap(p,kR,fR,r*.85f,br),lo);U(cap(p,kL,fL,r*.85f,br),lo);
 U(el(p,ad(fR,V(2.2f,0,-.6f)),V(br*1.9f,br*1.05f,br)),lo);U(el(p,ad(fL,V(2.2f,0,-.6f)),V(br*1.9f,br*1.05f,br)),lo);}
static v wl(v p){v q=sb(p,hR);return V(dt(q,wd),dt(q,we),dt(q,wn));}
static void weapon(v p,int w){v q=wl(p);
 if(w==1){U(cap(q,V(-10,0,0),V(20,0,0),1.05f,1),WOOD);U(cap(q,V(-3,0,0),V(3,0,0),1.35f,1.35f),LEATHER);
  float a=hypotf(q.x-18,q.y-2.5f)-8.6f,b=hypotf(q.x-27.5f,q.y-1)-6.5f,c=hypotf(q.x-8.5f,q.y-1)-6.5f,d=mx(mx(a,-b),mx(-c,-q.y+.3f));
  U(mx(d,fabsf(q.z)-mx(.35f,1.5f-q.y*.13f))*.85f,STEEL);U(bx(sb(q,V(18,0,0)),V(3.2f,1.9f,1.9f),.6f),DARK);U(cap(q,V(18,-1,0),V(18,-5.5f,0),1.5f,.3f),STEEL);}
 else if(w==2){U(cap(q,V(-9,0,0),V(12,0,0),1.1f,1.7f),WOOD2);U(cap(q,V(12,0,0),V(25,0,0),2.4f,4.3f),WOOD);
  for(int i=0;i<2;i++){float x=15+i*7,r=3.3f+i*1.1f;U(mx(fabsf(hypotf(q.y,q.z)-r)-.55f,fabsf(q.x-x)-1),IRON);}
  float a=atan2f(q.z,q.y),s=1.0472f,k=(roundf(a/s))*s;U(cap(q,V(21.5f,cosf(k)*3,sinf(k)*3),V(22,cosf(k)*7,sinf(k)*7),1,.2f),STEEL);}
 else if(w==3){U(cap(q,V(-15,0,0),V(27,0,0),1.05f,1),WOOD2);U(cap(q,V(8,0,0),V(9,-3.5f,0),.8f,.8f),WOOD);U(cap(q,V(-3,0,0),V(3,0,0),1.35f,1.35f),LEATHER);
  float cxx=7,cy=2,r=hypotf(q.x-cxx,q.y-cy),a=atan2f(q.y-cy,q.x-cxx),t=cl(a/1.35f,0,1),wdh=2.5f*(1-t)+.25f;
  float d=mx(fabsf(r-19.5f)-wdh,mx(-a*18,(a-1.35f)*18));U(mx(d,fabsf(q.z)-.55f)*.85f,STEEL);U(sph(q,V(26.5f,1,0),2),IRON);}
}
static void head(v p,int skin){v h=hed;
 S(cap(p,che,h,3.4f,2.8f),skin,2);S(el(p,h,V(4.5f,4,5.2f)),skin,1.5f);S(el(p,ad(h,V(3.7f,0,-3)),V(1.9f,2.7f,1.8f)),skin,1.5f);
 S(cap(p,ad(h,V(4.2f,0,1)),ad(h,V(5.6f,0,-1.2f)),.7f,1),skin,.8f);S(cap(p,ad(h,V(3.9f,-2,1.5f)),ad(h,V(3.9f,2,1.5f)),.8f,.8f),skin,.8f);
 U(sph(p,ad(h,V(4.05f,-1.6f,.5f)),.62f),BLACK);U(sph(p,ad(h,V(4.05f,1.6f,.5f)),.62f),BLACK);}
static void hero(v p){
 int ar=A; int mat=ar==0?SKIN:ar==1?FUR:DARK;
 leg2(p,3.5f,LEATHER,ar==2?DARK:FUR,2.6f);
 U(cap(p,ad(kR,V(0,0,-2)),ad(kR,V(0,0,-3.5f)),3.6f,3.4f),LEATHER);U(cap(p,ad(kL,V(0,0,-2)),ad(kL,V(0,0,-3.5f)),3.6f,3.4f),LEATHER);
 // torse
 S(el(p,ad(pel,V(0,0,2)),V(5.2f,6.8f,5)),LEATHER,2);
 S(cap(p,ad(pel,V(0,-2.2f,4)),ad(che,V(0,-3,0)),5,5.4f),SKIN,3);S(cap(p,ad(pel,V(0,2.2f,4)),ad(che,V(0,3,0)),5,5.4f),SKIN,3);
 S(el(p,ad(che,V(3.2f,-3.7f,.6f)),V(3,4,3.2f)),SKIN,1.2f);S(el(p,ad(che,V(3.2f,3.7f,.6f)),V(3,4,3.2f)),SKIN,1.2f);
 // bras
 S(sph(p,sR,4.3f),SKIN,2);S(sph(p,sL,4.3f),SKIN,2);
 S(cap(p,sR,eR,3.2f,2.5f),SKIN,1.5f);S(cap(p,sL,eL,3.2f,2.5f),SKIN,1.5f);S(cap(p,eR,hR,2.6f,1.9f),SKIN,1);S(cap(p,eL,hL,2.6f,1.9f),SKIN,1);
 U(cap(p,lp(eR,hR,.35f),lp(eR,hR,.85f),3,2.6f),ar==2?STEEL:LEATHER);U(cap(p,lp(eL,hL,.35f),lp(eL,hL,.85f),3,2.6f),ar==2?STEEL:LEATHER);
 U(sph(p,hR,2.3f),SKIN);U(sph(p,hL,2.3f),SKIN);
 // pagne de fourrure et ceinture
 {v q=sb(p,pel);float w=.5f*sinf(atan2f(q.y,q.x)*9);float r=hypotf(q.x*1.15f,q.y)-(6.6f-(q.z)*.22f)-w;U(mx(fabsf(r)-.7f,mx(q.z-2.5f,-9-w*1.5f-q.z))*.75f,FUR);
  U(mx(fabsf(hypotf(q.x*1.2f,q.y)-7)-.9f,fabsf(q.z-3)-1.5f)*.85f,LEATHER);U(bx(sb(q,V(6.2f,0,3)),V(.9f,2.1f,1.9f),.4f),GOLD);}
 if(ar==0){v a=ad(che,V(6.4f,-7.5f,5)),b=ad(pel,V(5.8f,5,5)),c=ad(che,V(-5.6f,-6,5)),d=ad(pel,V(-5.2f,5,5));U(cap(p,ad(a,V(-3,0,0)),b,1,1),LEATHER);U(cap(p,ad(c,V(0,0,0)),d,1,1),LEATHER);
  U(el(p,ad(sL,V(0,1,1.5f)),V(5.4f,5,3.8f)),FUR);}
 if(ar==1){v q=sb(p,che);float g=(.8f*sinf(atan2f(q.y,q.x)*7+q.z*.2f));float z=q.z,r=hypotf(q.x*1.1f+1.5f,q.y)-(8.2f-z*.21f)-g;float back=mx(fabsf(r)-.8f,mx(z-7,-24-g-z));
  float open=q.x-3.5f-z*-.02f;U(mx(back,open)*.7f,GREEN);U(mx(mx(fabsf(r)-1,mx(z-7,-13-z)),fabsf(fabsf(q.y)-6)-2.6f)*.7f,GREEN);
  for(int i=0;i<9;i++){float a=i*.698f;U(sph(p,ad(che,V(cosf(a)*6-1,sinf(a)*8.3f,6.5f+.6f*(i%2))),2.9f),FUR);}
  U(cap(p,sR,lp(sR,eR,.9f),4.4f,3.7f),GREEN);U(cap(p,sL,lp(sL,eL,.9f),4.4f,3.7f),GREEN);U(bx(sb(p,ad(che,V(6.6f,3.5f,-5))),V(1,2.4f,2.6f),.3f),CLOTH);}
 if(ar==2){S(el(p,ad(che,V(.8f,0,-.5f)),V(7.6f,9.3f,8)),DARK,1);U(mx(fabsf(el(p,ad(che,V(.8f,0,-.5f)),V(8,9.7f,8.4f)))-.35f,fabsf(p.y-che.y)-.8f),EMBER);
  U(el(p,ad(pel,V(.5f,0,5.5f)),V(6.4f,7.8f,3)),IRON);
  for(int s=-1;s<2;s+=2){v h=s<0?sR:sL;U(el(p,ad(h,V(0,s*1.f,2.2f)),V(6,5.6f,4.6f)),DARK);U(el(p,ad(h,V(0,s*2.6f,-1)),V(5.2f,4.4f,4)),IRON);U(cap(p,ad(h,V(0,s*2,5)),ad(h,V(-1,s*5,10.5f)),1.7f,.3f),STEEL);}
  U(mx(fabsf(hypotf(p.x-che.x,p.y-che.y)-6)-.9f,fabsf(p.z-che.z-7.5f)-2),DARK);
  U(cap(p,ad(kR,V(2,0,0)),ad(kR,V(2.4f,0,-1)),3.2f,2.6f),STEEL);U(cap(p,ad(kL,V(2,0,0)),ad(kL,V(2.4f,0,-1)),3.2f,2.6f),STEEL);}
 head(p,SKIN);v h=hed;
 // chevelure, tresse et barbe
 U(el(p,ad(h,V(-1.5f,0,2.2f)),V(4.6f,4.6f,4.7f)),HAIR);U(cap(p,ad(h,V(-3.5f,-2,0)),ad(h,V(-6,-3,-9)),3,1.2f),HAIR);U(cap(p,ad(h,V(-3.5f,2,0)),ad(h,V(-6,3,-10)),3,1.2f),HAIR);
 U(el(p,ad(h,V(4,0,-4.2f)),V(2.4f,3.2f,3)),HAIR);U(cap(p,ad(h,V(4.6f,0,-5)),ad(h,V(6.2f,0,-11)),1.9f,.7f),HAIR);U(sph(p,ad(h,V(5.9f,0,-9.4f)),1.25f),GOLD);
 U(cap(p,ad(h,V(4.3f,-3,1.9f)),ad(h,V(4.3f,3,1.9f)),.55f,.55f),HAIR);
}
static void skel(v p){
 int s=BONE;for(int i=0;i<2;i++){v h=i?hipL:hipR,k=i?kL:kR,f=i?fL:fR;U(cap(p,h,k,1.2f,1),s);U(sph(p,k,1.8f),s);U(cap(p,k,f,1.1f,.9f),s);U(cap(p,f,ad(f,V(5,0,-1.4f)),1.3f,.9f),s);
  h=i?sL:sR;k=i?eL:eR;f=i?hL:hR;U(sph(p,h,2),s);U(cap(p,h,k,1.1f,.95f),s);U(sph(p,k,1.5f),s);U(cap(p,k,f,1,.9f),s);U(sph(p,f,1.7f),s);U(cap(p,h,ad(che,V(1,0,4.5f)),.9f,.9f),s);}
 S(el(p,pel,V(2.8f,5,2.6f)),s,1);U(cap(p,pel,che,1.4f,1.4f),s);U(cap(p,che,hed,1.3f,1.2f),s);
 for(int i=0;i<5;i++){v q=sb(p,ad(che,V(1.4f,0,3.6f-i*2.6f)));q=ry(q,.25f);float w=6.3f-fabsf(i-1.5f)*.75f,r=hypotf(q.x*1.25f,q.y)-w;float d=hypotf(r*.85f,q.z)-.75f;if(i>2)d=mx(d,q.x-3.5f);U(d,s);}
 U(cap(p,ad(che,V(6,0,3.5f)),ad(che,V(6,0,-3)),.9f,.6f),s);
 v h=hed;U(el(p,ad(h,V(-.4f,0,1)),V(5,4.3f,4.8f)),s);S(bx(sb(p,ad(h,V(2.8f,0,-2.6f))),V(2.1f,2.5f,2.2f),.8f),s,1);
 X(sph(p,ad(h,V(4.6f,-1.8f,.4f)),1.45f),BLACK);X(sph(p,ad(h,V(4.6f,1.8f,.4f)),1.45f),BLACK);X(sph(p,ad(h,V(5.2f,0,-1.6f)),.7f),BLACK);
 U(sph(p,ad(h,V(3.7f,-1.8f,.4f)),.75f),EYE);U(sph(p,ad(h,V(3.7f,1.8f,.4f)),.75f),EYE);
 U(bx(sb(p,ad(h,V(2.6f,0,-5.4f))),V(2.3f,2.2f,.8f),.5f),s);
 {v q=sb(p,pel);U(mx(fabsf(hypotf(q.x*1.3f,q.y)-5.4f)-.5f,mx(q.z-1,-9-3*sinf(q.y*1.7f)-q.z))*.7f,CLOTH);}
 // lame ébréchée
 v q=wl(p);U(cap(q,V(-4,0,0),V(4,0,0),1,1),LEATHER);U(bx(sb(q,V(4.5f,0,0)),V(.7f,3.6f,1),.3f),RUST);float n=.7f*fabsf(sinf(q.x*.9f));U(mx(bx(sb(q,V(14,0,0)),V(10,1.9f-n*.5f,.5f),.2f),(q.x+q.y*.8f-23))*.85f,RUST);
}
static void ram(v p){ // charognard laineux
 float ph=T*6.2832f,b=an==1?fabsf(sinf(ph))*2:0,lx=0,hz=0;if(an==2){lx=T<.4f?-4*T/.4f:T<.7f?9:3;hz=T<.4f?-4:0;}
 v o=V(lx,0,b);float roll=0;if(an==3)roll=ez(cl(T*1.2f,0,1))*1.45f;
 p=rx(V(p.x,p.y,p.z),-roll);if(roll>0)p.z-=0;
 for(int i=0;i<4;i++){float s=(i&1)?1:-1,f=(i&2)?1:-1,a=ph+((i==0||i==3)?0:3.14f);v h=V(f*8,s*4.6f,13+b),t=V(f*8.5f+(an==1?5*cosf(a):0)+(an==2?lx*.3f:0),s*5,1.4f+(an==1?mx(0,-sinf(a))*4:0)),k=ik(ad(h,V(lx*.6f,0,0)),t,6.5f,6.5f,V(f,0,0));U(cap(p,ad(h,V(lx*.6f,0,0)),k,2.2f,1.5f),HIDE);U(cap(p,k,t,1.4f,1.1f),HIDE);U(sph(p,t,1.6f),BLACK);}
 v q=sb(p,ad(o,V(0,0,18)));float lump=1.3f*(sinf(q.x*.75f)*sinf(q.y*.8f+1)*sinf(q.z*.8f)+.35f*sinf(q.x*1.9f+q.z)*sinf(q.y*1.7f));
 U((el(q,V(0,0,0),V(14,9.5f,9.6f))-lump)*.7f,WOOL);S((el(q,V(9,0,4),V(7,7,7))-lump)*.7f,WOOL,3);
 for(int i=0;i<4;i++)U(cap(q,V(6-i*5.5f,0,8.5f),V(3.5f-i*5.5f,0,14.5f-i),1.5f,.3f),BONE);
 v h=ad(o,V(18+lx*.4f,0,21+hz));U(cap(p,ad(o,V(11,0,20)),h,5,4),HIDE);U(cap(p,h,ad(h,V(8.5f,0,-4.5f)),4,2.4f),HIDE);
 U(cap(p,ad(h,V(7,0,-6)),ad(h,V(1,0,-5)),1.6f,1.7f),HIDE);U(sph(p,ad(h,V(10.3f,0,-4)),1.3f),BLACK);
 for(int s=-1;s<2;s+=2){U(sph(p,ad(h,V(3.8f,s*3,.7f)),1.1f),EYE);v w=sb(p,ad(h,V(-1.5f,s*5.6f,.5f)));float a=atan2f(w.z,w.x),r=hypotf(w.x,w.z);float e=2.1f;U(hypotf(r-4.4f,w.y-s*(a+3)*.45f)-e*(.62f+.13f*a)*.95f,BONE);U(cap(p,ad(h,V(8,s*1.5f,-6)),ad(h,V(9,s*2.2f,-2.8f)),.7f,.2f),BONE);}
 U(cap(p,ad(o,V(-13,0,20)),ad(o,V(-18,0,16+2*sinf(ph))),2.4f,1.3f),WOOL);
}
static void bell(v p){ // souffleur de suie
 leg2(p,2.8f,IRON,DARK,2.7f);v o=ad(pel,V(che.x*.5f,0,7));float puff=an==2?(T<.5f?1+T*.28f:1.14f-(T-.5f)*.3f):1;
 U(el(p,o,ml(V(11,11.5f,11),puff)),IRON);U(mx(fabsf(el(p,o,ml(V(11.6f,12.1f,11.6f),puff)))-.4f,fabsf(p.z-o.z-3)-1),RUST);U(mx(fabsf(el(p,o,ml(V(11.6f,12.1f,11.6f),puff)))-.4f,fabsf(p.z-o.z+4)-1),RUST);
 v f=ad(o,V(10*puff,0,-.5f));X(el(p,f,V(3,5,3.3f)),HOT);for(int i=-1;i<2;i++)U(cap(p,ad(f,V(.8f,i*2.6f,-3.4f)),ad(f,V(.8f,i*2.6f,3.4f)),.55f,.55f),DARK);
 v q=sb(p,ad(o,V(che.x*.3f,0,0)));float r0=5.6f,ro=mx(fabsf(hypotf(q.x,q.y)-(r0-(q.z-9)*.07f))-.9f,mx(8-q.z,q.z-25));U(ro*.9f,DARK);U(mx(hypotf(q.x,q.y)-4,fabsf(q.z-21)-1),HOT);U(mx(fabsf(hypotf(q.x,q.y)-5.6f)-1.2f,fabsf(q.z-24.5f)-1.3f),RUST);
 for(int s=-1;s<2;s+=2)U(sph(q,V(5.4f,s*2,16.5f),1.15f),EYE);
 U(cap(p,sR,eR,2.2f,1.9f),RUST);U(cap(p,sL,eL,2.2f,1.9f),RUST);U(cap(p,eR,hR,2,1.7f),IRON);U(cap(p,eL,hL,2,1.7f),IRON);U(sph(p,hR,2.8f),DARK);U(sph(p,hL,2.8f),DARK);
 U(cap(p,ad(o,V(-8,5,4)),ad(o,V(-13,5,15)),1.7f,1.7f),RUST);U(cap(p,ad(o,V(-8,-5,4)),ad(o,V(-13,-5,11)),1.7f,1.7f),RUST);}
static float rk(v p,v c,v h,float a,float b){v q=rx(rz(sb(p,c),a),b);float d=bx(q,h,1.6f);v n=V(fabsf(q.x),fabsf(q.y),fabsf(q.z));return mx(d,(n.x/h.x+n.y/h.y+n.z/h.z-2.05f)*mn(h.x,mn(h.y,h.z))*.6f);}
static void golem(v p){float cr_=an==3?T*8:0;v o=ad(pel,V(che.x*.6f,0,11-cr_));
 U(rk(p,lp(hipR,kR,.5f),V(5.5f,5.5f,7),.3f,.1f),ROCK);U(rk(p,lp(hipL,kL,.5f),V(5.5f,5.5f,7),-.3f,.1f),ROCK);U(rk(p,ad(fR,V(1,0,1.8f)),V(7,5.5f,4.5f),.2f,0),ROCK);U(rk(p,ad(fL,V(1,0,1.8f)),V(7,5.5f,4.5f),-.2f,0),ROCK);
 U(sph(p,o,10),EMBER);U(rk(p,ad(o,V(1.5f,-6.5f,3)),V(10,8,11),.4f,.2f),ROCK);U(rk(p,ad(o,V(1.5f,7,2)),V(10,8,10),-.5f,-.25f),ROCK);U(rk(p,ad(o,V(-3,0,7)),V(9,13,7),.1f,.1f),ROCK);U(rk(p,ad(o,V(0,0,-7)),V(8.5f,9.5f,5),.6f,0),ROCK);
 v h=ad(o,V(9,0,11.5f));U(rk(p,h,V(5.5f,5.5f,5),.2f,.1f),STONE);for(int s=-1;s<2;s+=2)U(sph(p,ad(h,V(4.7f,s*2.2f,.3f)),1.35f),HOT);
 U(rk(p,ad(sR,V(0,-2,-cr_)),V(7,6.5f,6.5f),.5f,.4f),STONE);U(rk(p,ad(sL,V(0,2,-cr_)),V(7,6.5f,6.5f),-.5f,-.4f),STONE);
 U(cap(p,sR,eR,3,3),EMBER);U(cap(p,sL,eL,3,3),EMBER);U(rk(p,lp(eR,hR,.3f),V(5,5,6.5f),.2f,.3f),ROCK);U(rk(p,lp(eL,hL,.3f),V(5,5,6.5f),-.2f,-.3f),ROCK);U(rk(p,hR,V(7,6.5f,6.5f),.7f,.2f),STONE);U(rk(p,hL,V(7,6.5f,6.5f),-.7f,.2f),STONE);}
static void ringer(v p){ // sonneuse voilée
 v q=sb(p,V(0,0,0));float a=atan2f(q.y,q.x),z=p.z,sw=an==1?sinf(T*6.2832f)*1.2f:0;float r=9.8f-z*.135f+.7f*sinf(a*8+sw)*cl(1-z/34,0,1);q.x-=che.x*z/40;
 U(mx(hypotf(q.x,q.y)-r,mx(1-z+sinf(a*5)*.9f,z-37))*.75f,ROBE);S(el(p,ad(che,V(0,0,3)),V(5.5f,8.5f,5)),ROBE,3);
 v h=ad(hed,V(1,0,-1));U(el(p,h,V(6,5.7f,7)),HOOD);U(cap(p,ad(h,V(-2,0,4)),ad(h,V(-7,0,8)),3.4f,.6f),HOOD);X(el(p,ad(h,V(5,0,-.6f)),V(4,3.6f,4.8f)),BLACK);U(el(p,ad(h,V(3,0,-.6f)),V(2,2.9f,4)),LINEN);
 for(int s=-1;s<2;s+=2)U(sph(p,ad(h,V(4.8f,s*1.2f,.4f)),.55f),BLACK);
 U(cap(p,sR,eR,3,3.3f),ROBE);U(cap(p,eR,hR,3.4f,3.7f),ROBE);U(cap(p,sL,eL,3,3.3f),ROBE);U(cap(p,eL,hL,3.4f,3.2f),ROBE);U(sph(p,hR,1.7f),LINEN);
 U(cap(p,V(hR.x,hR.y,3),ad(hR,V(0,0,20)),.95f,.95f),WOOD2);v t=ad(hR,V(0,0,20));U(cap(p,t,ad(t,V(8,0,1)),.9f,.8f),WOOD2);
 v b=sb(p,ad(t,V(8,0,0)));b=ry(b,an==2?.6f*sinf(T*12.6f):an==1?.2f*sinf(T*6.28f):0);float br=2.6f+cl(-b.z-3,0,9)*.28f+mx(0,-b.z-9)*.7f;U(mx(hypotf(b.x,b.y)-br,mx(-11-b.z,b.z+1.6f))*.75f,BELL);U(sph(b,V(0,0,-11.5f),1.5f),IRON);
 for(int i=0;i<5;i++){float g=i*.5f-1;U(sph(p,ad(che,V(5.6f*cosf(g),7*sinf(g),1-1.5f*cosf(g))),1.1f),BONE);}}
static void smith(v p){ // Orvain
 leg2(p,6.3f,LEATHER,IRON,5);v o=ad(che,V(1.5f,0,-6));
 S(el(p,ad(pel,V(1,0,4)),V(12,14,9)),LEATHER,3);S(el(p,o,V(14,17.5f,16)),IRON,4);S(el(p,ad(che,V(-3,0,8)),V(11,18,8)),SKIN,3);
 v f=ad(o,V(12.5f,0,0));X(cap(p,ad(f,V(-1,0,0)),ad(f,V(5,0,0)),8.6f,8.6f),HOT);
 {v q=sb(p,f);U(hypotf(hypotf(q.y,q.z)-9,q.x*.8f)-1.5f,DARK);for(int i=-1;i<2;i++)U(cap(p,ad(f,V(.6f,i*4.f,-8)),ad(f,V(.6f,i*4.f,8)),1,1),DARK);}
 for(int s=-1;s<2;s+=2){v h=s<0?sR:sL,e=s<0?eR:eL,g=s<0?hR:hL;S(sph(p,h,8),SKIN,3);U(cap(p,h,e,6.3f,5.2f),SKIN);U(cap(p,e,g,5.3f,4.2f),SKIN);U(cap(p,lp(e,g,.3f),lp(e,g,.8f),6.2f,5.8f),IRON);U(sph(p,g,5),LEATHER);U(cap(p,ad(o,V(-10,s*8,6)),ad(o,V(-17,s*9,27)),3,2.7f),RUST);U(sph(p,ad(o,V(-17,s*9,28)),2.6f),EMBER);}
 v h=ad(hed,V(3,0,-1));S(el(p,h,V(6,5.6f,7)),SKIN,2);S(el(p,ad(h,V(4,0,-3)),V(3.5f,4,3)),SKIN,1);U(mx(fabsf(el(p,h,V(6.5f,6.1f,7.4f)))-.5f,fabsf(p.z-h.z-1.4f)-1.7f),LINEN);U(cap(p,ad(h,V(-6,1,1)),ad(h,V(-11,4,-7)),1.4f,.6f),LINEN);
 U(el(p,ad(h,V(4.8f,0,-6)),V(3.6f,4.8f,5)),GREY);U(cap(p,ad(h,V(5,0,-7)),ad(h,V(8,0,-17)),3.4f,.8f),GREY);S(cap(p,ad(h,V(5.6f,0,.6f)),ad(h,V(7.3f,0,-2)),1,1.5f),SKIN,1);
 v q=wl(p);U(cap(q,V(-14,0,0),V(33,0,0),1.7f,1.7f),WOOD2);U(bx(sb(q,V(34,0,0)),V(7,12,7),1.4f),IRON);U(bx(sb(q,V(34,10.5f,0)),V(6.2f,2.4f,6.2f),.8f),EMBER);U(bx(sb(q,V(34,-7,0)),V(7.6f,1.2f,7.6f),.4f),RUST);}

static void horn(v p,v c,int s,float k){v w=ml(sb(p,c),1/k);float a=atan2f(w.z,w.x),r=hypotf(w.x,w.z);U((hypotf(r-4.4f,w.y-s*(a+3)*.45f)-2.1f*(.62f+.13f*a)*.95f)*k*.9f,BONE);}
static void helm(v q,int k){float d;
 if(k==0){d=mx(fabsf(el(q,V(-.3f,0,.6f),V(6.2f,5.9f,6.8f)))-.55f,-(ln(sb(q,V(6.2f,0,-1.6f)))-5.2f));U(d*.85f,GREEN);U(cap(q,V(-4,0,4),V(-8.5f,0,3),2.6f,.7f),GREEN);U(mx(cone(sb(q,V(-.8f,0,0)),-8.5f,-4.5f,7.6f,5.6f),-cone(sb(q,V(-.3f,0,0)),-9,-4,6.8f,4.9f)),GREEN);}
 if(k==1||k==4){d=mx(el(q,V(-.6f,0,1.4f),V(5.9f,5.6f,6)),1.4f-q.z);U(d,LEATHER);U(mx(fabsf(hypotf(q.x+.6f,q.y)-5.7f)-.55f,fabsf(q.z-1.8f)-.9f),k==4?GOLD:FUR);for(int i=-1;i<2;i++)U(mx(fabsf(el(q,V(-.6f,0,1.4f),V(6,5.7f,6.1f)))-.3f,mx(fabsf(q.y*.9f+i*2.6f)-.35f,1.8f-q.z)),WOOD);
  for(int s=-1;s<2;s+=2)U(cap(q,V(-.3f,s*5.3f,1.5f),V(.6f,s*4.6f,-4),1.1f,.8f),LEATHER);}
 if(k==4){for(int s=-1;s<2;s+=2)horn(q,V(-1,s*7.2f,3),s,1.05f);for(int i=0;i<9;i++){float a=i*.698f;U(sph(q,V(cosf(a)*5-.6f,sinf(a)*4.9f,3.6f+(i%2)*.7f),1.9f),WOOL);}U(sph(q,V(5.6f,0,3.2f),1.2f),EMBER);}
 if(k==2){d=mx(el(q,V(-.5f,0,1.2f),V(6,5.8f,6.4f)),1.2f-q.z);U(d,IRON);U(mx(hypotf(q.x+.3f,q.y)-7.6f,fabsf(q.z-1.5f)-.45f),RUST);U(cap(q,V(4.4f,0,4),V(6.6f,0,4),2.1f,2.1f),BELL);U(cap(q,V(6.7f,0,4),V(7.3f,0,4),1.6f,1.6f),HOT);U(mx(fabsf(el(q,V(-.5f,0,1.2f),V(6.2f,6,6.6f)))-.4f,mx(fabsf(q.y)-.9f,1.5f-q.z)),RUST);}
 if(k==3){d=mx(el(q,V(-.2f,0,.2f),V(6.3f,5.9f,7.4f)),-4.4f-q.z);d=mx(d,-el(q,V(-.2f,0,-.6f),V(5,4.7f,6)));d=mx(d,-(mx(fabsf(q.z-.3f)-.75f,2.2f-q.x)));U(d*.9f,DARK);U(cap(q,V(5.9f,0,3.6f),V(6.6f,0,-3.8f),.75f,.6f),STEEL);U(mx(fabsf(el(q,V(-.2f,0,.2f),V(7.1f,6.6f,8.4f)))-.5f,mx(fabsf(q.y)-.7f,2-q.z)),STEEL);U(mx(el(q,V(-.2f,0,-.2f),V(5.2f,4.9f,6.2f)),2.5f-q.x),BLACK);for(int s=-1;s<2;s+=2)U(cap(q,V(4.9f,s*2.6f,-1.8f),V(4.2f,s*3.7f,-3.6f),.5f,.4f),EMBER);}
 if(k==5){U(mx(fabsf(el(q,V(-.2f,0,.4f),V(5.7f,5.4f,6.6f)))-.6f,fabsf(q.z-.6f+.5f*sinf(q.y*.8f))-1.8f)*.8f,LINEN);U(cap(q,V(-5,1,.8f),V(-8.5f,3,-5),1.3f,.7f),LINEN);U(cap(q,V(-5,-1,.8f),V(-9,-1.5f,-3.6f),1.3f,.7f),LINEN);for(int s=-1;s<2;s+=2)U(sph(q,V(5,s*2,.7f),1.15f),EMBER);}
}
static void axe(v q,int st,int wo,int dbl,float k){U(cap(q,V(-13,0,0),V(21,0,0),1.15f,1.05f),wo);U(cap(q,V(-10,0,0),V(-4,0,0),1.5f,1.5f),LEATHER);
 for(int s=1;s>=(dbl?-1:1);s-=2){float y=q.y*s,a=hypotf(q.x-15.5f,y-2.5f)-8.6f*k,b=hypotf(q.x-15.5f-9.5f*k,y-1)-6.5f*k,c=hypotf(q.x-15.5f+9.5f*k,y-1)-6.5f*k,d=mx(mx(a,-b),mx(-c,-y+.3f));U(mx(d,fabsf(q.z)-mx(.35f,1.5f-y*.12f))*.85f,st);}
 U(bx(sb(q,V(15.5f,0,0)),V(3.2f,1.9f,1.9f),.6f),DARK);}
static void club(v q,int k){U(cap(q,V(-14,0,0),V(8,0,0),1.2f,1.7f),WOOD2);U(cap(q,V(-11,0,0),V(-5,0,0),1.6f,1.7f),LEATHER);
 if(k==0){U(cap(q,V(8,0,0),V(19,0,0),2.4f,4.5f),WOOD);U(mx(fabsf(hypotf(q.y,q.z)-3.9f)-.6f,fabsf(q.x-13)-1),IRON);}
 if(k==1){U(sph(q,V(15,0,0),6),IRON);for(int i=0;i<12;i++){float a=i*2.4f,z=-.9f+i*.163f,r=sqrtf(1-z*z);v n=V(z,r*cosf(a),r*sinf(a));U(cap(q,ad(V(15,0,0),ml(n,5)),ad(V(15,0,0),ml(n,9)),1.3f,.2f),STEEL);}}
 if(k==2||k==4){U(bx(sb(q,V(15,0,0)),V(4.6f,9,4.6f),1),k==4?DARK:IRON);U(bx(sb(q,V(15,8,0)),V(5.1f,1.2f,5.1f),.4f),k==4?EMBER:RUST);U(bx(sb(q,V(15,-8,0)),V(5.1f,1.2f,5.1f),.4f),k==4?EMBER:RUST);}
 if(k==3){v p=sb(q,V(14,0,0));float d=bx(p,V(8.5f,5.6f,5.6f),2)-.7f*ns(ml(p,.5f));U(d,ROCK);for(int s=-1;s<2;s+=2)U(mx(fabsf(bx(p,V(8.8f,5.9f,5.9f),2))-.5f,fabsf(q.x-14-s*4)-.8f),LEATHER);}}
static void scy(v q,int st,int wo,float w){U(cap(q,V(-19,0,0),V(18,0,0),1.1f,1.1f),wo);U(cap(q,V(-4,0,0),V(-3,-3.8f,0),.9f,.9f),wo);U(cap(q,V(-14,0,0),V(-10,0,0),1.5f,1.5f),LEATHER);
 float r=hypotf(q.x+2,q.y-2),a=atan2f(q.y-2,q.x+2),t=cl(a/1.35f,0,1),wd_=w*(1-t)+.3f;U(mx(mx(fabsf(r-19.5f)-wd_,mx(-a*18,(a-1.35f)*18)),fabsf(q.z)-.6f)*.85f,st);U(sph(q,V(17.5f,1,0),2.2f),IRON);}
static void boot(v q,int leg,int foot,int trim,float h){U(cap(q,V(-1.5f,0,h),V(-1.5f,0,3),3.9f,3.1f),leg);U(el(q,V(2.2f,0,1.6f),V(6.6f,3.3f,3)),foot);U(bx(sb(q,V(1.6f,0,-1)),V(6.6f,3,.8f),.5f),WOOD2);if(trim>=0){U(mx(fabsf(hypotf(q.x+1.5f,q.y)-4.1f)-.9f,fabsf(q.z-h)-1.6f),trim);}X(cap(q,V(-1.5f,0,h+2.5f),V(-1.5f,0,h+9),3,3.6f),BLACK);}
static void rngi(v p,int m,int g,int k){v n=nm(V(.62f,0,.55f)),a=V(0,1,0),b=cr(n,a);float x=dt(p,a),y=dt(p,b),z=dt(p,n);float r=hypotf(x,y);float w=2+(y<0?-y*.05f:0)*0;U(hypotf(r-9.5f,z*.62f)-w+(m==BONE?.35f*sinf(atan2f(y,x)*9):0),m);v t=ad(ml(b,b.z>0?11.5f:-11.5f),V(0,0,0));if(g>=0){U(el(p,ad(t,V(.5f,0,.5f)),V(3.8f,4.4f,3.6f)),m);U(k?rk(p,ad(t,V(1.8f,0,2)),V(3.2f,3.6f,3.2f),.4f,.3f):sph(p,ad(t,V(1.8f,0,2)),3.3f),g);}}
static void amu(v p,int k){v q=V(p.x,p.y,p.z);float r=hypotf(q.y/ .82f,q.z-6);U((hypotf(r-11,q.x)-(k==0?.9f:.7f))*.8f,k==0?LEATHER:k==1?IRON:GOLD);v c=sb(q,V(1,0,-9));
 if(k==0){for(int i=0;i<3;i++)U(sph(c,V(0,(i-1)*2.6f,fabsf(i-1.f)*1.2f),2.3f),i==1?BONE:WOOD);U(cap(c,V(0,0,-2),V(0,0,-7),1.3f,.3f),BONE);}
 if(k==1){U(mx(hypotf(c.y,c.z)-6,fabsf(c.x)-1)-.3f,RUST);U(mx(fabsf(hypotf(c.y,c.z)-4.8f)-.5f,fabsf(c.x)-1.7f),BELL);U(cap(c,V(1,0,2.6f),V(1,0,-2.6f),.9f,.6f),BELL);}
 if(k==2){U(cap(c,V(0,0,3.6f),V(0,0,-2.6f),1,4),GLASS);U(cone(c,2.6f,5,2.6f,1.6f),GOLD);}
 if(k==3){float br=2.4f+cl(4-c.z,0,9)*.3f+mx(0,-c.z-3.4f)*.8f;U(mx(hypotf(c.x,c.y)-br,mx(-5.5f-c.z,c.z-4.4f))*.75f,BELL);U(mx(fabsf(hypotf(c.x,c.y)-br)-.4f,fabsf(c.z)-.6f)*.75f,EMBER);U(cap(c,V(3.8f,-2.5f,2.4f),V(5.4f,1.8f,-4.6f),.45f,.3f),BLACK);}}
static void coat(v q,int m,int tr,int fur){float a=atan2f(q.y,q.x);float d=mx(hypotf(q.x*1.5f,q.y)-(9.6f-q.z*.14f+.6f*sinf(a*6)),fabsf(q.z)-13);U(d*.6f,m);S(el(q,V(0,0,11),V(5.4f,9.8f,4)),m,3);for(int s=-1;s<2;s+=2){U(cap(q,V(0,s*9,10),V(1,s*13.5f,-2),4,3.5f),m);U(cap(q,V(1,s*13.4f,-2),V(1,s*13.7f,-3.4f),3.9f,3.9f),tr);}
 U(mx(d-.5f,fabsf(q.z+11.5f)-1.2f)*.6f,tr);U(mx(mx(d-.35f,fabsf(q.y)-.5f),-q.x)*.6f,BLACK);U(mx(d-.6f,fabsf(q.z+1)-1.1f)*.6f,LEATHER);if(fur)for(int i=0;i<11;i++){float g=i*.571f;U(sph(q,V(cosf(g)*4.8f,sinf(g)*7,14+.6f*(i%2)),2.8f),fur);}else X(el(q,V(1,0,16),V(4,4.5f,4)),BLACK);}
static void plate(v q,int m,int tr,int glow){S(el(q,V(0,0,3),V(8,11,11)),m,1);S(cap(q,V(0,-3,-7),V(0,3,-7),6.6f,6.6f),m,3);X(el(q,V(0,0,15),V(5,6,5)),BLACK);U(mx(fabsf(hypotf(q.x*1.2f,q.y)-6.6f)-.9f,fabsf(q.z-11)-1.4f),tr);U(mx(hypotf(q.x*1.3f,q.y)-9.6f,fabsf(q.z+7)-1.5f),tr);
 for(int s=-1;s<2;s+=2){U(el(q,V(0,s*11,8.5f),V(6.4f,6,5.2f)),m);U(el(q,V(0,s*13,5),V(5.6f,4.6f,4)),tr);U(cap(q,V(0,s*4,-9),V(1,s*6,-15),4.6f,4),m);}
 if(glow){U(cap(q,V(8.3f,0,9),V(8.2f,0,-3),.9f,.9f),EMBER);U(cap(q,V(8.2f,0,3),V(7.4f,4.4f,7),.7f,.6f),EMBER);U(cap(q,V(8.2f,0,3),V(7.4f,-4.4f,7),.7f,.6f),EMBER);}else for(int i=0;i<5;i++)U(sph(q,V(8.4f-fabsf(i-2.f)*.5f,(i-2)*3.2f,8),.8f),tr);}

#include "cote.h"
#include "ile.h"
static void statics(v p){if(coast(p)||ile(p))return;switch(A){
 case 0:case 1:{float s=A?-1:1;p.y*=s;v n=ml(p,.13f);float b=2.2f*ns(n);U(rk(p,V(0,0,6),V(16,13,13),.4f,.2f)-b*.6f,ROCK);U(rk(p,V(7,-8,3),V(10,8,8),1.1f,.3f)-b*.5f,ROCK);U(rk(p,V(-9,7,2),V(8,8,7),.2f,-.3f)-b*.4f,ROCK);if(A)U(rk(p,V(-2,-2,15),V(9,8,8),.9f,.4f)-b*.5f,ROCK);break;}
 case 2:case 3:{float s=A==3?-1:1;p.y*=s;p=rz(p,A==3?1:0);float w=1.1f*sinf(p.z*.28f);p.x-=w;v t=V(2,1,30);S(cap(p,V(0,0,-2),t,5.4f,3.2f),BARK,2);for(int i=0;i<5;i++){float a=i*1.257f;S(cap(p,V(0,0,3),V(cosf(a)*11,sinf(a)*11,-2),2.8f,1),BARK,3);}
  v b[][2]={{{2,1,28},{14,-7,45}},{{2,1,28},{-10,8,48}},{{1,0,20},{-12,-10,33}},{{2,1,30},{7,10,53}},{{14,-7,45},{25,-6,52}},{{14,-7,45},{15,-16,56}},{{-10,8,48},{-20,6,57}},{{-10,8,48},{-8,17,60}},{{-12,-10,33},{-21,-9,41}},{{7,10,53},{16,15,61}}};
  for(int i=0;i<10;i++)S(cap(p,b[i][0],b[i][1],i<4?2.7f:1.4f,i<4?1.4f:.35f),BARK,1.5f);break;}
 case 4:{v q=p;float r=(q.z)*.62f;float d=(fabsf(q.y)+q.z*.68f-32)*.82f+1.2f*sinf(q.x*.2f)*sinf(q.z*.15f);U(mx(mx(fabsf(d)-.8f,fabsf(q.x)-30),-q.z),CANVAS);U(mx(mx(d,fabsf(q.x+27)-1),-q.z),CANVAS);float dd=mx(mx(d,fabsf(q.x-28)-.8f),-q.z);dd=mx(dd,-(fabsf(q.y)+q.z*.5f-13)*.8f);U(dd,CANVAS);
  U(mx(mx(fabsf(d-1.2f)-.6f,fabsf(q.x)-9),q.y-40)*.9f+(q.z<4?2:0),REDC);for(int s=-1;s<2;s+=2){U(cap(p,V(s*30,-4,53),V(s*30,30,0),1.2f,1.3f),WOOD);U(cap(p,V(s*30,4,53),V(s*30,-30,0),1.2f,1.3f),WOOD);}U(cap(p,V(-34,0,48),V(34,0,48),1.3f,1.3f),WOOD);U(mx(mx(d+2,fabsf(q.x-6)-18),fabsf(q.z-1)-1),BLACK);(void)r;break;}
 case 5:{v c[]={{-9,8,8},{9,-6,8},{-1,1,23}};float a[]={.2f,-.15f,.5f};for(int i=0;i<3;i++){v q=rz(sb(p,c[i]),a[i]);float d=bx(q,V(8,8,7.5f),.6f);U(d,WOOD);float e=mx(bx(q,V(8.7f,8.7f,8.2f),.4f),-mx(mx(mn(mx(fabsf(q.x),fabsf(q.y)),mn(mx(fabsf(q.x),fabsf(q.z)),mx(fabsf(q.y),fabsf(q.z))))-6,-99),-99));U(e,WOOD2);}U(mx(cone(sb(p,V(14,12,0)),0,14,5.4f,5),0+cone(sb(p,V(14,12,0)),0,14,6.4f,6)),WOOD2);U(mx(fabsf(hypotf(p.x-14,p.y-12)-5.6f)-.6f,fabsf(p.z-10)-1),IRON);break;}
 case 6:{for(int i=0;i<3;i++){v q=sb(p,V(0,-8+i*8,0));float h=33+3*sinf(i*5.f);U(mx(mx(hypotf(q.x,q.y)-4,-2-q.z),(q.z-h+hypotf(q.x,q.y)*2)*.45f),WOOD);}U(cap(p,V(3.8f,-12,22),V(3.8f,12,22),1.2f,1.2f),LEATHER);break;}
 case 7:{v q=p;float a=.7854f;q=rz(q,0);U(bx(sb(q,V(0,0,3)),V(14,14,4),1),STONE);float fl=.6f*cosf(atan2f(q.y,q.x)*10);U(mx(hypotf(q.x,q.y)-10-fl,q.z-68)*.8f,STONE);U(bx(sb(q,V(0,0,69)),V(14,14,3.5f),1),STONE);U(mx(fabsf(hypotf(q.x,q.y)-10.8f)-.8f,fabsf(q.z-40)-2),IRON);U(sph(q,V(11,0,40),2),EMBER);U(sph(q,V(0,11,40),2),EMBER);(void)a;break;}
 case 8:{float d=cone(p,4,31,10,16.5f);U(d-.6f,IRON);X(cone(p,27,40,13.5f,14.5f),DARK);U(mx(hypotf(p.x,p.y)-14,fabsf(p.z-27.5f+.5f*sinf(p.x*.6f)*sinf(p.y*.5f))-1),HOT);U(mx(fabsf(hypotf(p.x,p.y)-16.8f)-1.2f,fabsf(p.z-30)-1.6f),RUST);for(int i=0;i<4;i++){float a=i*1.571f+.6f;U(cap(p,V(cosf(a)*9,sinf(a)*9,8),V(cosf(a)*14,sinf(a)*14,0),2,2),DARK);}for(int s=-1;s<2;s+=2)U(cap(p,V(s*12,s*-12,22),V(s*17,s*-17,20),2,1.6f),RUST);break;}
 case 9:case 10:{v q=rz(p,-.0f);U(bx(sb(q,V(0,0,7)),V(9.5f,15,7),1),WOOD);for(int s=-1;s<2;s++)U(bx(sb(q,V(0,s*11,7)),V(10.2f,1.4f,7.4f),.4f),IRON);
  if(A==9){v l=sb(q,V(0,0,14));U(mx(mx(hypotf(l.x,l.z)-9.7f,fabsf(l.y)-15),-l.z),WOOD);for(int s=-1;s<2;s++)U(mx(mx(hypotf(l.x,l.z)-10.4f,fabsf(l.y-s*11)-1.4f),-l.z),IRON);U(bx(sb(q,V(10.3f,0,13)),V(1.2f,3,3.4f),.5f),GOLD);}
  else{X(bx(sb(q,V(0,0,14)),V(7.6f,13,8),.5f),BLACK);v l=ry(sb(q,V(-10,0,14)),.0f);l=V(l.z,l.y,-l.x);U(mx(mx(fabsf(hypotf(l.x-9,l.z)-9)-.8f,fabsf(l.y)-15),-l.z),WOOD);}break;}
 case 11:{ // Odrane la chineuse
  v q=p;float a=atan2f(q.y,q.x),z=p.z;U(mx(hypotf(q.x,q.y)-(9.4f-z*.12f+.6f*sinf(a*7)*cl(1-z/30,0,1)),mx(.6f-z,z-34))*.75f,GREEN);S(el(p,V(0,0,33),V(5.5f,8.5f,5)),GREEN,3);U(el(p,V(1,0,42),V(4.4f,4,5)),SKIN);U(cap(p,V(5,0,42),V(6.4f,0,40.5f),.8f,1),SKIN);U(sph(p,V(5,-1.6f,42.6f),.6f),BLACK);U(sph(p,V(5,1.6f,42.6f),.6f),BLACK);
  U(el(p,V(-1.2f,0,43.8f),V(4.9f,4.9f,4.9f)),GREY);U(sph(p,V(-5.5f,0,46),3),GREY);U(cap(p,V(1,-8,36),V(3,7,20),1.6f,1.6f),GOLD);for(int i=0;i<8;i++){float g=i*.785f;U(sph(p,V(cosf(g)*5.6f,sinf(g)*7.2f,37),2),REDC);}
  U(cap(p,V(0,-8,34),V(7,-10,27),2.8f,2.4f),GREEN);U(cap(p,V(0,8,34),V(8,9,26),2.8f,2.4f),GREEN);U(cap(p,V(7,-10,27),V(12,-5,26),2.2f,1.6f),GREEN);U(sph(p,V(13,-4,26),1.7f),SKIN);U(sph(p,V(9.5f,9,25),1.7f),SKIN);U(sph(p,V(10,9,17),3.2f),HOT);U(cap(p,V(9.5f,9,24),V(10,9,20),.5f,.5f),IRON);U(mx(fabsf(hypotf(p.x-10,p.y-9)-3.3f)-.5f,fabsf(fabsf(p.z-17)-3)-.6f),IRON);
  U(bx(sb(p,V(-12,0,24)),V(5,8,12),1.4f),LEATHER);U(cap(p,V(-12,-9,37.5f),V(-12,9,37.5f),2.6f,2.6f),REDC);U(cap(p,V(-13,5,34),V(-15,8,53),.8f,.8f),WOOD);U(cap(p,V(-13,-4,34),V(-12,-6,49),.7f,1.8f),IRON);U(sph(p,V(-16.5f,-3,20),3),BELL);break;}
 case 12:{for(int s=-1;s<2;s+=2){U(cap(p,V(0,s*36,-2),V(0,s*34,66),4.2f,3.6f),WOOD);U(cap(p,V(4,s*34,50),V(9,s*34,50),.8f,.8f),IRON);U(sph(p,V(9,s*34,44),3.8f),HOT);U(cone(sb(p,V(9,s*34,0)),47,51,4.6f,.8f),IRON);U(rk(p,V(3,s*40,3),V(8,7,7),.4f,.2f),ROCK);}U(cap(p,V(0,-46,62),V(0,46,64),3.4f,3.4f),WOOD);U(cap(p,V(0,-40,70),V(0,41,69),2.4f,2.4f),WOOD2);U(bx(sb(p,V(4,0,54)),V(1,17,6),.5f),WOOD2);for(int s=-1;s<2;s+=2)U(cap(p,V(3.5f,s*13,64),V(4,s*13,58),.6f,.6f),IRON);v h=V(6,0,54);U(el(p,h,V(2.4f,3.4f,4)),BONE);break;}
 case 13:{for(int i=0;i<10;i++){float a=i*.628f;U(rk(p,V(cosf(a)*19,sinf(a)*19,2),V(5.5f,5,5),a,.3f),ROCK);}for(int i=0;i<4;i++){float a=i*.785f+.3f;U(cap(p,V(cosf(a)*14,sinf(a)*14,3),V(-cosf(a)*12,-sinf(a)*12,8),2.7f,2.4f),WOOD2);}U(mx(hypotf(p.x,p.y)-13,fabsf(p.z-1.5f)-1+.7f*ns(ml(p,.5f))),EMBER);break;}
 case 20:{ // Ilse, la veilleuse
  float a=atan2f(p.y,p.x),z=p.z;U(mx(hypotf(p.x,p.y)-(8.6f-z*.105f+.55f*sinf(a*6)*cl(1-z/28,0,1)),mx(.6f-z,z-34))*.75f,CLOTH);S(el(p,V(0,0,33),V(4.8f,7.6f,5)),GREY,3);U(mx(fabsf(hypotf(p.x+1,p.y)-(9.6f-z*.12f))-.6f,mx(12-z,mx(z-36,p.x-1)))*.7f,GREY);
  v h=V(1,0,42);U(cap(p,V(0,0,35),h,2.4f,2.2f),SKIN);U(el(p,h,V(4,3.6f,4.8f)),SKIN);U(cap(p,V(4.4f,0,42.4f),V(5.4f,0,41),.55f,.75f),SKIN);for(int s=-1;s<2;s+=2)U(sph(p,V(4.6f,s*1.5f,42.8f),.55f),BLACK);
  U(el(p,V(-.6f,0,43.8f),V(4.7f,4.3f,4.8f)),BLACK);U(cap(p,V(-2,-3,42),V(2,-6.5f,31),1.9f,1.4f),BLACK);U(cap(p,V(2,-6.5f,31),V(3.4f,-6.2f,24),1.3f,.5f),BLACK);U(sph(p,V(2.6f,-6.4f,28.5f),1.2f),EMBER);
  U(cap(p,V(0,-7,33),V(5,-9.5f,26),2.4f,2),CLOTH);U(cap(p,V(0,7,33),V(6,8.5f,27),2.4f,2),CLOTH);U(cap(p,V(5,-9.5f,26),V(10,-6,25),1.9f,1.5f),LINEN);U(cap(p,V(6,8.5f,27),V(11,5,29),1.9f,1.5f),LINEN);U(sph(p,V(11.6f,4.6f,29.4f),1.7f),SKIN);U(sph(p,V(10.6f,-5.6f,25),1.7f),SKIN);
  U(cap(p,V(13,3.6f,38),V(9.6f,7.4f,2),.8f,.8f),IRON);U(cap(p,V(9.9f,7,5),V(9.4f,7.6f,0),1,1.2f),EMBER);break;}
 case 21:{ // Tibalt, le mouleur
  for(int s=-1;s<2;s+=2){U(cap(p,V(0,s*4,14),V(.6f,s*4.6f,2.5f),3.6f,3),WOOD2);U(el(p,V(2.6f,s*4.6f,2),V(5.4f,3,2.4f)),LEATHER);}
  U(el(p,V(.6f,0,23),V(9,9.6f,11)),LINEN);S(el(p,V(0,0,32),V(6.6f,10,5.4f)),LINEN,3);U(mx(mx(fabsf(el(p,V(.6f,0,22),V(9.8f,10.4f,12.6f)))-.6f,-p.x+2),mx(fabsf(p.y)-8+(p.z>28?(p.z-28)*.7f:0),7-p.z))*.8f,LEATHER);U(mx(fabsf(hypotf(p.x-.4f,p.y)-9.9f)-.7f,fabsf(p.z-18)-1.2f)*.8f,WOOD2);
  v h=V(2,0,40.5f);U(el(p,h,V(4.8f,4.5f,5.2f)),SKIN);U(cap(p,V(6.4f,0,41),V(7.6f,0,39.4f),1,1.4f),SKIN);for(int s=-1;s<2;s+=2){U(cap(p,V(6.4f,s*.8f,38),V(5.4f,s*4.2f,35.6f),1.5f,.7f),PALE);U(sph(p,V(6.2f,s*1.8f,41.4f),.55f),BLACK);U(cap(p,V(5.7f,s*2,45),V(6.9f,s*2,45.2f),1.7f,1.5f),COPPER);U(cap(p,V(6.9f,s*2,45.2f),V(7.3f,s*2,45.2f),1.1f,1.1f),GLASS);}
  U(mx(fabsf(el(p,V(1.8f,0,40.8f),V(5.1f,4.8f,5.6f)))-.35f,fabsf(p.z-44.6f)-.9f),LEATHER);
  U(cap(p,V(0,-9,33),V(3,-12.6f,24),3.2f,2.8f),LINEN);U(cap(p,V(3,-12.6f,24),V(10,-9,22),2.4f,1.9f),SKIN);U(sph(p,V(11,-8.4f,22),2.3f),SKIN);
  U(cap(p,V(0,9,33),V(1,12,28),3.2f,2.6f),LINEN);U(cap(p,V(1,12,28),V(3.4f,9.6f,30.4f),2.3f,1.6f),LINEN);U(sph(p,V(2,11.6f,28.6f),1),GOLD);
  U(cap(p,V(11,-8.4f,8),V(11,-8.4f,34),.9f,.9f),IRON);v l=V(13.6f,-8.4f,36);X(sph(p,V(99,0,0),1),BLACK);{float d=mx(fabsf(sph(p,l,3.6f))-.6f,p.z-36.6f);U(d,IRON);}U(mx(sph(p,l,3),p.z-35.8f),HOT);break;}
 case 22:{ // registre sur son pupitre
  U(cap(p,V(0,0,0),V(0,0,14),2,1.6f),IRON);U(cone(p,0,2.4f,7,4),IRON);v q=ry(sb(p,V(0,0,18)),-.55f);U(bx(q,V(6.6f,9.4f,.9f),.4f),RUST);for(int s=-1;s<2;s+=2){v b=rx(sb(q,V(0,s*4.2f,1.9f)),s*.13f);U(bx(b,V(5.4f,4.1f,.8f),.4f),PALE);for(int i=0;i<4;i++)U(bx(sb(b,V(-3.4f+i*2.2f,0,.75f)),V(.3f,3-.5f*(i%2),.12f),.05f),BLACK);}U(sph(q,V(-5.6f,9.6f,3.4f),1.5f),HOT);U(cap(q,V(-5.6f,9.6f,.5f),V(-5.6f,9.6f,2.4f),1.4f,1.2f),LINEN);break;}
 case 23:{ // le Creuset : vasque portée par trois mains de fonte
  float r=hypotf(p.x,p.y);U(mx(r-17,fabsf(p.z-1.5f)-1.6f),STONE);for(int i=0;i<3;i++){float a=i*2.0944f+.5f,c=cosf(a),s=sinf(a);U(cap(p,V(c*13,s*13,2),V(c*15,s*15,11),2.6f,2.2f),DARK);for(int k=-1;k<3;k++){float b=a+(k-.5f)*.2f;v m=V(cosf(b)*16,sinf(b)*16,17);U(cap(p,V(c*15,s*15,11),m,1.5f,1.3f),DARK);U(cap(p,m,V(cosf(b)*13.4f,sinf(b)*13.4f,23.5f),1.25f,.8f),DARK);}}
  float d=mx(sph(p,V(0,0,22),13.4f),p.z-23);U(d,IRON);X(mx(sph(p,V(0,0,23),11.4f),-(p.z-12)),RUST);U(mx(r-10.6f,fabsf(p.z-20.4f+.4f*sinf(p.x*.7f)*sinf(p.y*.6f))-.8f),HOT);U(mx(fabsf(r-13.2f)-1.2f,fabsf(p.z-22.8f)-1),COPPER);for(int i=0;i<12;i++){float a=i*.5236f;U(sph(p,V(cosf(a)*13.2f,sinf(a)*13.2f,24),.8f),EMBER);}break;}
 default:{ // murs 14..19 : 3 hauts, 3 bas
  int i=A-14;float h=i<3?66:16;v q=p;float d=99;int row=(int)floorf(q.z/16.5f);
  for(int k=-1;k<2;k++){int r=row+k;float rh=mn(16.5f,h-r*16.5f);if(r<0||rh<3)continue;float off=((r&1)?10.6f:0)+i*4;for(int j=0;j<2;j++){float t=(j?q.x:q.y)+off,w=21.33f;for(int e=0;e<2;e++){
    float c=(floorf(t/w-.5f+e)+.5f)*w-off;float n=hs((int)(c+99),r*7+j,i)*1.8f;v b=j?V(c,22-n,r*16.5f+rh*.5f):V(22-n,c,r*16.5f+rh*.5f);v m=sb(q,b);d=mn(d,bx(m,j?V(w*.5f-.45f,10.2f,rh*.5f-.45f):V(10.2f,w*.5f-.45f,rh*.5f-.45f),1.5f));}}}
  d=mn(d,bx(sb(q,V(-1,-1,h-3)),V(31,31,3),.5f));
  U(d,STONE);U(bx(sb(q,V(-1,-1,h*.5f-1)),V(30.4f,30.4f,h*.5f-1.5f),.2f),BLACK);D=mx(D,mx(fabsf(q.x),fabsf(q.y))-32.4f);
  if(i==2){U(bx(sb(q,V(32,0,36)),V(1.5f,7,8),.5f),IRON);U(bx(sb(q,V(33,0,36)),V(1,4.6f,5.6f),.5f),HOT);}break;}
 }}

#include "isicon.h"
static void icon(v p){v q=wl(p);v l=V((p.x+p.y)*.70711f,(p.x-p.y)*.70711f,p.z);
 if(isicon(p,q,l))return;
 if(essential(q,l))return;switch(A){
 case 0:axe(q,RUST,WOOD,0,.95f);break;case 1:axe(q,STEEL,WOOD,0,.8f);break;case 2:axe(q,STEEL,WOOD2,0,1.12f);break;case 3:axe(q,IRON,WOOD,1,.95f);break;case 4:axe(q,STEEL,DARK,1,1.12f);break;
 case 5:club(q,0);break;case 6:club(q,1);break;case 7:club(q,2);break;case 8:club(q,3);break;
 case 9:scy(q,STEEL,WOOD,2.6f);break;case 10:scy(q,RUST,WOOD2,3.6f);break;case 11:scy(q,STEEL,DARK,3.2f);break;
 case 12:coat(l,GREEN,LEATHER,0);break;case 13:coat(l,LEATHER,FUR,WOOL);break;case 14:coat(l,ROBE,GOLD,FUR);break;
 case 15:plate(l,LEATHER,IRON,0);break;case 16:plate(l,DARK,IRON,1);break;case 17:plate(l,STEEL,RUST,0);break;
 case 18:helm(l,0);break;case 19:helm(l,1);break;case 20:helm(l,2);break;case 21:helm(l,3);break;
 case 22:case 23:case 24:case 25:for(int s=-1;s<2;s+=2){v b=rz(sb(l,V(s*2.2f,s*5,-7)),.5f);if(A==22){U(el(b,V(1,0,2.4f),V(7.6f,3.8f,3.8f)),WOOD);U(cap(b,V(6,0,3),V(9,0,5.6f),2,.8f),WOOD);X(el(b,V(-2.4f,0,6),V(3.8f,2.7f,3.6f)),WOOD2);}
   if(A==23)boot(b,LEATHER,LEATHER,FUR,11);if(A==24){boot(b,WOOD2,LEATHER,IRON,12);U(mx(el(b,V(2.2f,0,1.6f),V(7,3.6f,3.4f)),5-b.x),IRON);}if(A==25){boot(b,DARK,IRON,STEEL,13);U(el(b,V(1.8f,0,11),V(2.4f,3,3)),STEEL);U(cap(b,V(1.9f,0,8),V(1.7f,0,3),.8f,.8f),EMBER);}}break;
 case 26:rngi(l,BONE,-1,0);break;case 27:rngi(l,COPPER,GREEN,0);break;case 28:rngi(l,OBSID,HOT,1);break;
 case 29:amu(l,0);break;case 30:amu(l,1);break;case 31:amu(l,2);break;
 case 32:axe(q,EMBER,DARK,0,1.15f);U(mx(hypotf(q.x-15.5f,q.y-2)-6.4f,fabsf(q.z)-1.9f),DARK);break;case 33:club(q,4);break;case 34:scy(q,BONE,WOOD2,4.2f);U(cap(q,V(12,0,0),V(16,0,0),1.7f,1.7f),REDC);break;case 35:axe(q,DARK,WOOD2,1,1.2f);U(sph(q,V(15.5f,0,0),3.6f),HOT);break;
 case 36:coat(l,HOOD,PALE,PALE);break;case 37:plate(l,IRON,COPPER,1);U(sph(l,V(6.6f,0,3),3.6f),HOT);break;case 38:helm(l,4);break;case 39:helm(l,5);break;
 case 40:for(int s=-1;s<2;s+=2){v b=rz(sb(l,V(s*2.2f,s*5,-7)),.5f);boot(b,REDC,LEATHER,GOLD,12);U(cap(b,V(-5,0,8),V(-9,0,12),1.6f,.3f),EMBER);U(cap(b,V(-5,0,5),V(-10,0,7),1.5f,.3f),EMBER);}break;
 case 41:rngi(l,GOLD,EMBER,0);break;case 42:rngi(l,STEEL,REDC,1);break;case 43:amu(l,3);break;}}
// ---- matieres : relief (h) et teinte
static float fb(v p){return ns(p)*.55f+ns(ml(p,2.1f))*.3f+ns(ml(p,4.3f))*.15f;}
static float rid(v p){float a=1-fabsf(2*ns(p)-1);return a*a;}
enum{T_CLOTH,T_METAL,T_WOOD,T_STONE,T_HAIR,T_SKIN,T_BONE,T_NONE};
static int kind(int m){switch(m){case ROBE:case HOOD:case CANVAS:case REDC:case GREEN:case LINEN:case PALE:case NAVY:case CLOTH:case MIST:return T_CLOTH;case STEEL:case DARK:case IRON:case RUST:case GOLD:case BELL:case COPPER:return T_METAL;
 case WOOD:case WOOD2:case BARK:return T_WOOD;case ROCK:case STONE:return T_STONE;case HAIR:case FUR:case WOOL:case WEED:case GREY:case SILV:case AUB:return T_HAIR;case IVORY:case SKIN:case DROWN:case LEATHER:case HIDE:return T_SKIN;case BONE:case SHELL:case SALT:return T_BONE;}return T_NONE;}
static float relief(int m,v q){if(m==IVORY)return .05f*ns(q);switch(kind(m)){
 case T_CLOTH:return .55f*fb(V(q.x*.45f,q.y*.45f,q.z*.16f))+.09f*sinf(q.z*5.2f)*sinf((q.x+q.y)*5.2f)+.1f*ns(ml(q,1.9f));
 case T_METAL:return .34f*ns(ml(q,.8f))+.16f*ns(ml(q,2.3f))-.22f*powf(rid(V(q.x*.5f,q.y*.5f,q.z*.5f)),6);
 case T_WOOD:{float g=ns(V(q.x*.18f,q.y*.18f,q.z*.18f))*5;return .28f*sinf((q.x*.35f+q.y+q.z*.3f)*2.2f+g*2)+.45f*ns(V(q.x*.3f,q.y*1.9f,q.z*1.2f))-.5f*powf(rid(V(q.x*.14f,q.y*.8f,q.z*.5f)),8);}
 case T_STONE:return .9f*fb(ml(q,.28f))+.32f*ns(ml(q,1.3f))-.75f*powf(rid(ml(q,.13f)),9);
 case T_HAIR:return .75f*ns(V(q.x*1.5f,q.y*1.5f,q.z*.34f))+.3f*ns(V(q.x*3.4f,q.y*3.4f,q.z*.7f));
 case T_SKIN:return .3f*fb(ml(q,.6f))+(m==LEATHER||m==HIDE?.3f*rid(ml(q,.75f)):.05f*ns(ml(q,2.4f)));
 case T_BONE:return .32f*fb(ml(q,.7f))-.3f*powf(ns(ml(q,1.5f)),4)*2;}return 0;}
static v teinte(int m,v q,float z,float ao){ // multiplicateur de couleur : usure, rouille, crasse
 if(m==IVORY){float s=1-ao;return V(1-.1f*s,1-.22f*s,1-.28f*s);}float f=fb(ml(q,.23f)),g=fb(ml(q,.8f)),k=.72f+.56f*f+.34f*(g-.5f);v c=V(k,k,k);float t;
 switch(kind(m)){case T_METAL:t=cl((f*.6f+g*.4f-.5f)*7,0,1);if(m==STEEL||m==DARK||m==IRON){c=lp(c,V(k*1.75f,k*.98f,k*.6f),t*.62f);}else if(m==BELL||m==COPPER||m==GOLD)c=lp(c,V(k*.62f,k*.86f,k*.86f),t*.55f);break;
 case T_WOOD:{float w=ns(V(q.x*.3f,q.y*1.9f,q.z*1.2f));c=ml(c,.72f+.5f*w);t=cl((f-.56f)*6,0,1);c=lp(c,V(k*.62f,k*.78f,k*.6f),t*.5f);break;}
 case T_STONE:t=cl((f*.5f+g*.5f-.52f)*8,0,1);c=lp(c,V(k*.74f,k*.88f,k*.6f),t*.42f);c=ml(c,1-.45f*powf(rid(ml(q,.13f)),9));break;
 case T_CLOTH:t=cl((f-.55f)*6,0,1);c=lp(c,V(k*.62f,k*.56f,k*.5f),t*.6f);break;
 case T_HAIR:c=ml(c,.62f+.72f*ns(V(q.x*1.5f,q.y*1.5f,q.z*.34f)));break;
 case T_SKIN:t=cl((g-.55f)*5,0,1);c=lp(c,V(k*.8f,k*.64f,k*.58f),t*.4f);break;
 case T_BONE:t=cl((f-.45f)*4,0,1);c=lp(c,V(k*.78f,k*.62f,k*.42f),t*.65f);break;case T_NONE:return V(1,1,1);}
 float d=ST?cl(1-z/7,0,1)*.4f:cl(1-z/13,0,1)*.45f;c=lp(c,V(c.x*.5f,c.y*.44f,c.z*.38f),E==10?0:d); // boue au ras du sol
 float s=1-ao;return V(c.x*(1-.34f*s),c.y*(1-.42f*s),c.z*(1-.46f*s));}
static float map(v p){D=1e3;M=0;
 if(E==10){icon(p);return D;}
 if(E==9){statics(p);return D;}
 if(E!=2&&E!=13&&E!=18&&E!=19){p.z+=sink;if(fall!=0){p.z-=0;p=ry(p,E==4?-fall:fall);p.z-=fall>0&&E!=4?-2.6f*fall/1.5f:0;}}
 if(layer==2){if(A>9)helm(sb(p,hed),A-10);else if(E==16)cane(p,A-1);else weapon(p,A);return D;}
 switch(E){case 16:isaure(p);break;case 0:hero(p);break;case 1:skel(p);break;case 2:ram(p);break;case 3:bell(p);break;case 4:golem(p);break;case 5:ringer(p);break;case 6:smith(p);break;case 11:drowned(p);break;case 12:harpooner(p);break;case 13:crab(p);break;case 14:weeper(p);break;case 15:keeper(p);break;case 17:wrecker(p);break;case 18:cormoran(p);break;case 19:maree(p);break;case 20:snuffer(p);break;case 21:mousse(p);break;}
 return D;}
static const v LI={-.35f,.28f,.89f};
static int out[1];
int main(int c,char**a){E=atoi(a[1]);A=atoi(a[2]);int cw=atoi(a[3]),chh=atoi(a[4]);float den=atof(a[5]),ax=atof(a[6]),ay=atof(a[7]);int cols=atoi(a[8]),dirs=atoi(a[9]);layer=atoi(a[10]);rage=getenv("RAGE")!=0;
 // colonnes : liste "anim:t"
 int W=cw*cols,Hh=chh*dirs;unsigned char*o=calloc(W*Hh,4);v L=nm(V(-.62f,.18f,.80f));
 const float s2=.70711f,ce=.8660f;v r=V(s2,-s2,0),d=V(s2,s2,0),u=V(-d.x*.5f,-d.y*.5f,ce),vw=V(-d.x*ce,-d.y*ce,-.5f);float bias=E==6||E==15||E==20||(E==9&&A==56)?(E==9?300:190):130;
 int holdA=c>13?atoi(a[13]):0;
 for(int f=0;f<cols;f++){sscanf(a[12]+f*7,"%d:%f",&an,&T);setup();
  for(int k=0;k<dirs;k++){float th=k*.785398f;float g=ST?0:th;v ro=V(cosf(g),sinf(g),0);
   #define LOC(q) (ST?q:V((q).x*ro.x+(q).y*ro.y,-(q).x*ro.y+(q).y*ro.x,(q).z))
   v l=LOC(L),vd=LOC(vw),vb=ml(vd,-1),rim=LOC(nm(V(.2f,-.9f,.45f)));
   for(int y=0;y<chh;y++)for(int x=0;x<cw;x++){float R=0,G=0,B=0,Al=0;
    for(int q=0;q<4;q++){float sx=(x+.25f+.5f*(q&1)-ax)/den/1.018f,sy=(ay-(y+.25f+.5f*(q>>1)))/den/1.018f;v w=ad(ad(ml(r,sx),ml(u,sy)),ml(vw,-bias));v p0=LOC(w);
     // sol : intersection z=0
     float tg=p0.z/-vd.z,t=0;int hit=0;float dd=0;for(int i=0;i<200;i++){v p=ad(p0,ml(vd,t));dd=map(p);if(dd<.09f){hit=1;break;}t+=dd*.86f;if(E==10?t>260:t>tg+(ST?1:6)){break;}}
     if(hit&&layer==2){int sv=A;layer=1;A=holdA;float tt=0;int hb=0;for(int i=0;i<110;i++){float e=map(ad(p0,ml(vd,tt)));if(e<.09f){hb=1;break;}tt+=e*.86f;if(tt>t)break;}A=sv;layer=2;if(hb&&tt<t-.3f)hit=0;if(!hit)continue;}
     if(!hit){if(layer==2||(E==10||(E==9&&WALL)))continue;v p=ad(p0,ml(vd,tg));float sh=1,tt=1.5f;for(int i=0;i<26;i++){float e=map(ad(p,ml(l,tt)));if(e<.05f){sh=0;break;}sh=mn(sh,5*e/tt);tt+=mx(e,1);if(tt>80)break;}float ao=cl(map(ad(p,V(0,0,2)))/7,0,1);float hw=cw*.5f/den,ed=cl((hw-fabsf((x-cw*.5f)/den))/(hw*.45f),0,1)*cl((chh-y)/den/9,0,1);Al+=.62f*ed*(1-sh*(.45f+.55f*ao));continue;}
     v p=ad(p0,ml(vd,t));map(p);int m=M;float e=.12f;v n=V(0,0,0);v ks[4]={{1,-1,-1},{-1,-1,1},{-1,1,-1},{1,1,1}};for(int i=0;i<4;i++)n=ad(n,ml(ks[i],map(ad(p,ml(ks[i],e)))));n=nm(n);
     float sh=1,tt=1;for(int i=0;i<24;i++){float e2=map(ad(p,ad(ml(n,.4f),ml(l,tt))));if(e2<.03f){sh=0;break;}sh=mn(sh,7*e2/tt);tt+=mx(e2,.8f);if(tt>60)break;}
     float ao=0;for(int i=1;i<5;i++){float h=i*1.5f;ao+=(h-map(ad(p,ml(n,h))))/h*.32f;}ao=cl(1-ao,.12f,1);
     v qq=SQ;{map(p);qq=SQ;float h0=relief(m,qq),e3=.16f;v gr=V(relief(m,V(qq.x+e3,qq.y,qq.z))-h0,relief(m,V(qq.x,qq.y+e3,qq.z))-h0,relief(m,V(qq.x,qq.y,qq.z+e3))-h0);gr=ml(gr,(E==10?.7f:1.f)/e3*.62f);gr=sb(gr,ml(n,dt(gr,n)));n=nm(sb(n,gr));}
     v tn=teinte(m,qq,p.z,ao);float no=ns(ml(qq,.55f))*.6f+ns(ml(qq,1.4f))*.4f,va=1;
     if(E==9&&WALL&&n.z>.8f)va*=.42f;float*C0=C[m];float nd=mx(dt(n,l),0)*sh,sky=.5f+.5f*n.z,rm=powf(1-mx(dt(n,vb),0),2.5f)*mx(dt(n,rim)+.35f,0);v hf=nm(ad(l,vb));float sp=powf(mx(dt(n,hf),0),m==STEEL||m==GOLD||m==BELL?28:14)*C0[3]*sh*(.55f+.9f*no);
     float kr=nd*2.5f,kg=nd*2.18f,kb=nd*1.78f;float ar=(.15f+.17f*sky)*ao,ag=(.16f+.2f*sky)*ao,ab=(.21f+.28f*sky)*ao;float em=C0[4]*(m==EMBER||m==HOT?.65f+.7f*no:1);
     R+=C0[0]*va*tn.x*(kr+ar)+sp*1.1f+rm*.16f*ao+C0[0]*em;G+=C0[1]*va*tn.y*(kg+ag)+sp+rm*.19f*ao+C0[1]*em;B+=C0[2]*va*tn.z*(kb+ab)+sp*.9f+rm*.27f*ao+C0[2]*em;Al+=1;}
    if(Al<=0.004f)continue;unsigned char*z=o+4*((k*chh+y)*W+f*cw+x);float q[3]={R/Al,G/Al,B/Al};for(int i=0;i<3;i++){float e=q[i];e=e*(1+e*.1f)/(1+e*.66f)*1.12f;z[i]=255*powf(cl(e,0,1),.68f);}z[3]=255*cl(Al/4,0,1);}
  }}
 FILE*f=fopen(a[11],"wb");fwrite(o,4,W*Hh,f);fclose(f);return 0;}
