// Icônes propres à la Souffleuse : cannes, uniques et Essentiels (50 à 61).
static int isicon(v p,v q,v l){if(A<50)return 0;caB=17;caF=15;switch(A){
 case 50:cane(p,0);break;case 51:cane(p,1);break;case 52:cane(p,2);break;
 case 53:cane(p,0);for(int i=0;i<4;i++)U(mx(fabsf(hypotf(q.y,q.z)-2)-.7f,fabsf(q.x+13-i*3.4f)-.8f),GLASS);break;
 case 54:cane(p,1);for(int i=0;i<4;i++)U(sph(q,V(-11+i*3.2f,0,1.3f),.8f),BLACK);U(mx(hypotf(q.y,q.z)-2.6f,fabsf(q.x-9)-1.2f),STEEL);break;
 case 55:{caF=8;cane(p,0);float r=hypotf(q.x-10,q.y-5);U(mx(hypotf(r-5,q.z)-1.5f,-q.x+8),GLASS);U(sph(q,V(9,10,0),2.6f),HOT);break;}
 case 56:cane(p,2);for(int i=0;i<8;i++){float a=i*.785f;U(cap(q,V(12,cosf(a)*3,sinf(a)*3),V(19,cosf(a)*8.5f,sinf(a)*8.5f),1.1f,.15f),TEAR);}U(cap(q,V(-14,0,0),V(4,0,0),1.7f,1.5f),GLASS);break;
 case 57:coat(l,MIST,TEAR,0);for(int i=0;i<18;i++){float a=(i%6-2.5f)*.45f,z=5-(i/6)*7;U(el(l,V(7.4f*cosf(a),9.5f*sinf(a),z),V(1,1.8f,3)),i%4?SCALE:TEAR);}break;
 case 58:U(cap(l,V(1,-9,8),V(1,8,-8),.9f,.5f),TEAR);U(sph(l,V(1,-9.6f,8.6f),2.6f),HOT);for(int i=0;i<7;i++){float a=i*.898f;U(cap(l,V(1,-9.6f+cosf(a)*2.6f,8.6f+sinf(a)*2.6f),V(1,-9.6f+cosf(a)*5.6f,8.6f+sinf(a)*5.6f),.6f,.12f),GOLD);}break;
 case 59:for(int s=-1;s<2;s+=2){v b=rz(sb(l,V(s*2.2f,s*5,-7)),.5f);boot(b,SCALE,GLASS,TEAR,10);U(cap(b,V(-5,0,6),V(-9,0,9),1.3f,.2f),TEAR);}break;
 case 60:rngi(l,GLASS,-1,0);{v n=nm(V(.62f,0,.55f));(void)n;U(fabsf(sph(l,V(1.5f,0,9.5f),4))-.45f,TEAR);X(sph(l,V(6,0,11),3.6f),GLASS);}break;
 case 61:amu(l,2);U(cap(l,V(2,0,-3),V(2,0,-11),.8f,4.4f),TEAR);break;}return 1;}
