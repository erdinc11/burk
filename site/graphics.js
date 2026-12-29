(()=>{const disabledVoice=async()=>({ok:false});
Rush.parts[31678] = e=>{"use strict";let t=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float coord;
uniform vec4 turn;
uniform float flare;
out vec3 P,N;
out vec2 uv;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 float t=turn.x,p=turn.y;
 vec3 pos=position;
 // Turn about the flight axis. Exchange meshes edge-on so the movement
 // stays continuous in either scroll direction.
 if(p>=.5){
   float open=smoothstep(.5,.79,p);
   pos.xy=rot(-.68)*pos.xy;
   pos.yz=rot(-1.54*(1.-open)+open*(.115*sin(.9*t)+.21*turn.w+.24*flare))*pos.yz;
   pos.y*=.03+.97*smoothstep(.5,.65,p);
   pos.xz=rot(open*(.07*cos(.7*t)+.17*turn.z))*pos.xz;
   pos.xy=rot(.68+open*(.048*sin(t*.7)-.04*turn.z+.09*flare))*pos.xy;
   pos.y+=open*(.022*sin(1.1*t)+.03*flare);
   P=pos;N=normal;uv=vec2(coord,0.);
   gl_Position=vec4(1.64*pos.xy,-pos.z,1.-pos.z*.35);
   return;
 }
 vec3 n=normal;
 float v=sin(6.*pos.x+2.5*t+pos.y*3.);
 pos.z+=.024*v;
 n.xy-=.02*v;
 mat2 roll=rot(-.13+.07*sin(t*.67)+.075*turn.z+.36*flare+.64*sin(p*3.14159));
 float lock=smoothstep(.22,.5,p);
 mat2 yaw=rot(mix(-.41+.17*cos(t*.69)+.27*turn.z,0.,lock)+3.14159*p);
 mat2 pitch=rot((.26+.11*sin(t*.77)+.22*turn.w-.49*p)*(1.-lock));
 pos.xy=roll*pos.xy;n.xy=roll*n.xy;
 pos.xz=yaw*pos.xz;n.xz=yaw*n.xz;
 pos.yz=pitch*pos.yz;n.yz=pitch*n.yz;
 pos.x*=1.-.97*smoothstep(.4,.5,p);
 pos.xy=rot(-.89*lock)*pos.xy;n.xy=rot(-.89*lock)*n.xy;
 pos.y+=.021*sin(t*1.1)*(1.-lock);
 P=pos;N=n;uv=vec2(coord,v);
 gl_Position=vec4(1.64*pos.xy,-pos.z,1.-pos.z*.44);
}`,a=`#version 300 es
precision highp float;
in vec3 P,N;
in vec2 uv;
out vec4 color;
uniform vec4 turn;
uniform float flare;
float band(float x,float w){return exp(-abs(x)/w);}
// Filter the narrow split reflections so they stay silver at menu scale.
const vec3 pearl=vec3(.995,.985,.96);
const vec3 ice=vec3(.68,.82,1.);
vec3 prism(float d,float width,float split){
 float spread=width+.42*fwidth(d);
 vec3 q=(d+vec3(-split,0.,split))/spread;
 vec3 spectrum=exp2(-1.5*q*q)*(width/spread);
 return vec3(.9,.18,.04)*spectrum.r+vec3(.07,.56,.06)*spectrum.g+vec3(.03,.26,.9)*spectrum.b;
}
vec3 paper(){
 vec3 normal=normalize(cross(dFdx(P),dFdy(P)));
 float tip=N.x;
 float side=N.z/max(.00001,1.-tip);
 float face=uv.x;
 float sweep=tip+.16*side+.28*normal.x-.26*normal.y+.07*sin(turn.x*.75)+flare*.45;
 vec3 black=vec3(.018,.021,.03);
 vec3 silver=vec3(.73,.76,.80);
 // A window reflects on each fold at a different angle.
 vec3 reflection=prism(sweep-.62,.011,.006);
 vec3 c;
 if(face<.5){
   c=mix(black,silver,.97-.91*side+.10*tip);
   c+=pearl*band(sweep-.53,.15)*.37+reflection*.33;
 }else if(face<1.5){
   c=mix(black,silver,.25*side+.12*tip);
 }else if(face<2.5){
   c=mix(black,silver,.13+.52*side+.19*tip);
   c*=1.-.65*band(side-1.,.23);
 }else{
   c=mix(black,silver,.10+.62*side+.22*tip);
   c+=pearl*.48*band(sweep-.67,.09)+ice*.28*band(side-1.,.10);
   c+=reflection*.58;
 }
 vec3 edges=N/max(fwidth(N),vec3(.00001));
 float bevel=exp(-.8*min(edges.x,min(edges.y,edges.z)));
 c+=flare*.22*pearl;
 // Darken the outside lip so the reflection reads against the white page.
 float lip=face<.5?edges.z:(face>2.5?edges.y:100.);
 c*=.67+.33*smoothstep(0.,3.,lip);
 return mix(c,pearl,bevel*.80);
}
void main(){
 if(turn.y>=.5){
   color=vec4(paper(),1.);
   return;
 }
 vec3 v=normalize(P-vec3(0,0,2.25));
 vec3 n=normalize(N);
 n=faceforward(n,v,n);
 vec3 r=reflect(v,n);
 vec3 ray=refract(v,n,.655);
 float facing=clamp(-dot(n,v),0.,1.);
 float rim=pow(1.-facing,2.6);
 float drift=.06*sin(turn.x*.47)+.05*uv.y;
 float key=r.y+.47*r.x-.19*r.z+.2*P.x+drift-.62;
 float pane=smoothstep(-.28,-.10,key)*(1.-smoothstep(.04,.34,key));
 float flag=.32+.68*smoothstep(-.83,-.11,r.x+.5*r.z);
 float strip=r.x-.26*r.y+.19*r.z;
 float inner=ray.x+.39*ray.y+.16*P.y-drift;
 float pulse=band(sin(uv.x*3.14159-turn.x*.84),.24);
 vec3 glass=vec3(.018,.021,.03)+vec3(.046,.05,.063)*(.5+.5*r.z);
 glass+=pearl*(.92*pane*flag+.14*band(key,.35));
 glass+=ice*(.27*band(key+.175,.065)*flag+.16*band(strip-.86,.26));
 glass+=pearl*(.91*band(strip+.77,.057)+.23*band(strip+.78,.145));
 glass+=vec3(.8,.87,.96)*.35*band(key+1.50,.155);
 glass+=prism(key+1.20,.042,-.016)*.72;
 glass+=prism(inner-.17,.028,.013)*(.57+.38*pulse);
 glass+=pearl*band(inner+.26,.08)*(.23+.19*rim+.18*pulse);
 glass+=prism(facing-.19,.061,.021)*.39;
 glass*=clamp(.85+P.z*.84,.52,1.)*(.61+.39*smoothstep(.12,.60,glass.g));
 glass+=ice*rim*(.45+.33*band(strip,.65));
 glass+=pearl*flare*(.14+.47*band(inner+.26,.12));
 color=vec4(glass,1.);
}`;e.s(["createSign",0,function(e){let i=e.getContext("webgl2",{alpha:!0,antialias:!0,depth:!0});if(!i)return;let n=i.createProgram();for(let[e,r]of[[i.VERTEX_SHADER,t],[i.FRAGMENT_SHADER,a]]){let t=i.createShader(e);i.shaderSource(t,r),i.compileShader(t),i.attachShader(n,t),i.deleteShader(t)}if(i.linkProgram(n),!i.getProgramParameter(n,i.LINK_STATUS))return void i.deleteProgram(n);let{vertices:r,indices:s,signCount:l}=function(){let e=[],t=[];function a(i,n,r=!1){let s=i.length-1,l=9*!r;for(let a=-l;a<=s+l;a++){let o=Math.max(0,Math.min(a,s)),[c,d]=i[o],[p,u]=i[o?o-1:r?s-1:0],[m,f]=i[o<s?o+1:r?1:s],h=Math.hypot(m-p,f-u),v=(m-p)/h,g=(f-u)/h,b=l?(a-o)*Math.PI/(2*l):0,x=n*(1+.045*Math.sin(9*d+4*c));for(let i=0;i<56;i++){let n=i*Math.PI*2/56,r=Math.cos(n)*Math.cos(b),p=Math.sin(n)*Math.cos(b),u=Math.sin(b),m=-g*r+v*u,f=v*r+g*u,h=e.length/7;if(e.push(c+x*m+.09*d,d+x*f,p*x*1.35,m,f,p/1.35,o/s),a===s+l)continue;let y=i+1===56?h-56+1:h+1;t.push(h,y,y+56,h,y+56,h+56)}}}let i=[];for(let e=0;e<=120;e++){let t=e*Math.PI/60;i.push([-.05+.17*Math.cos(t),.008+.194*Math.sin(t)])}a(i,.057,!0);let n=[[.124,.198],[.124,-.055]];function r(e,t,a,i,r,s){let[l,o]=n[n.length-1];for(let c=1;c<=48;c++){let d=c/48,p=1-d;n.push([l*p**3+3*e*p*p*d+3*a*p*d*d+r*d**3,o*p**3+3*t*p*p*d+3*i*p*d*d+s*d**3])}}r(.124,-.271,.372,-.215,.372,.031),r(.372,.256,.201,.407,-.018,.407),r(-.267,.407,-.433,.21,-.433,-.026),r(-.433,-.297,-.233,-.444,.025,-.444),r(.136,-.444,.235,-.414,.298,-.374),a(n,.057);let s=t.length,l=[[-.49,.016,-.185],[-.185,-.131,-.084],[-.139,-.398,-.054],[-.083,-.212,.078],[.217,-.424,.214]];for(let a=0;a<l.length-1;a++){let i=e.length/7;e.push(.442,.363,.008,1,0,0,a),e.push(...l[a],0,1,0,a),e.push(...l[a+1],0,0,1,a),t.push(i,i+1,i+2)}return{vertices:new Float32Array(e),indices:new Uint16Array(t),signCount:s}}(),o=i.createBuffer(),c=i.createBuffer();i.bindBuffer(i.ARRAY_BUFFER,o),i.bufferData(i.ARRAY_BUFFER,r,i.STATIC_DRAW),i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,c),i.bufferData(i.ELEMENT_ARRAY_BUFFER,s,i.STATIC_DRAW);for(let e=0;e<3;e++)i.enableVertexAttribArray(e),i.vertexAttribPointer(e,2===e?1:3,i.FLOAT,!1,28,12*e);i.enable(i.DEPTH_TEST);let d=i.getUniformLocation(n,"turn"),p=i.getUniformLocation(n,"flare");return{resize(){let t=Math.max(1,Math.min(1280,Math.round(e.clientWidth*Math.min(2,devicePixelRatio))));(t!==e.width||t!==e.height)&&(e.width=t,e.height=t,i.viewport(0,0,t,t))},draw(e,t,a,r,o){i.useProgram(n),i.clear(i.COLOR_BUFFER_BIT|i.DEPTH_BUFFER_BIT),i.uniform4f(d,e,t,a,r),i.uniform1f(p,o),t<.5?i.drawElements(i.TRIANGLES,l,i.UNSIGNED_SHORT,0):i.drawElements(i.TRIANGLES,s.length-l,i.UNSIGNED_SHORT,2*l)},dispose(){i.deleteBuffer(o),i.deleteBuffer(c),i.deleteProgram(n)}}}])};
Rush.parts[75080] = e=>{"use strict";var a=e.i(83393);let t=(e,a,t)=>e+(a-e)*t,{min:r,max:n,sin:i,cos:l,PI:o,exp:s}=Math,d=2*o,c='-apple-system, BlinkMacSystemFont, "Helvetica Neue",Arial,sans-serif',m=(e,a)=>e<=820||e/a<=1.1;function u(e,a,t,r,n,i=1){if(r<.1)return;e.save(),e.translate(a,t),e.scale(1,i);let l=e.createRadialGradient(0,0,0,0,0,r);n.forEach((e,a)=>l.addColorStop(a/(n.length-1),e)),e.fillStyle=l,e.fillRect(-r,-r,2*r,2*r),e.restore()}function f(e,a,t,r,n){e.beginPath(),e.arc(a,t,r,0,d),e.fillStyle=n,e.fill()}function p(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/0x100000000}let h=p(2184),k=Array.from({length:2180},(e,a)=>{let t=h()*d,r=.18+.97*h(),n=h(),o=h(),s=a%4;return{x:l(t)*r,y:i(t)*r,z:h(),a:t,r,px:(0===s?0:1===s?1:n)-.5,py:(2===s?0:3===s?1:o)-.5,flicker:7*h()}});function g(e,s,d,c,p,h,g){let b=m(s,d),y=(0,a.J)(c,2,13),v=r(s,1.15*d),M=s*(.5+.04*h),E=d*(.362+.034*g-.03*y),A=(0,a.J)(c,8.6,19.2),z=(0,a.J)(c,15.6,22.7),w=n(0,1-Math.hypot(h,g+.25)),V=i(o*(0,a.J)(c,6.6,17.6)),S=1-(0,a.J)(c,19.2,22.67);if(!S)return;c<13.1&&(e.save(),e.globalAlpha=1-(0,a.J)(c,6.8,13.1),function(e,a,t,r,n,l,s){let d=r*(.004+.001*(.5+.5*i(2.45*n))+.0015*l);e.save(),e.translate(a,t),e.scale(r,r),u(e,0,0,.41,["#b7c1ce45","#7596ac1a","#82858b00"],.46);let c=-.093+.034*i(.68*n)+.14*s;e.rotate(c),e.scale(1+1.4*s,1+s**2*1.65);for(let a=0;a<2;a++){e.save(),e.rotate(a*o);let t=.052+.009*i(1.3*n+2.3*a),r=.101+.088*i(.67*n+1.9*a),l=e.createLinearGradient(0,-(1.25*t),0,.012);l.addColorStop(0,"#05060800"),l.addColorStop(.18,"#484b54c2"),l.addColorStop(.43,"#16191ffe"),l.addColorStop(.78,"#020305"),l.addColorStop(1,"#131923");let s=new Path2D;s.moveTo(-.377,0),s.bezierCurveTo(-.13,-(.2*t),.005,-(2.05*t),.242,-(.49*t)),s.bezierCurveTo(.311,-(.09*t),.365,0,.427,0);let d=new Path2D(s);d.bezierCurveTo(.239,0,.172,-.008,0,-.002),d.bezierCurveTo(-.11,.002,-.272,.004,-.377,0),e.fillStyle=l,e.fill(d),e.save(),e.clip(d),u(e,r,-(1.09*t),.105,["#ffffff","#e2ecf3ab","#c1d2eb00"],.32),u(e,-r,-(.17*t),.128,["#dee7f496","#979eac25","#91969d00"],.16),e.restore();let c=e.createLinearGradient(-.377,0,.427,0);for(let a of(c.addColorStop(0,"#dde2ec00"),c.addColorStop(.17,"#e4e7f51a"),c.addColorStop(.32,"#eef6ff99"),c.addColorStop(.46,"#65656955"),c.addColorStop(.53+.88*r,"#ffffff"),c.addColorStop(.78,"#a8bfd04f"),c.addColorStop(1,"#959ea600"),e.strokeStyle=c,e.lineWidth=.00135,e.stroke(d),e.globalCompositeOperation="lighter",[-1,1])){e.save(),e.translate(0,.00225*a);let t=a<0?"#65baff":"#ee9c58",n=e.createLinearGradient(-.34,0,.39,0);n.addColorStop(0,t+"00"),n.addColorStop(.33,t+"4a"),n.addColorStop(.47,t+"07"),n.addColorStop(.54+r,t+"b8"),n.addColorStop(.81,t+"22"),n.addColorStop(1,t+"00"),e.strokeStyle=n,e.lineWidth=.00225,e.stroke(s),e.restore()}e.restore()}e.restore(),e.save(),e.globalCompositeOperation="lighter",u(e,a,t,18*d,["#fffdf8bf","#b4c0d83c","#8695a900"]),u(e,a+1.3*d,t,6*d,["#e3f5ff","#65baff69","#65baff00"]),u(e,a-1.3*d,t,5*d,["#fff6ea","#ee9c5878","#ee9c5800"]),u(e,a,t,.33*r,["#fff","#d1dce94c","#dde0e900"],.006),f(e,a,t,d,"#fff"),e.restore()}(e,M,E,v,p,w,(0,a.J)(c,4,13)),e.restore()),e.save();let L=Math.floor(t(360,k.length,(0,a.J)(c,1,8.9))),Z=r(.636*d,.74*s*1570/720),H=t(.074,1.57,y)*v,C=.059*p+2.4*y,x=s*(b?.5:.735),T=d*(b?.617:.533);e.translate(M,E),e.globalCompositeOperation="lighter";for(let n=0;n<L;n++){let o=k[n],c=n>=280,m=o.a+C*(1+.7*o.z),u=.11+(o.z+1-.885*A)%1,f=c?H*o.r*.39/u:o.r*v*(1+2*y),h=l(m)*f,g=i(m)*f-.096*h,b=(0,a.J)(z,.22*o.z,.66+.34*o.z),w=t(h,x-M+o.px*Z*.46,b),L=t(g,T-E+o.py*Z,b);if(Math.abs(w)>.98*s||Math.abs(L)>.8*d)continue;let F=c?r(3,.49/u+.37):.5+1.65*o.z;e.globalAlpha=S*(c?r(1,.23+y):.27)*(.6+.39*i(p+o.flicker)),c&&V>.4&&n%4==0&&(e.beginPath(),e.moveTo(w,L),e.lineTo(w-.22*h*V,L-.22*g*V),e.lineWidth=.47,e.strokeStyle=n%16==0?"#c6dcf8":"#bbbfc6",e.stroke()),e.fillStyle=n%23==0?"#efb785":n%7==0?"#8dcafa":n%3==0?"#e8e8e8":"#8d94a3",e.fillRect(w,L,F,F)}e.restore()}e.s(["PI",0,o,"cos",0,l,"dot",0,f,"exp",0,s,"glow",0,u,"max",0,n,"min",0,r,"mix",0,t,"narrow",0,m,"preview",0,function(e,a,t,r){e.save(),e.fillStyle="#030406",e.fillRect(0,0,a,t),e.translate(0,.044*t),g(e,a,t,5.4+2*r,2*r,0,0),e.restore()},"random",0,p,"rect",0,function(e,a,t,r,n,i,l){e.beginPath(),e.roundRect(a,t,r,n,i),e.fillStyle=l,e.fill()},"sin",0,i,"starlight",0,g,"tau",0,d,"text",0,function(e,a,t,r,n,i="#fff",l=500,o="center"){e.font=l+" "+n+"px "+c,e.fillStyle=i,e.textAlign=o,e.textBaseline="middle",e.fillText(a,t,r)},"ui",0,c])};
Rush.parts[40298] = t=>{"use strict";let e;var i=t.i(94964),r=t.i(56850),s=t.i(21663),n=t.i(55880),a=t.i(37821),o=t.i(80075),l=t.i(99925),h=t.i(62611);let u={black:"#000000",white:"#ffffff",red:"#ff0000",green:"#00ff00",blue:"#0000ff",fuchsia:"#ff00ff",cyan:"#00ffff",yellow:"#ffff00",orange:"#ff8000"};function c(t){4===t.length&&(t=t[0]+t[1]+t[1]+t[2]+t[2]+t[3]+t[3]);let e=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(t);return e||console.warn(`Unable to convert hex string ${t} to rgb values`),[parseInt(e[1],16)/255,parseInt(e[2],16)/255,parseInt(e[3],16)/255]}function d(t){if(void 0===t)return[0,0,0];if(3==arguments.length)return arguments;if(!isNaN(t)){var e;return[((e=parseInt(e=t))>>16&255)/255,(e>>8&255)/255,(255&e)/255]}return"#"===t[0]?c(t):u[t.toLowerCase()]?c(u[t.toLowerCase()]):(console.warn("Color format not recognised"),[0,0,0])}class p extends Array{constructor(t){if(Array.isArray(t))return super(...t);return super(...d(...arguments))}get r(){return this[0]}get g(){return this[1]}get b(){return this[2]}set r(t){this[0]=t}set g(t){this[1]=t}set b(t){this[2]=t}set(t){return Array.isArray(t)?this.copy(t):this.copy(d(...arguments))}copy(t){return this[0]=t[0],this[1]=t[1],this[2]=t[2],this}}var f=t.i(51054),m=t.i(64859),g=t.i(83566),w=t.i(49072),y=t.i(43899),x=t.i(47385),v=t.i(11803);class b extends Array{constructor(t=0,e=t,i=t,r=t){return super(t,e,i,r),this}get x(){return this[0]}get y(){return this[1]}get z(){return this[2]}get w(){return this[3]}set x(t){this[0]=t}set y(t){this[1]=t}set z(t){this[2]=t}set w(t){this[3]=t}set(t,e=t,i=t,r=t){return t.length?this.copy(t):(v.u(this,t,e,i,r),this)}copy(t){return v.j(this,t),this}normalize(){return v.S(this,this),this}multiply(t){return v.Z(this,this,t),this}dot(t){return v.R(this,t)}fromArray(t,e=0){return this[0]=t[e],this[1]=t[e+1],this[2]=t[e+2],this[3]=t[e+3],this}toArray(t=[],e=0){return t[e]=this[0],t[e+1]=this[1],t[e+2]=this[2],t[e+3]=this[3],t}}var M=t.i(57707),A=i;class _ extends A.f{constructor(t,{width:e=1,height:i=1,depth:r=1,widthSegments:s=1,heightSegments:n=1,depthSegments:a=1,attributes:o={}}={}){let l=(s+1)*(n+1)*2+(s+1)*(a+1)*2+(n+1)*(a+1)*2,h=(s*n*2+s*a*2+n*a*2)*6,u=new Float32Array(3*l),c=new Float32Array(3*l),d=new Float32Array(2*l),p=l>65536?new Uint32Array(h):new Uint16Array(h),f=0,m=0;M.f.buildPlane(u,c,d,p,r,i,e,a,n,2,1,0,-1,-1,f,m),f+=(a+1)*(n+1),m+=a*n,M.f.buildPlane(u,c,d,p,r,i,-e,a,n,2,1,0,1,-1,f,m),f+=(a+1)*(n+1),m+=a*n,M.f.buildPlane(u,c,d,p,e,r,i,a,s,0,2,1,1,1,f,m),f+=(s+1)*(a+1),m+=s*a,M.f.buildPlane(u,c,d,p,e,r,-i,a,s,0,2,1,1,-1,f,m),f+=(s+1)*(a+1),m+=s*a,M.f.buildPlane(u,c,d,p,e,i,-r,s,n,0,1,2,-1,-1,f,m),f+=(s+1)*(n+1),m+=s*n,M.f.buildPlane(u,c,d,p,e,i,r,s,n,0,1,2,1,-1,f,m),Object.assign(o,{position:{size:3,data:u},normal:{size:3,data:c},uv:{size:2,data:d},index:{data:p}}),super(t,o)}}var E=i;class T extends E.f{constructor(t,{radius:e=.5,widthSegments:i=16,heightSegments:r=Math.ceil(.5*i),phiStart:s=0,phiLength:n=2*Math.PI,thetaStart:a=0,thetaLength:o=Math.PI,attributes:l={}}={}){let h=(i+1)*(r+1),u=i*r*6,c=new Float32Array(3*h),d=new Float32Array(3*h),p=new Float32Array(2*h),f=h>65536?new Uint32Array(u):new Uint16Array(u),m=0,g=0,w=0,y=a+o,v=[],b=new x.f;for(let t=0;t<=r;t++){let l=[],h=t/r;for(let t=0;t<=i;t++,m++){let r=t/i,u=-e*Math.cos(s+r*n)*Math.sin(a+h*o),f=e*Math.cos(a+h*o),w=e*Math.sin(s+r*n)*Math.sin(a+h*o);c[3*m]=u,c[3*m+1]=f,c[3*m+2]=w,b.set(u,f,w).normalize(),d[3*m]=b.x,d[3*m+1]=b.y,d[3*m+2]=b.z,p[2*m]=r,p[2*m+1]=1-h,l.push(g++)}v.push(l)}for(let t=0;t<r;t++)for(let e=0;e<i;e++){let i=v[t][e+1],s=v[t][e],n=v[t+1][e],o=v[t+1][e+1];(0!==t||a>0)&&(f[3*w]=i,f[3*w+1]=s,f[3*w+2]=o,w++),(t!==r-1||y<Math.PI)&&(f[3*w]=s,f[3*w+1]=n,f[3*w+2]=o,w++)}Object.assign(l,{position:{size:3,data:c},normal:{size:3,data:d},uv:{size:2,data:p},index:{data:f}}),super(t,l)}}var z=i;class P extends z.f{constructor(t,{radiusTop:e=.5,radiusBottom:i=.5,height:r=1,radialSegments:s=8,heightSegments:n=1,openEnded:a=!1,thetaStart:o=0,thetaLength:l=2*Math.PI,attributes:h={}}={}){let u=a?0:i&&e?2:1,c=(s+1)*(n+1+u)+u,d=s*n*6+u*s*3,p=new Float32Array(3*c),f=new Float32Array(3*c),m=new Float32Array(2*c),g=c>65536?new Uint32Array(d):new Uint16Array(d),w=0,y=0,v=[];function b(t){let n,a=!0===t?e:i,h=!0===t?1:-1,u=w;for(p.set([0,.5*r*h,0],3*w),f.set([0,h,0],3*w),m.set([.5,.5],2*w),w++,n=0;n<=s;n++){let t=n/s*l+o,e=Math.cos(t),i=Math.sin(t);p.set([a*i,.5*r*h,a*e],3*w),f.set([0,h,0],3*w),m.set([.5*e+.5,.5*i*h+.5],2*w),w++}for(n=0;n<s;n++){let e=u+n+1;t?g.set([e,e+1,u],3*y):g.set([e+1,e,u],3*y),y++}}(function(){let t,a,h=new x.f,u=(i-e)/r;for(a=0;a<=n;a++){let c=[],d=a/n,g=d*(i-e)+e;for(t=0;t<=s;t++){let e=t/s,i=e*l+o,n=Math.sin(i),a=Math.cos(i);p.set([g*n,(.5-d)*r,g*a],3*w),h.set(n,u,a).normalize(),f.set([h.x,h.y,h.z],3*w),m.set([e,1-d],2*w),c.push(w++)}v.push(c)}for(t=0;t<s;t++)for(a=0;a<n;a++){let e=v[a][t],i=v[a+1][t],r=v[a+1][t+1],s=v[a][t+1];g.set([e,i,s,i,r,s],3*y),y+=2}})(),!a&&(e&&b(!0),i&&b(!1)),Object.assign(h,{position:{size:3,data:p},normal:{size:3,data:f},uv:{size:2,data:m},index:{data:g}}),super(t,h)}}var L=t.i(53604),F=i;class R extends F.f{constructor(t,{radius:e=.5,tube:i=.2,radialSegments:r=8,tubularSegments:s=6,arc:n=2*Math.PI,attributes:a={}}={}){let o=(r+1)*(s+1),l=r*s*6,h=new Float32Array(3*o),u=new Float32Array(3*o),c=new Float32Array(2*o),d=o>65536?new Uint32Array(l):new Uint16Array(l),p=new x.f,f=new x.f,m=new x.f,g=0;for(let t=0;t<=r;t++)for(let a=0;a<=s;a++,g++){let o=a/s*n,l=t/r*Math.PI*2;f.x=(e+i*Math.cos(l))*Math.cos(o),f.y=(e+i*Math.cos(l))*Math.sin(o),f.z=i*Math.sin(l),h.set([f.x,f.y,f.z],3*g),p.x=e*Math.cos(o),p.y=e*Math.sin(o),m.sub(f,p).normalize(),u.set([m.x,m.y,m.z],3*g),c.set([a/s,t/r],2*g)}g=0;for(let t=1;t<=r;t++)for(let e=1;e<=s;e++,g++){let i=(s+1)*t+e-1,r=(s+1)*(t-1)+e-1,n=(s+1)*(t-1)+e,a=(s+1)*t+e;d.set([i,r,a,r,n,a],6*g)}Object.assign(a,{position:{size:3,data:h},normal:{size:3,data:u},uv:{size:2,data:c},index:{data:d}}),super(t,a)}}let S=new x.f,I=new y.f,C=new y.f,B=new y.f,U=new y.f,N=new y.f,O=new x.f,k=new x.f,D=new x.f,j=new x.f,G=new x.f,W=new x.f,V=new x.f,H=new x.f,Y=new x.f,X=new x.f,q=new x.f,K=new g.f,$="catmullrom",Q="cubicbezier",Z="quadraticbezier",J=new x.f,tt=new x.f,te=new x.f,ti=new x.f;function tr(t,e,i,r){let s=1-t;J.copy(e).scale(s**2),tt.copy(i).scale(2*s*t),te.copy(r).scale(t**2);let n=new x.f;return n.add(J,tt).add(te),n}function ts(t,e,i,r,s){let n=1-t;J.copy(e).scale(n**3),tt.copy(i).scale(3*n**2*t),te.copy(r).scale(3*n*t**2),ti.copy(s).scale(t**3);let a=new x.f;return a.add(J,tt).add(te).add(ti),a}class tn{constructor({points:t=[new x.f(0,0,0),new x.f(0,1,0),new x.f(1,1,0),new x.f(1,0,0)],divisions:e=12,type:i=$}={}){this.points=t,this.divisions=e,this.type=i}_getQuadraticBezierPoints(t=this.divisions){let e=[],i=this.points.length;if(i<3)return console.warn("Not enough points provided."),[];let r=this.points[0],s=this.points[1],n=this.points[2];for(let i=0;i<=t;i++){let a=tr(i/t,r,s,n);e.push(a)}let a=3;for(;i-a>0;){r.copy(n),s=n.scale(2).sub(s),n=this.points[a];for(let i=1;i<=t;i++){let a=tr(i/t,r,s,n);e.push(a)}a++}return e}_getCubicBezierPoints(t=this.divisions){let e=[],i=this.points.length;if(i<4)return console.warn("Not enough points provided."),[];let r=this.points[0],s=this.points[1],n=this.points[2],a=this.points[3];for(let i=0;i<=t;i++){let o=ts(i/t,r,s,n,a);e.push(o)}let o=4;for(;i-o>1;){r.copy(a),s=a.scale(2).sub(n),n=this.points[o],a=this.points[o+1];for(let i=1;i<=t;i++){let o=ts(i/t,r,s,n,a);e.push(o)}o+=2}return e}_getCatmullRomPoints(t=this.divisions,e=.168,i=.168){let r,s=[];return this.points.length<=2?this.points:(this.points.forEach((n,a)=>{if(0===a)r=n;else{let[o,l]=function(t,e,i=.168,r=.168){if(e<1?J.sub(t[1],t[0]).scale(i).add(t[0]):J.sub(t[e+1],t[e-1]).scale(i).add(t[e]),e>t.length-3){let e=t.length-1;tt.sub(t[e-1],t[e]).scale(r).add(t[e])}else tt.sub(t[e],t[e+2]).scale(r).add(t[e+1]);return[J.clone(),tt.clone()]}(this.points,a-1,e,i),h=new tn({points:[r,o,l,n],type:Q});s.pop(),s.push(...h.getPoints(t)),r=n}}),s)}getPoints(t=this.divisions,e=.168,i=.168){let r=this.type;return r===Z?this._getQuadraticBezierPoints(t):r===Q?this._getCubicBezierPoints(t):r===$?this._getCatmullRomPoints(t,e,i):this.points}}tn.CATMULLROM=$,tn.CUBICBEZIER=Q,tn.QUADRATICBEZIER=Z;class ta{constructor(){this._len=-1,this.tiltStart=0,this.tiltEnd=0}getLength(){return this._len<0&&this.updateLength(),this._len}getTiltAt(t){return this.tiltStart*(1-t)*this.tiltEnd*t}clone(){return new this.constructor().copy(this)}copy(t){return this._len=t._len,this.tiltStart=t.tiltStart,this.tiltEnd=t.tiltEnd,this}}let to=[-.06405689286260563,.06405689286260563,-.1911188674736163,.1911188674736163,-.3150426796961634,.3150426796961634,-.4337935076260451,.4337935076260451,-.5454214713888396,.5454214713888396,-.6480936519369755,.6480936519369755,-.7401241915785544,.7401241915785544,-.820001985973903,.820001985973903,-.8864155270044011,.8864155270044011,-.9382745520027328,.9382745520027328,-.9747285559713095,.9747285559713095,-.9951872199970213,.9951872199970213],tl=[.12793819534675216,.12793819534675216,.1258374563468283,.1258374563468283,.12167047292780339,.12167047292780339,.1155056680537256,.1155056680537256,.10744427011596563,.10744427011596563,.09761865210411388,.09761865210411388,.08619016153195327,.08619016153195327,.0733464814110803,.0733464814110803,.05929858491543678,.05929858491543678,.04427743881741981,.04427743881741981,.028531388628933663,.028531388628933663,.0123412297999872,.0123412297999872],th=t=>t*Math.PI/180,tu=t=>180*t/Math.PI,tc=(t,e,i)=>Math.max(e,Math.min(t,i));function td(t,e,i,r=e,s=i){let n=Math.sin(t),a=Math.cos(t),o=a*e.x+n*i.x,l=a*e.y+n*i.y,h=a*e.z+n*i.z,u=a*i.x-n*e.x,c=a*i.y-n*e.y,d=a*i.z-n*e.z;r.set(o,l,h),s.set(u,c,d)}let tp=new x.f;function tf(t,e,i,r,s){let n=1-t;return n*n*n*e+3*n*n*t*i+3*n*t*t*r+t*t*t*s}function tm(t,e,i,r,s){let n=1-t;return 3*n*n*(i-e)+6*n*t*(r-i)+3*t*t*(s-r)}class tg extends ta{constructor(t,e,i,r,s=0,n=0){super(),this.p0=t,this.p1=e,this.p2=i,this.p3=r,this.tiltStart=s,this.tiltEnd=n,this._len=-1}updateLength(){let t=to.length,e=0;for(let i=0,r;i<t;i++)r=.5*to[i]+.5,e+=tl[i]*this.getDerivativeAt(r,tp).len();this._len=.5*e}getPointAt(t,e=new x.f){return e.x=tf(t,this.p0.x,this.p1.x,this.p2.x,this.p3.x),e.y=tf(t,this.p0.y,this.p1.y,this.p2.y,this.p3.y),e.z=tf(t,this.p0.z,this.p1.z,this.p2.z,this.p3.z),e}getDerivativeAt(t,e=new x.f){return e.x=tm(t,this.p0.x,this.p1.x,this.p2.x,this.p3.x),e.y=tm(t,this.p0.y,this.p1.y,this.p2.y,this.p3.y),e.z=tm(t,this.p0.z,this.p1.z,this.p2.z,this.p3.z),e}getTangentAt(t,e=new x.f){return this.getDerivativeAt(t,e).normalize()}lastPoint(){return this.p3}}let tw=new x.f;function ty(t,e,i,r){let s=1-t;return s*s*e+2*s*t*i+t*t*r}function tx(t,e,i,r){return 2*(1-t)*(i-e)+2*t*(r-i)}class tv extends ta{constructor(t,e,i,r=0,s=0){super(),this.p0=t,this.p1=e,this.p2=i,this.tiltStart=r,this.tiltEnd=s,this._len=-1}updateLength(){let t=to.length,e=0;for(let i=0,r;i<t;i++)r=.5*to[i]+.5,e+=tl[i]*this.getDerivativeAt(r,tw).len();this._len=.5*e}getPointAt(t,e=new x.f){return e.x=ty(t,this.p0.x,this.p1.x,this.p2.x),e.y=ty(t,this.p0.y,this.p1.y,this.p2.y),e.z=ty(t,this.p0.z,this.p1.z,this.p2.z),e}getDerivativeAt(t,e=new x.f){return e.x=tx(t,this.p0.x,this.p1.x,this.p2.x),e.y=tx(t,this.p0.y,this.p1.y,this.p2.y),e.z=tx(t,this.p0.z,this.p1.z,this.p2.z),e}getTangentAt(t,e=new x.f){return this.getDerivativeAt(t,e).normalize()}lastPoint(){return this.p2}}var tb=t.i(20643);let tM=new x.f;class tA extends ta{constructor(t,e,i=0,r=0){super(),this.p0=t,this.p1=e,this.tiltStart=i,this.tiltEnd=r,this._len=-1}updateLength(){this._len=tM.sub(this.p1,this.p0).len()}getPointAt(t,e=new x.f){return(0,tb.h)(e,this.p0,this.p1,t),e}getTangentAt(t,e=new x.f){return e.sub(this.p1,this.p0).normalize()}lastPoint(){return this.p1}}let t_=new x.f,tE=new g.f;function tT(t,e){if(null==this[t])throw Error(e)}var tz=i;let tP=new x.f,tL=new x.f,tF=new y.f,tR=new x.f;class tS extends tz.f{constructor(t,{path:e,radius:i=1,tubularSegments:r=64,radialSegments:s=8,closed:n=!1,attributes:a={}}={}){super(t,a),this.path=e,this.radius=i,this.tubularSegments=r,this.radialSegments=s,this.closed=n,this.frenetFrames=e.computeFrenetFrames(r,n);let o=(r+1)*(s+1),l=r*s*6;this.positions=new Float32Array(3*o),this.normals=new Float32Array(3*o),this.uvs=new Float32Array(2*o),this.indices=o>65536?new Uint32Array(l):new Uint16Array(l),this._generateAttributes(),this._generateIndices(),this.addAttribute("position",{size:3,data:this.positions}),this.addAttribute("normal",{size:3,data:this.normals}),this.addAttribute("uv",{size:2,data:this.uvs}),this.setIndex({data:this.indices})}_generateAttributes(){for(let t=0;t<=this.tubularSegments;t++){let e=t;t===this.tubularSegments&&(e=this.closed?0:this.tubularSegments),this.path.getPointAt(e/this.tubularSegments,tR);let i=this.frenetFrames.normals[e],r=this.frenetFrames.binormals[e];for(let e=0;e<=this.radialSegments;e++){let s=e/this.radialSegments*Math.PI*2,n=Math.sin(s),a=-Math.cos(s),o=t*(this.radialSegments+1)+e;tL.x=a*i.x+n*r.x,tL.y=a*i.y+n*r.y,tL.z=a*i.z+n*r.z,this.normals.set(tL,3*o),tP.x=tR.x+this.radius*tL.x,tP.y=tR.y+this.radius*tL.y,tP.z=tR.z+this.radius*tL.z,this.positions.set(tP,3*o),tF.x=t/this.tubularSegments,tF.y=e/this.radialSegments,this.uvs.set(tF,2*o)}}}_generateIndices(){for(let t=1;t<=this.tubularSegments;t++)for(let e=1;e<=this.radialSegments;e++){let i=(this.radialSegments+1)*(t-1)+(e-1),r=(this.radialSegments+1)*t+(e-1),s=(this.radialSegments+1)*t+e,n=(this.radialSegments+1)*(t-1)+e,a=(t-1)*this.radialSegments+(e-1);this.indices.set([i,r,n,r,s,n],6*a)}}}let tI=`
    attribute vec2 uv;
    attribute vec2 position;

    varying vec2 vUv;

    void main() {
        vUv = uv;
        gl_Position = vec4(position, 0, 1);
    }
`,tC=`
    precision highp float;

    uniform sampler2D tMap;
    varying vec2 vUv;

    void main() {
        gl_FragColor = texture2D(tMap, vUv);
    }
`;var tB=o;let tU=new x.f,tN=new w.f,tO=new x.f,tk=new x.f,tD=new w.f,tj=new x.f;class tG{constructor({objects:t,data:e}){this.objects=t,this.data=e,this.elapsed=0,this.weight=1,this.duration=e.frames.length-1}update(t=1,e){let i=e?1:this.weight/t,r=this.elapsed%this.duration,s=Math.floor(r),n=r-s,a=this.data.frames[s],o=this.data.frames[(s+1)%this.duration];this.objects.forEach((t,e)=>{tU.fromArray(a.position,3*e),tN.fromArray(a.quaternion,4*e),tO.fromArray(a.scale,3*e),tk.fromArray(o.position,3*e),tD.fromArray(o.quaternion,4*e),tj.fromArray(o.scale,3*e),tU.lerp(tk,n),tN.slerp(tD,n),tO.lerp(tj,n),t.position.lerp(tU,i),t.quaternion.slerp(tN,i),t.scale.lerp(tO,i)})}}let tW=new g.f;class tV extends tB.f{constructor(t,{rig:e,geometry:i,program:r,mode:s=t.TRIANGLES}={}){super(t,{geometry:i,program:r,mode:s}),this.createBones(e),this.createBoneTexture(),this.animations=[],Object.assign(this.program.uniforms,{boneTexture:{value:this.boneTexture},boneTextureSize:{value:this.boneTextureSize}})}createBones(t){if(this.root=new a.f,this.bones=[],t.bones&&t.bones.length){for(let e=0;e<t.bones.length;e++){let i=new a.f;i.position.fromArray(t.bindPose.position,3*e),i.quaternion.fromArray(t.bindPose.quaternion,4*e),i.scale.fromArray(t.bindPose.scale,3*e),this.bones.push(i)}t.bones.forEach((t,e)=>{if(this.bones[e].name=t.name,-1===t.parent)return this.bones[e].setParent(this.root);this.bones[e].setParent(this.bones[t.parent])}),this.root.updateMatrixWorld(!0),this.bones.forEach(t=>{t.bindInverse=new g.f(...t.worldMatrix).inverse()})}}createBoneTexture(){if(!this.bones.length)return;let t=Math.max(4,Math.pow(2,Math.ceil(Math.log(Math.sqrt(4*this.bones.length))/Math.LN2)));this.boneMatrices=new Float32Array(t*t*4),this.boneTextureSize=t,this.boneTexture=new l.f(this.gl,{image:this.boneMatrices,generateMipmaps:!1,type:this.gl.FLOAT,internalFormat:this.gl.renderer.isWebgl2?this.gl.RGBA32F:this.gl.RGBA,minFilter:this.gl.NEAREST,magFilter:this.gl.NEAREST,flipY:!1,width:t})}addAnimation(t){let e=new tG({objects:this.bones,data:t});return this.animations.push(e),e}update(){let t=0;this.animations.forEach(e=>t+=e.weight),this.animations.forEach((e,i)=>{e.update(t,0===i)})}draw({camera:t}={}){this.root.updateMatrixWorld(!0),this.bones.forEach((t,e)=>{tW.multiply(t.worldMatrix,t.bindInverse),this.boneMatrices.set(tW,16*e)}),this.boneTexture&&(this.boneTexture.needsUpdate=!0),super.draw({camera:t})}}let tH=`
    precision highp float;
    precision highp int;

    attribute vec3 position;
    attribute vec3 normal;

    uniform mat3 normalMatrix;
    uniform mat4 modelViewMatrix;
    uniform mat4 projectionMatrix;

    varying vec3 vNormal;

    void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`,tY=`
    precision highp float;
    precision highp int;

    varying vec3 vNormal;

    void main() {
        gl_FragColor.rgb = normalize(vNormal);
        gl_FragColor.a = 1.0;
    }
`;function tX(t){return new r.f(t,{vertex:tH,fragment:tY,cullFace:!1})}var tq=t.i(16831);let tK=`
    attribute vec2 uv;
    attribute vec2 position;

    varying vec2 vUv;

    void main() {
        vUv = uv;
        gl_Position = vec4(position, 0, 1);
    }
`,t$=`
    precision highp float;

    uniform sampler2D tMap;
    varying vec2 vUv;

    void main() {
        gl_FragColor = texture2D(tMap, vUv);
    }
`,tQ=new x.f,tZ=`
    precision highp float;

    attribute vec3 position;
    attribute vec3 next;
    attribute vec3 prev;
    attribute vec2 uv;
    attribute float side;

    uniform mat4 modelViewMatrix;
    uniform mat4 projectionMatrix;
    uniform vec2 uResolution;
    uniform float uDPR;
    uniform float uThickness;
    uniform float uMiter;

    varying vec2 vUv;

    vec4 getPosition() {
        mat4 mvp = projectionMatrix * modelViewMatrix;
        vec4 current = mvp * vec4(position, 1);
        vec4 nextPos = mvp * vec4(next, 1);
        vec4 prevPos = mvp * vec4(prev, 1);

        vec2 aspect = vec2(uResolution.x / uResolution.y, 1);
        vec2 currentScreen = current.xy / current.w * aspect;
        vec2 nextScreen = nextPos.xy / nextPos.w * aspect;
        vec2 prevScreen = prevPos.xy / prevPos.w * aspect;

        vec2 dir1 = normalize(currentScreen - prevScreen);
        vec2 dir2 = normalize(nextScreen - currentScreen);
        vec2 dir = normalize(dir1 + dir2);

        vec2 normal = vec2(-dir.y, dir.x);
        normal /= mix(1.0, max(0.3, dot(normal, vec2(-dir1.y, dir1.x))), uMiter);
        normal /= aspect;

        float pixelWidthRatio = 1.0 / (uResolution.y / uDPR);
        float pixelWidth = current.w * pixelWidthRatio;
        normal *= pixelWidth * uThickness;
        current.xy -= normal * side;

        return current;
    }

    void main() {
        vUv = uv;
        gl_Position = getPosition();
    }
`,tJ=`
    precision highp float;

    uniform vec3 uColor;

    varying vec2 vUv;

    void main() {
        gl_FragColor.rgb = uColor;
        gl_FragColor.a = 1.0;
    }
`,t1=`
    attribute vec3 position;
    attribute vec2 uv;

    uniform mat4 modelViewMatrix;
    uniform mat4 projectionMatrix;

    void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`,t0=`
    precision highp float;

    vec4 packRGBA (float v) {
        vec4 pack = fract(vec4(1.0, 255.0, 65025.0, 16581375.0) * v);
        pack -= pack.yzww * vec2(1.0 / 255.0, 0.0).xxxy;
        return pack;
    }

    void main() {
        gl_FragColor = packRGBA(gl_FragCoord.z);
    }
`;var t2=l;class t3 extends t2.f{constructor(t,{buffer:e,wrapS:i=t.CLAMP_TO_EDGE,wrapT:r=t.CLAMP_TO_EDGE,anisotropy:s=0,minFilter:n,magFilter:a}={}){if(super(t,{generateMipmaps:!1,wrapS:i,wrapT:r,anisotropy:s,minFilter:n,magFilter:a}),e)return this.parseBuffer(e)}parseBuffer(t){let e=new t4(t);e.mipmaps.isCompressedTexture=!0,this.image=e.mipmaps,this.internalFormat=e.glInternalFormat,e.numberOfMipmapLevels>1?this.minFilter===this.gl.LINEAR&&(this.minFilter=this.gl.NEAREST_MIPMAP_LINEAR):this.minFilter===this.gl.NEAREST_MIPMAP_LINEAR&&(this.minFilter=this.gl.LINEAR)}}function t4(t){let e=[171,75,84,88,32,49,49,187,13,10,26,10],i=new Uint8Array(t,0,12);for(let t=0;t<i.length;t++)if(i[t]!==e[t])return console.error("File missing KTX identifier");let r=Uint32Array.BYTES_PER_ELEMENT,s=new DataView(t,12,13*r),n=0x4030201===s.getUint32(0,!0);if(0!==s.getUint32(+r,n))return console.warn("only compressed formats currently supported");this.glInternalFormat=s.getUint32(4*r,n);let a=s.getUint32(6*r,n),o=s.getUint32(7*r,n);this.numberOfFaces=s.getUint32(10*r,n),this.numberOfMipmapLevels=Math.max(1,s.getUint32(11*r,n));let l=s.getUint32(12*r,n);this.mipmaps=[];let h=64+l;for(let e=0;e<this.numberOfMipmapLevels;e++){let e=new Int32Array(t,h,1)[0];h+=4;for(let i=0;i<this.numberOfFaces;i++){let i=new Uint8Array(t,h,e);this.mipmaps.push({data:i,width:a,height:o}),h+=e,h+=3-(e+3)%4}a>>=1,o>>=1}}let t5={},t6=[];function t8(t){return Math.log2(t)%1==0}let t9=new x.f,t7=new x.f,et=new x.f,ee=new x.f,ei=new w.f,er=new w.f,es=new w.f,en=new w.f;class ea{constructor(t,e=1){this.data=t,this.elapsed=0,this.weight=e,this.loop=!0,this.startTime=t.reduce((t,{times:e})=>Math.min(t,e[0]),1/0),this.endTime=t.reduce((t,{times:e})=>Math.max(t,e[e.length-1]),0),this.duration=this.endTime-this.startTime}update(t=1,e){let i=e?1:this.weight/t,r=this.duration?(this.loop?this.elapsed%this.duration:Math.min(this.elapsed,this.duration-.001))+this.startTime:0;this.data.forEach(({node:t,transform:e,interpolation:s,times:n,values:a})=>{if(!this.duration){let r=t9,s=3;"quaternion"===e&&(r=ei,s=4),r.fromArray(a,0),4===s?t[e].slerp(r,i):t[e].lerp(r,i);return}let o=Math.max(1,n.findIndex(t=>t>r))-1,l=o+1,h=(r-n[o])/(n[l]-n[o]);"STEP"===s&&(h=0);let u=t9,c=t7,d=et,p=ee,f=3;"quaternion"===e&&(u=ei,c=er,d=es,p=en,f=4),"CUBICSPLINE"===s?(u.fromArray(a,o*f*3+ +f),c.fromArray(a,o*f*3+2*f),d.fromArray(a,l*f*3+0*f),p.fromArray(a,l*f*3+ +f),u=this.cubicSplineInterpolate(h,u,c,d,p),4===f&&u.normalize()):(u.fromArray(a,o*f),p.fromArray(a,l*f),4===f?u.slerp(p,h):u.lerp(p,h)),4===f?t[e].slerp(u,i):t[e].lerp(u,i)})}cubicSplineInterpolate(t,e,i,r,s){let n=t*t,a=n*t,o=3*n-2*a,l=a-n,h=1-o,u=l-n+t;for(let n=0;n<e.length;n++)e[n]=h*e[n]+u*(1-t)*i[n]+o*s[n]+l*t*r[n];return e}}var eo=o;let el=new g.f,eh=new g.f;class eu extends eo.f{constructor(t,{skeleton:e,geometry:i,program:r,mode:s=t.TRIANGLES}={}){super(t,{geometry:i,program:r,mode:s}),this.skeleton=e,this.program=r,this.createBoneTexture()}createBoneTexture(){if(!this.skeleton.joints.length)return;let t=Math.max(4,Math.pow(2,Math.ceil(Math.log(Math.sqrt(4*this.skeleton.joints.length))/Math.LN2)));this.boneMatrices=new Float32Array(t*t*4),this.boneTextureSize=t,this.boneTexture=new l.f(this.gl,{image:this.boneMatrices,generateMipmaps:!1,type:this.gl.FLOAT,internalFormat:this.gl.renderer.isWebgl2?this.gl.RGBA32F:this.gl.RGBA,minFilter:this.gl.NEAREST,magFilter:this.gl.NEAREST,flipY:!1,width:t})}updateUniforms(){this.skeleton.joints.forEach((t,e)=>{el.multiply(t.worldMatrix,t.bindInverse),this.boneMatrices.set(el,16*e)}),this.boneTexture.needsUpdate=!0,this.program.uniforms.boneTexture.value=this.boneTexture,this.program.uniforms.boneTextureSize.value=this.boneTextureSize}draw({camera:t}={}){this.program.uniforms.boneTexture||Object.assign(this.program.uniforms,{boneTexture:{value:this.boneTexture},boneTextureSize:{value:this.boneTextureSize}}),this.updateUniforms();let e=this.worldMatrix;this.worldMatrix=eh,super.draw({camera:t}),this.worldMatrix=e}}var ec=o;class ed extends ec.f{constructor(...t){super(...t),this.frustumCulled=!1,this.isInstancedMesh=!0}addFrustumCull(){this.instanceTransforms=null,this.instanceLightmapScaleOffset=null,this.totalInstanceCount=0,this.frustumCullFunction=null,this.instanceRenderList=null,this.geometry.attributes.instanceMatrix||console.error(`mesh ${this.name?`"${this.name}" `:""}missing instanceMatrix attribute; unable to frustum cull`);let t=this.geometry.attributes.instanceMatrix.data;this.instanceTransforms=[];for(let e=0,i=0;e<t.length;e+=16,i++){let r=new a.f;r.index=i,r.matrix.fromArray(t,e),r.decompose(),this.instanceTransforms.push(r),r.setParent(this.parent)}if(this.totalInstanceCount=this.instanceTransforms.length,this.geometry.attributes.lightmapScaleOffset){let t=this.geometry.attributes.lightmapScaleOffset.data;for(let e=0,i=0;e<t.length;e+=4,i++)this.instanceTransforms[i].lightmapData=new b().fromArray(t,e)}this.frustumCullFunction=({camera:t})=>{this.instanceRenderList=[],this.instanceTransforms.forEach(e=>{t.frustumIntersectsMesh(this,e.worldMatrix)&&this.instanceRenderList.push(e)}),this.instanceRenderList.forEach((t,e)=>{t.matrix.toArray(this.geometry.attributes.instanceMatrix.data,16*e),t.lightmapData&&(t.lightmapData.toArray(this.geometry.attributes.lightmapScaleOffset.data,4*e),this.geometry.attributes.lightmapScaleOffset.needsUpdate=!0)}),this.geometry.instancedCount=this.instanceRenderList.length,this.geometry.attributes.instanceMatrix.needsUpdate=!0},this.onBeforeRender(this.frustumCullFunction)}removeFrustumCull(){this.offBeforeRender(this.frustumCullFunction),this.geometry.instancedCount=this.totalInstanceCount,this.instanceTransforms.forEach((t,e)=>{t.matrix.toArray(this.geometry.attributes.instanceMatrix.data,16*e),t.lightmapData&&(t.lightmapData.toArray(this.geometry.attributes.lightmapScaleOffset.data,4*e),this.geometry.attributes.lightmapScaleOffset.needsUpdate=!0)}),this.geometry.attributes.instanceMatrix.needsUpdate=!0}}let ep={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array,"image/jpeg":Uint8Array,"image/png":Uint8Array,"image/webp":Uint8Array},ef={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},em={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv2",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},eg={translation:"position",rotation:"quaternion",scale:"scale"},ew=0,ey=0;var ex=o;class ev extends ex.f{constructor(t,{geometry:e,wireColor:s=new p(0,.75,.5),...n}={}){let a=new r.f(t,{vertex:eb,fragment:eM,uniforms:{wireColor:{value:s}}}),o=e.attributes.position.data,l=[],h=new Set;function u(t){for(let e=0;e<t.length;e+=2)(function(t,e,i,r){let s=[i[t],i[t+1],i[t+2],i[e],i[e+1],i[e+2]].join("#"),n=[i[e],i[e+1],i[e+2],i[t],i[t+1],i[t+2]].join("#"),a=r.size;return r.add(s),r.add(n),r.size-a==2})(3*t[e],3*t[e+1],o,h)&&l.push(t[e],t[e+1])}if(e.attributes.index){let t=e.attributes.index.data;for(let e=0;e<t.length;e+=3)u([t[e],t[e+1],t[e+1],t[e+2],t[e+2],t[e]])}else{let t=Math.floor(o.length/3);for(let e=0;e<t;e+=3)u([e,e+1,e+1,e+2,e+2,e])}let c=l.length>65536?new Uint32Array(l):new Uint16Array(l),d=new i.f(t,{position:{...e.attributes.position},index:{data:c}});super(t,{...n,mode:t.LINES,geometry:d,program:a})}}let eb=`
attribute vec3 position;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,eM=`
precision highp float;
uniform vec3 wireColor;

void main() {
    gl_FragColor = vec4(wireColor, 1.0);
}
`;var eA=o;class e_ extends eA.f{constructor(t,{size:e=1,symmetric:s=!1,xColor:n=new x.f(.96,.21,.32),yColor:a=new x.f(.44,.64,.11),zColor:o=new x.f(.18,.52,.89),...l}={}){let h=s?-e:0,u=new Float32Array([h,0,0,e,0,0,0,h,0,0,e,0,0,0,h,0,0,e]),c=new Float32Array([...n,...n,...a,...a,...o,...o]),d=new i.f(t,{position:{size:3,data:u},color:{size:3,data:c}}),p=new r.f(t,{vertex:eE,fragment:eT});super(t,{...l,mode:t.LINES,geometry:d,program:p})}}let eE=`
attribute vec3 position;
attribute vec3 color;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

varying vec3 vColor;

void main() {
    vColor = color;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,eT=`
precision highp float;
varying vec3 vColor;

void main() {
    gl_FragColor = vec4(vColor, 1.0);
}
`;var ez=o;class eP extends ez.f{constructor(t,{size:e=10,divisions:s=10,color:n=new x.f(.75,.75,.75),...a}={}){let o=new Float32Array((e+1)*12),l=e/2;for(let t=0;t<=s;t++){let i=t/s*e-l;o.set([i,0,-l,i,0,l],12*t),o.set([-l,0,i,l,0,i],12*t+6)}let h=new i.f(t,{position:{size:3,data:o}}),u=new r.f(t,{vertex:eL,fragment:eF,uniforms:{color:{value:n}}});super(t,{...a,mode:t.LINES,geometry:h,program:u})}}let eL=`
attribute vec3 position;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,eF=`
precision highp float;
uniform vec3 color;

void main() {
    gl_FragColor = vec4(color, 1.0);
}
`;var eR=o;class eS extends eR.f{constructor(t,{size:e=.1,color:s=new x.f(.86,.16,.86),...n}={}){let a=t.gl,o=t.geometry.attributes.normal.count,l=new Float32Array(2*o*3),h=new Float32Array(2*o*3),u=new Float32Array(2*o),c=t.geometry.attributes.normal.data,d=t.geometry.attributes.position.data,p=new Float32Array([0,e]);for(let t=0;t<o;t++){let e=6*t,i=3*t,r=d.subarray(i,i+3);l.set(r,e),l.set(r,e+3);let s=c.subarray(i,i+3);h.set(s,e),h.set(s,e+3),u.set(p,2*t)}let f=new i.f(a,{position:{size:3,data:l},normal:{size:3,data:h},size:{size:1,data:u}}),g=new r.f(a,{vertex:eI,fragment:eC,uniforms:{color:{value:s},worldNormalMatrix:{value:new m.f},objectWorldMatrix:{value:t.worldMatrix}}});super(a,{...n,mode:a.LINES,geometry:f,program:g}),this.object=t}draw(t){this.program.uniforms.worldNormalMatrix.value.getNormalMatrix(this.object.worldMatrix),super.draw(t)}}let eI=`
attribute vec3 position;
attribute vec3 normal;
attribute float size;

uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 objectWorldMatrix;
uniform mat3 worldNormalMatrix;

void main() {
    vec3 n = normalize(worldNormalMatrix * normal) * size;
    vec3 p = (objectWorldMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(p + n, 1.0);
}
`,eC=`
precision highp float;
uniform vec3 color;

void main() {
    gl_FragColor = vec4(color, 1.0);
}
`;var eB=o;let eU=new x.f,eN=new x.f,eO=new x.f,ek=new x.f,eD=new x.f;class ej extends eB.f{constructor(t,{size:e=.1,color:s=new x.f(.15,.86,.86),...n}={}){let a=t.gl,o=t.geometry.attributes.position.data,l=new Float32Array([0,e]),h=t.geometry.attributes.index,u=h?t=>h.data[t]:t=>t,c=h?h.data.length:Math.floor(o.length/3),d=Math.floor(c/3),p=new Float32Array(2*d*3),f=new Float32Array(2*d*3),g=new Float32Array(2*d);for(let t=0;t<c;t+=3){eU.fromArray(o,3*u(t+0)),eN.fromArray(o,3*u(t+1)),eO.fromArray(o,3*u(t+2)),ek.add(eU,eN).add(eO).multiply(1/3),eU.sub(eU,eN),eO.sub(eO,eN),eD.cross(eO,eU).normalize();let e=2*t;p.set(ek,e),p.set(ek,e+3),f.set(eD,e),f.set(eD,e+3),g.set(l,t/3*2)}let w=new i.f(a,{position:{size:3,data:p},normal:{size:3,data:f},size:{size:1,data:g}}),y=new r.f(a,{vertex:eG,fragment:eW,uniforms:{color:{value:s},worldNormalMatrix:{value:new m.f},objectWorldMatrix:{value:t.worldMatrix}}});super(a,{...n,mode:a.LINES,geometry:w,program:y}),this.object=t}draw(t){this.program.uniforms.worldNormalMatrix.value.getNormalMatrix(this.object.worldMatrix),super.draw(t)}}let eG=`
attribute vec3 position;
attribute vec3 normal;
attribute float size;

uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 objectWorldMatrix;
uniform mat3 worldNormalMatrix;

void main() {
    vec3 n = normalize(worldNormalMatrix * normal) * size;
    vec3 p = (objectWorldMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(p + n, 1.0);
}
`,eW=`
precision highp float;
uniform vec3 color;

void main() {
    gl_FragColor = vec4(color, 1.0);
}
`;var eV=l;class eH extends eV.f{constructor(t,e){super(t,{...e,target:t.TEXTURE_3D,width:e.width?e.width:2,height:e.height?e.height:2});let i=new Image;i.crossOrigin="*",i.src=e.src,i.onload=()=>{let r,s=document.createElement("canvas");s.width=i.width,s.height=i.height;let n=s.getContext("2d");n.scale(1,-1),n.translate(0,-i.height),n.drawImage(i,0,0);let a=n.getImageData(0,0,i.width,i.height).data;switch(s=null,n=null,this.format){case t.RED:r=1;break;case t.RG:r=2;break;case t.RGB:r=3;break;default:r=4}let o=this.width*this.height*this.length*r,l=this.type===t.UNSIGNED_BYTE?new Uint8Array(o):new Float32Array(o),h=0;for(let t=0;t<this.length;t++)for(let s=0;s<this.height;s++)for(let n=0;n<this.width;n++){let o=t%e.tileCountX*this.width,u=Math.floor(t/e.tileCountX)*(this.width*this.height*e.tileCountX),c=n+o+(s*i.width+u),d=[a[4*c],a[4*c+1],a[4*c+2],a[4*c+3]];for(let t=0;t<r;t++)this.type===this.gl.UNSIGNED_BYTE?l[h++]=d[t]:l[h++]=d[t]/255}this.image=l,this.needsUpdate=!0}}}t.s(["Animation",0,tG,"AxesHelper",0,e_,"BasisManager",0,class{constructor(t,i){e||(e=this.getSupportedFormat(i)),this.onMessage=this.onMessage.bind(this),this.queue=new Map,this.initWorker(t)}getSupportedFormat(t=document.createElement("canvas").getContext("webgl")){if(t.getExtension("WEBGL_compressed_texture_astc"))return"astc";if(t.getExtension("EXT_texture_compression_bptc"))return"bptc";if(t.getExtension("WEBGL_compressed_texture_s3tc"))return"s3tc";if(t.getExtension("WEBGL_compressed_texture_etc1"))return"etc1";if(t.getExtension("WEBGL_compressed_texture_pvrtc")||t.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc"))return"pvrtc";return"none"}initWorker(t){this.worker=new Worker(t),this.worker.onmessage=this.onMessage}onMessage({data:t}){let{id:e,error:i,image:r}=t;if(i)return void console.log(i,e);let s=this.queue.get(e);this.queue.delete(e),r.isBasis=!0,s(r)}parseTexture(t){let i;ey++,this.worker.postMessage({id:ey,buffer:t,supportedFormat:e});let r=new Promise(t=>i=t);return this.queue.set(ey,i),r}},"Box",0,_,"Camera",()=>n.f,"Color",0,p,"Curve",0,tn,"Cylinder",0,P,"DracoManager",0,class{constructor(t){this.onMessage=this.onMessage.bind(this),this.queue=new Map,this.initWorker(t)}initWorker(t){this.worker=new Worker(t),this.worker.onmessage=this.onMessage}onMessage({data:t}){let{id:e,error:i,geometry:r}=t;if(i)return void console.log(i,e);let s=this.queue.get(e);this.queue.delete(e),s(r)}decodeGeometry(t,e){let i;ew++,this.worker.postMessage({id:ew,buffer:t,config:e});let r=new Promise(t=>i=t);return this.queue.set(ew,i),r}},"Euler",()=>f.f,"FaceNormalsHelper",0,ej,"Flowmap",()=>tq.f,"GLTFAnimation",0,ea,"GLTFLoader",0,class{static setDracoManager(t){this.dracoManager=t}static setBasisManager(t){this.basisManager=t}static async load(t,e){let i=e.split("/").slice(0,-1).join("/")+"/",r=await this.parseDesc(e);return this.parse(t,r,i)}static async parse(t,e,i){(void 0===e.asset||e.asset.version[0]<2)&&console.warn("Only GLTF >=2.0 supported. Attempting to parse."),e.extensionsRequired?.includes("KHR_draco_mesh_compression")&&!this.dracoManager&&console.warn("KHR_draco_mesh_compression extension required but no manager supplied. Use .setDracoManager()"),e.extensionsRequired?.includes("KHR_texture_basisu")&&!this.basisManager&&console.warn("KHR_texture_basisu extension required but no manager supplied. Use .setBasisManager()");let r=await this.loadBuffers(e,i);t.renderer.bindVertexArray(null);let s=this.parseBufferViews(t,e,r),n=await this.parseImages(t,e,i,s),a=this.parseTextures(t,e,n),o=this.parseMaterials(t,e,a),l=this.parseSkins(t,e,s),h=await this.parseMeshes(t,e,s,o,l),[u,c]=this.parseNodes(t,e,h,l,n);this.populateSkins(l,u);let d=this.parseAnimations(t,e,u,s),p=this.parseScenes(e,u),f=p[e.scene],m=this.parseLights(t,e,u,p);for(let t=u.length;t>=0;t--)u[t]||u.splice(t,1);return{json:e,buffers:r,bufferViews:s,cameras:c,images:n,textures:a,materials:o,meshes:h,nodes:u,lights:m,animations:d,scenes:p,scene:f}}static parseDesc(t){return fetch(t,{mode:"cors"}).then(t=>t.arrayBuffer()).then(t=>{let e=new TextDecoder;return"glTF"===e.decode(new Uint8Array(t,0,4))?this.unpackGLB(t):JSON.parse(e.decode(t))})}static unpackGLB(t){let e=new Uint32Array(t,0,3);if(0x46546c67!==e[0])throw Error("Invalid glTF asset.");if(2!==e[1])throw Error(`Unsupported glTF binary version, "${e[1]}".`);let i=new Uint32Array(t,12,2),r=i[0];if(0x4e4f534a!==i[1])throw Error("Unexpected GLB layout.");let s=JSON.parse(new TextDecoder().decode(t.slice(20,20+r)));if(20+r===t.byteLength)return s;let n=new Uint32Array(t,20+r,2);if(5130562!==n[1])throw Error("Unexpected GLB layout.");let a=20+r+8,o=n[0],l=t.slice(a,a+o);return s.buffers[0].binary=l,s}static resolveURI(t,e){return"string"!=typeof t||""===t?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t))?t:e+t}static loadBuffers(t,e){return t.buffers?Promise.all(t.buffers.map(t=>t.binary?t.binary:fetch(this.resolveURI(t.uri,e),{mode:"cors"}).then(t=>t.arrayBuffer()))):null}static parseBufferViews(t,e,i){if(!e.bufferViews)return null;let r=e.bufferViews;return e.meshes&&e.meshes.forEach(({primitives:i})=>{i.forEach(({attributes:i,indices:s,extensions:n})=>{for(let t in i){let s=e.accessors[i[t]];void 0===s.bufferView&&n&&n.KHR_draco_mesh_compression&&(s.bufferView=n.KHR_draco_mesh_compression.bufferView,r[s.bufferView].isDraco=!0),r[s.bufferView].isAttribute=!0}if(void 0!==s){let i=e.accessors[s];void 0===i.bufferView&&n&&n.KHR_draco_mesh_compression&&(i.bufferView=n.KHR_draco_mesh_compression.bufferView,r[i.bufferView].isDraco=!0),r[i.bufferView].isAttribute=!0,r[i.bufferView].target=t.ELEMENT_ARRAY_BUFFER}})}),e.accessors.forEach(({bufferView:t,componentType:e})=>{void 0!==t&&(r[t].componentType=e)}),e.images&&e.images.forEach(({uri:t,bufferView:e,mimeType:i})=>{void 0!==e&&(r[e].mimeType=i)}),r.forEach(({buffer:e,byteOffset:s=0,byteLength:n,byteStride:a,target:o=t.ARRAY_BUFFER,name:l,extensions:h,extras:u,componentType:c,mimeType:d,isAttribute:p,isDraco:f},m)=>{if(r[m].data=i[e].slice(s,s+n),!p||f)return;let g=t.createBuffer();t.bindBuffer(o,g),t.renderer.state.boundBuffer=g,t.bufferData(o,r[m].data,t.STATIC_DRAW),r[m].buffer=g}),r}static parseImages(t,e,i,r){return e.images?Promise.all(e.images.map(async({uri:t,bufferView:e,mimeType:s,name:n})=>{if("image/ktx2"===s){let{data:t}=r[e];return await this.basisManager.parseTexture(t)}let a=new Image;if(a.name=n,t)a.src=this.resolveURI(t,i);else if(void 0!==e){let{data:t}=r[e],i=new Blob([t],{type:s});a.src=URL.createObjectURL(i)}return a.ready=new Promise(t=>{a.onload=()=>t()}),a})):null}static parseTextures(t,e,i){return e.textures?e.textures.map(r=>this.createTexture(t,e,i,r)):null}static createTexture(t,e,i,{sampler:r,source:s,name:n,extensions:a,extras:o}){void 0===s&&a&&(a.EXT_texture_webp&&(s=a.EXT_texture_webp.source),a.KHR_texture_basisu&&(s=a.KHR_texture_basisu.source));let h=i[s];if(h.texture)return h.texture;let u={flipY:!1,wrapS:t.REPEAT,wrapT:t.REPEAT},c=void 0!==r?e.samplers[r]:null;if(c&&["magFilter","minFilter","wrapS","wrapT"].forEach(t=>{c[t]&&(u[t]=c[t])}),h.isBasis){u.image=h,u.internalFormat=h.internalFormat,h.isCompressedTexture&&(u.generateMipmaps=!1,h.length>1&&(this.minFilter=t.NEAREST_MIPMAP_LINEAR));let e=new l.f(t,u);return e.name=n,h.texture=e,e}let d=new l.f(t,u);return d.name=n,h.texture=d,h.ready.then(()=>{d.image=h}),d}static parseMaterials(t,e,i){return e.materials?e.materials.map(({name:t,extensions:e,extras:r,pbrMetallicRoughness:s={},normalTexture:n,occlusionTexture:a,emissiveTexture:o,emissiveFactor:l=[0,0,0],alphaMode:h="OPAQUE",alphaCutoff:u=.5,doubleSided:c=!1})=>{let{baseColorFactor:d=[1,1,1,1],baseColorTexture:p,metallicFactor:f=1,roughnessFactor:m=1,metallicRoughnessTexture:g}=s;return p&&(p.texture=i[p.index]),n&&(n.texture=i[n.index]),g&&(g.texture=i[g.index]),a&&(a.texture=i[a.index]),o&&(o.texture=i[o.index]),{name:t,extensions:e,extras:r,baseColorFactor:d,baseColorTexture:p,metallicFactor:f,roughnessFactor:m,metallicRoughnessTexture:g,normalTexture:n,occlusionTexture:a,emissiveTexture:o,emissiveFactor:l,alphaMode:h,alphaCutoff:u,doubleSided:c}}):null}static parseSkins(t,e,i){return e.skins?e.skins.map(({inverseBindMatrices:t,skeleton:r,joints:s})=>({inverseBindMatrices:this.parseAccessor(t,e,i),skeleton:r,joints:s})):null}static parseMeshes(t,e,i,r,s){return e.meshes?Promise.all(e.meshes.map(async({primitives:n,weights:a,name:l,extensions:h,extras:u={}},c)=>{let d=0,p=[],f=!1;return e.nodes&&e.nodes.forEach(({mesh:t,skin:e,extras:i})=>{t===c&&(d++,void 0!==e&&p.push(e),i&&i.lightmap_scale_offset&&(f=!0))}),p.length?((n=await Promise.all(p.map(async a=>(await this.parsePrimitives(t,n,e,i,r,1,f)).map(({geometry:e,program:i,mode:r})=>{let n=new eu(t,{skeleton:s[a],geometry:e,program:i,mode:r});return n.name=l,n.extras=u,h&&(n.extensions=h),n.frustumCulled=!1,n})))).instanceCount=0,n.numInstances=d):n=(await this.parsePrimitives(t,n,e,i,r,d,f)).map(({geometry:e,program:i,mode:r})=>{let s=new(e.attributes.instanceMatrix?ed:o.f)(t,{geometry:e,program:i,mode:r});return s.name=l,s.extras=u,h&&(s.extensions=h),s.numInstances=d,s}),{primitives:n,weights:a,name:l}})):null}static parsePrimitives(t,e,r,s,n,a,o){return Promise.all(e.map(async({attributes:e,indices:l,material:h,mode:u=4,targets:c,extensions:d,extras:p})=>{let f=new tX(t);void 0!==h&&(f.gltfMaterial=n[h]);let m=new i.f(t);if(p&&(m.extras=p),d&&(m.extensions=d),d&&d.KHR_draco_mesh_compression){let i=d.KHR_draco_mesh_compression.bufferView,n=d.KHR_draco_mesh_compression.attributes,a={},o={},l={},h={};for(let t in e){let i=r.accessors[e[t]],s=em[t];a[s]=n[t],o[s]=i.componentType,l[s]=ep[i.componentType].name,h[s]=!0===i.normalized}let{data:u}=s[i],c=await this.dracoManager.decodeGeometry(u,{attributeIds:a,attributeTypes:l});for(let e=0;e<c.attributes.length;e++){let i=c.attributes[e],r=i.name,s=i.array,n=i.itemSize,a=o[r],l=h[r],u=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,u),t.renderer.state.boundBuffer=u,t.bufferData(t.ARRAY_BUFFER,s,t.STATIC_DRAW),m.addAttribute(r,{data:s,size:n,type:a,normalized:l,buffer:u})}if(c.index){let e=c.index.array,i=c.index.itemSize,r=t.createBuffer();t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,r),t.renderer.state.boundBuffer=r,t.bufferData(t.ELEMENT_ARRAY_BUFFER,e,t.STATIC_DRAW),m.addAttribute("index",{data:e,size:i,type:5125,normalized:!1,buffer:r})}}else{for(let t in e)m.addAttribute(em[t],this.parseAccessor(e[t],r,s));void 0!==l&&m.addAttribute("index",this.parseAccessor(l,r,s))}return a>1&&m.addAttribute("instanceMatrix",{instanced:1,size:16,data:new Float32Array(16*a)}),o&&m.addAttribute("lightmapScaleOffset",{instanced:1,size:4,data:new Float32Array(4*a)}),{geometry:m,program:f,mode:u}}))}static parseAccessor(t,e,i){let r,{bufferView:s,byteOffset:n=0,componentType:a,normalized:o=!1,count:l,type:h,min:u,max:c,sparse:d}=e.accessors[t],{data:p,buffer:f,byteOffset:m=0,byteStride:g=0,target:w}=i[s],y=ef[h],x=ep[a],v=g/x.BYTES_PER_ELEMENT;if(g&&v!==y){let t=new x(p,n);r=new x(l*y);for(let e=0;e<l;e++){let i=v*e,s=i+y;r.set(t.slice(i,s),e*y)}}else r=new x(p,n,l*y);return{data:r,size:y,type:a,normalized:o,buffer:f,stride:g,offset:n,count:l,min:u,max:c}}static parseNodes(t,e,i,r,s){if(!e.nodes)return null;let o=[],l=e.nodes.map(({camera:r,children:l,skin:h,matrix:u,mesh:c,rotation:d,scale:p,translation:f,weights:m,name:g,extensions:w,extras:y})=>{let x=void 0!==r,v=x?new n.f(t):new a.f;if(x){let t=e.cameras[r];if("perspective"===t.type){let{yfov:e,znear:i,zfar:r}=t.perspective;v.perspective({fov:180/Math.PI*e,near:i,far:r})}else{let{xmag:e,ymag:i,znear:r,zfar:s}=t.orthographic;v.orthographic({near:r,far:s,left:-e,right:e,top:-i,bottom:i})}o.push(v)}g&&(v.name=g),y&&(v.extras=y),w&&(v.extensions=w),y&&void 0!==y.lightmapTexture&&(y.lightmapTexture.texture=this.createTexture(t,e,s,{source:y.lightmapTexture.index})),u?(v.matrix.copy(u),v.decompose()):(d&&v.quaternion.copy(d),p&&v.scale.copy(p),f&&v.position.copy(f),v.updateMatrix());let b=!1,M=!0,A=!1;if(void 0!==c&&(void 0!==h?(i[c].primitives[i[c].primitives.instanceCount].forEach(t=>{y&&Object.assign(t.extras,y),t.setParent(v)}),i[c].primitives.instanceCount++,i[c].primitives.instanceCount===i[c].primitives.numInstances&&(delete i[c].primitives.numInstances,delete i[c].primitives.instanceCount)):i[c].primitives.forEach(t=>{y&&Object.assign(t.extras,y),t.geometry.isInstanced&&(b=!0,t.instanceCount?M=!1:t.instanceCount=0,t.geometry.attributes.instanceMatrix&&(A=!0,v.matrix.toArray(t.geometry.attributes.instanceMatrix.data,16*t.instanceCount)),t.geometry.attributes.lightmapScaleOffset&&t.geometry.attributes.lightmapScaleOffset.data.set(y.lightmap_scale_offset,4*t.instanceCount),t.instanceCount++,t.instanceCount===t.numInstances&&(delete t.numInstances,delete t.instanceCount,t.geometry.attributes.instanceMatrix&&(t.geometry.attributes.instanceMatrix.needsUpdate=!0),t.geometry.attributes.lightmapScaleOffset&&(t.geometry.attributes.lightmapScaleOffset.needsUpdate=!0))),b?M&&t.setParent(v):t.setParent(v)})),A){if(!M)return null;v.matrix.identity(),v.decompose()}return v});return e.nodes.forEach(({children:t=[]},e)=>{t.forEach(t=>{l[t]&&l[t].setParent(l[e])})}),i.forEach(({primitives:t},e)=>{t.forEach((t,e)=>{t.isInstancedMesh&&t.addFrustumCull()})}),[l,o]}static populateSkins(t,e){t&&t.forEach(t=>{t.joints=t.joints.map((i,r)=>{let s=e[i];return s.skin=t,s.bindInverse=new g.f(...t.inverseBindMatrices.data.slice(16*r,(r+1)*16)),s}),t.skeleton&&(t.skeleton=e[t.skeleton])})}static parseAnimations(t,e,i,r){return e.animations?e.animations.map(({channels:t,samplers:s,name:n},a)=>({name:n,animation:new ea(t.map(({sampler:t,target:n})=>{let{input:o,interpolation:l="LINEAR",output:h}=s[t],{node:u,path:c}=n,d=i[u],p=eg[c],f=this.parseAccessor(o,e,r).data,m=this.parseAccessor(h,e,r).data;return d.animations||(d.animations=[]),d.animations.includes(a)||d.animations.push(a),{node:d,transform:p,interpolation:l,times:f,values:m}}))})):null}static parseScenes(t,e){return t.scenes?t.scenes.map(({nodes:t=[],name:i,extensions:r,extras:s})=>{let n=t.reduce((t,i)=>(e[i]&&t.push(e[i]),t),[]);return n.extras=s,n}):null}static parseLights(t,e,i,r){let s={directional:[],point:[],spot:[]};r.forEach(t=>t.forEach(t=>t.updateMatrixWorld()));let n=e.extensions?.KHR_lights_punctual?.lights||[];return i.forEach(t=>{if(!t?.extensions?.KHR_lights_punctual)return;let e=n[t.extensions.KHR_lights_punctual.light],i={name:e.name||"",color:{value:new x.f().set(e.color||1)}};switch(void 0!==e.intensity&&i.color.value.multiply(e.intensity),e.type){case"directional":i.direction={value:new x.f(0,0,1).transformDirection(t.worldMatrix)};break;case"point":i.position={value:new x.f().applyMatrix4(t.worldMatrix)},i.distance={value:e.range},i.decay={value:2};break;case"spot":Object.assign(i,e)}s[e.type].push(i)}),s}},"GLTFSkin",0,eu,"GPGPU",0,class{constructor(t,{data:e=new Float32Array(16),geometry:i=new L.f(t),type:r}){this.gl=t,this.passes=[],this.geometry=i,this.dataLength=e.length/4,this.size=Math.pow(2,Math.ceil(Math.log(Math.ceil(Math.sqrt(this.dataLength)))/Math.LN2)),this.coords=new Float32Array(2*this.dataLength);for(let t=0;t<this.dataLength;t++){let e=t%this.size/this.size,i=Math.floor(t/this.size)/this.size;this.coords.set([e,i],2*t)}let s=(()=>{if(e.length===this.size*this.size*4)return e;{let t=new Float32Array(this.size*this.size*4);return t.set(e),t}})();this.uniform={value:new l.f(t,{image:s,target:t.TEXTURE_2D,type:t.FLOAT,format:t.RGBA,internalFormat:t.renderer.isWebgl2?t.RGBA32F:t.RGBA,wrapS:t.CLAMP_TO_EDGE,wrapT:t.CLAMP_TO_EDGE,generateMipmaps:!1,minFilter:t.NEAREST,magFilter:t.NEAREST,width:this.size,flipY:!1})};let n={width:this.size,height:this.size,type:r||t.HALF_FLOAT||t.renderer.extensions.OES_texture_half_float.HALF_FLOAT_OES,format:t.RGBA,internalFormat:t.renderer.isWebgl2?r===t.FLOAT?t.RGBA32F:t.RGBA16F:t.RGBA,minFilter:t.NEAREST,depth:!1,unpackAlignment:1};this.fbo={read:new h.f(t,n),write:new h.f(t,n),swap:()=>{let t=this.fbo.read;this.fbo.read=this.fbo.write,this.fbo.write=t,this.uniform.value=this.fbo.read.texture}}}addPass({vertex:t=tK,fragment:e=t$,uniforms:i={},textureUniform:s="tMap",enabled:n=!0}={}){i[s]=this.uniform;let a=new r.f(this.gl,{vertex:t,fragment:e,uniforms:i}),l={mesh:new o.f(this.gl,{geometry:this.geometry,program:a}),program:a,uniforms:i,enabled:n,textureUniform:s};return this.passes.push(l),l}render(){this.passes.filter(t=>t.enabled).forEach((t,e)=>{this.gl.renderer.render({scene:t.mesh,target:this.fbo.write,clear:!1}),this.fbo.swap()})}},"Geometry",()=>i.f,"GridHelper",0,eP,"InstancedMesh",0,ed,"KTXTexture",0,t3,"Mat3",()=>m.f,"Mat4",()=>g.f,"Mesh",()=>o.f,"NormalProgram",0,tX,"Orbit",0,function(t,{element:e=document,enabled:i=!0,target:r=new x.f,ease:s=.25,inertia:n=.85,enableRotate:a=!0,rotateSpeed:o=.1,autoRotate:l=!1,autoRotateSpeed:h=1,enableZoom:u=!0,zoomSpeed:c=1,zoomStyle:d="dolly",enablePan:p=!0,panSpeed:f=.1,minPolarAngle:m=0,maxPolarAngle:g=Math.PI,minAzimuthAngle:w=-1/0,maxAzimuthAngle:v=1/0,minDistance:b=0,maxDistance:M=1/0}={}){this.enabled=i,this.target=r,this.zoomStyle=d,s=s||1,n=n||0,this.minDistance=b,this.maxDistance=M;let A={radius:1,phi:0,theta:0},_={radius:1,phi:0,theta:0},E={radius:1,phi:0,theta:0},T=new x.f,z=new x.f;z.copy(t.position).sub(this.target),E.radius=_.radius=z.distance(),E.theta=_.theta=Math.atan2(z.x,z.z),E.phi=_.phi=Math.acos(Math.min(Math.max(z.y/_.radius,-1),1)),this.offset=z,this.update=()=>{let e;l&&(e=2*Math.PI/60/60*h,A.theta-=e),_.radius*=A.radius,_.theta+=A.theta,_.phi+=A.phi,_.theta=Math.max(w,Math.min(v,_.theta)),_.phi=Math.max(m,Math.min(g,_.phi)),_.radius=Math.max(this.minDistance,Math.min(this.maxDistance,_.radius)),E.phi+=(_.phi-E.phi)*s,E.theta+=(_.theta-E.theta)*s,E.radius+=(_.radius-E.radius)*s,this.target.add(T);let i=E.radius*Math.sin(Math.max(1e-6,E.phi));z.x=i*Math.sin(E.theta),z.y=E.radius*Math.cos(E.phi),z.z=i*Math.cos(E.theta),t.position.copy(this.target).add(z),t.lookAt(this.target),A.theta*=n,A.phi*=n,T.multiply(n),A.radius=1},this.forcePosition=()=>{z.copy(t.position).sub(this.target),E.radius=_.radius=z.distance(),E.theta=_.theta=Math.atan2(z.x,z.z),E.phi=_.phi=Math.acos(Math.min(Math.max(z.y/_.radius,-1),1)),t.lookAt(this.target)};let P=new y.f,L=new y.f,F=new y.f,R=-1;function B(){return Math.pow(.95,c)}this.mouseButtons={ORBIT:0,ZOOM:1,PAN:2};let U=(i,r)=>{var s,n,a,o;let l=e===document?document.body:e;S.copy(t.position).sub(this.target);let h=S.distance();h*=Math.tan((t.fov||45)/2*Math.PI/180),s=2*i*h/l.clientHeight,n=t.matrix,S.set(n[0],n[1],n[2]),S.multiply(-s),T.add(S),a=2*r*h/l.clientHeight,o=t.matrix,S.set(o[4],o[5],o[6]),S.multiply(a),T.add(S)},N=e=>{"dolly"===this.zoomStyle?A.radius/=e:(t.fov/=e,"orthographic"===t.type?t.orthographic():t.perspective())};function O(t,i){I.set(t,i),C.sub(I,P).multiply(o);let r=e===document?document.body:e;A.theta-=2*Math.PI*C.x/r.clientHeight,A.phi-=2*Math.PI*C.y/r.clientHeight,P.copy(I)}function k(t,e){I.set(t,e),C.sub(I,L).multiply(f),U(C.x,C.y),L.copy(I)}let D=t=>{if(this.enabled){switch(t.button){case this.mouseButtons.ORBIT:if(!1===a)return;P.set(t.clientX,t.clientY),R=0;break;case this.mouseButtons.ZOOM:if(!1===u)return;F.set(t.clientX,t.clientY),R=1;break;case this.mouseButtons.PAN:if(!1===p)return;L.set(t.clientX,t.clientY),R=2}-1!==R&&(window.addEventListener("mousemove",j,!1),window.addEventListener("mouseup",G,!1))}},j=t=>{if(this.enabled)switch(R){case 0:if(!1===a)return;O(t.clientX,t.clientY);break;case 1:if(!1===u)return;I.set(t.clientX,t.clientY),C.sub(I,F),C.y>0?N(B()):C.y<0&&N(1/B()),F.copy(I);break;case 2:if(!1===p)return;k(t.clientX,t.clientY)}},G=()=>{window.removeEventListener("mousemove",j,!1),window.removeEventListener("mouseup",G,!1),R=-1},W=t=>{this.enabled&&u&&(-1===R||0===R)&&(t.stopPropagation(),t.preventDefault(),t.deltaY<0?N(1/B()):t.deltaY>0&&N(B()))},V=t=>{if(this.enabled)switch(t.preventDefault(),t.touches.length){case 1:if(!1===a)return;P.set(t.touches[0].pageX,t.touches[0].pageY),R=0;break;case 2:if(!1===u&&!1===p)return;!function(t){if(u){let e=t.touches[0].pageX-t.touches[1].pageX,i=t.touches[0].pageY-t.touches[1].pageY,r=Math.sqrt(e*e+i*i);F.set(0,r)}if(p){let e=.5*(t.touches[0].pageX+t.touches[1].pageX),i=.5*(t.touches[0].pageY+t.touches[1].pageY);L.set(e,i)}}(t),R=3;break;default:R=-1}},H=t=>{if(this.enabled)switch(t.preventDefault(),t.stopPropagation(),t.touches.length){case 1:if(!1===a)return;O(t.touches[0].pageX,t.touches[0].pageY);break;case 2:if(!1===u&&!1===p)return;if(u){let e=t.touches[0].pageX-t.touches[1].pageX,i=t.touches[0].pageY-t.touches[1].pageY,r=Math.sqrt(e*e+i*i);I.set(0,r),C.set(0,Math.pow(I.y/F.y,c)),N(C.y),F.copy(I)}p&&k(.5*(t.touches[0].pageX+t.touches[1].pageX),.5*(t.touches[0].pageY+t.touches[1].pageY));break;default:R=-1}},Y=()=>{this.enabled&&(R=-1)},X=t=>{this.enabled&&t.preventDefault()};this.remove=function(){e.removeEventListener("contextmenu",X),e.removeEventListener("mousedown",D),e.removeEventListener("wheel",W),e.removeEventListener("touchstart",V),e.removeEventListener("touchend",Y),e.removeEventListener("touchmove",H),window.removeEventListener("mousemove",j),window.removeEventListener("mouseup",G)},e.addEventListener("contextmenu",X,!1),e.addEventListener("mousedown",D,!1),e.addEventListener("wheel",W,{passive:!1}),e.addEventListener("touchstart",V,{passive:!1}),e.addEventListener("touchend",Y,!1),e.addEventListener("touchmove",H,{passive:!1})},"Path",0,class{constructor(){this._segments=[],this._lengthOffsets=null,this._totalLength=-1,this._lastPoint=null,this._lastTilt=0,this._assertLastPoint=tT.bind(this,"_lastPoint","Can`t get previous point of curve. Did you forget moveTo command?"),this.tiltFunction=null}moveTo(t,e=0){this._totalLength=-1,this._lastPoint=t,this._lastTilt=e}bezierCurveTo(t,e,i,r=0){this._assertLastPoint();let s=new tg(this._lastPoint,t,e,i,this._lastTilt,r);return this.addSegment(s),this}quadraticCurveTo(t,e,i=0){this._assertLastPoint();let r=new tv(this._lastPoint,t,e,this._lastTilt,i);return this.addSegment(r),this}lineTo(t,e=0){this._assertLastPoint();let i=new tA(this._lastPoint,t,this._lastTilt,e);return this.addSegment(i),this}addSegment(t){return this._totalLength=-1,this._lastPoint=t.lastPoint(),this._lastTilt=t.tiltEnd,this._segments.push(t),this}getSegments(){return this._segments}updateLength(){let t=this._segments.length;this._lengthOffsets=Array(t);let e=0;for(let i=0;i<t;i++)this._lengthOffsets[i]=e,e+=this._segments[i].getLength();this._totalLength=e}getLength(){return this._totalLength<0&&this.updateLength(),this._totalLength}findSegmentIndexAtLength(t){let e,i=this.getLength();if(t<=0)return[0,0];if(t>=i)return[this._segments.length-1,1];let r=0,s=this._lengthOffsets.length-1,n=-1;for(;r<=s;){if(0===(e=Math.ceil((r+s)/2))||e===this._lengthOffsets.length-1||t>=this._lengthOffsets[e]&&t<this._lengthOffsets[e+1]){n=e;break}t<this._lengthOffsets[e]?s=e-1:r=e+1}let a=this._segments[n].getLength(),o=(t-this._lengthOffsets[n])/a;return[n,o]}getPointAtLength(t,e=new x.f){let[i,r]=this.findSegmentIndexAtLength(t);return this._segments[i].getPointAt(r,e)}getPointAt(t,e=new x.f){let i=this.getLength();return this.getPointAtLength(t*i,e)}getTangentAtLength(t,e=new x.f){let[i,r]=this.findSegmentIndexAtLength(t);return this._segments[i].getTangentAt(r,e)}getTangentAt(t,e=new x.f){let i=this.getLength();return this.getTangentAtLength(t*i,e)}getTiltAtLength(t){let[e,i]=this.findSegmentIndexAtLength(t);return this._segments[e].getTiltAt(i)}getTiltAt(t){let e=this.getLength();return this.getTiltAtLength(t*e)}getPoints(t=64){let e=Array(t+1);for(let i=0;i<=t;i++)e[i]=this.getPointAt(i/t);return e}computeFrenetFrames(t=64,e=!1){let i=Array(t+1),r=Array(t+1),s=this.tiltFunction??(t=>t),n=this.getLength();for(let e=0;e<=t;e++){let[a,o]=this.findSegmentIndexAtLength(n*e/t),l=this._segments[a];i[e]=l.getTangentAt(o),r[e]=s(l.getTiltAt(o),e/t,this)}let a=Math.abs(i[0].x),o=Math.abs(i[0].y),l=Math.abs(i[0].z),h=new x.f;a<o&&a<l?h.set(1,0,0):o<a&&o<l?h.set(0,1,0):h.set(0,0,1);let u=Array(t+1),c=Array(t+1);u[0]=new x.f,c[0]=new x.f,t_.cross(i[0],h).normalize(),u[0].cross(i[0],t_),c[0].cross(i[0],u[0]);for(let t=1;t<i.length;t++){u[t]=u[t-1].clone(),c[t]=new x.f,t_.cross(i[t-1],i[t]);let e=t_.len();if(e>Number.EPSILON){t_.scale(1/e);let r=tc(i[t-1].dot(i[t]),-1,1);!function(t,e,i,r){let s=e[0],n=e[1],a=e[2],o=1-r;t[0]=s*s*o+r,t[1]=n*s*o+a*i,t[2]=a*s*o-n*i,t[3]=0,t[4]=s*n*o-a*i,t[5]=n*n*o+r,t[6]=a*n*o+s*i,t[7]=0,t[8]=s*a*o+n*i,t[9]=n*a*o-s*i,t[10]=a*a*o+r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1}(tE,t_,tc(e,-1,1),r),u[t].applyMatrix4(tE)}c[t].cross(i[t],u[t])}for(let t=0;t<r.length;t++)td(th(r[t]),u[t],c[t]);if(!0===e){let t=u[u.length-1],e=Math.acos(tc(u[0].dot(t),-1,1))/(u.length-1);i[0].dot(t_.cross(u[0],t))>0&&(e=-e);for(let t=1;t<u.length-1;t++){let i=e*t;td(i,u[t],c[t]),r[t]+=tu(i)}u[u.length-1]=u[0].clone(),c[c.length-1]=c[0].clone()}return{tangents:i,normals:u,binormals:c,tilts:r}}},"Plane",()=>M.f,"Polyline",0,class{constructor(t,{points:e,vertex:s=tZ,fragment:n=tJ,uniforms:a={},attributes:l={}}){this.gl=t,this.points=e,this.count=e.length,this.position=new Float32Array(3*this.count*2),this.prev=new Float32Array(3*this.count*2),this.next=new Float32Array(3*this.count*2);let h=new Float32Array(2*this.count),u=new Float32Array(2*this.count*2),c=new Uint16Array((this.count-1)*6);for(let t=0;t<this.count;t++){h.set([-1,1],2*t);let e=t/(this.count-1);if(u.set([0,e,1,e],4*t),t===this.count-1)continue;let i=2*t;c.set([i+0,i+1,i+2],(i+0)*3),c.set([i+2,i+1,i+3],(i+1)*3)}let d=this.geometry=new i.f(t,Object.assign(l,{position:{size:3,data:this.position},prev:{size:3,data:this.prev},next:{size:3,data:this.next},side:{size:1,data:h},uv:{size:2,data:u},index:{size:1,data:c}}));this.updateGeometry(),a.uResolution||(this.resolution=a.uResolution={value:new y.f}),a.uDPR||(this.dpr=a.uDPR={value:1}),a.uThickness||(this.thickness=a.uThickness={value:1}),a.uColor||(this.color=a.uColor={value:new p("#000")}),a.uMiter||(this.miter=a.uMiter={value:1}),this.resize();let f=this.program=new r.f(t,{vertex:s,fragment:n,uniforms:a});this.mesh=new o.f(t,{geometry:d,program:f})}updateGeometry(){this.points.forEach((t,e)=>{t.toArray(this.position,3*e*2),t.toArray(this.position,3*e*2+3),e?(t.toArray(this.next,(e-1)*6),t.toArray(this.next,(e-1)*6+3)):(tQ.copy(t).sub(this.points[e+1]).add(t),tQ.toArray(this.prev,3*e*2),tQ.toArray(this.prev,3*e*2+3)),e===this.points.length-1?(tQ.copy(t).sub(this.points[e-1]).add(t),tQ.toArray(this.next,3*e*2),tQ.toArray(this.next,3*e*2+3)):(t.toArray(this.prev,(e+1)*6),t.toArray(this.prev,(e+1)*6+3))}),this.geometry.attributes.position.needsUpdate=!0,this.geometry.attributes.prev.needsUpdate=!0,this.geometry.attributes.next.needsUpdate=!0}resize(){this.resolution&&this.resolution.value.set(this.gl.canvas.width,this.gl.canvas.height),this.dpr&&(this.dpr.value=this.gl.renderer.dpr)}},"Post",0,class{constructor(t,{width:e,height:i,dpr:r,wrapS:s=t.CLAMP_TO_EDGE,wrapT:n=t.CLAMP_TO_EDGE,minFilter:a=t.LINEAR,magFilter:o=t.LINEAR,geometry:l=new L.f(t),targetOnly:u=null,depth:c=!0}={}){this.gl=t,this.passes=[],this.geometry=l,this.uniform={value:null},this.targetOnly=u,r&&(this.dpr=r),e&&(this.width=e),i&&(this.height=i),r=this.dpr||this.gl.renderer.dpr,this.resolutionWidth=Math.floor(this.width||this.gl.renderer.width*r),this.resolutionHeight=Math.floor(this.height||this.gl.renderer.height*r);let d={dpr:this.dpr,width:this.resolutionWidth,height:this.resolutionHeight,wrapS:s,wrapT:n,minFilter:a,magFilter:o,depth:c},p=this.fbo={read:new h.f(this.gl,d),write:new h.f(this.gl,d),swap:()=>{let t=p.read;p.read=p.write,p.write=t}}}addPass({vertex:t=tI,fragment:e=tC,uniforms:i={},textureUniform:s="tMap",enabled:n=!0}={}){i[s]={value:this.fbo.read.texture};let a=new r.f(this.gl,{vertex:t,fragment:e,uniforms:i}),l={mesh:new o.f(this.gl,{geometry:this.geometry,program:a}),program:a,uniforms:i,enabled:n,textureUniform:s};return this.passes.push(l),l}resize({width:t,height:e,dpr:i}={}){i&&(this.dpr=i),t&&(this.width=t),e&&(this.height=e),i=this.dpr||this.gl.renderer.dpr,this.resolutionWidth=Math.floor(this.width||this.gl.renderer.width*i),this.resolutionHeight=Math.floor(this.height||this.gl.renderer.height*i),this.fbo.read.setSize(this.resolutionWidth,this.resolutionHeight),this.fbo.write.setSize(this.resolutionWidth,this.resolutionHeight)}render({scene:t,camera:e,texture:i,target:r=null,update:s=!0,sort:n=!0,frustumCull:a=!0,beforePostCallbacks:o}){let l=this.passes.filter(t=>t.enabled);!i&&(this.gl.renderer.render({scene:t,camera:e,target:l.length||!r&&this.targetOnly?this.fbo.write:r,update:s,sort:n,frustumCull:a}),this.fbo.swap(),o&&o.forEach(t=>t&&t())),l.forEach((t,e)=>{t.mesh.program.uniforms[t.textureUniform].value=!e&&i?i:this.fbo.read.texture,this.gl.renderer.render({scene:t.mesh,target:e===l.length-1&&(r||!this.targetOnly)?r:this.fbo.write,clear:!0}),this.fbo.swap()}),this.uniform.value=this.fbo.read.texture}},"Program",()=>r.f,"Quat",()=>w.f,"Raycast",0,class{constructor(){this.origin=new x.f,this.direction=new x.f}castMouse(t,e=[0,0]){if("orthographic"===t.type){let{left:i,right:r,bottom:s,top:n,zoom:a}=t,o=i/a+(r-i)/a*(.5*e[0]+.5),l=s/a+(n-s)/a*(.5*e[1]+.5);this.origin.set(o,l,0),this.origin.applyMatrix4(t.worldMatrix),this.direction.x=-t.worldMatrix[8],this.direction.y=-t.worldMatrix[9],this.direction.z=-t.worldMatrix[10]}else t.worldMatrix.getTranslation(this.origin),this.direction.set(e[0],e[1],.5),t.unproject(this.direction),this.direction.sub(this.origin).normalize()}intersectBounds(t,{maxDistance:e,output:i=[]}={}){return Array.isArray(t)||(t=[t]),i.length=0,t.forEach(t=>{let r;t.geometry.bounds&&1/0!==t.geometry.bounds.radius||t.geometry.computeBoundingSphere();let s=t.geometry.bounds;if(K.inverse(t.worldMatrix),e&&(k.copy(this.direction).scaleRotateMatrix4(K),r=e*k.len()),O.copy(this.origin).applyMatrix4(K),k.copy(this.direction).transformDirection(K),e&&O.distance(s.center)-s.radius>r)return;let n=0;if("sphere"===t.geometry.raycast){if(O.distance(s.center)>s.radius&&!(n=this.intersectSphere(s,O,k)))return}else if((O.x<s.min.x||O.x>s.max.x||O.y<s.min.y||O.y>s.max.y||O.z<s.min.z||O.z>s.max.z)&&!(n=this.intersectBox(s,O,k)))return;e&&n>r||(t.hit||(t.hit={localPoint:new x.f,point:new x.f}),t.hit.localPoint.copy(k).multiply(n).add(O),t.hit.point.copy(t.hit.localPoint).applyMatrix4(t.worldMatrix),t.hit.distance=t.hit.point.distance(this.origin),i.push(t))}),i.sort((t,e)=>t.hit.distance-e.hit.distance),i}intersectMeshes(t,{cullFace:e=!0,maxDistance:i,includeUV:r=!0,includeNormal:s=!0,output:n=[]}={}){let a=this.intersectBounds(t,{maxDistance:i,output:n});if(!a.length)return a;for(let t=a.length-1;t>=0;t--){let n,o,l,h,u=a[t];K.inverse(u.worldMatrix),i&&(k.copy(this.direction).scaleRotateMatrix4(K),n=i*k.len()),O.copy(this.origin).applyMatrix4(K),k.copy(this.direction).transformDirection(K);let c=0,d=u.geometry,p=d.attributes,f=p.index,m=p.position,g=Math.max(0,d.drawRange.start),w=Math.min(f?f.count:m.count,d.drawRange.start+d.drawRange.count),v=m.size;for(let t=g;t<w;t+=3){let r=f?f.data[t]:t,s=f?f.data[t+1]:t+1,a=f?f.data[t+2]:t+2;D.fromArray(m.data,r*v),j.fromArray(m.data,s*v),G.fromArray(m.data,a*v);let u=this.intersectTriangle(D,j,G,e,O,k,V);u&&(i&&u>n||(!c||u<c)&&(c=u,o=r,l=s,h=a,W.copy(V)))}c||a.splice(t,1),u.hit.localPoint.copy(k).multiply(c).add(O),u.hit.point.copy(u.hit.localPoint).applyMatrix4(u.worldMatrix),u.hit.distance=u.hit.point.distance(this.origin),u.hit.faceNormal||(u.hit.localFaceNormal=new x.f,u.hit.faceNormal=new x.f,u.hit.uv=new y.f,u.hit.localNormal=new x.f,u.hit.normal=new x.f),u.hit.localFaceNormal.copy(W),u.hit.faceNormal.copy(u.hit.localFaceNormal).transformDirection(u.worldMatrix),(r||s)&&(D.fromArray(m.data,3*o),j.fromArray(m.data,3*l),G.fromArray(m.data,3*h),this.getBarycoord(u.hit.localPoint,D,j,G,H)),r&&p.uv&&(B.fromArray(p.uv.data,2*o),U.fromArray(p.uv.data,2*l),N.fromArray(p.uv.data,2*h),u.hit.uv.set(B.x*H.x+U.x*H.y+N.x*H.z,B.y*H.x+U.y*H.y+N.y*H.z)),s&&p.normal&&(D.fromArray(p.normal.data,3*o),j.fromArray(p.normal.data,3*l),G.fromArray(p.normal.data,3*h),u.hit.localNormal.set(D.x*H.x+j.x*H.y+G.x*H.z,D.y*H.x+j.y*H.y+G.y*H.z,D.z*H.x+j.z*H.y+G.z*H.z),u.hit.normal.copy(u.hit.localNormal).transformDirection(u.worldMatrix))}return a.sort((t,e)=>t.hit.distance-e.hit.distance),a}intersectPlane(t,e=this.origin,i=this.direction){O.sub(t.origin,e);let r=O.dot(t.normal),s=i.dot(t.normal);if(0==s)return 0;let n=r/s;return n<=0?0:e.add(i.scale(n))}intersectSphere(t,e=this.origin,i=this.direction){D.sub(t.center,e);let r=D.dot(i),s=D.dot(D)-r*r,n=t.radius*t.radius;if(s>n)return 0;let a=Math.sqrt(n-s),o=r-a,l=r+a;return o<0&&l<0?0:o<0?l:o}intersectBox(t,e=this.origin,i=this.direction){let r,s,n,a,o,l,h=1/i.x,u=1/i.y,c=1/i.z,d=t.min,p=t.max;return(r=((h>=0?d.x:p.x)-e.x)*h,s=((h>=0?p.x:d.x)-e.x)*h,n=((u>=0?d.y:p.y)-e.y)*u,r>(a=((u>=0?p.y:d.y)-e.y)*u)||n>s||(n>r&&(r=n),a<s&&(s=a),o=((c>=0?d.z:p.z)-e.z)*c,r>(l=((c>=0?p.z:d.z)-e.z)*c)||o>s||(o>r&&(r=o),l<s&&(s=l),s<0)))?0:r>=0?r:s}intersectTriangle(t,e,i,r=!0,s=this.origin,n=this.direction,a=V){let o;H.sub(e,t),Y.sub(i,t),a.cross(H,Y);let l=n.dot(a);if(!l)return 0;if(l>0){if(r)return 0;o=1}else o=-1,l=-l;X.sub(s,t);let h=o*n.dot(Y.cross(X,Y));if(h<0)return 0;let u=o*n.dot(H.cross(X));if(u<0||h+u>l)return 0;let c=-o*X.dot(a);return c<0?0:c/l}getBarycoord(t,e,i,r,s=H){Y.sub(r,e),X.sub(i,e),q.sub(t,e);let n=Y.dot(Y),a=Y.dot(X),o=Y.dot(q),l=X.dot(X),h=X.dot(q),u=n*l-a*a;if(0===u)return s.set(-2,-1,-1);let c=1/u,d=(l*o-a*h)*c,p=(n*h-a*o)*c;return s.set(1-d-p,p,d)}},"RenderTarget",()=>h.f,"Renderer",()=>s.f,"Shadow",0,class{constructor(t,{light:e=new n.f(t),width:i=1024,height:s=i}){this.gl=t,this.light=e,this.target=new h.f(t,{width:i,height:s}),this.targetUniform={value:this.target.texture},this.depthProgram=new r.f(t,{vertex:t1,fragment:t0,cullFace:!1}),this.castMeshes=[]}add({mesh:t,receive:e=!0,cast:i=!0,vertex:s=t1,fragment:n=t0,uniformProjection:a="shadowProjectionMatrix",uniformView:o="shadowViewMatrix",uniformTexture:l="tShadow"}){if((e&&!t.program.uniforms[a]&&(t.program.uniforms[a]={value:this.light.projectionMatrix},t.program.uniforms[o]={value:this.light.viewMatrix},t.program.uniforms[l]=this.targetUniform),i)&&(this.castMeshes.push(t),t.colorProgram=t.program,!t.depthProgram)){if(s===t1&&n===t0){t.depthProgram=this.depthProgram;return}t.depthProgram=new r.f(this.gl,{vertex:s,fragment:n,cullFace:!1})}}setSize({width:t=1024,height:e=t}){this.target=new h.f(this.gl,{width:t,height:e}),this.targetUniform.value=this.target.texture}render({scene:t}){t.traverse(t=>{t.draw&&(~this.castMeshes.indexOf(t)?t.program=t.depthProgram:(t.isForceVisibility=t.visible,t.visible=!1))}),this.gl.renderer.render({scene:t,camera:this.light,target:this.target}),t.traverse(t=>{t.draw&&(~this.castMeshes.indexOf(t)?t.program=t.colorProgram:t.visible=t.isForceVisibility)})}},"Skin",0,tV,"Sphere",0,T,"Text",0,function({font:t,text:e,width:i=1/0,align:r="left",size:s=1,letterSpacing:n=0,lineHeight:a=1.4,wordSpacing:o=0,wordBreak:l=!1}){let h,u,c,d=this,p=/\n/,f=/\s/;function m(){t.common.lineHeight,c=s/t.common.base;let i=e.replace(/[ \n]/g,"").length;u={position:new Float32Array(4*i*3),uv:new Float32Array(4*i*2),id:new Float32Array(4*i),index:new Uint16Array(6*i)};for(let t=0;t<i;t++)u.id.set([t,t,t,t],4*t),u.index.set([4*t,4*t+2,4*t+1,4*t+1,4*t+2,4*t+3],6*t);g()}function g(){let m=[],g=0,w=0,y=0,x=v();function v(){let t={width:0,glyphs:[]};return m.push(t),w=g,y=0,t}let b=0;for(;g<e.length&&b<100;){b++;let r=e[g];if(!x.width&&f.test(r)){w=++g,y=0;continue}if(p.test(r)){g++,x=v();continue}let a=h[r]||h[" "];if(x.glyphs.length){let e=x.glyphs[x.glyphs.length-1][0],i=function(e,i){for(let r=0;r<t.kernings.length;r++){let s=t.kernings[r];if(!(s.first<e)&&!(s.second<i)){if(s.first>e||s.first===e&&s.second>i)return 0;return s.amount}}return 0}(a.id,e.id)*c;x.width+=i,y+=i}x.glyphs.push([a,x.width]);let u=0;if(f.test(r)?(w=g,y=0,u+=o*s):u+=n*s,u+=a.xadvance*c,x.width+=u,y+=u,x.width>i){if(l&&x.glyphs.length>1){x.width-=u,x.glyphs.pop(),x=v();continue}else if(!l&&y!==x.width){let t=g-w+1;x.glyphs.splice(-t,t),g=w,x.width-=y,x=v();continue}}g++,b=0}x.width||m.pop(),function(e){let i=t.common.scaleW,n=t.common.scaleH,o=.07*s,l=0;for(let t=0;t<e.length;t++){let h=e[t];for(let t=0;t<h.glyphs.length;t++){let e=h.glyphs[t][0],s=h.glyphs[t][1];if("center"===r?s-=.5*h.width:"right"===r&&(s-=h.width),f.test(e.char))continue;s+=e.xoffset*c,o-=e.yoffset*c;let a=e.width*c,d=e.height*c;u.position.set([s,o-d,0,s,o,0,s+a,o-d,0,s+a,o,0],4*l*3);let p=e.x/i,m=e.width/i,g=1-e.y/n,w=e.height/n;u.uv.set([p,g-w,p,g,p+m,g-w,p+m,g],4*l*2),o+=e.yoffset*c,l++}o-=s*a}d.buffers=u,d.numLines=e.length,d.height=d.numLines*s*a,d.width=Math.max(...e.map(t=>t.width))}(m)}h={},t.chars.forEach(t=>h[t.char]=t),m(),this.resize=function(t){({width:i}=t),g()},this.update=function(t){({text:e}=t),m()}},"Texture",()=>l.f,"Texture3D",0,eH,"TextureLoader",0,class{static load(t,{src:e,wrapS:i=t.CLAMP_TO_EDGE,wrapT:r=t.CLAMP_TO_EDGE,anisotropy:s=0,format:n=t.RGBA,internalFormat:a=n,generateMipmaps:o=!0,minFilter:h=o?t.NEAREST_MIPMAP_LINEAR:t.LINEAR,magFilter:u=t.LINEAR,premultiplyAlpha:c=!1,unpackAlignment:d=4,flipY:p=!0}={}){let f,m=this.getSupportedExtensions(t),g="none";if("string"==typeof e&&(g=e.split(".").pop().split("?")[0].toLowerCase()),"object"==typeof e){for(let t in e)if(m.includes(t.toLowerCase())){g=t.toLowerCase(),e=e[t];break}}let w=e+i+r+s+n+a+o+h+u+c+d+p+t.renderer.id;if(t5[w])return t5[w];switch(g){case"ktx":case"pvrtc":case"s3tc":case"etc":case"etc1":case"astc":(f=new t3(t,{src:e,wrapS:i,wrapT:r,anisotropy:s,minFilter:h,magFilter:u})).loaded=this.loadKTX(e,f);break;case"webp":case"jpg":case"jpeg":case"png":(f=new l.f(t,{wrapS:i,wrapT:r,anisotropy:s,format:n,internalFormat:a,generateMipmaps:o,minFilter:h,magFilter:u,premultiplyAlpha:c,unpackAlignment:d,flipY:p})).loaded=this.loadImage(t,e,f,p);break;default:console.warn("No supported format supplied"),f=new l.f(t)}return f.ext=g,t5[w]=f,f}static getSupportedExtensions(t){if(t6.length)return t6;let e={pvrtc:t.renderer.getExtension("WEBGL_compressed_texture_pvrtc")||t.renderer.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc"),s3tc:t.renderer.getExtension("WEBGL_compressed_texture_s3tc"),etc1:t.renderer.getExtension("WEBGL_compressed_texture_etc1"),astc:t.renderer.getExtension("WEBGL_compressed_texture_astc"),bc7:t.renderer.getExtension("EXT_texture_compression_bptc")};for(let t in e)e[t]&&t6.push(t);return t6.push("png","jpg","webp"),t6}static loadKTX(t,e){return fetch(t).then(t=>t.arrayBuffer()).then(t=>e.parseBuffer(t))}static loadImage(t,e,i,r){var s,n;return(s=e,n=r,new Promise((t,e)=>{if(function(){if(!navigator.userAgent.toLowerCase().includes("chrome"))return!1;try{createImageBitmap}catch(t){return!1}return!0}())fetch(s,{mode:"cors"}).then(t=>t.blob()).then(t=>createImageBitmap(t,{imageOrientation:n?"flipY":"none",premultiplyAlpha:"none"})).then(t).catch(t=>e(t));else{let i=new Image;i.crossOrigin="",i.src=s,i.onerror=({type:t})=>e(`${t}: Loading image`),i.onload=()=>t(i)}})).then(e=>(t.renderer.isWebgl2||t8(e.width)&&t8(e.height)||(i.generateMipmaps&&(i.generateMipmaps=!1),i.minFilter===t.NEAREST_MIPMAP_LINEAR&&(i.minFilter=t.LINEAR),i.wrapS===t.REPEAT&&(i.wrapS=i.wrapT=t.CLAMP_TO_EDGE)),i.image=e,i.onUpdate=()=>{e.close&&e.close(),i.onUpdate=null},e))}static clearCache(){t5={}}},"Torus",0,R,"Transform",()=>a.f,"Triangle",()=>L.f,"Tube",0,tS,"Vec2",()=>y.f,"Vec3",()=>x.f,"Vec4",0,b,"VertexNormalsHelper",0,eS,"WireMesh",0,ev],40298)};
Rush.parts[94964] = t=>{"use strict";var i=t.i(47385);let s=new i.f,e=1,h=1,r=!1;t.s(["f",0,class{constructor(t,i={}){for(let s in t.canvas||console.error("gl not passed as first argument to Geometry"),this.gl=t,this.attributes=i,this.id=e++,this.VAOs={},this.drawRange={start:0,count:0},this.instancedCount=0,this.gl.renderer.bindVertexArray(null),this.gl.renderer.currentGeometry=null,this.glState=this.gl.renderer.state,i)this.addAttribute(s,i[s])}addAttribute(t,i){if(this.attributes[t]=i,i.id=h++,i.size=i.size||1,i.type=i.type||(i.data.constructor===Float32Array?this.gl.FLOAT:i.data.constructor===Uint16Array?this.gl.UNSIGNED_SHORT:this.gl.UNSIGNED_INT),i.target="index"===t?this.gl.ELEMENT_ARRAY_BUFFER:this.gl.ARRAY_BUFFER,i.normalized=i.normalized||!1,i.stride=i.stride||0,i.offset=i.offset||0,i.count=i.count||(i.stride?i.data.byteLength/i.stride:i.data.length/i.size),i.divisor=i.instanced||0,i.needsUpdate=!1,i.usage=i.usage||this.gl.STATIC_DRAW,i.buffer||this.updateAttribute(i),i.divisor){if(this.isInstanced=!0,this.instancedCount&&this.instancedCount!==i.count*i.divisor)return console.warn("geometry has multiple instanced buffers of different length"),this.instancedCount=Math.min(this.instancedCount,i.count*i.divisor);this.instancedCount=i.count*i.divisor}else"index"===t?this.drawRange.count=i.count:this.attributes.index||(this.drawRange.count=Math.max(this.drawRange.count,i.count))}updateAttribute(t){let i=!t.buffer;i&&(t.buffer=this.gl.createBuffer()),this.glState.boundBuffer!==t.buffer&&(this.gl.bindBuffer(t.target,t.buffer),this.glState.boundBuffer=t.buffer),i?this.gl.bufferData(t.target,t.data,t.usage):this.gl.bufferSubData(t.target,0,t.data),t.needsUpdate=!1}setIndex(t){this.addAttribute("index",t)}setDrawRange(t,i){this.drawRange.start=t,this.drawRange.count=i}setInstancedCount(t){this.instancedCount=t}createVAO(t){this.VAOs[t.attributeOrder]=this.gl.renderer.createVertexArray(),this.gl.renderer.bindVertexArray(this.VAOs[t.attributeOrder]),this.bindAttributes(t)}bindAttributes(t){t.attributeLocations.forEach((t,{name:i,type:s})=>{if(!this.attributes[i])return void console.warn(`active attribute ${i} not being supplied`);let e=this.attributes[i];this.gl.bindBuffer(e.target,e.buffer),this.glState.boundBuffer=e.buffer;let h=1;35674===s&&(h=2),35675===s&&(h=3),35676===s&&(h=4);let r=e.size/h,a=1===h?0:h*h*4,n=1===h?0:4*h;for(let i=0;i<h;i++)this.gl.vertexAttribPointer(t+i,r,e.type,e.normalized,e.stride+a,e.offset+i*n),this.gl.enableVertexAttribArray(t+i),this.gl.renderer.vertexAttribDivisor(t+i,e.divisor)}),this.attributes.index&&this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER,this.attributes.index.buffer)}draw({program:t,mode:i=this.gl.TRIANGLES}){this.gl.renderer.currentGeometry!==`${this.id}_${t.attributeOrder}`&&(this.VAOs[t.attributeOrder]||this.createVAO(t),this.gl.renderer.bindVertexArray(this.VAOs[t.attributeOrder]),this.gl.renderer.currentGeometry=`${this.id}_${t.attributeOrder}`),t.attributeLocations.forEach((t,{name:i})=>{let s=this.attributes[i];s.needsUpdate&&this.updateAttribute(s)});let s=2;this.attributes.index?.type===this.gl.UNSIGNED_INT&&(s=4),this.isInstanced?this.attributes.index?this.gl.renderer.drawElementsInstanced(i,this.drawRange.count,this.attributes.index.type,this.attributes.index.offset+this.drawRange.start*s,this.instancedCount):this.gl.renderer.drawArraysInstanced(i,this.drawRange.start,this.drawRange.count,this.instancedCount):this.attributes.index?this.gl.drawElements(i,this.drawRange.count,this.attributes.index.type,this.attributes.index.offset+this.drawRange.start*s):this.gl.drawArrays(i,this.drawRange.start,this.drawRange.count)}getPosition(){let t=this.attributes.position;return t.data?t:r?void 0:(console.warn("No position buffer data found to compute bounds"),r=!0)}computeBoundingBox(t){t||(t=this.getPosition());let s=t.data,e=t.size;this.bounds||(this.bounds={min:new i.f,max:new i.f,center:new i.f,scale:new i.f,radius:1/0});let h=this.bounds.min,r=this.bounds.max,a=this.bounds.center,n=this.bounds.scale;h.set(1/0),r.set(-1/0);for(let t=0,i=s.length;t<i;t+=e){let i=s[t],e=s[t+1],a=s[t+2];h.x=Math.min(i,h.x),h.y=Math.min(e,h.y),h.z=Math.min(a,h.z),r.x=Math.max(i,r.x),r.y=Math.max(e,r.y),r.z=Math.max(a,r.z)}n.sub(r,h),a.add(h,r).divide(2)}computeBoundingSphere(t){t||(t=this.getPosition());let i=t.data,e=t.size;this.bounds||this.computeBoundingBox(t);let h=0;for(let t=0,r=i.length;t<r;t+=e)s.fromArray(i,t),h=Math.max(h,this.bounds.center.squaredDistance(s));this.bounds.radius=Math.sqrt(h)}remove(){for(let t in this.VAOs)this.gl.renderer.deleteVertexArray(this.VAOs[t]),delete this.VAOs[t];for(let t in this.attributes)this.gl.deleteBuffer(this.attributes[t].buffer),delete this.attributes[t]}}])};
Rush.parts[56850] = t=>{"use strict";let i=1,s={};function e(t,i,e,h){h=h.length?function(t){let i=t.length,e=t[0].length;if(void 0===e)return t;let h=i*e,r=s[h];r||(s[h]=r=new Float32Array(h));for(let s=0;s<i;s++)r.set(t[s],s*e);return r}(h):h;let r=t.renderer.state.uniformLocations.get(e);if(h.length)if(void 0===r||r.length!==h.length)t.renderer.state.uniformLocations.set(e,h.slice(0));else{if(function(t,i){if(t.length!==i.length)return!1;for(let s=0,e=t.length;s<e;s++)if(t[s]!==i[s])return!1;return!0}(r,h))return;r.set?r.set(h):function(t,i){for(let s=0,e=t.length;s<e;s++)t[s]=i[s]}(r,h),t.renderer.state.uniformLocations.set(e,r)}else{if(r===h)return;t.renderer.state.uniformLocations.set(e,h)}switch(i){case 5126:return h.length?t.uniform1fv(e,h):t.uniform1f(e,h);case 35664:return t.uniform2fv(e,h);case 35665:return t.uniform3fv(e,h);case 35666:return t.uniform4fv(e,h);case 35670:case 5124:case 35678:case 36306:case 35680:case 36289:return h.length?t.uniform1iv(e,h):t.uniform1i(e,h);case 35671:case 35667:return t.uniform2iv(e,h);case 35672:case 35668:return t.uniform3iv(e,h);case 35673:case 35669:return t.uniform4iv(e,h);case 35674:return t.uniformMatrix2fv(e,!1,h);case 35675:return t.uniformMatrix3fv(e,!1,h);case 35676:return t.uniformMatrix4fv(e,!1,h)}}function h(t){let i=t.split("\n");for(let t=0;t<i.length;t++)i[t]=t+1+": "+i[t];return i.join("\n")}let r=0;function a(t){!(r>100)&&(console.warn(t),++r>100&&console.warn("More than 100 program warnings - stopping logs."))}t.s(["f",0,class{constructor(t,{vertex:s,fragment:e,uniforms:h={},transparent:r=!1,cullFace:a=t.BACK,frontFace:n=t.CCW,depthTest:l=!0,depthWrite:o=!0,depthFunc:u=t.LEQUAL}={}){t.canvas||console.error("gl not passed as first argument to Program"),this.gl=t,this.uniforms=h,this.id=i++,s||console.warn("vertex shader not supplied"),e||console.warn("fragment shader not supplied"),this.transparent=r,this.cullFace=a,this.frontFace=n,this.depthTest=l,this.depthWrite=o,this.depthFunc=u,this.blendFunc={},this.blendEquation={},this.stencilFunc={},this.stencilOp={},this.transparent&&!this.blendFunc.src&&(this.gl.renderer.premultipliedAlpha?this.setBlendFunc(this.gl.ONE,this.gl.ONE_MINUS_SRC_ALPHA):this.setBlendFunc(this.gl.SRC_ALPHA,this.gl.ONE_MINUS_SRC_ALPHA)),this.vertexShader=t.createShader(t.VERTEX_SHADER),this.fragmentShader=t.createShader(t.FRAGMENT_SHADER),this.program=t.createProgram(),t.attachShader(this.program,this.vertexShader),t.attachShader(this.program,this.fragmentShader),this.setShaders({vertex:s,fragment:e})}setShaders({vertex:t,fragment:i}){if(t&&(this.gl.shaderSource(this.vertexShader,t),this.gl.compileShader(this.vertexShader),""!==this.gl.getShaderInfoLog(this.vertexShader)&&console.warn(`${this.gl.getShaderInfoLog(this.vertexShader)}
Vertex Shader
${h(t)}`)),i&&(this.gl.shaderSource(this.fragmentShader,i),this.gl.compileShader(this.fragmentShader),""!==this.gl.getShaderInfoLog(this.fragmentShader)&&console.warn(`${this.gl.getShaderInfoLog(this.fragmentShader)}
Fragment Shader
${h(i)}`)),this.gl.linkProgram(this.program),!this.gl.getProgramParameter(this.program,this.gl.LINK_STATUS))return console.warn(this.gl.getProgramInfoLog(this.program));this.uniformLocations=new Map;let s=this.gl.getProgramParameter(this.program,this.gl.ACTIVE_UNIFORMS);for(let t=0;t<s;t++){let i=this.gl.getActiveUniform(this.program,t);this.uniformLocations.set(i,this.gl.getUniformLocation(this.program,i.name));let s=i.name.match(/(\w+)/g);i.uniformName=s[0],i.nameComponents=s.slice(1)}this.attributeLocations=new Map;let e=[],r=this.gl.getProgramParameter(this.program,this.gl.ACTIVE_ATTRIBUTES);for(let t=0;t<r;t++){let i=this.gl.getActiveAttrib(this.program,t),s=this.gl.getAttribLocation(this.program,i.name);-1!==s&&(e[s]=i.name,this.attributeLocations.set(i,s))}this.attributeOrder=e.join("")}setBlendFunc(t,i,s,e){this.blendFunc.src=t,this.blendFunc.dst=i,this.blendFunc.srcAlpha=s,this.blendFunc.dstAlpha=e,t&&(this.transparent=!0)}setBlendEquation(t,i){this.blendEquation.modeRGB=t,this.blendEquation.modeAlpha=i}setStencilFunc(t,i,s){this.stencilRef=i,this.stencilFunc.func=t,this.stencilFunc.ref=i,this.stencilFunc.mask=s}setStencilOp(t,i,s){this.stencilOp.stencilFail=t,this.stencilOp.depthFail=i,this.stencilOp.depthPass=s}applyState(){this.depthTest?this.gl.renderer.enable(this.gl.DEPTH_TEST):this.gl.renderer.disable(this.gl.DEPTH_TEST),this.cullFace?this.gl.renderer.enable(this.gl.CULL_FACE):this.gl.renderer.disable(this.gl.CULL_FACE),this.blendFunc.src?this.gl.renderer.enable(this.gl.BLEND):this.gl.renderer.disable(this.gl.BLEND),this.cullFace&&this.gl.renderer.setCullFace(this.cullFace),this.gl.renderer.setFrontFace(this.frontFace),this.gl.renderer.setDepthMask(this.depthWrite),this.gl.renderer.setDepthFunc(this.depthFunc),this.blendFunc.src&&this.gl.renderer.setBlendFunc(this.blendFunc.src,this.blendFunc.dst,this.blendFunc.srcAlpha,this.blendFunc.dstAlpha),this.gl.renderer.setBlendEquation(this.blendEquation.modeRGB,this.blendEquation.modeAlpha),this.stencilFunc.func||this.stencilOp.stencilFail?this.gl.renderer.enable(this.gl.STENCIL_TEST):this.gl.renderer.disable(this.gl.STENCIL_TEST),this.gl.renderer.setStencilFunc(this.stencilFunc.func,this.stencilFunc.ref,this.stencilFunc.mask),this.gl.renderer.setStencilOp(this.stencilOp.stencilFail,this.stencilOp.depthFail,this.stencilOp.depthPass)}use({flipFaces:t=!1}={}){let i=-1;this.gl.renderer.state.currentProgram!==this.id&&(this.gl.useProgram(this.program),this.gl.renderer.state.currentProgram=this.id),this.uniformLocations.forEach((t,s)=>{let h=this.uniforms[s.uniformName];for(let t of s.nameComponents){if(!h)break;if(t in h)h=h[t];else if(Array.isArray(h.value))break;else{h=void 0;break}}if(!h)return a(`Active uniform ${s.name} has not been supplied`);if(h&&void 0===h.value)return a(`${s.name} uniform is missing a value parameter`);if(h.value.texture)return i+=1,h.value.update(i),e(this.gl,s.type,t,i);if(h.value.length&&h.value[0].texture){let r=[];return h.value.forEach(t=>{i+=1,t.update(i),r.push(i)}),e(this.gl,s.type,t,r)}e(this.gl,s.type,t,h.value)}),this.applyState(),t&&this.gl.renderer.setFrontFace(this.frontFace===this.gl.CCW?this.gl.CW:this.gl.CCW)}remove(){this.gl.deleteProgram(this.program)}}])};
Rush.parts[21663] = t=>{"use strict";let i=new(t.i(47385)).f,s=1;t.s(["f",0,class{constructor({canvas:t=document.createElement("canvas"),width:i=300,height:e=150,dpr:h=1,alpha:r=!1,depth:a=!0,stencil:n=!1,antialias:l=!1,premultipliedAlpha:o=!1,preserveDrawingBuffer:u=!1,powerPreference:g="default",autoClear:d=!0,webgl:c=2}={}){let p={alpha:r,depth:a,stencil:n,antialias:l,premultipliedAlpha:o,preserveDrawingBuffer:u,powerPreference:g};this.dpr=h,this.alpha=r,this.color=!0,this.depth=a,this.stencil=n,this.premultipliedAlpha=o,this.autoClear=d,this.id=s++,2===c&&(this.gl=t.getContext("webgl2",p)),this.isWebgl2=!!this.gl,this.gl||(this.gl=t.getContext("webgl",p)),this.gl||console.error("unable to create webgl context"),this.gl.renderer=this,this.setSize(i,e),this.state={},this.state.blendFunc={src:this.gl.ONE,dst:this.gl.ZERO},this.state.blendEquation={modeRGB:this.gl.FUNC_ADD},this.state.cullFace=!1,this.state.frontFace=this.gl.CCW,this.state.depthMask=!0,this.state.depthFunc=this.gl.LEQUAL,this.state.premultiplyAlpha=!1,this.state.flipY=!1,this.state.unpackAlignment=4,this.state.framebuffer=null,this.state.viewport={x:0,y:0,width:null,height:null},this.state.textureUnits=[],this.state.activeTextureUnit=0,this.state.boundBuffer=null,this.state.uniformLocations=new Map,this.state.currentProgram=null,this.extensions={},this.isWebgl2?(this.getExtension("EXT_color_buffer_float"),this.getExtension("OES_texture_float_linear")):(this.getExtension("OES_texture_float"),this.getExtension("OES_texture_float_linear"),this.getExtension("OES_texture_half_float"),this.getExtension("OES_texture_half_float_linear"),this.getExtension("OES_element_index_uint"),this.getExtension("OES_standard_derivatives"),this.getExtension("EXT_sRGB"),this.getExtension("WEBGL_depth_texture"),this.getExtension("WEBGL_draw_buffers")),this.getExtension("WEBGL_compressed_texture_astc"),this.getExtension("EXT_texture_compression_bptc"),this.getExtension("WEBGL_compressed_texture_s3tc"),this.getExtension("WEBGL_compressed_texture_etc1"),this.getExtension("WEBGL_compressed_texture_pvrtc"),this.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc"),this.vertexAttribDivisor=this.getExtension("ANGLE_instanced_arrays","vertexAttribDivisor","vertexAttribDivisorANGLE"),this.drawArraysInstanced=this.getExtension("ANGLE_instanced_arrays","drawArraysInstanced","drawArraysInstancedANGLE"),this.drawElementsInstanced=this.getExtension("ANGLE_instanced_arrays","drawElementsInstanced","drawElementsInstancedANGLE"),this.createVertexArray=this.getExtension("OES_vertex_array_object","createVertexArray","createVertexArrayOES"),this.bindVertexArray=this.getExtension("OES_vertex_array_object","bindVertexArray","bindVertexArrayOES"),this.deleteVertexArray=this.getExtension("OES_vertex_array_object","deleteVertexArray","deleteVertexArrayOES"),this.drawBuffers=this.getExtension("WEBGL_draw_buffers","drawBuffers","drawBuffersWEBGL"),this.parameters={},this.parameters.maxTextureUnits=this.gl.getParameter(this.gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS),this.parameters.maxAnisotropy=this.getExtension("EXT_texture_filter_anisotropic")?this.gl.getParameter(this.getExtension("EXT_texture_filter_anisotropic").MAX_TEXTURE_MAX_ANISOTROPY_EXT):0}setSize(t,i){this.width=t,this.height=i,this.gl.canvas.width=t*this.dpr,this.gl.canvas.height=i*this.dpr,this.gl.canvas.style&&Object.assign(this.gl.canvas.style,{width:t+"px",height:i+"px"})}setViewport(t,i,s=0,e=0){(this.state.viewport.width!==t||this.state.viewport.height!==i)&&(this.state.viewport.width=t,this.state.viewport.height=i,this.state.viewport.x=s,this.state.viewport.y=e,this.gl.viewport(s,e,t,i))}setScissor(t,i,s=0,e=0){this.gl.scissor(s,e,t,i)}enable(t){!0!==this.state[t]&&(this.gl.enable(t),this.state[t]=!0)}disable(t){!1!==this.state[t]&&(this.gl.disable(t),this.state[t]=!1)}setBlendFunc(t,i,s,e){(this.state.blendFunc.src!==t||this.state.blendFunc.dst!==i||this.state.blendFunc.srcAlpha!==s||this.state.blendFunc.dstAlpha!==e)&&(this.state.blendFunc.src=t,this.state.blendFunc.dst=i,this.state.blendFunc.srcAlpha=s,this.state.blendFunc.dstAlpha=e,void 0!==s?this.gl.blendFuncSeparate(t,i,s,e):this.gl.blendFunc(t,i))}setBlendEquation(t,i){t=t||this.gl.FUNC_ADD,(this.state.blendEquation.modeRGB!==t||this.state.blendEquation.modeAlpha!==i)&&(this.state.blendEquation.modeRGB=t,this.state.blendEquation.modeAlpha=i,void 0!==i?this.gl.blendEquationSeparate(t,i):this.gl.blendEquation(t))}setCullFace(t){this.state.cullFace!==t&&(this.state.cullFace=t,this.gl.cullFace(t))}setFrontFace(t){this.state.frontFace!==t&&(this.state.frontFace=t,this.gl.frontFace(t))}setDepthMask(t){this.state.depthMask!==t&&(this.state.depthMask=t,this.gl.depthMask(t))}setDepthFunc(t){this.state.depthFunc!==t&&(this.state.depthFunc=t,this.gl.depthFunc(t))}setStencilMask(t){this.state.stencilMask!==t&&(this.state.stencilMask=t,this.gl.stencilMask(t))}setStencilFunc(t,i,s){(this.state.stencilFunc!==t||this.state.stencilRef!==i||this.state.stencilFuncMask!==s)&&(this.state.stencilFunc=t||this.gl.ALWAYS,this.state.stencilRef=i||0,this.state.stencilFuncMask=s||0,this.gl.stencilFunc(t||this.gl.ALWAYS,i||0,s||0))}setStencilOp(t,i,s){(this.state.stencilFail!==t||this.state.stencilDepthFail!==i||this.state.stencilDepthPass!==s)&&(this.state.stencilFail=t,this.state.stencilDepthFail=i,this.state.stencilDepthPass=s,this.gl.stencilOp(t,i,s))}activeTexture(t){this.state.activeTextureUnit!==t&&(this.state.activeTextureUnit=t,this.gl.activeTexture(this.gl.TEXTURE0+t))}bindFramebuffer({target:t=this.gl.FRAMEBUFFER,buffer:i=null}={}){this.state.framebuffer!==i&&(this.state.framebuffer=i,this.gl.bindFramebuffer(t,i))}getExtension(t,i,s){return i&&this.gl[i]?this.gl[i].bind(this.gl):(this.extensions[t]||(this.extensions[t]=this.gl.getExtension(t)),i)?this.extensions[t]?this.extensions[t][s].bind(this.extensions[t]):null:this.extensions[t]}sortOpaque(t,i){return t.renderOrder!==i.renderOrder?t.renderOrder-i.renderOrder:t.program.id!==i.program.id?t.program.id-i.program.id:t.zDepth!==i.zDepth?t.zDepth-i.zDepth:i.id-t.id}sortTransparent(t,i){return t.renderOrder!==i.renderOrder?t.renderOrder-i.renderOrder:t.zDepth!==i.zDepth?i.zDepth-t.zDepth:i.id-t.id}sortUI(t,i){return t.renderOrder!==i.renderOrder?t.renderOrder-i.renderOrder:t.program.id!==i.program.id?t.program.id-i.program.id:i.id-t.id}getRenderList({scene:t,camera:s,frustumCull:e,sort:h}){let r=[];if(s&&e&&s.updateFrustum(),t.traverse(t=>!t.visible||(t.draw?void((!e||!t.frustumCulled||!s||s.frustumIntersectsMesh(t))&&r.push(t)):void 0)),h){let t=[],e=[],h=[];r.forEach(r=>{r.program.transparent?r.program.depthTest?e.push(r):h.push(r):t.push(r),r.zDepth=0,0===r.renderOrder&&r.program.depthTest&&s&&(r.worldMatrix.getTranslation(i),i.applyMatrix4(s.projectionViewMatrix),r.zDepth=i.z)}),t.sort(this.sortOpaque),e.sort(this.sortTransparent),h.sort(this.sortUI),r=t.concat(e,h)}return r}render({scene:t,camera:i,target:s=null,update:e=!0,sort:h=!0,frustumCull:r=!0,clear:a}){null===s?(this.bindFramebuffer(),this.setViewport(this.width*this.dpr,this.height*this.dpr)):(this.bindFramebuffer(s),this.setViewport(s.width,s.height)),(a||this.autoClear&&!1!==a)&&(this.depth&&(!s||s.depth)&&(this.enable(this.gl.DEPTH_TEST),this.setDepthMask(!0)),(this.stencil||!s||s.stencil)&&(this.enable(this.gl.STENCIL_TEST),this.setStencilMask(255)),this.gl.clear((this.color?this.gl.COLOR_BUFFER_BIT:0)|(this.depth?this.gl.DEPTH_BUFFER_BIT:0)|(this.stencil?this.gl.STENCIL_BUFFER_BIT:0))),e&&t.updateMatrixWorld(),i&&i.updateMatrixWorld(),this.getRenderList({scene:t,camera:i,frustumCull:r,sort:h}).forEach(t=>{t.draw({camera:i})})}}])};
Rush.parts[99925] = t=>{"use strict";let i=new Uint8Array(4),s=1;t.s(["f",0,class{constructor(t,{image:i,target:e=t.TEXTURE_2D,type:h=t.UNSIGNED_BYTE,format:r=t.RGBA,internalFormat:a=r,wrapS:n=t.CLAMP_TO_EDGE,wrapT:l=t.CLAMP_TO_EDGE,wrapR:o=t.CLAMP_TO_EDGE,generateMipmaps:u=e===(t.TEXTURE_2D||t.TEXTURE_CUBE_MAP),minFilter:g=u?t.NEAREST_MIPMAP_LINEAR:t.LINEAR,magFilter:d=t.LINEAR,premultiplyAlpha:c=!1,unpackAlignment:p=4,flipY:m=e==(t.TEXTURE_2D||t.TEXTURE_3D),anisotropy:f=0,level:x=0,width:E,height:_=E,length:M=1}={}){this.gl=t,this.id=s++,this.image=i,this.target=e,this.type=h,this.format=r,this.internalFormat=a,this.minFilter=g,this.magFilter=d,this.wrapS=n,this.wrapT=l,this.wrapR=o,this.generateMipmaps=u,this.premultiplyAlpha=c,this.unpackAlignment=p,this.flipY=m,this.anisotropy=Math.min(f,this.gl.renderer.parameters.maxAnisotropy),this.level=x,this.width=E,this.height=_,this.length=M,this.texture=this.gl.createTexture(),this.store={image:null},this.glState=this.gl.renderer.state,this.state={},this.state.minFilter=this.gl.NEAREST_MIPMAP_LINEAR,this.state.magFilter=this.gl.LINEAR,this.state.wrapS=this.gl.REPEAT,this.state.wrapT=this.gl.REPEAT,this.state.anisotropy=0}bind(){this.glState.textureUnits[this.glState.activeTextureUnit]!==this.id&&(this.gl.bindTexture(this.target,this.texture),this.glState.textureUnits[this.glState.activeTextureUnit]=this.id)}update(t=0){let s=!(this.image===this.store.image&&!this.needsUpdate);if((s||this.glState.textureUnits[t]!==this.id)&&(this.gl.renderer.activeTexture(t),this.bind()),s){if(this.needsUpdate=!1,this.flipY!==this.glState.flipY&&(this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL,this.flipY),this.glState.flipY=this.flipY),this.premultiplyAlpha!==this.glState.premultiplyAlpha&&(this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,this.premultiplyAlpha),this.glState.premultiplyAlpha=this.premultiplyAlpha),this.unpackAlignment!==this.glState.unpackAlignment&&(this.gl.pixelStorei(this.gl.UNPACK_ALIGNMENT,this.unpackAlignment),this.glState.unpackAlignment=this.unpackAlignment),this.minFilter!==this.state.minFilter&&(this.gl.texParameteri(this.target,this.gl.TEXTURE_MIN_FILTER,this.minFilter),this.state.minFilter=this.minFilter),this.magFilter!==this.state.magFilter&&(this.gl.texParameteri(this.target,this.gl.TEXTURE_MAG_FILTER,this.magFilter),this.state.magFilter=this.magFilter),this.wrapS!==this.state.wrapS&&(this.gl.texParameteri(this.target,this.gl.TEXTURE_WRAP_S,this.wrapS),this.state.wrapS=this.wrapS),this.wrapT!==this.state.wrapT&&(this.gl.texParameteri(this.target,this.gl.TEXTURE_WRAP_T,this.wrapT),this.state.wrapT=this.wrapT),this.wrapR!==this.state.wrapR&&(this.gl.texParameteri(this.target,this.gl.TEXTURE_WRAP_R,this.wrapR),this.state.wrapR=this.wrapR),this.anisotropy&&this.anisotropy!==this.state.anisotropy&&(this.gl.texParameterf(this.target,this.gl.renderer.getExtension("EXT_texture_filter_anisotropic").TEXTURE_MAX_ANISOTROPY_EXT,this.anisotropy),this.state.anisotropy=this.anisotropy),this.image){if(this.image.width&&(this.width=this.image.width,this.height=this.image.height),this.target===this.gl.TEXTURE_CUBE_MAP)for(let t=0;t<6;t++)this.gl.texImage2D(this.gl.TEXTURE_CUBE_MAP_POSITIVE_X+t,this.level,this.internalFormat,this.format,this.type,this.image[t]);else if(ArrayBuffer.isView(this.image))this.target===this.gl.TEXTURE_2D?this.gl.texImage2D(this.target,this.level,this.internalFormat,this.width,this.height,0,this.format,this.type,this.image):(this.target===this.gl.TEXTURE_2D_ARRAY||this.target===this.gl.TEXTURE_3D)&&this.gl.texImage3D(this.target,this.level,this.internalFormat,this.width,this.height,this.length,0,this.format,this.type,this.image);else if(this.image.isCompressedTexture)for(let t=0;t<this.image.length;t++)this.gl.compressedTexImage2D(this.target,t,this.internalFormat,this.image[t].width,this.image[t].height,0,this.image[t].data);else this.target===this.gl.TEXTURE_2D?this.gl.texImage2D(this.target,this.level,this.internalFormat,this.format,this.type,this.image):this.gl.texImage3D(this.target,this.level,this.internalFormat,this.width,this.height,this.length,0,this.format,this.type,this.image);if(this.generateMipmaps){var e,h;this.gl.renderer.isWebgl2||((e=this.image.width)&e-1)==0&&((h=this.image.height)&h-1)==0?this.gl.generateMipmap(this.target):(this.generateMipmaps=!1,this.wrapS=this.wrapT=this.gl.CLAMP_TO_EDGE,this.minFilter=this.gl.LINEAR)}this.onUpdate&&this.onUpdate()}else if(this.target===this.gl.TEXTURE_CUBE_MAP)for(let t=0;t<6;t++)this.gl.texImage2D(this.gl.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,this.gl.RGBA,1,1,0,this.gl.RGBA,this.gl.UNSIGNED_BYTE,i);else this.width?this.target===this.gl.TEXTURE_2D?this.gl.texImage2D(this.target,this.level,this.internalFormat,this.width,this.height,0,this.format,this.type,null):this.gl.texImage3D(this.target,this.level,this.internalFormat,this.width,this.height,this.length,0,this.format,this.type,null):this.gl.texImage2D(this.target,0,this.gl.RGBA,1,1,0,this.gl.RGBA,this.gl.UNSIGNED_BYTE,i);this.store.image=this.image}}}])};
Rush.parts[16831] = t=>{"use strict";var e=t.i(99925);class i{constructor(t,{width:i=t.canvas.width,height:s=t.canvas.height,target:r=t.FRAMEBUFFER,color:h=1,depth:n=!0,stencil:u=!1,depthTexture:a=!1,wrapS:l=t.CLAMP_TO_EDGE,wrapT:o=t.CLAMP_TO_EDGE,wrapR:f=t.CLAMP_TO_EDGE,minFilter:g=t.LINEAR,magFilter:p=g,type:c=t.UNSIGNED_BYTE,format:d=t.RGBA,internalFormat:E=d,unpackAlignment:m,premultiplyAlpha:T}={}){this.gl=t,this.width=i,this.height=s,this.depth=n,this.stencil=u,this.buffer=this.gl.createFramebuffer(),this.target=r,this.gl.renderer.bindFramebuffer(this),this.textures=[];let R=[];for(let r=0;r<h;r++)this.textures.push(new e.f(t,{width:i,height:s,wrapS:l,wrapT:o,wrapR:f,minFilter:g,magFilter:p,type:c,format:d,internalFormat:E,unpackAlignment:m,premultiplyAlpha:T,flipY:!1,generateMipmaps:!1})),this.textures[r].update(),this.gl.framebufferTexture2D(this.target,this.gl.COLOR_ATTACHMENT0+r,this.gl.TEXTURE_2D,this.textures[r].texture,0),R.push(this.gl.COLOR_ATTACHMENT0+r);R.length>1&&this.gl.renderer.drawBuffers(R),this.texture=this.textures[0],a&&(this.gl.renderer.isWebgl2||this.gl.renderer.getExtension("WEBGL_depth_texture"))?(this.depthTexture=new e.f(t,{width:i,height:s,minFilter:this.gl.NEAREST,magFilter:this.gl.NEAREST,format:this.stencil?this.gl.DEPTH_STENCIL:this.gl.DEPTH_COMPONENT,internalFormat:t.renderer.isWebgl2?this.stencil?this.gl.DEPTH24_STENCIL8:this.gl.DEPTH_COMPONENT16:this.gl.DEPTH_COMPONENT,type:this.stencil?this.gl.UNSIGNED_INT_24_8:this.gl.UNSIGNED_INT}),this.depthTexture.update(),this.gl.framebufferTexture2D(this.target,this.stencil?this.gl.DEPTH_STENCIL_ATTACHMENT:this.gl.DEPTH_ATTACHMENT,this.gl.TEXTURE_2D,this.depthTexture.texture,0)):(n&&!u&&(this.depthBuffer=this.gl.createRenderbuffer(),this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,this.depthBuffer),this.gl.renderbufferStorage(this.gl.RENDERBUFFER,this.gl.DEPTH_COMPONENT16,i,s),this.gl.framebufferRenderbuffer(this.target,this.gl.DEPTH_ATTACHMENT,this.gl.RENDERBUFFER,this.depthBuffer)),u&&!n&&(this.stencilBuffer=this.gl.createRenderbuffer(),this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,this.stencilBuffer),this.gl.renderbufferStorage(this.gl.RENDERBUFFER,this.gl.STENCIL_INDEX8,i,s),this.gl.framebufferRenderbuffer(this.target,this.gl.STENCIL_ATTACHMENT,this.gl.RENDERBUFFER,this.stencilBuffer)),n&&u&&(this.depthStencilBuffer=this.gl.createRenderbuffer(),this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,this.depthStencilBuffer),this.gl.renderbufferStorage(this.gl.RENDERBUFFER,this.gl.DEPTH_STENCIL,i,s),this.gl.framebufferRenderbuffer(this.target,this.gl.DEPTH_STENCIL_ATTACHMENT,this.gl.RENDERBUFFER,this.depthStencilBuffer))),this.gl.renderer.bindFramebuffer({target:this.target})}setSize(t,e){if(this.width!==t||this.height!==e){this.width=t,this.height=e,this.gl.renderer.bindFramebuffer(this);for(let i=0;i<this.textures.length;i++)this.textures[i].width=t,this.textures[i].height=e,this.textures[i].needsUpdate=!0,this.textures[i].update(),this.gl.framebufferTexture2D(this.target,this.gl.COLOR_ATTACHMENT0+i,this.gl.TEXTURE_2D,this.textures[i].texture,0);this.depthTexture?(this.depthTexture.width=t,this.depthTexture.height=e,this.depthTexture.needsUpdate=!0,this.depthTexture.update(),this.gl.framebufferTexture2D(this.target,this.gl.DEPTH_ATTACHMENT,this.gl.TEXTURE_2D,this.depthTexture.texture,0)):(this.depthBuffer&&(this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,this.depthBuffer),this.gl.renderbufferStorage(this.gl.RENDERBUFFER,this.gl.DEPTH_COMPONENT16,t,e)),this.stencilBuffer&&(this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,this.stencilBuffer),this.gl.renderbufferStorage(this.gl.RENDERBUFFER,this.gl.STENCIL_INDEX8,t,e)),this.depthStencilBuffer&&(this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,this.depthStencilBuffer),this.gl.renderbufferStorage(this.gl.RENDERBUFFER,this.gl.DEPTH_STENCIL,t,e))),this.gl.renderer.bindFramebuffer({target:this.target})}}}t.s(["f",0,i],62611);var s=t.i(56850),r=t.i(80075);function h(t,e,i){return t[0]=e[0]+i[0],t[1]=e[1]+i[1],t}function n(t,e,i){return t[0]=e[0]-i[0],t[1]=e[1]-i[1],t}function u(t,e,i){return t[0]=e[0]*i,t[1]=e[1]*i,t}function a(t){var e=t[0],i=t[1];return Math.sqrt(e*e+i*i)}function l(t,e){return t[0]*e[1]-t[1]*e[0]}class o extends Array{constructor(t=0,e=t){return super(t,e),this}get x(){return this[0]}get y(){return this[1]}set x(t){this[0]=t}set y(t){this[1]=t}set(t,e=t){return t.length?this.copy(t):(this[0]=t,this[1]=e,this)}copy(t){return this[0]=t[0],this[1]=t[1],this}add(t,e){return e?h(this,t,e):h(this,this,t),this}sub(t,e){return e?n(this,t,e):n(this,this,t),this}multiply(t){if(t.length)this[0]=this[0]*t[0],this[1]=this[1]*t[1];else u(this,this,t);return this}divide(t){if(t.length)this[0]=this[0]/t[0],this[1]=this[1]/t[1];else u(this,this,1/t);return this}inverse(t=this){return this[0]=1/t[0],this[1]=1/t[1],this}len(){return a(this)}distance(t){var e,i;return t?Math.sqrt((e=t[0]-this[0])*e+(i=t[1]-this[1])*i):a(this)}squaredLen(){return this.squaredDistance()}squaredDistance(t){var e,i,s,r;return t?(e=t[0]-this[0])*e+(i=t[1]-this[1])*i:(s=this[0])*s+(r=this[1])*r}negate(t=this){return this[0]=-t[0],this[1]=-t[1],this}cross(t,e){return e?l(t,e):l(this,t)}scale(t){return u(this,this,t),this}normalize(){var t,e,i;return(i=(t=this[0])*t+(e=this[1])*e)>0&&(i=1/Math.sqrt(i)),this[0]=this[0]*i,this[1]=this[1]*i,this}dot(t){return this[0]*t[0]+this[1]*t[1]}equals(t){return this[0]===t[0]&&this[1]===t[1]}applyMatrix3(t){var e,i;return e=this[0],i=this[1],this[0]=t[0]*e+t[3]*i+t[6],this[1]=t[1]*e+t[4]*i+t[7],this}applyMatrix4(t){let e,i;return e=this[0],i=this[1],this[0]=t[0]*e+t[4]*i+t[12],this[1]=t[1]*e+t[5]*i+t[13],this}lerp(t,e){var i,s;return i=this[0],s=this[1],this[0]=i+e*(t[0]-i),this[1]=s+e*(t[1]-s),this}smoothLerp(t,e,i){let s,r,h;return s=Math.exp(-e*i),r=this[0],h=this[1],this[0]=t[0]+(r-t[0])*s,this[1]=t[1]+(h-t[1])*s,this}clone(){return new o(this[0],this[1])}fromArray(t,e=0){return this[0]=t[e],this[1]=t[e+1],this}toArray(t=[],e=0){return t[e]=this[0],t[e+1]=this[1],t}}t.s(["f",0,o],43899);var f=t.i(94964);class g extends f.f{constructor(t,{attributes:e={}}={}){Object.assign(e,{position:{size:2,data:new Float32Array([-1,-1,3,-1,-1,3])},uv:{size:2,data:new Float32Array([0,0,2,0,0,2])}}),super(t,e)}}t.s(["f",0,g],53604);let p=`
    attribute vec2 uv;
    attribute vec2 position;

    varying vec2 vUv;

    void main() {
        vUv = uv;
        gl_Position = vec4(position, 0, 1);
    }
`,c=`
    precision highp float;

    uniform sampler2D tMap;

    uniform float uFalloff;
    uniform float uAlpha;
    uniform float uDissipation;

    uniform float uAspect;
    uniform vec2 uMouse;
    uniform vec2 uVelocity;

    varying vec2 vUv;

    void main() {
        vec4 color = texture2D(tMap, vUv) * uDissipation;

        vec2 cursor = vUv - uMouse;
        cursor.x *= uAspect;

        vec3 stamp = vec3(uVelocity * vec2(1, -1), 1.0 - pow(1.0 - min(1.0, length(uVelocity)), 3.0));
        float falloff = smoothstep(uFalloff, 0.0, length(cursor)) * uAlpha;

        color.rgb = mix(color.rgb, stamp, vec3(falloff));

        gl_FragColor = color;
    }
`;t.s(["f",0,class{constructor(t,{size:e=128,falloff:h=.3,alpha:n=1,dissipation:u=.98,type:a}={}){let l,f,d=this;this.gl=t,this.uniform={value:null},this.mask={read:null,write:null,swap:()=>{let t=d.mask.read;d.mask.read=d.mask.write,d.mask.write=t,d.uniform.value=d.mask.read.texture}},a||(a=t.HALF_FLOAT||t.renderer.extensions.OES_texture_half_float.HALF_FLOAT_OES),l=t.renderer.isWebgl2||t.renderer.extensions[`OES_texture_${a===t.FLOAT?"":"half_"}float_linear`]?t.LINEAR:t.NEAREST,f={width:e,height:e,type:a,format:t.RGBA,internalFormat:t.renderer.isWebgl2?a===t.FLOAT?t.RGBA32F:t.RGBA16F:t.RGBA,minFilter:l,depth:!1},d.mask.read=new i(t,f),d.mask.write=new i(t,f),d.mask.swap(),this.aspect=1,this.mouse=new o,this.velocity=new o,this.mesh=new r.f(t,{geometry:new g(t),program:new s.f(t,{vertex:p,fragment:c,uniforms:{tMap:d.uniform,uFalloff:{value:.5*h},uAlpha:{value:n},uDissipation:{value:u},uAspect:{value:1},uMouse:{value:d.mouse},uVelocity:{value:d.velocity}},depthTest:!1})})}update(){this.mesh.program.uniforms.uAspect.value=this.aspect,this.gl.renderer.render({scene:this.mesh,target:this.mask.write,clear:!1}),this.mask.swap()}}],16831)};
Rush.parts[69514] = e=>{"use strict";var t=e.i(83495),a=e.i(55880),r=e.i(21663),i=e.i(99925),o=e.i(37821),l=e.i(47385),n=e.i(14072),s=e.i(64859);let c=(e,t,a)=>e+(t-e)*a;function d(e,t,a,r,i,o,l,n,c=1672,f=941){let u=a-i,p=r-o,v=l-i,h=n-o,m=e-a+i-l,y=t-r+o-n,g=u*h-p*v,x=(m*h-y*v)/g,b=(u*y-p*m)/g;return new s.f(((1+x)*a-e)/c,((1+x)*r-t)/f,x,((1+b)*l-e)/c,((1+b)*n-t)/f,b,e/c,t/f,1)}d(713,185,1380,208,1406,616,740,652),d(383,78,684,93,651,766,352,760);var f=e.i(83393),u=e.i(3208);function p(e,t,a=1,r=document.createElement("canvas")){r.width=Math.round(e*a),r.height=Math.round(t*a);let i=r.getContext("2d");if(!i)throw Error("Canvas unavailable");return i.scale(r.width/e,r.height/t),i}function v(e,t=1,a){let r=p(1485,900,t,a);return r.drawImage(e,0,0,e.naturalWidth,e.naturalWidth/1.65,0,0,1485,900),r.canvas}function h(e,t,a,r,i,o,l){e.beginPath(),e.roundRect(t,a,r,i,o),e.fillStyle=l,e.fill()}let m={x:.5,y:1162/1570},y={x:355/720,y:428/1570};function g({cafe:e,chair:t},a=1){let r=getComputedStyle(document.documentElement).getPropertyValue("--font-heading").trim()||"system-ui",i="#11141d",o="#616778";function l(e,t,a,o,n,s=i,c=500,d="left"){e.font=`${c} ${n}px ${r}`,e.letterSpacing=-(.033*n)+"px",e.fillStyle=s,e.textAlign=d,e.fillText(t,a,o)}function n(e,t,a,r){e.save(),h(e,t,a,r,r,r/2,"#e7eeff"),e.textBaseline="middle",l(e,"EY",t+r/2,a+r/2,.4*r,"#345bba",600,"center"),e.restore()}function s(e,t=!1){let a=t?"#fff":i;l(e,"9:41",78,61,30,a,650),h(e,249,21,222,62,40,"#060609"),h(e,421,40,22,22,20,"#121420");for(let t=0;t<4;t++)h(e,552+10*t,61-5*t-9,7,9+5*t,2,a);h(e,607,39,50,22,6,a),h(e,659,45,4,10,2,a),h(e,239,1538,242,10,8,i)}function c(e,t,a,r,o=!1){e.save(),e.translate(t,a),e.scale(o?-r:r,r),e.strokeStyle=o?i:"#fff",e.lineWidth=5,e.lineCap="round",e.lineJoin="round",e.stroke(new Path2D("M-8 -17 L9 0 L-8 17")),e.restore()}function d(t){let r=p(720,1570,a,t);r.drawImage(e,0,0,720,900);let n=r.createLinearGradient(0,0,0,456);n.addColorStop(0,"#160c0688"),n.addColorStop(1,"#12090300"),r.fillStyle=n,r.fillRect(0,0,720,456),l(r,"Masa 08",50,191,46,"white",580),h(r,586,125,84,84,42,"#ffffffec");for(let e=0;e<3;e++)h(r,608+16*e,163,8,8,4,i);return h(r,0,841,720,830,65,"#ffffff"),h(r,308,866,104,8,8,"#d7dce5"),l(r,"Kahvaltı",54,950,32,"#535c6e",550),l(r,"Latte & Kruvasan",53,1039,68,i,550),l(r,"Tereyağlı kruvasan ve taze çekilmiş",54,1107,35,o,400),l(r,"espresso ile hazırlanan latte.",54,1154,35,o,400),h(r,54,1210,189,80,46,"#e0e7f3"),l(r,"Sıcak",149,1263,32,i,530,"center"),h(r,259,1210,190,80,46,"#f3f5f9"),l(r,"Soğuk",354,1263,32,o,420,"center"),l(r,"285 TL",663,1266,45,i,600,"right"),h(r,43,1360,634,120,60,i),l(r,"Sipariş ver",107,1436,44,"white",550),c(r,603,1421,1),s(r,!0),r.canvas}function f(e){let r=p(720,1570,a,e);h(r,0,0,720,1570,0,"#f8f9fc"),h(r,41,120,79,79,40,"#eceff4"),c(r,81,160,.82,!0),l(r,"Ürün kataloğu",360,174,42,i,550,"center");for(let e=0;e<3;e++)h(r,609+17*e,156,9,9,5,i);return r.save(),r.beginPath(),r.roundRect(37,249,646,646,48),r.clip(),r.drawImage(t,37,249,646,646),r.restore(),l(r,"Ofis mobilyaları",52,982,33,o,480),l(r,"Çalışma koltuğu",50,1062,69,i,550),l(r,"7.000 TL",52,1140,50,i,530),h(r,50,1201,46,46,23,"#0a42cb"),h(r,116,1201,46,46,23,"#cbc5ba"),h(r,182,1201,46,46,23,"#2b3139"),h(r,479,1213,18,18,9,"#209b68"),l(r,"Stokta var",516,1233,33,"#147452",550),h(r,43,1360,634,120,60,"#124fde"),l(r,"Teklif hazırla",103,1436,44,"#fff",550),c(r,606,1421,1),s(r),r.canvas}function u(e){let t=p(720,1570,a,e);h(t,0,0,720,1570,0,"#f7f9fc"),c(t,50,174,1.1,!0),n(t,91,118,110),l(t,"Ece Yılmaz",225,165,44,i,600),l(t,"Müşteri · Koru Mimarlık",225,211,32,o,440),h(t,0,259,720,1311,0,"#e8edf5"),l(t,"Bugün",360,344,31,o,510,"center"),h(t,34,393,634,337,43,"white"),h(t,59,429,279,62,12,"#d8e6ff"),l(t,"Geçen hafta",70,476,46,"#134ab7",600),l(t,"baktığımız",348,476,46,i,450),l(t,"koltuktan 12 tane alalım.",70,537,46,i,450),l(t,"Cumaya yetişir mi?",70,598,46,i,450),l(t,"09:41",623,680,30,o,450,"right"),h(t,417,785,267,88,44,"#d6e2f6"),l(t,"Asistanınız",442,838,28,"#2c5080",550);for(let e=0;e<3;e++)h(t,595+22*e,821,13,13,8,["#2255ce","#517de8","#83a7ed"][e]);return s(t),t.canvas}return{stills(e,t,a){d(e),f(t),u(a)},textures(){let e,t,r,c,v,m=f();return{cafe:d(),sales:m,notice:((e=p(1360,680,a)).scale(2,2),h(e,6,6,668,328,55,"#ffffffeb"),n(e,40,44,99),l(e,"Ece Yılmaz",163,86,44,i,620),l(e,"Müşteri · WhatsApp",163,128,31,o,450),l(e,"şimdi",625,82,27,o,500,"right"),l(e,"Geçen hafta baktığımız koltuktan",48,201,40,i,450),l(e,"12 tane alalım. Cumaya yetişir mi?",48,253,40,i,450),h(e,301,300,78,6,3,"#c0c7d1"),e.canvas),backdrop:(t=p(720,1570,a),(r=p(22,48)).drawImage(m,0,0,22,48),t.drawImage(r.canvas,-5,-9,730,1588),h(t,0,0,720,1570,0,"#0c0e15c9"),s(t,!0),t.canvas),badge:((v=(c=p(512,448)).createRadialGradient(256,206,5,256,206,194)).addColorStop(0,"#101115"),v.addColorStop(.39,"#07080b"),v.addColorStop(.428,"#414957"),v.addColorStop(.438,"#e8b386"),v.addColorStop(.446,"#edf4ff"),v.addColorStop(.458,"#76baffaa"),v.addColorStop(.49,"#dce6ff38"),v.addColorStop(.84,"#dce6ff00"),c.fillStyle=v,c.fillRect(0,0,512,448),l(c,"Satış asistanınız",256,368,41,"#fff",500,"center"),c.canvas),chat:u()}}}}var x=e.i(94964),b=e.i(80075),w=e.i(56850);let S=`
attribute vec3 position, normal, surface;
uniform mat4 projectionMatrix, modelViewMatrix;
uniform mat3 normalMatrix;
varying vec3 n, eye, part;
varying vec2 p;
void main(){
  vec4 view=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*view;
  n=normalMatrix*normal;
  eye=-view.xyz;
  part=surface;
  p=position.xy;
}`,k=`
precision highp float;
uniform sampler2D logo;
varying vec3 n, eye, part;
varying vec2 p;
float strip(float d,float k){return exp2(-d*d*k);}
void main(){
  vec3 N=normalize(n), V=normalize(eye), R=reflect(-V,N);
  float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
  float s=R.x-.15*R.y+.1*R.z;
  float soft=strip(s+.48,8.)+.7*strip(R.y+.25*R.x-.62,12.);
  float glint=strip(s+.62,520.)+strip(R.y-.12*R.x-.68,195.);
  float kind=part.z, d=length(part.xy);
  vec3 color;
  if(kind<2.5){
    float panel=1.-step(.5,kind);
    float polish=step(1.5,kind);
    float shade=.77+.13*N.y-.08*N.x+.11*N.z;
    float light=shade+soft*.14+rim*.16+glint*(.11+.35*polish);
    light-=(.17+.19*polish)*strip(s-.47,28.);
    color=vec3(.845,.868,.907)*light;
    if(panel>.5){
      float sweep=strip(p.x-.52*p.y+.61*R.x+.17,3.6);
      color=mix(color,vec3(.87,.889,.925),.5)+.071*sweep+.044*p.y;
      color-=.13*strip(p.y-.33,1850.);
      vec4 mark=texture2D(logo,(p+vec2(0.,.076))/.186+.5);
      color=mix(color,mark.rgb+vec3(.28,.302,.344)+.3*soft+.28*glint,mark.a*.82);
    }else if(polish<.5){
      // Contact shadows travel with the milled rings.
      vec2 q=p+vec2(.003,.009);
      float dist=min(length(vec2(q.x+.229,abs(q.y-.559)-.109)),length(q-vec2(-.038,.559)));
      color-=.25*strip(max(0.,dist-.081),1720.);
    }
    color+=.011*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5);
  }else if(kind<3.5){
    vec2 uv=part.xy;
    color=vec3(.033,.039,.056)+.047*strip(d-.84,260.)+.15*strip(d-.948,1540.);
    vec2 inner=uv+.08*R.xy;
    color+=vec3(.09,.1,.12)*strip(length(inner)-.33,74.);
    color+=vec3(.38,.48,.58)*strip(length(inner-vec2(.1,.17)),175.);
    color+=vec3(.33,.24,.18)*strip(length(inner+vec2(.17,.2)),110.);
    color+=vec3(.122,.132,.15)*strip(uv.y-.42*uv.x+.47+.45*R.x,24.);
    color+=.16*rim+.046*glint;
  }else if(kind<4.5){
    color=vec3(1.,.983,.892)-.14*smoothstep(.66,.94,d)+.04*strip(d-.55,385.);
  }else color=vec3(.09,.104,.13)+.07*soft;
  gl_FragColor=vec4(color,1.);
}`;var M=e.i(45956);let L=2*Math.tan(18*Math.PI/360),A=`
precision highp float;
varying vec4 coat;
varying vec3 n, eye;
uniform sampler2D website, appScreen, backdrop, badge, notice, chat;
uniform float detail, release, notified;
uniform vec2 socket;
void main(){
  vec2 uv=coat.xy;
  vec3 rgb;
  if (coat.z>.5) {
    if(detail>.5) rgb=texture2D(chat,uv).rgb;
    else {
      rgb=texture2D(appScreen,uv).rgb;
      if(notified>0.){
        rgb=mix(rgb,texture2D(backdrop,uv).rgb,notified);
        vec2 b=(uv-socket)*vec2(720./512.,1570./448.)+vec2(.5,1.-206./448.);
        vec4 icon=texture2D(badge,b);
        rgb=mix(rgb,icon.rgb,icon.a*notified);
        float slide=1.-pow(1.-notified,3.);
        float y=.91+(1.-slide)*.24-.016*sin(slide*3.14159);
        vec2 q=(uv-vec2(.5,y))/vec2(.955,.219*mix(.69,1.,notified))+vec2(.5,1.);
        vec4 alertColor=texture2D(notice,q);
        rgb=mix(rgb,alertColor.rgb,alertColor.a*smoothstep(0.,.26,notified));
      }
    }
    if(detail<.5 && release>0.){
      float d=length((uv-socket)*vec2(.4586,1.));
      float rim=d-.046-release*.146;
      vec3 ring=exp(-abs(rim+vec3(.002,0.,-.002))*160.)*sin(3.14159*release);
      rgb=mix(rgb,vec3(.035,.038,.05),release*.84);
      rgb+=ring*.69+vec3(1.,.984,.965)*exp(-d*18.)*release*1.13;
    }
  } else {
    rgb=texture2D(website,uv).rgb;
  }
  vec3 r=reflect(-normalize(eye),normalize(n));
  float band=r.x+.38*uv.x-.24*uv.y-.16;
  float veil=.027*exp2(-band*band*46.)+.017*exp2(-band*band*390.);
  gl_FragColor=vec4(mix(rgb,vec3(.87,.92,1.),veil),1.);
}`;function q(e,t,s){let d,p={alpha:!0,antialias:!0,premultipliedAlpha:!1},h=e.getContext("webgl2",p);if(!h||h.isContextLost())throw Error("WebGL2");let q=new r.f({canvas:e,...p}),z=(0,M.o)(),$=0,E=0,I=0;function C(){return!d&&(d=function(e,t,r,s,d){let p=t.gl,h=e=>new i.f(p,{image:e,anisotropy:4,minFilter:p.LINEAR_MIPMAP_LINEAR,magFilter:p.LINEAR}),M=g(s,d?.8:1).textures(),q=h(v(r,d?.67:1)),z=h(M.cafe),$=h(M.sales),E=h(M.notice),I=h(M.backdrop),C=h(M.badge),P=h(M.chat),R=(0,n.p)(p,q,q,$,1.65,"both",A),{laptop:F,hinge:T,site:J}=R,_=new o.f,D=new a.f(p,{fov:18});F.setParent(_);let U=new o.f;U.setParent(_);let B=new o.f;B.setParent(U),B.position.z=-.05,R.phone.setParent(B),R.phone.position.z=-B.position.z;let N=function(e,t,a){let r=[],o=[],l=[],n=[];function s(e,t,a,i,s,c,d,f,u){for(let p=0;p<=5;p++){let v=r.length/3,h=Math.min(p,4)*Math.PI/8,m=d-u*(1-Math.sin(h)),y=5===p?0:f-u*(1-Math.cos(h));for(let f=0;f<52;f++){let u=Math.floor(f/13),g=(u+f%13/12)*Math.PI/2,x=Math.cos(g),b=Math.sin(g),w=(0===u||3===u?1:-1)*(s/2-d)+x*m,S=(u<2?1:-1)*(c/2-d)+b*m;r.push(t+w,a+S,i+y),o.push(x*Math.sin(h),b*Math.sin(h),Math.cos(h)),l.push(w/d,S/d,e);let k=v+f,M=v+(f+1)%52;p?n.push(k-52,k,M,M,M-52,k-52):f>0&&f<51&&n.push(v,k,M)}}}for(let[e,t]of(s(0,0,0,-.003,.758,1.608,.125,.007,.004),s(1,0,.559,.003,.724,.452,.101,.024,.018),[[-.229,.668],[-.038,.559],[-.229,.45]]))s(2,e,t,.026,.186,.186,.093,.031,.007),s(3,e,t,.056,.163,.163,.0815,.003,.002);s(4,.253,.668,.026,.071,.071,.0355,.003,.002),s(5,.253,.559,.026,.015,.015,.0075,.002,.001),s(5,.253,.45,.026,.068,.068,.034,.003,.002);let c=new x.f(e,{position:{size:3,data:new Float32Array(r)},normal:{size:3,data:new Float32Array(o)},surface:{size:3,data:new Float32Array(l)},index:{data:new Uint16Array(n)}}),d=new i.f(e,{image:a,anisotropy:4,minFilter:e.LINEAR_MIPMAP_LINEAR}),f=new w.f(e,{vertex:S,fragment:k,uniforms:{logo:{value:d}}}),u=new b.f(e,{geometry:c,program:f,frustumCulled:!1});return u.rotation.y=Math.PI,u.position.z=-.0985,u.setParent(t),{mesh:u,dispose(){u.setParent(null),c.remove(),e.deleteTexture(d.texture),f.remove()}}}(p,R.phone,s.mark);J.uniforms={website:{value:q},badge:{value:C},appScreen:{value:z},notice:{value:E},backdrop:{value:I},notified:{value:0},chat:{value:P},detail:{value:0},socket:{value:[m.x,1-m.y]},release:{value:0}};let O=new l.f((m.x-.5)*n.Y,(.5-m.y)*n.U,0),V=new l.f((y.x-.5)*n.Y,(.5-y.y)*n.U,0),W=new l.f,H={x:0,y:0,size:0},Y=e.parentElement.querySelector("[data-floor]"),j=1,G=.36;function K(e,t,a,r){e.position.set((t-.5)*r,(.5-a)*r/j,-r/(j*L))}let X=[q,z,$,E,I,C,P],Q=!1;return{textures:X,drawn:()=>Q,resize(e,t){j=e/t,G=Math.max(.35,Math.min(.44,244/t))},draw(e,a,r,i){if(!function(e,t,a,r,i){let o,l,s,d=(t,a)=>(0,f.J)(e,t,a),p=j<=1.07,v=d(2.67,3.43),h=d(u.n,u.n+.46),y=d(u.n+.17,u.s-.13),g=Math.sin(1.24*t),x=i?.648:p?Math.min(.715,.438/j):Math.min(.345,.507/j);K(F,(i?.546:p?.53:.294)-(1-v)*.076+.008*a-y*(p?.125:.84)-h*(p?.034:.058),(i?.365:p?.59:.514)+(1-v)*.807+.006*g+.007*r+y*(p?.84:-.254)+h*(p?.085:.057),n.X/(x*(1-.14*h))),F.visible=y<1,F.rotation.set(.061+.52*(1-v)+1.43*h+.021*r,-.267-(1-v)*.55+.083*a+.29*h,.033-(1-v)*.162-.16*y),T.rotation.x=.226-.64*(1-v)-1.68*h;let b=u.J[0].at,w=u.J[1].at,S=d(b-1,b-.1),k=d(...u.p),M=Math.sin(k*Math.PI),L=d(w+.21,u.F-.2),A=d(u.F+.16,u.I-.12),q=d(u.I+.24,u.I+.94),E=d(u.I+.58,u.l[0]-.28),I=e>u.l[0],C=d(u.l[0]+.37,u.l[1]-.23),P=d(u.l[1]+.2,u.f-.28),R=d(u.f+.17,u.v-.1);if(i||(Y.style.opacity=String(.66*S*(1-L))),U.visible=I?C>0&&R<1:S>0&&E<1,J.uniforms.detail.value=+!!I,B.rotation.y=2*k*Math.PI,N.mesh.visible=k>.08&&k<.92,J.uniforms.appScreen.value=k<.5?z:$,J.uniforms.notified.value=L,J.uniforms.release.value=q,U.visible){if(I)o=c(p?Math.min((.84-G)*1.98,1.84*j):Math.min(1.055,.93*j),p?Math.min(.777,1.57*j):.86,P),l=(p?.5:.289)-(1-C)*.088-.028*!p*P-R*(p?.088:.69),s=c(p?G:.158,p?.141:.173,P)+o/2+.97*(1-C)-R*(p?1.16:.04),U.rotation.set(-.036+.022*r,.092+.052*a-.47*(1-C)+.19*P-.47*R,-.047-.185*(1-C)+.09*P+.16*R);else{let e=M*M,t=(p?Math.min(.52,1.2*j):.716)*(1+(p?.125:.04)*e+.077*L),i=p?.5-.075*Math.sin(2*k*Math.PI):c(.283,.717,k);o=c(t,p?Math.min(1.16,1.83*j):Math.min(1.43,.915*j),A)*(1-.28*q-.13*E),l=c(c(i,p?.5:.276,L),p?.5:.27,A)+(1-S)*(p?.285:.485)+.009*a+.08*!p*q-.145*E,s=c((p?.634:.519)+L*(p?-.011:.009),(p?.574:.445)+.3*o,A)+((1-S)*1.11+.007*r+.005*g+1.22*E-.28*q)+(p?-.086:.016)*e,U.rotation.set(-.09+.44*(1-S)+.091*A+.13*q+.029*r+.18*M,.24-.53*k+.057*a+.55*L+1.08*(1-S)-.206*A-.37*q,-.095+.175*k-.14*L+.046*A+.22*E-.34*(1-S)+.075*M);let d=c(m.y,.413,A);J.uniforms.socket.value[1]=1-d,O.y=(.5-d)*n.U}K(U,l,s,n.U*j/o),i||I||(Y.style.width=Math.min(75,.62*o/j*100)+"%",Y.style.left=100*l+"%",Y.style.top=(s+.57*o)*100+"%")}}(e??3.5,a,r,i,null===e),!F.visible&&!U.visible)return void t.gl.clear(p.COLOR_BUFFER_BIT|p.DEPTH_BUFFER_BIT);let o=-F.position.z,l=-U.position.z;if(D.perspective({aspect:j,near:Math.max(.2,Math.min(F.visible?o-3.5:1/0,U.visible?l-1.1:1/0)),far:Math.max(F.visible?o+3.5:0,U.visible?l+1.1:0,10)}),Q=!0,t.render({scene:_,camera:D}),U.visible)return W.copy(null!==e&&e>u.l[0]?V:O).applyMatrix4(R.phone.worldMatrix),H.x=.5+W.x/(-W.z*L*j),H.y=.5-W.y/(-W.z*L),H.size=n.U*U.scale.x*.096/(-W.z*L),H},dispose(){for(let e of(N.dispose(),R.dispose(),X))p.deleteTexture(e.texture),e.image instanceof HTMLCanvasElement&&(e.image.width=e.image.height=1);Y.removeAttribute("style")}}}(e,q,t,s,z),$&&E&&d.resize($,E)),d}return z||C(),{renderer:q,async prepare(){let e=I;if(!z||d||(await (0,M.r)(),e!==I||d||h.isContextLost()))return;let t=C();for(let a of t.textures){if(await (0,M.r)(),e!==I||t.drawn()||h.isContextLost())return;a.update()}},resize(t,a){if(t===$&&a===E)return;let r=!$;$=t,E=a,(!z||r||t!==q.width||Math.abs(a-q.height)>.22*q.height)&&(q.dpr=Math.min((0,M.t)(2),Math.max(1.25,window.devicePixelRatio||1),Math.sqrt(26e5/t/a)),q.setSize(t,a),z&&(e.style.width=e.style.height="100%")),d?.resize(t,a)},draw:(e,t,a,r)=>C().draw(e,t,a,r),dispose(){I++,d?.dispose(),d=void 0,h.useProgram(null),q.state.uniformLocations.clear(),q.state.currentProgram=null,q.state.boundBuffer=null,z&&($=E=0,q.state.viewport.width=null,e.width=e.height=1)}}}function z(e,t){let a=e.querySelectorAll("path"),r=e.querySelector("circle");return(i,o,l,n,s)=>{if(e.style.opacity=String(l>0?n:0),!l||!n)return;let c=o.x-i.x,d=o.y-i.y,f=s?.19*d:-.18*c,u=s?{x:i.x+f,y:i.y+.24*d}:{x:i.x+.4*c,y:i.y+f},p=s?{x:o.x-f,y:o.y-.38*d}:{x:o.x-.44*c,y:o.y-.48*f},v=Math.min(Math.max(d,0),.86*o.x),h=s&&0===t?`M${i.x} ${i.y} c ${.3*d} ${-(.24*d)} ${.96*v} ${-(.21*d)} ${.96*v} ${.28*d} S ${o.x} ${o.y-.22*d} ${o.x} ${o.y}`:"M"+i.x+" "+i.y+" C"+u.x+" "+u.y+" "+p.x+" "+p.y+" "+o.x+" "+o.y;for(let e of a)e.setAttribute("d",h),e.style.strokeDashoffset=String(1-l);r.setAttribute("cx",String(i.x)),r.setAttribute("cy",String(i.y))}}function $(e,t,a=0){let r=e/t,i=3.76*(r<1.07?Math.min(.045,.09*r):Math.min(.063,.0305*r));return i+(3.82*Math.min(.052,.088*r)-i)*a}let E=`#version 300 es
precision highp float;
in vec3 pos;
in vec3 normal;
in vec3 tangent;
in vec2 st;
in vec3 lens;
uniform vec2 tilt;
in float occlusion;
in float skirt;
uniform vec4 framing;
out vec4 color;
// A wide studio window, a second image through the back wall and a rim.
// All distances are in reflection space. Filter narrow caustics as the
// sculpture shrinks from a close-up to the assistant on the laptop.
float band(float d, float radius) {
  float width=radius+.42*fwidth(d);
  return radius/width * exp2(-1.6*d*d/(width*width));
}
vec3 splitLight(float d, float width, float split) {
  float pixel=fwidth(d);
  float spread=width+.42*pixel;
  vec3 q=(d+vec3(-split,0.,split))/spread;
  vec3 spectrum=exp2(-1.5*q*q);
  // Adjacent wavelengths overlap in the glass. Keep the fringe local to
  // bright edges instead of tinting the body, even at a grazing angle.
  vec3 warm=vec3(.9,.18,.04)*spectrum.r;
  vec3 cool=vec3(.03,.26,.9)*spectrum.b;
  return (width/spread)*(warm+cool+vec3(.07,.56,.06)*spectrum.g);
}
void main(){
  float t=framing.z;
  vec3 T=normalize(tangent);
  vec3 eye=normalize(vec3(pos.xy,pos.z-1.78));
  vec3 N=normalize(normal);
  // Low-frequency undulations keep the surface polished through the turn.
  float bend=.029*cos(3.*st.y+4.*st.x+t*.34)+.016*sin(st.y*5.-st.x*3.+.44*t);
  vec2 uv=lens.xy;
  float glass=smoothstep(.42,.99,lens.z);
  vec2 slope=vec2(.105*sin(4.*uv.y+t*.74)+.052*cos(5.*uv.x-t*.89),
                  .084*cos(3.*uv.x+uv.y*2.-t*.61)+.059*sin(5.*uv.y+t*.72));
  slope+=vec2(.13,-.1)*tilt;
  vec3 n=normalize(N+mix(cross(T,N)*bend,vec3(slope,0.),glass));
  n=faceforward(n,eye,n);
  vec3 r=reflect(eye,n);
  float facing=clamp(-dot(n,eye),0.,1.);
  float edge=1.-facing;
  float fresnel=edge*edge*edge;

  float drift=.055*sin(.47*t+2.1*pos.x);
  float windowLight=r.y+.47*r.x-.19*r.z+.20*pos.x+drift;
  float side=r.x-.26*r.y+.19*r.z;
  vec3 ice=vec3(.66,.82,1.);
  vec3 pearl=vec3(.99,.975,.95);
  vec3 col=vec3(.018,.021,.03)+vec3(.046,.05,.063)*(.5+.5*r.z);
  float key=windowLight-.62;
  float pane=smoothstep(-.28,-.10,key)*(1.-smoothstep(.04,.34,key));
  float flag=smoothstep(-.83,-.11,r.x+.5*r.z);
  if(glass<1.){
    // Approximate the opposite surface of the local glass tube. A single
    // internal bounce gives a drifting, reversed image of the light source.
    vec3 ray=refract(eye,n,.655);
    vec3 across=ray-T*dot(ray,T);
    vec3 back=reflect(n,normalize(across));
    vec3 bounce=reflect(ray,back);
    float inner=bounce.x+.49*bounce.y+.17*bounce.z-drift;
    col+=pearl*(.86*pane*(.33+.67*flag)+.13*band(key,.38));
    col+=ice*(.25*band(key+.175,.076)*flag+.16*band(side-.86,.28));
    col+=pearl*(.67*band(side+.77,.054)+.18*band(side+.78,.145));
    col+=vec3(.8,.87,.96)*.25*band(windowLight+.88,.155);

    float line=inner-.37+.17*pos.y;
    float caustic=.34+.66*smoothstep(.08,.7,abs(bounce.z));
    col+=splitLight(line,.036,.017)*.87*caustic;
    col+=splitLight(line+.081,.018,.009)*.25*caustic;
    col+=splitLight(windowLight+.58,.031,-.014)*.62;
    col+=pearl*band(inner+.61,.127)*(.18+.27*edge);
    col+=pearl*band(inner-.52,.098)*.31*caustic;
    col*=occlusion*(.54+.45*smoothstep(.11,.58,col.g));
    col+=ice*fresnel*(.39+.33*band(side,.65));
    col+=splitLight(facing-.19,.061,.021)*.33;
  }
  // The inner light travels under a dark, continuous glass skin.
  if(glass>0.){
    float x=uv.x;
    float y=uv.y+.11*tilt.y;
    float span=1.-smoothstep(.5,.99,length(uv));
    float signal=.165*sin(4.3*x-t*1.37)+.05*sin(8.1*x+t*1.55);
    float d=y-signal*(1.-x*x)-.1*x;
    float width=.011+.012*(.5+.5*cos(4.*x-t));
    float focus=.4+.6*band(x-.53*sin(t*.86),.53);
    float rimLight=side+.83;
    vec3 shell=vec3(.012,.016,.023)+vec3(.028,.031,.043)*(.5+.5*r.y);
    shell+=pearl*(.63*pane*(.19+.81*flag)+.23*band(rimLight,.086)+.07*band(side+.54,.31));
    shell+=ice*(.22*band(windowLight+.82,.17)+.19*band(key+.13,.13));
    shell+=splitLight(rimLight,.025,.013)*.5+splitLight(key+.18,.034,.021)*.62;
    shell+=pearl*band(windowLight+.9,.046)*.23*max(0.,-x);
    shell+=ice*(.67*fresnel+.16*band(facing-.15,.067));
    shell+=splitLight(facing-.25,.044,.02)*.39;
    shell*=1.-.42*span*band(d,.2);
    vec3 glow=mix(vec3(.36,.63,1.),vec3(1.,.74,.5),smoothstep(-.36,.65,x));
    vec3 light=glow*(.36*band(d,.14)+.25*band(d,.055))+pearl*band(d,width);
    light+=splitLight(d-.034,.021,.014)*.44+ice*.18*band(y+signal*.65+.075,.028);
    col=mix(col,shell+light*span*focus,glass);
  }
  // Continue the dark glass underneath the wave to the viewport edge.
  if(skirt>=0.) col=mix(vec3(.026,.027,.038),vec3(.009,.010,.016),skirt);
  color=vec4(col,1.);
}`;var I=e.i(16831),C=e.i(53604),P=e.i(43899);let R=`
attribute vec2 uv, position;
varying vec2 vUv;
void main(){
  vUv=uv;
  gl_Position=vec4(position,0.,1.);
}`,F=`
precision highp float;
uniform sampler2D film, flow;
uniform vec2 cover;
uniform vec4 frame; // aspect, physical pixel, radius and progress
uniform vec2 rail[13];
uniform float tip;
varying vec2 vUv;

float light(float x, float w) {
  float d=x/w;
  return exp2(-d*d);
}
float readLight(vec2 uv) {
  return texture2D(film,uv).g;
}
vec3 glass(vec2 uv,vec2 split) {
  float a=readLight(uv-split);
  float b=readLight(uv);
  float c=readLight(uv+split);
  // Softbox reflections split into a blue and a fine amber rim.
  vec3 rays=vec3(mix(b,a,.82),b*.57+a*.21+c*.22,mix(b,c,.92));
  vec3 base=vec3(.017,.019,.026)+rays*rays*vec3(.98,1.02,1.08);
  float ridge=smoothstep(.035,.29,abs(c-a));
  float hot=light((a+2.*b+c)*.25-.52,.16);
  return base+(.23+.14*hot)*rays+(.09+.16*hot)*ridge*vec3(.82,.9,1.);
}
void main(){
  vec2 uv=vUv;
  vec2 pos=vec2(uv.x,1.-uv.y);
  float aspect=frame.x;
  float t=frame.w;
  vec2 scale=vec2(aspect,1.);
  vec2 p=pos*scale;
  vec3 wake=texture2D(flow,uv).rgb;
  vec2 push=wake.xy*wake.z;
  float energy=min(1.,length(push));
  float r=frame.z, aa=frame.y;
  float distanceToRim=r;
  vec2 normal=vec2(0.);
  float rim=0.;

  if(t>0.){
    // Wrap a lens around the first section of the actual SVG stroke.
    // As the sheet contracts the curvature relaxes into the exact SVG tip.
    float bend=4.*t*(1.-t);
    p.x+=bend*(.082*sin(5.4*p.y+.72)-.11*(p.y-.5)-.067);
    p.y+=bend*(.18*sin(p.x*3.6)-.046)*min(1.,aspect);
    if(p.x>rail[12].x+r+aa)discard;
    vec2 delta=p-rail[0];
    for(int i=0;i<12;++i){
      if(float(i)>=tip)break;
      vec2 axis=rail[i+1]-rail[i];
      vec2 q=p-rail[i];
      float u=clamp(dot(q,axis)/dot(axis,axis),0.,clamp(tip-float(i),0.,1.));
      vec2 v=q-u*axis;
      if(dot(v,v)<dot(delta,delta))delta=v;
    }
    float d=length(delta);
    distanceToRim=r-d;
    if(distanceToRim < -aa)discard;
    normal=delta/max(d,.001);
    normal.y*=-1.;
    rim=clamp(d/r,0.,1.);
  }

  vec2 ray=(uv-.5)*cover;
  ray-=push*.076*cover/scale;
  ray=ray*(1.-.18*t)+vec2(.5,.5);
  ray.x+=.033*(1.-smoothstep(.52,1.07,aspect));
  float fresnel=pow(rim,5.);
  ray-=normal*min(.11,r*.55)*fresnel*cover/scale;
  vec2 scatter=(vec2(.83,.55)*(.0043+energy*.0023)+normal*.004*fresnel)*cover/scale;
  vec3 color=glass(ray,scatter);
  // A secondary internal reflection behind the polished outer skin.
  float echo=readLight(ray+vec2(.013,-.009));
  color+=vec3(.74,.82,.95)*light(echo-.46,.128)*.135;
  color+=vec3(.68,.78,.92)*energy*(.065+.11*echo);

  // Reserve quiet black glass under the changing headline.
  float left=1.-smoothstep(.43,.74,pos.x);
  float text=left*(1.-smoothstep(.18,.48,abs(pos.y-.48)));
  if(aspect<1.07)text=(1.-smoothstep(.15,.33,abs(pos.y-.49)))*(1.-.52*smoothstep(.72,1.,pos.x));
  color*=1.-(.82*text+.12*left)*(1.-smoothstep(.0,.46,t));
  color+=vec3(.013,.015,.019);

  if(t>0.){
    float side=dot(normal,vec2(.71,-.7));
    float sheen=.24+.76*side*side;
    float k=distanceToRim/max(aa*1.4,min(.008,r*.08));
    vec3 edge=vec3(light(k-.95,.65),light(k-1.32,.7),light(k-1.69,.82));
    vec3 band=vec3(.76,.83,.91)*light(rim-.845,.058)*sheen;
    color=mix(color,vec3(.035,.039,.052),.75*smoothstep(.61,.91,t));
    color+=band;
    // Keep the edge legible even where a bright fold meets the pale page.
    color*=1.-.76*light(k-.4,1.85);
    color+=(.9*edge+.085*fresnel)*sheen;
    // The narrowing glass takes on the first blue of the SVG stroke.
    color=mix(color,vec3(.412,.516,1.),smoothstep(.77,.995,t));
  }
  gl_FragColor=vec4(color,smoothstep(-aa,aa,distanceToRim));
}`,T=(e,t,a)=>e+(t-e)*a,J=(e,t)=>2.25*t*$(e,t,1);function _(e,t,a=t){let r=t?"inherit":"hidden";e.style.visibility!==r&&(e.style.visibility=r),e.inert===a&&(e.inert=!a)}function D(e,t,a){e.style.opacity=String(t),e.style.transform="translate3d(0,"+a+"px,0)",_(e,t>.001,t>.4)}e.s(["mount",0,function(e){let a,r,o=e.querySelector("[data-screen]"),l=e.querySelector("[data-start]"),n=e.querySelector("[data-material]"),s=e.querySelector("[data-lead]"),c=e.querySelector("[data-index]"),d=e.querySelector("[data-intro]"),p=e.querySelector("[data-device]"),h=e.querySelector("[data-announce]"),m=e.querySelector("[data-mobile]"),y=e.querySelector("[data-close-up]"),x=[...p.querySelectorAll("[data-app]")],S=e.querySelector("[data-ai]"),k=e.querySelector("[data-pool]"),L=e.querySelector("[data-set]"),A=[...S.querySelectorAll("[data-shot-ai]")].map(e=>({node:e,lines:[...e.querySelectorAll("[data-lift]")]})),U=e.querySelector("[data-gl]"),B=e.querySelector("[data-project]"),N=Object.fromEntries([...p.querySelectorAll("[data-source]")].map(e=>[e.dataset.source,e])),O=new Float32Array([1,0,0,0,1,0,0,0,1]),V=e.querySelector("[data-liquid]"),W=matchMedia(f._),H=matchMedia(u.r),Y=[...e.querySelectorAll("[data-jump]")].map(t=>{let a;return{el:t,id:t.dataset.jump,chapter:(a="#"+t.dataset.jump,e.querySelector(a))}}),j,G=!0,K=!1,X=!1;function Q(){a&&(a.dispose(),a=void 0,X=!1,delete k.dataset.ready)}function Z(){if(!X){X=!0;try{a=function(e){let t,a=e.getContext("webgl2",{alpha:!0,antialias:!0,depth:!0});if(!a||a.isContextLost())throw Error("WebGL2 unavailable");let r=(0,M.o)(),i=r?256:384,o=r?48:72;r&&a.getExtension("KHR_parallel_shader_compile");let l=a.createProgram();for(let[e,t]of[[a.VERTEX_SHADER,`#version 300 es
precision highp float;
uniform vec4 framing; // aspect, portrait, clock, cue
uniform vec2 tilt;
uniform float gather, track, dropRadius;
uniform mat3 glide;
out vec3 pos;
out vec3 normal;
out vec3 tangent;
out vec2 st;
out vec3 lens;
out float occlusion;
out float skirt;
const float tau=6.28318530718;
mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float time,aspect,mobile,a,b,c,open;
vec3 spine(float u) {
  // Keep the ends travelling outwards until they are beyond the frame.
  // Only then let them meet above it for the subsequent orbit.
  float close=smoothstep(.62,1.,a);
  float arc=u*mix(.42,1.,close);
  vec3 wave=vec3((1.14*aspect+.1)*sin(arc),.43-.855*cos(arc),-.035);
  // Keep the conversation clear inside the lower fold on narrow screens.
  wave.y-=mobile*.049+track*.092;
  wave.y+=.038*sin(u)+smoothstep(.42,.92,a)*(.032*sin(6.*u+time*.67)+.013*cos(10.*u-time*.64));
  wave.z+=.074*cos(u*4.+time*.53);
  wave.y+=.016*tilt.y;
  if(a<1.){
    float x=sin(u*.5);
    float signal=.066*sin(3.7*x-1.37*time)+.087*x;
    wave.y=mix(signal,wave.y,smoothstep(.34,.9,a));
    wave.z*=smoothstep(.4,.85,a);
    return wave;
  }
  float fit=min(.303,aspect*.384);
  vec3 orbit=vec3(1.05*sin(u),-.82*cos(u),.37*sin(2.*u+.5*time))*fit;
  orbit*=1.+.063*cos(3.*u+time*.56);
  orbit.xy=rotate(.43+.19*sin(.58*time)+tilt.x*.18)*orbit.xy;
  orbit.y+=.032;
  vec3 sweep=vec3(.59*aspect*sin(u),-.74*cos(u),.16*sin(2.*u));
  sweep.x+=.068*aspect*cos(3.*u+.57*time)+tilt.x*.017;
  sweep.y+=.17*sin(3.*u-time*.69);
  sweep.x+=.16*sweep.y*aspect;
  sweep.xy=rotate(.12+.08*cos(.38*time))*sweep.xy;
  sweep.x*=1.+mobile*.17;
  sweep.x+=mobile*.13*sweep.y;
  vec3 circle=vec3(.59*aspect*sin(u),-.62*cos(u),0.);
  sweep=mix(sweep,circle,smoothstep(.0,.59,gather));
  vec3 p=mix(mix(wave,orbit,b),sweep,c);
  p.xy=rotate(.5*open-.64*gather)*p.xy*(1.+.46*open);
  return p;
}
void main(){
  aspect=framing.x;mobile=framing.y;time=framing.z;
  float cue=framing.w;
  a=clamp(cue,0.,1.);b=clamp(cue-1.,0.,1.);c=clamp(cue-2.,0.,1.);
  open=sin(3.141593*max(cue,0.));
  open*=open;
  float u=(float(gl_VertexID/2)/${i}.-.5)*tau;
  float v=(float(gl_InstanceID)+float(gl_VertexID%2))*tau/${o}.;
  vec3 p=spine(u);
  vec3 t=normalize(spine(u+.002)-spine(u-.002));
  vec3 side=normalize(cross(vec3(0.,0.,1.),t));
  vec3 front=cross(t,side);
  float twist=.67*sin(3.*u+time*.62)+.42*cos(time*.35-2.*u)+open*1.4;
  twist*=smoothstep(.34,.88,a)*(1.-smoothstep(.0,.48,gather));
  vec3 right=side*cos(twist)+front*sin(twist);
  vec3 forward=cross(t,right);
  float radius=mix(.076,.058,mobile);
  radius=mix(radius,min(.05,aspect*.071),b);
  radius=mix(radius,min(.15,aspect*.19),c);
  radius*=1.+.12*cos(4.*u-time*.76);
  // Keep both ends sealed while they are in view.
  radius*=mix(max(0.,cos(.5*u)),1.,smoothstep(.43,.68,a));
  float narrow=.32+.24*b-.19*c;
  vec3 ribbon=p+radius*(right*cos(v)+forward*sin(v)*narrow);
  vec3 ribbonNormal=normalize(right*cos(v)+forward*sin(v)/narrow);

  // The phone starts with a closed lens. Its poles travel left and right,
  // stretching the illuminated equator directly into the message wave.
  float stretch=smoothstep(.09,.88,a);
  float seal=smoothstep(.09,.86,gather);
  vec3 sphere=vec3(sin(.5*u),cos(.5*u)*cos(v),cos(.5*u)*sin(v));
  vec3 axis=vec3(1.,0.,0.);
  float wall=1.;
  if(gather>0.){
    // The offer surrounds the screen. Sweep the rim inwards and meet at
    // the poles before the drop lands. Four strips close the inside wall.
    float cap=tau*4./${o}.;
    float angle=clamp((v-cap)/(tau-2.*cap),0.,1.)*.5*tau;
    sphere=vec3(sin(u)*sin(angle),-cos(u)*sin(angle),cos(angle));
    axis=vec3(cos(u),sin(u),0.);
    wall=smoothstep(0.,cap,min(v,tau-v));
  }
  vec2 xy=sphere.xy;
  vec2 dir=vec2(cos(.52*time),sin(.52*time));
  float phase=dot(xy,dir);
  float pulse=.051*(2.*phase*phase-dot(xy,xy))+.014*sin(time*1.52);
  pulse+=.09*dot(xy,vec2(.6,-.8))*xy.x*xy.y;
  vec3 drop=vec3(xy*(1.+pulse),.84*sphere.z*wall);
  vec3 surface=normalize(vec3(xy,sphere.z*1.19));
  vec3 center=vec3(0.,mix(.025,.16,mobile)*(1.-gather),0.);
  float sealed=1.-stretch+seal;
  pos=mix(ribbon,center+dropRadius*drop,sealed);
  normal=mix(ribbonNormal,surface,sealed);
  tangent=mix(t,axis,sealed);
  occlusion=clamp(.73+p.z*1.84, .19,1.);
  st=vec2(u,v);
  lens=vec3(xy,sealed);
  float depth=1.-pos.z*.56;
  vec3 projected=glide*vec3(2.*pos.x/aspect,2.*pos.y,depth);
  gl_Position=vec4(projected.xy,-pos.z,depth);
  skirt=-1.;
  // One more triangle strip follows the very same spine, tilt and camera.
  // Its upper edge is concealed inside the ribbon. Retract before the orbit.
  if(gl_InstanceID==${o}){
    float cover=smoothstep(.86,.985,cue)*(1.-smoothstep(1.005,1.14,cue));
    // Only the lower half of the closed loop borders the message.
    vec3 lower=spine(clamp(u,-.25*tau,.25*tau));
    float w=1.-lower.z*.56;
    vec2 edge=(glide*vec3(2.*lower.x/aspect,2.*lower.y,w)).xy/w;
    skirt=float(gl_VertexID%2);
    gl_Position=vec4(edge.x,mix(edge.y,-1.01,skirt*cover),.98,1.);
  }
}`],[a.FRAGMENT_SHADER,E]]){let r=a.createShader(e);a.shaderSource(r,t),a.compileShader(r),a.attachShader(l,r),a.deleteShader(r)}a.linkProgram(l),r&&a.flush();let n=new Float32Array([1,0,0,0,1,0,0,0,1]),s=0,c=0;return{draw(r,d,f,u,p,v,h=0,m=n,y=0){if(!p||!v||a.isContextLost())return!1;let{framing:g,track:x,radius:b,tilt:w,gather:S,glide:k}=t??=(()=>{if(!a.getProgramParameter(l,a.LINK_STATUS))throw Error("Filament program unavailable");return{framing:a.getUniformLocation(l,"framing"),track:a.getUniformLocation(l,"track"),radius:a.getUniformLocation(l,"dropRadius"),tilt:a.getUniformLocation(l,"tilt"),gather:a.getUniformLocation(l,"gather"),glide:a.getUniformLocation(l,"glide")}})();if(p!==s||v!==c){s=p,c=v;let t=Math.min((0,M.t)(2),devicePixelRatio,Math.sqrt(21e5/p/v));e.width=Math.round(p*t),e.height=Math.round(v*t),a.viewport(0,0,e.width,e.height)}return a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),a.useProgram(l),a.enable(a.DEPTH_TEST),a.uniform4f(g,p/v,+(p/v<1.07),d,r),a.uniform2f(w,f,u),a.uniform1f(S,h),a.uniform1f(b,$(p,v,h)),a.uniform1f(x,y),a.uniformMatrix3fv(k,!1,m),a.drawArraysInstanced(a.TRIANGLE_STRIP,0,(i+1)*2,o+(r>.86&&r<1.14?1:0)),!0},dispose(){a.useProgram(null),a.deleteProgram(l),r&&(e.width=e.height=1)}}}(V)}catch{delete k.dataset.ready}}}let ee=t=>{let a;return a='[data-still="'+t+'"]',e.querySelector(a)},et=!1;function ea(){let e=ee("web"),t=(0,M.o)();et=!0,delete e.dataset.rendered;try{v(B,t?.67:1,e),g(N,t?.8:1).stills(ee("cafe"),ee("sales"),ee("phone"))}catch{return}if(W.matches&&!K){let t;try{if((t=q(U,B,N)).resize(1100,800),t.draw(null,0,0,0),t.renderer.gl.isContextLost())return;e.width=U.width,e.height=U.height,e.getContext("2d").drawImage(U,0,0),e.dataset.rendered=""}catch{}finally{t?.dispose()}}}function er(){G&&!K&&(K=!0,j?.(),j=void 0,ea())}let ei=()=>{let v=W.matches?"stills":H.matches?"bridge":"film";if(G&&!K&&r!==v)if(r=v,j?.(),j=void 0,W.matches)ea();else try{!function(){let r;if(et){for(let e of p.querySelectorAll("[data-still]"))e.width=e.height=1;et=!1}let v=q(U,B,N),g=(0,M.o)(),E=function(e,t){let a=e.querySelector("[data-track]"),[r,i]=e.querySelectorAll("[data-ask] span"),o=e.querySelector("[data-feature]"),[l,n]=o.querySelectorAll("span"),s=t.querySelector("h2"),c=s.querySelector("span"),[d,p]=e.querySelectorAll("[data-track] > svg > path"),v=Array(26),h={rail:v,radius:0,end:0},m=0,y=0,g=!1,x=0,b=0,w=0,S=0,k=1,M=0;return{draw:function(e){let t=(t,a)=>(0,f.J)(e,t,a),s=t(1.26,2.53),c=t(2.67,3.43),v=t(u.n+.04,u.s-.22),w=s+c*M+.38*v;a.style.transform=`translate3d(0,${-w*y}px,0)`;let S=t(.53,.93),k=t(g?.68:.61,1.08);r.style.opacity=String(S),i.style.opacity=String(k),r.style.transform=`translate3d(${m*((g?-.07:-.13)*(1-S)+.084*s)}px,${-(.137*y)*(1-S)}px,0)`,i.style.transform=`translate3d(${m*(.074*(1-k)-.043*s)}px,${y*(g?-.035:.132)*(1-k)}px,0)`;let L=1-t(2.55,3.41);o.style.opacity=String(1-t(u.n+.02,u.n+.26)),o.style.transform=`translate3d(${g?0:-(.108*m)*L}px,0,0) scale(${1+.338*!g*L})`,l.style.transform=`translate3d(${m*(.069*(1-t(1.82,2.48))+(g?0:.052*L))}px,0,0)`,n.style.transform=`translate3d(${-(.09*m)*(1-t(1.95,2.62))}px,0,0)`,n.style.opacity=e<u.n?"1":"0";let A=g?.245:.3,q=A*t(.28,1.535)+(.66-A)*t(1.32,g?2.88:3.15)+.34*t(2.55,3.18);h.end=Math.min(12,12*q/.18),d.style.opacity=String(t(.77,.805)),d.style.strokeDashoffset=String((1-q)*x),p.style.visibility=e>3.18?"inherit":"hidden",p.style.strokeDashoffset=String((1-t(3.18,3.95))*b)},handoff:function(e,t){let a=1-(0,f.J)(e,u.n+.04,u.s-.1),r=(0,f.J)(e,u.n+.16,u.s-.24),i=1+(k-1)*a+.18*t;s.style.transform=`translate3d(${w*a}px,${S*a}px,0) scale(${i})`,c.style.opacity=String(r),c.style.transform=`translate3d(0,${(1-r)*.19}em,0) scale(${.78+.22*r})`},resize:function(e,t){M=(g=(m=e)/(y=t)<=1.07)?.125:.12;let a=getComputedStyle(o);w=parseFloat(a.left)+(g?n.offsetWidth/2:0)-m/2,S=parseFloat(a.top)-(1.5+M)*y,k=parseFloat(a.fontSize)/parseFloat(getComputedStyle(s).fontSize);let r=(e,t)=>`${m*e} ${y*t}`,i=g?r(.046,1.685):r(.033,1.77),l=.576+.086*(0,f.J)(m/y,.48,.83),c=g?`M${r(-.07,l)} C${r(.17,.78)} ${r(1.01,.82)} ${r(.955,1.502)}
        C${r(.92,1.936)} ${r(.046,2.02)} ${i}`:`M${r(-.06,.315)} C${r(.216,.413)} ${r(.053,1.127)} ${r(.297,1.557)}
        C${r(.625,2.111)} ${r(.033,2.118)} ${i}`,u=g?`C${r(.046,1.492)} ${r(.566,1.56)} ${r(1.11,1.98)}`:`C${r(.033,1.242)} ${r(.45,1.464)} ${r(.82,2.57)}`;d.setAttribute("d",c),p.setAttribute("d",`M${i} ${u}`),x=d.getTotalLength(),b=p.getTotalLength(),d.style.strokeDasharray=String(x),p.style.strokeDasharray=String(b),h.radius=parseFloat(getComputedStyle(d).strokeWidth)/(2*y);for(let e=0;e<=12;e++){let t=d.getPointAtLength(.18*x*e/12);v[2*e]=t.x/y,v[2*e+1]=t.y/y}},dispose:function(){for(let e of[a,r,i,o,l,n,s,c,d,p])e.removeAttribute("style")},lens:h}}(c,h),W=function(e){let t=e.querySelector("[data-trace]"),a=t.querySelector("[data-record]"),r=t.querySelector("[data-result]"),[i,o]=t.querySelectorAll("[data-voiceover]"),l=t.querySelector("[data-haze]"),[n,s]=Array.from(t.querySelectorAll("g"),z),c=[0,0,0,0],d=()=>{c=[a.offsetWidth,a.offsetHeight,r.offsetWidth,r.offsetHeight]},p=new ResizeObserver(d);return p.observe(a),p.observe(r),d(),{draw:function(e,d,p,v){let h=(t,a)=>(0,f.J)(e,t,a),m=h(u.l[1]+.24,u.f-.18),y=h(u.f+.32,u.v-.13),g=h(u.f+.14,u.v-.2),x=h(u.v+.22,u.v+.72),b=m>0&&x<1,w=b?"inherit":"hidden";if(t.style.visibility!==w&&(t.style.visibility=w,t.inert=!b),!b)return;let S=d/p<1.07,[k,M,L,A]=c,q=Math.sin(g*Math.PI),z=(0,f.J)(m,.34,.93),$=(.84+.16*z+.12*q+.33*x)*(S?1-.135*g:1),E=d*(S?.5:.703-.439*g),I=p*(S?.641-.358*g:.432-.026*q),C=d*(S?.5:.718+.16*(1-y)),P=p*(S?.597+.11*(1-y):.423);t.style.opacity=String(1-x),l.style.opacity=String(m*(1-(0,f.J)(g,.56,1))),a.style.opacity=String(z),a.style.transform=`translate3d(${E}px,${I}px,0) rotateY(${-((1-z)*41)+18*q}deg) scale(${$})`;let R=(0,f.J)(y,.34,.99),F=.78+.22*R+.36*x;r.style.opacity=String(R),r.style.transform=`translate3d(${C}px,${P}px,0) rotateX(${25*(1-R)}deg) scale(${F})`,v?n({x:d*v.x,y:p*v.y},S?{x:E,y:I-M*$*.54}:{x:E-k*$*.5,y:I},(0,f.J)(m,0,.79),1-(0,f.J)(g,0,.58),S):n({x:0,y:0},{x:0,y:0},0,0,S),s(S?{x:E,y:I+M*$*.5}:{x:E+k*$*.5,y:I+M*$*.28},S?{x:C,y:P-A*F*.53}:{x:C-L*F*.5,y:P},(0,f.J)(y,.23,.91),(0,f.J)(y,.2,.5),S);let T=(0,f.J)(z,.5,1)*(1-(0,f.J)(g,0,.38));i.style.opacity=String(T),i.style.transform="translateY("+(1-T)*22+"px)",o.style.opacity=String(R),o.style.transform="translateY("+(1-R)*22+"px)"},dispose(){for(let e of(p.disconnect(),t.removeAttribute("style"),t.inert=!1,[a,r,i,o,l]))e.removeAttribute("style")}}}(S),ee=new Audio;ee.preload="none",ee.volume=.27,ee.src="site/new-message.mp3";let ea=l.querySelector("[data-metal]"),ei=!1;e.dataset.running="";let eo=H.matches?function(e,t){let a,r=e.parentElement.querySelector("[data-software]"),i=r.querySelector("[data-studio]"),o=r.querySelector("[data-eye]"),l=r.querySelector("[data-veil]"),n=r.querySelector("[data-glass]"),s=r.querySelector("[data-light]"),c=r.querySelector("[data-pulse]"),d=r.querySelector("[data-identity]"),p=r.querySelector("[data-screen]"),v=r.querySelector("[data-badge]"),h=r.querySelector("[data-holder]"),m=Array.from(h.querySelectorAll("i")),y=v.querySelector("canvas"),g=y.getContext("2d"),x=Array.from(r.querySelectorAll("h2 span")),b=t.parentElement,w=u.P+u.B,S=new Float32Array([1,0,0,0,1,0,0,0,1]),k=S.slice();r.style.setProperty("--arrival",100*u.B+"svh"),e.style.setProperty("--extra",(w-u.G)*100+"svh"),e.dataset.bridge="";let L=-1,A=(0,M.o)()?.52:.855,q=!1;function z(){for(let a of(k.set(S),e.removeAttribute("data-crossing"),e.removeAttribute("data-docked"),r.removeAttribute("data-flight"),r.dataset.tone="day",[i,o,l,n,s,c,d,h,b,t,...x]))a.removeAttribute("style")}let $=0,E=0;return{duration:w,matrix:k,update:function(t,y,g){let w=(t-u.P)/u.B;if((w<=.3||w>=.855||y!==$||g!==E)&&(a=void 0),(w<.52||y!==$||g!==E)&&(q=!1),$=y,E=g,w<=0||w>=.98){let t=w>=.98?1:-1;t!==L&&(z(),1===t&&(e.dataset.crossing="",e.dataset.docked=""),L=t);return}L=w,e.toggleAttribute("data-crossing",!0),e.toggleAttribute("data-docked",w>=.52),r.toggleAttribute("data-flight",!0);let S=(e,t)=>(0,f.J)(w,e,t),M=y<=g,A=S(.135,.53),I=S(.665,.937),C=S(.615,.864),P=C<.66;"night"===r.dataset.tone!==P&&(r.dataset.tone=P?"night":"day"),i.style.maskPosition="50% "+100*C+"%";let R=S(.455,.692),F=T(T(.86,(M?1.12:Math.min(1.47,y/g*1.3))+.42*R,A),1,I),_=y*(M?.075:.17)*(1-A),D=g*(.19*(1-A)-(M?.089:.152+.092*R)*(1-I)),U=(-6*(1-A)-1.45)*(1-I);o.style.transform=`translate3d(${_}px,${D}px,0) rotate(${U}deg) scale(${F})`,l.style.opacity=String(1-S(.175,.363)*(.48+.52*S(.25,.58)));let B=S(.306,.52),N=S(.457,.546);s.style.opacity=String(.15+.23*B+.61*N-.76*S(.546,.68)),s.style.transform="scale("+(.29+.65*B+.72*N)+")";let O=S(.5,.735);c.style.transform="scale("+(.071+O)+")",c.style.opacity=String(S(.5,.537)*(1-S(.551,.716))),d.style.opacity=String(S(.568,.608)*(1-S(.667,.708))),d.style.transform="translateY("+28*(1-S(.526,.61))+"%)",n.style.opacity=String(1-S(.676,.797)),x.forEach((e,t)=>{let a=S(.827+.037*t,.933+.037*t);e.style.opacity=String(a),e.style.transform="translateY("+48*(1-a)+"%)"}),w>.3&&w<.855?function(e){let{dx:t,dy:r,ratio:i}=a??=function(){let e=v.offsetWidth,t=e/2,a=v.offsetHeight/2;for(let e=v;e&&e!==p;e=e.offsetParent)t+=e.offsetLeft,a+=e.offsetTop;let r=p.clientWidth;return{dx:.5*r-t,dy:.44*p.clientHeight-a,ratio:r/e}}(),o=i*T(.31,.235,(0,f.J)(e,.47,.604)),l=(0,f.J)(e,.66,.855),n=T(o,1,(0,f.J)(e,.665,.855));h.style.transform=`translate3d(${t*(1-l)}px,${r*(1-l)}px,0) scale(${n})`}(w):h.style.transform="";let V=J(y,g),W=S(.08,.32)*(1-B),H=-(M?.074:.21)*y*W,Y=-(M?.186:.063)*g*W,j=1+.12*!M*W,G=j,K=0,X=0;if(B>0&&w<.52){let[e,t,a,r]=m.map(e=>e.getBoundingClientRect());H+=((e.x+t.x+a.x+r.x)/4-y/2)*B,Y+=((e.y+t.y+a.y+r.y)/4-g/2)*B,j=T(j,(t.x+r.x-e.x-a.x)/(2*V),B),K=(t.y+r.y-e.y-a.y)*B/(2*V),X=(a.x+r.x-e.x-t.x)*B/(2*V),G=T(G,(a.y+r.y-e.y-t.y)/(2*V),B)}k.set([j,-K*y/g,0,-X*g/y,G,0,2*H/y,-2*Y/g,1]),h.style.opacity=w>=.52?"1":"0",b.hasAttribute("data-ready")||(b.style.opacity=String(.54*(1-S(0,.22))))},fold:()=>(0,f.J)(L,.055,.319),leaving:()=>(0,f.J)(L,0,.18),settled:()=>L>=A&&q,print(e,a){if(L<.52||!b.hasAttribute("data-ready")||!e||!a||!g)return;let r=J(e,a)*t.width/e;g.clearRect(0,0,y.width,y.height),g.drawImage(t,(t.width-r)/2,(t.height-r)/2,r,r,0,0,y.width,y.height),q=!0,v.hasAttribute("data-painted")||(v.dataset.painted="")},dispose(){z(),delete v.dataset.painted,delete e.dataset.bridge,e.style.removeProperty("--extra"),r.style.removeProperty("--arrival")}}}(e,V):void 0,el=eo?.duration??u.G;for(let{el:e,chapter:t,id:a}of Y)t.removeAttribute("id"),e.id=a;let en=!1,es=0,ec=0,ed=!0,ef=!0,eu=0,ep=0,ev=0,eh=0,em=0,ey=-1,eg=-1,ex=0,eb=0,ew=()=>{eu||document.hidden||!ef||(eu=requestAnimationFrame(eR))};function eS(){ed=!0,ew()}function ek(e){"mouse"===e.pointerType&&(ep=e.clientX/ex*2-1,ev=e.clientY/eb*2-1)}window.addEventListener("scroll",eS,{passive:!0}),window.addEventListener("resize",eS),V.addEventListener("webglcontextrestored",eS);let eM=e.closest("[data-iz]")?.querySelector("[data-consult-host]"),eL=new MutationObserver(()=>{(en=!!eM?.querySelector("dialog[open]"))||ew()});eM&&eL.observe(eM,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["open"]});let eA=new ResizeObserver(eS);eA.observe(o),eA.observe(e);let eq=new IntersectionObserver(e=>{let t=e[e.length-1];(ef=t.isIntersecting)||!(t.boundingClientRect.bottom<=0)||eo?.update(el,ex,eb),ed=!0,ew()}),ez=!0;eq.observe(o);let e$=!g;function eE(){r?.dispose(),r=void 0,v.dispose(),e$=!1,ez=!0}let eI=g?new IntersectionObserver(e=>{e[e.length-1].isIntersecting||(eE(),Q())},{rootMargin:"200% 0px"}):void 0;function eC(){ez=!0,ec<.92&&!ei&&ew()}eI?.observe(o),window.addEventListener("pointermove",ek,{passive:!0}),document.addEventListener("visibilitychange",ew);let eP=ea.requestVideoFrameCallback?.(function e(){eC(),eP=ea.requestVideoFrameCallback(e)});function eR(t){let M;if(eu=0,!ef||document.hidden||en||K)return;let q=ed;if(q){let t=o.clientWidth,a=o.clientHeight;if(!t||!a)return;let r=e.getBoundingClientRect();ec=el*(0,f.O)(-r.top/Math.max(1,r.height-a)),g&&e$&&ec>u.v+2&&eE(),!e$&&ec<u.v+1&&(e$=!0,v.prepare().catch(er)),e$&&v.resize(t,a),(t!==ex||a!==eb)&&(ex=t,eb=a,E.resize(ex,eb))}let z=ec>2.67&&ec<u.v,T=ec>u.F-.7;g&&a&&ec<u.s-1&&Q(),g&&!X&&ec>u.s&&!T&&Z();let J=z&&(ec<u.l[0]-.28||ec>u.l[0]+.37&&ec<u.v-.1);q&&eo?.update(ec,ex,eb);let B=T&&!eo?.settled()&&(!X||!!a),N=ec<.92&&!ei,V=N&&void 0===eP&&!ea.paused;if((z||B||V)&&ew(),!q&&!(N&&ez)&&t-eg<28)return;eg=t;let H=(e,t)=>(0,f.J)(ec,e,t),Y=t/1e3;if(eh+=(ep-eh)*.071,em+=(ev-em)*.071,q){let t=ec<(ex/eb<=1.07?.37:.47)||ec>u.I+.68?"night":"day";if(o.dataset.tone!==t&&(o.dataset.tone=t),l.dataset.tone!==t&&(l.dataset.tone=t),_(l,ec<.92,ec<.42),_(c,ec>.14&&ec<u.s,ec>.75&&ec<u.n+.32),_(p,z,ec>=u.n+.32&&ec<u.I+.48),_(S,T,ec>u.I+1.08),p.dataset.tone!==t&&(p.dataset.tone=t),S.toggleAttribute("data-emerging",z),z&&(L.style.opacity=String(H(u.n+.04,u.n+(ex/eb<=1.07?.44:.59))),L.style.setProperty("--night",String(H(u.I+.24,u.I+1.1)))),ey<.92!=ec<.92&&(l.dataset.backgroundVisible=String(ec<.92),l.dispatchEvent(new Event("hero:background-visibility")),ec>=.92&&ea.pause()),ec<.92){let e=(0,f.J)(ec,0,.45),t=(0,f.J)(ec,0,.35);D(s,1-e,-(.115*eb)*e),d.style.transform=`translate3d(0,${-(2.4*t)}svh,0)`,d.style.opacity=String(1-t),n.style.setProperty("--film-opacity",String(1-H(.24,.61)))}if(ec<u.s&&E.draw(ec),z){let t=H(u.s+.18,u.s+.68);D(h,ec<u.n?0:1-t,-(.145*eb)*t),ec>=u.n&&t<1&&E.handoff(ec,t);let a=H(u.J[0].at-.4,u.J[0].at-.07),r=H(...u.p),i=ex/eb<1.07?.18:.26,o=H(u.J[1].at+.21,u.F-.2),l=H(u.F+.16,u.I-.12),n=H(u.I+.16,u.I+.43);D(x[0],a*(1-(0,f.J)(r,0,i)),.094*eb*(1-a-r)),D(x[1],(0,f.J)(r,1-i,1)*(1-(0,f.J)(o,0,.24)),.102*eb*(1-r-o)),D(m,(0,f.J)(o,.58,1)*(1-(0,f.J)(l,0,.46)),eb*(.12*(1-o)-.08*l));let s=(0,f.J)(l,.48,1);D(y,s*(1-n),.068*eb*(1-s-n)),ec>u.F-.42&&ec<u.F&&ey>u.F-1.3&&ey<=u.F-.42&&e.closest("[data-iz]")?.querySelector('[aria-label="Ortam sesi"][aria-pressed="true"]')&&(ee.currentTime=0,ee.play().catch(()=>{}))}T&&function(e){es=(0,f.J)(e,u.I+.57,u.l[0]-.17)-1;for(let t=1;t<u.l.length;t++)es+=(0,f.J)(e,(2===t?u.v:u.l[t-1])+.18,u.l[t]-.21);A.forEach(({node:t,lines:a},r)=>{let i=es-r+(1===r?(0,f.J)(e,u.l[1]+.18,u.f-.34):0)+(r===u.l.length-1?eo?.leaving()??0:0),o=i<0,l=.5>Math.abs(i);_(t,l,.33>Math.abs(i)),l&&a.forEach((e,t)=>{let a=Math.min(.108,.038*t),l=o?1-(0,f.J)(i,-.49+a,-.12+a):(0,f.J)(i,.04+a,.39+a),n=0===r&&t<2?t?1:-1:0,s=o?14*l:32*(0,f.J)(i,0,.34);e.style.opacity=String(1-l),e.style.filter=l>0&&l<1?"blur("+6*l+"px)":"none",e.style.transform=`translate3d(${n*s}vw,${n?0:(o?12:-10)*l}svh,0) rotateX(${(o?-16:11)*l}deg) scale(${1+(o?-.18:.19)*l})`})})}(ec),ey=ec,ed=!1}let j=!1;if(N&&ea.readyState>=2&&ex&&eb)try{(r??=function(e,t,a,r){let o=e.gl,l=new i.f(o,{image:a,generateMipmaps:!1,minFilter:o.LINEAR}),n=new I.f(o,{size:128,falloff:.36,alpha:.61,dissipation:.945}),s=new P.f(1,1),c=new Float32Array(4),d={value:0},u=new w.f(o,{vertex:R,fragment:F,depthTest:!1,uniforms:{film:{value:l},flow:n.uniform,cover:{value:s},rail:{value:r.rail},frame:{value:c},tip:d}}),p=new b.f(o,{geometry:new C.f(o),program:u}),v=new P.f,h=0,m=0,y=-1/0,g=0,x=1,S=1;function k(e,t){let a=performance.now(),r=Math.max(14,a-y);r<115&&v.set((e-h)/r,(t-m)/r),v.len()>1.6&&v.normalize().scale(1.6),n.mouse.set(e/x,1-t/S),h=e,m=t,y=a,g=55}function M(e){"touch"!==e.pointerType&&k(e.clientX,e.clientY)}function L(e){let t=e.touches[0];t&&k(t.clientX,t.clientY)}return t.addEventListener("pointermove",M,{passive:!0}),t.addEventListener("touchmove",L,{passive:!0}),{draw(t,i,u,h,m){let b=(x=u)/(S=h),w=a.videoWidth/a.videoHeight;s.set(Math.min(1,b/w),Math.min(1,w/b)),n.aspect=b,i-y>70&&v.set(0,0),g>0&&(g--,n.velocity.lerp(v,v.len()?.45:.18),n.update());let k=(0,f.J)(t,.12,.835);c[0]=b,c[1]=1/o.drawingBufferHeight,c[2]=r.radius+Math.hypot(b,.75)*(1-k)**1.54,c[3]=k,d.value=r.end,m&&(l.needsUpdate=!0),e.render({scene:p})},dispose(){for(let e of(t.removeEventListener("pointermove",M),t.removeEventListener("touchmove",L),[n.mask.read,n.mask.write]))o.deleteFramebuffer(e.buffer),o.deleteTexture(e.texture.texture);for(let e of(o.deleteTexture(l.texture),[p,n.mesh]))e.geometry.remove(),e.program.remove()}}}(v.renderer,l,ea,E.lens)).draw(ec,t,ex,eb,ez||V),ez=!1,j=!0}catch{ei=!0,r?.dispose(),r=void 0}(q||j!==l.hasAttribute("data-glass"))&&(l.toggleAttribute("data-glass",j),U.style.visibility=j?"visible":J?"inherit":"hidden",U.style.opacity=j&&ec>.79?String(1-H(.79,.92)):"");try{J&&(M=v.draw(ec,Y,eh,em))}catch{er();return}if((q||ec>u.l[1]&&ec<u.v)&&W.draw(ec,ex,eb,M),T&&es<0){let e=ex/eb<1.07,t=H(u.I+.28,u.l[0]-.24),a=1-H(u.I+.42,u.I+1.12),r=2*$(ex,eb),i=M?.9*M.size/r:0,o=Math.sin(Math.PI*t),l=i*a*H(u.F-.62,u.F-.16)+t+.41*o,n=(M?M.x-.5:0)*a+(e?.065:.074)*o,s=((M?.5-M.y:0)-(e?.16:.025)*i)*a+.118*o;O.set([l,0,0,0,l,0,2*n,2*s,1])}if(B){var G=eh,et=em,eS=es,ek=ex,eM=eb,eL=H(u.l[1]+.23,u.f-.19)*(1-H(u.v+.2,u.v+.65));try{Z();let e=a?.draw(Math.max(0,eS),Y,G,et,ek,eM,eo?.fold(),eS<0?O:eo?.matrix,eL);e&&!k.hasAttribute("data-ready")?(k.style.removeProperty("opacity"),k.dataset.ready=""):e||delete k.dataset.ready}catch{Q(),X=!0}eo?.print(ex,eb)}}ea.addEventListener("playing",eC),ea.addEventListener("loadeddata",eC),j=()=>{for(let{node:t,lines:a}of(ef=!1,window.removeEventListener("scroll",eS),window.removeEventListener("resize",eS),V.removeEventListener("webglcontextrestored",eS),eo?.dispose(),cancelAnimationFrame(eu),eA.disconnect(),eL.disconnect(),W.dispose(),ee.pause(),eq.disconnect(),eI?.disconnect(),document.removeEventListener("visibilitychange",ew),void 0!==eP&&ea.cancelVideoFrameCallback(eP),ea.removeEventListener("playing",eC),ea.removeEventListener("loadeddata",eC),window.removeEventListener("pointermove",ek),eE(),Q(),delete l.dataset.glass,l.dataset.tone="night",U.style.opacity="",E.dispose(),delete e.dataset.running,A))for(let e of(t.removeAttribute("style"),t.inert=!1,a))e.removeAttribute("style");for(let{el:e,id:a,chapter:r}of(delete k.dataset.ready,G&&requestAnimationFrame(()=>t.f.refresh()),delete o.dataset.tone,delete S.dataset.emerging,p.dataset.tone="day",U.style.visibility="",L.removeAttribute("style"),Y))e.removeAttribute("id"),r.id=a;for(let e of[l,n,s,d,c,p,h,...x,m,y,k,S])e.removeAttribute("style"),e.inert=!1;delete l.dataset.backgroundVisible,l.dispatchEvent(new Event("hero:background-visibility"))},t.f.refresh(),cancelAnimationFrame(eu),eR(performance.now())}()}catch{er()}};function eo(e){e.preventDefault(),Q(),X=!0}function el(){X=!1}V.addEventListener("webglcontextlost",eo),V.addEventListener("webglcontextrestored",el),U.addEventListener("webglcontextlost",er);let en=location.hash,es=!1,ec=()=>{es=!0};return window.addEventListener("wheel",ec,{passive:!0}),window.addEventListener("touchstart",ec,{passive:!0}),Promise.all([B.decode(),...Object.values(N).map(e=>e.decode()),document.fonts.ready]).then(()=>{G&&(ei(),W.addEventListener("change",ei),H.addEventListener("change",ei),en&&!es&&requestAnimationFrame(()=>{let e=document.getElementById(en.slice(1));e&&en===location.hash&&G&&!es&&window.scrollTo({top:e.getBoundingClientRect().top+scrollY-88,behavior:"instant"})}))}).catch(()=>{B.naturalWidth&&Object.values(N).every(e=>e.naturalWidth)&&er()}),()=>{G=!1,j?.(),U.removeEventListener("webglcontextlost",er),V.removeEventListener("webglcontextlost",eo),V.removeEventListener("webglcontextrestored",el),W.removeEventListener("change",ei),H.removeEventListener("change",ei),window.removeEventListener("wheel",ec),window.removeEventListener("touchstart",ec)}}],69514)};
Rush.parts[14072] = t=>{"use strict";let e,o;var a=t.i(94964),i=t.i(80075),r=t.i(56850),n=t.i(37821),s=t.i(99925);let l=t=>940+120*t/.176,c=t=>88+(t- -.899)*140/.169,p=140/.169/(120/.176);function h(t,e){let o=document.createElement("canvas");o.width=2048*e,o.height=1024*e;let a=o.getContext("2d",{alpha:!1});a.scale(e,e),a.fillStyle="#fff",a.textAlign="center",a.textBaseline="middle";let i=(t,e,o=0,i=0)=>{a.save(),a.translate(i,o),a.scale(1,p),a.font="500 "+e+'px -apple-system, "Helvetica Neue", Arial, sans-serif',a.fillText(t,0,0),a.restore()},r=(t,e,o)=>{a.beginPath(),a.arc(t,e,o,0,2*Math.PI),a.fill()},n={6:"☾",7:"◀︎◀︎",9:"▶︎▶︎"},s={command:"⌘",option:"⌥",control:"⌃",fn:"◎"};for(let{x:e,z:o,width:h,legend:f}of t){if(a.save(),a.translate(l(e),c(o)),"power"===f){a.scale(1,p);let t=a.createLinearGradient(0,-42,0,42);t.addColorStop(0,"#0a0a0a"),t.addColorStop(.55,"#777"),t.addColorStop(1,"#454545"),a.fillStyle=t,r(0,0,41);let e=a.createLinearGradient(-7,-41,7,41);e.addColorStop(0,"#151515"),e.addColorStop(.65,"#020202"),e.addColorStop(1,"#0c0c0c"),a.fillStyle=e,r(0,0,37)}else if(/^F\d+$/.test(f)){let t=Number(f.slice(1));if(i(f,19,31),a.strokeStyle="#fff",a.lineWidth=3,a.lineCap="round",a.lineJoin="round",t<3){a.translate(0,-13),a.scale(1===t?.78:1,1===t?.9:1.16),a.beginPath(),a.arc(0,0,9,0,2*Math.PI),a.stroke();for(let t=0;t<8;t++)a.beginPath(),a.moveTo(14,0),a.lineTo(17,0),a.stroke(),a.rotate(Math.PI/4)}else 3===t?a.stroke(new Path2D("M-17 -25H17V1H-17ZM-17 -13H17M0 -13V1M-7 -25V-13")):4===t?a.stroke(new Path2D("M7 -15A11 13 0 1 0 -15 -15A11 13 0 0 0 7 -15M4 -6L15 7")):5===t?a.stroke(new Path2D("M-6 -24a6 7 0 0 1 12 0v10a6 7 0 0 1 -12 0ZM-12 -14a12 14 0 0 0 24 0M0 0V6")):8===t?a.fill(new Path2D("M-18 -26L-3 -12L-18 2ZM2 -25H7V1H2ZM12 -25H17V1H12Z")):t<10?i(n[t],t>6?21:32,-12):(a.translate(-4,-12),a.fill(new Path2D("M-13 -6H-6L3 -16V16L-6 6H-13Z")),10===t&&a.stroke(new Path2D("M9 -6L21 6M9 6L21 -6")),t>10&&a.stroke(new Path2D("M10 -8Q18 0 10 8")),12===t&&a.stroke(new Path2D("M16 -14Q31 0 16 14")))}else if(s[f])"fn"===f?(a.save(),a.translate(22,-23),a.strokeStyle="#fff",a.lineWidth=2.5,a.beginPath(),a.ellipse(0,0,14,16,0,0,2*Math.PI),a.moveTo(6,0),a.ellipse(0,0,6,16,0,0,2*Math.PI),a.stroke(),a.stroke(new Path2D("M-12 -7Q0 -4 12 -7M-12 7Q0 4 12 7")),a.restore()):i(s[f],32,-23,e<0?22:-22),i(f,19,33);else if(2===f.length)i(f[0],31,-22),i(f[1],30,23);else if(f.length>2){let t=e<0?-1:1,o=t*(60*h/.176-16);a.textAlign=t<0?"left":"right",i(f,22,29*("esc"!==f),o),"caps lock"===f&&(a.fillStyle="#888",r(o+4,-27,4))}else f&&i(f,/[←↓→↑]/.test(f)?29:35);a.restore()}a.fillStyle="#fff";for(let t=0;t<168;t++){a.beginPath();for(let e=0;e<20;e++){let o=1913+5.25*e+t%2*2.625,i=86.5+5*t;a.moveTo(o+1.52,i),a.arc(o,i,1.52,0,2*Math.PI)}a.fill()}return o}let f=`#version 300 es
  in vec3 position, normal;
  in vec2 uv, local;
  in vec3 paint;
  uniform mat4 modelViewMatrix, projectionMatrix;
  uniform mat3 normalMatrix;
  out vec2 vUv, vLocal;
  out vec3 vN, vEye, vPaint;
  void main() {
    vec4 p = modelViewMatrix * vec4(position,1.);
    vEye = -p.xyz;
    vN = normalMatrix * normal;
    vUv = uv;
    vLocal = local;
    vPaint = paint;
    gl_Position = projectionMatrix * p;
  }
`,v=`#version 300 es
  precision highp float;
  uniform sampler2D tInk;
  in vec2 vUv, vLocal;
  in vec3 vN, vEye, vPaint;
  out vec4 result;
  void main() {
    float ink = texture(tInk, vUv).r;
    vec3 n = normalize(vN);
    vec3 view = normalize(vEye);
    vec3 r = reflect(-view, n);
    float light = clamp(dot(n,normalize(vec3(-.48,1.,.75))), 0., 1.);
    vec3 color = vec3(.934,.953,.997) * vPaint.y * (.52 + light*.48);
    float alpha = vPaint.z;
    if (vPaint.x < .5) {
      // A shallow dish, graphite polymer and a broad, soft reflected window.
      float crown = dot(vLocal,vLocal);
      float bevel = smoothstep(.08,.29,vPaint.y);
      float strip = r.x + .21*r.y + .06*vLocal.x + .065;
      float sheen = exp2(-19.*strip*strip);
      float rim = 1.-clamp(dot(n,view),0.,1.);
      color *= .87 + .14*crown;
      color += vec3(.84,.91,1.) * (.04*rim*rim + .033*sheen + .064*bevel*light);
      color = mix(color,vec3(.90,.919,.95),ink);
    } else if (vPaint.x < 1.5) {
      // Let the recess fall into shadow towards the hinge.
      color *= .9 + .1*vLocal.y;
    } else if (vPaint.x < 2.5) {
      // Screen-space coverage of the machined trackpad seam. This stays
      // subpixel as the camera tilts back and avoids thin alternating triangles.
      vec2 q = abs(vLocal)-vec2(${.73-.054},0.34);
      float d = length(max(q,vec2(0.))) + min(max(q.x,q.y),0.) - 0.054;
      float aa = clamp(fwidth(d),.0004,.055);
      float gap = .005;
      float groove = clamp((.5*gap-abs(d)) / aa + .5,0.,min(1.,gap/aa));
      float bevel = clamp((.0016-abs(d+.004)) / aa + .5,0.,min(1.,.0032/aa));
      float body = 1.-smoothstep(-aa,aa,d);
      float softbox = .5+.5*dot(r,normalize(vec3(-.65,.6,-.5)));
      color = vec3(.59,.628,.69) + .14*softbox;
      color += (.05*vLocal.y - .026*vLocal.x);
      alpha = .21 * body;
      float polished = .65 * bevel;
      float seam = .82 * groove;
      color = mix(color*alpha,vec3(.94,.96,.99),polished);
      color = mix(color,vec3(.19,.21,.24),seam);
      alpha = mix(mix(alpha,1.,polished),1.,seam);
      color /= max(.001,alpha);
    } else {
      // Below two pixels per pitch the staggered holes would form moving
      // bands. Resolve their area coverage, retaining the aluminium below.
      float footprint = max(fwidth(vLocal.x)*10.,fwidth(vLocal.y)*84.);
      color = vec3(.063,.072,.089);
      float glint = .93 + .09 * vLocal.x - .055 * vLocal.y;
      alpha = mix(ink,.26,smoothstep(.34,1.32,footprint))*.91*glint;
    }
    result = vec4(color,alpha);
  }
`,u=3.104/1.65,m=1130.4/1570,d=`
precision highp float;
attribute vec3 position, normal;
attribute vec4 finish;
uniform mat4 projectionMatrix, modelViewMatrix;
uniform mat3 normalMatrix;
varying vec3 p, n, eye;
varying vec4 coat;
void main(){
  vec4 view=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*view;
  n=normalMatrix*normal;
  eye=-view.xyz;
  p=position;
  coat=finish;
}`,x=`
precision highp float;
varying vec3 p, n, eye;
varying vec4 coat;
float strip(float x,float falloff){return exp2(-x*x*falloff);}
void main(){
  vec3 N=normalize(n), V=normalize(eye);
  vec3 R=reflect(-V,N);
  float rim=pow(1.-clamp(dot(V,N),0.,1.),4.);
  float t=R.y+.23*R.x-.14*R.z;
  float s=R.x-.13*R.y+.10*R.z;
  float broad=strip(t-.63,8.)+.54*strip(s+.48,17.);
  float narrow=strip(s+.62,620.)+strip(t+.69,250.)+.65*strip(t-.83,340.);
  float flag=strip(t+.26,33.)+.52*strip(s-.42,45.);
  float edge=strip(s-.79,130.)+.8*strip(t-.23,310.);
  vec3 color=coat.rgb;
  if(coat.a<.5){
    color+=vec3(.82,.90,1.)*(.012*broad+.024*narrow+.125*rim)*coat.a*3.;
  }else{
    float smoothness=coat.a<1.5?.37:.94;
    float light=.75+.10*N.y-.08*N.x+.09*N.z;
    vec3 cool=vec3(.79,.89,1.);
    vec3 warm=vec3(1.,.96,.91);
    color*=light;
    color+=cool*(.12*broad+.16*rim)+warm*(.28*edge+.31*narrow)*smoothness;
    color-=vec3((.11+.23*smoothness)*flag);
    // Soft contact at the back of the keyboard and the machined finger scoop.
    if(coat.a>2.5 && coat.a<3.5){
      float top=smoothstep(-.022,-.002,p.y);
      color=mix(color,vec3(.755,.767,.788),top*.59);
      color-=vec3(.13*strip(p.z+1.035,38.)+.047*strip(p.x+.58,1.8));
      color+=vec3(.038*strip(p.x-.77,3.));
    }
    // The dielectric gaps continue around the rounded profile of the rail.
    if(coat.a>3.5){
      float d=min(abs(abs(p.y)-.583),abs(abs(p.x)-.213)+max(0.,.79-abs(p.y)));
      float gap=1.-smoothstep(.004,.007,d);
      color=mix(color,vec3(.33,.345,.37),gap*.80);
    }
    float satin=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    color+=vec3((satin-.5)*.011);
  }
  gl_FragColor=vec4(color,1.);
}`,w=`
precision highp float;
varying vec4 coat;
varying vec3 n, eye;
uniform sampler2D road, web, app;
uniform float aspect, reveal;
void main(){
  vec2 st=coat.xy;
  bool mobile=coat.z>.5;
  vec2 uv=st;
  if(mobile) uv.y=(st.y-1.)*1570./421.+1.;
  float a=mobile?720./421.:1.65;
  vec2 crop=min(vec2(1.),vec2(a/aspect,aspect/a));
  vec3 photo=texture2D(road,(uv-.5)*crop+.5).rgb;
  vec4 ui=mobile?texture2D(app,st):texture2D(web,st);
  float amount=mobile?1.:reveal;
  vec3 color=mix(photo,ui.rgb+photo*(1.-ui.a),amount);
  vec3 R=reflect(-normalize(eye),normalize(n));
  float band=R.x+.38*st.x-.24*st.y-.16;
  float veil=.022*exp2(-band*band*52.)+.013*exp2(-band*band*440.);
  gl_FragColor=vec4(mix(color,vec3(.87,.92,1.),veil*amount),1.);
}`,g=[.865,.875,.89,1],M=[.83,.845,.87,2],y=[.852,.859,.878,3],b=[.71,.725,.755,4],P=[.39,.4,.43,2],A=[.009,.011,.016,.23],k=[.022,.023,.029,.06],z=[.13,.14,.16,.12],L=[.91,.71,.4,1];function S(t,e,o,a,i,r=0,n=0,s=0){switch(e){case"top":t.push(r+o,n+i,s-a);break;case"bottom":t.push(r+o,n-i,s+a);break;case"left":t.push(r-i,n+a,s+o);break;case"right":t.push(r+i,n+a,s-o);break;case"front":t.push(r+o,n+a,s+i)}}class I{positions=[];normals=[];finishes=[];indices=[];part(t,e,o,a,i,r,n,s,l=0,c=0,p=c){let h=r>.6&&n>.6?20:r>.2||n>.2?8:4,f=l?h>8?6:3:0,v=t===y,u=v?[-.355,-.333,-.323,-.31,-.297,-.28,-.26,.26,.28,.297,.31,.323,.333,.355]:[],m=4*(h+1)+u.length,d=this.positions.length/3,x=l?2*(f+1):1;for(let w=0;w<x;w++){let g=w<=f,M=g?c:p,y=f?(g?w:x-w-1)*Math.PI*.5/f:0,b=M*(1-Math.sin(y)),P=(g?1:-1)*(.5*l-M*(1-Math.cos(y))),A=(g?1:-1)*Math.cos(y),k=(s,l,c,p)=>{let h=P;if(v&&l<-.99){let t=Math.max(0,Math.min(1,(.342-Math.abs(s))/.08)),e=t*t*(3-2*t);0===w?l+=.035:g&&(h-=.021*e,p-=.4*e*A,c-=.32*Math.sign(s)*e*(1-e)*A)}S(this.positions,e,s,l,h,o,a,i),S(this.normals,e,c,p,A),t===N||t===C?this.finishes.push(s/r+.5,l/n+.5,t[2],0):this.finishes.push(...t)};for(let t=0;t<4;t++){let e=(0===t||3===t?1:-1)*(r/2-s),o=(t<2?1:-1)*(n/2-s);for(let a=0;a<=h;a++){let i=(t+a/h)*Math.PI/2,r=Math.cos(i),n=Math.sin(i);k(e+r*(s-b),o+n*(s-b),r*Math.sin(y),n*Math.sin(y))}if(2===t)for(let t of u)k(t,-n/2+b,0,-Math.sin(y))}let z=d+w*m;for(let t=0;t<m;t++){let e=z+t,o=z+(t+1)%m;w?this.indices.push(e-m,e,o,o,o-m,e-m):t&&t<m-1&&this.indices.push(z,e,o),w&&w===x-1&&t&&t<m-1&&this.indices.push(z,o,e)}}}bake(){return{positions:new Float32Array(this.positions),normals:new Float32Array(this.normals),finishes:new Float32Array(this.finishes),indices:new Uint16Array(this.indices)}}}function j(t){let e;return(o,r,n)=>{e??=t().bake();let s=new a.f(o,{position:{size:3,data:e.positions},normal:{size:3,data:e.normals},finish:{size:4,data:e.finishes},index:{data:e.indices}}),l=new i.f(o,{geometry:s,program:n,frustumCulled:!1});return l.setParent(r),()=>{l.setParent(null),s.remove()}}}let N=[0,0,0,0],C=[0,0,1,0],R=j(function(){let t=new I,e=u+.134;t.part(g,"front",0,-.017,-.031,3.2,e,.108,.047,.008,.016),t.part(M,"front",0,-.017,-.01,3.192,e-.008,.104,.01,.004),t.part(A,"front",0,-.017,-.008,3.182,e-.018,.099,.012,.004);let o=.5*u+.02;return t.part(z,"front",0,o,-5e-4,.025,.025,.012),t.part(k,"front",0,o,6e-4,.021,.021,.01),t.part([.025,.054,.113,.32],"front",0,o,.0019,.013,.013,.006),t.part([.28,.39,.51,.2],"front",-.002,o+.003,.003,.004,.004,.002),t}),V=j(function(){let t=new I;for(let e of(t.part(y,"top",0,-.049,0,3.2,2.17,.13,.097,.008,.039),t.part(k,"top",0,.002,-1.011,2.77,.096,.033,.04,.016),t.part(z,"top",0,.015,-1.024,2.72,.049,.018,.024,.011),[-1.446,1.446]))t.part(P,"top",e,.001,-1.012,.104,.062,.023,.034,.013);function e(o,a,i,r,n,s=!1){let l="left"===o?-1:1;t.part(P,o,1.6*l,-.036,a,i,r,n,.004,.0018),t.part(k,o,1.603*l,-.036,a,i-.007,r-.007,n-.003),s&&t.part(z,o,1.6045*l,-.036,a,.067,.006,.003)}e("left",-.78,.145,.038,.018);for(let e=-2;e<=2;e++)t.part(L,"left",-1.605,-.036,-.78+.022*e,.009,.009,.0045);return e("left",-.565,.098,.037,.018,!0),e("left",-.402,.098,.037,.018,!0),e("left",-.24,.042,.042,.021),e("right",-.752,.153,.045,.012),e("right",-.54,.098,.037,.018,!0),e("right",-.27,.267,.024,.007),t}),F=j(function(){let t=new I;for(let[e,o,a]of(t.part(b,"front",0,0,-.054,.792,1.642,.141,.089,.014,.018),t.part(M,"front",0,0,-.012,.782,1.632,.136,.014,.006),t.part(A,"front",0,0,-.01,.77,1.62,.13,.016,.007),t.part(z,"front",0,.796,-7e-4,.157,.008,.004),[[-1,.4,.079],[-1,.202,.136],[-1,.01,.136],[1,.085,.204]])){let i=e<0?"left":"right";t.part(k,i,.396*e,o,-.052,.042,a+.008,.02,.004,.0018),t.part(g,i,.4*e,o,-.052,.034,a,.016,.011,.0048)}for(let e of(t.part(z,"bottom",0,-.822,-.051,.104,.034,.017),t.part(k,"bottom",0,-.8235,-.051,.097,.029,.014),t.part(P,"bottom",0,-.825,-.051,.068,.006,.003),[-1,1]))for(let o=0;o<6;o++)t.part(k,"bottom",e*(.115+.025*o),-.8225,-.051,.014,.014,.007);return t}),U=j(()=>{let t=new I;return t.part(N,"front",0,0,0,3.104,u,.067),t}),D=j(()=>{let t=new I;return t.part(C,"front",0,0,0,m,1.57,.107),t});t.s(["p",0,function(t,p,m,g,M,y="both",b=w){let P,A,k,z,L,S,I,j,N,C=new r.f(t,{vertex:d,fragment:x}),T=new r.f(t,{vertex:d,fragment:b,uniforms:{aspect:{value:M},road:{value:p},web:{value:m},app:{value:g},reveal:{value:0}}}),_=new n.f,E=new n.f,H=new n.f;H.setParent(_),H.position.set(0,-u/2-.089,.018);let O=new n.f;O.setParent(H),O.position.z=1.054;let B=[];return"phone"!==y&&B.push(R(t,_,C),V(t,O,C),U(t,_,T)),"laptop"!==y&&B.push(F(t,E,C),D(t,E,T)),"phone"!==y&&B.push((P=[[["esc",1.5],...Array.from({length:12},(t,e)=>"F"+(e+1)),["power",1.5]],["~`","!1","@2","#3","$4","%5","^6","&7","*8","(9",")0","_-","+=",["delete",2]],[["tab",1.5],..."QWERTYUIOP","{[","}]",["|\\",1.5]],[["caps lock",1.75],..."ASDFGHJKL",":;","\"'",["return",2.25]],[["shift",2.25],..."ZXCVBNM","<,",">.","?/",["shift",2.75]],["fn","control","option",["command",1.25],["",5.5],["command",1.25],"option","←","↑↓","→"]],A=[],P.forEach((t,e)=>{let o=-7.5;for(let a of t){let[t,i]="string"==typeof a?[a,1]:a,r=(o+i/2)*.176,n=-.899+(e+.5)*.169,s=.176*i-.018;"↑↓"===t&&A.push({legend:"↑",x:r,z:n-.04225,width:s,depth:.071});let l="↑↓"===t||"←"===t||"→"===t;A.push({legend:"↑↓"===t?"↓":t,x:r,z:n+.04225*!!l,width:s,depth:l?.071:.169-.018}),o+=i}}),k=A,z=matchMedia("(max-width: 900px) and (pointer: coarse)").matches?o??=h(k,.5):h(k,1),L=new s.f(t,{image:z,generateMipmaps:!0,minFilter:t.LINEAR_MIPMAP_LINEAR,anisotropy:4}),S=e??=function(t){let e=[],o=[],a=[],i=[],r=[],n=[];function s(t,s,p,h,f,v,u){let m=f>.03?10:4,d=4*(m+1),x=e.length/3;for(let[n,x,w,g,M=1]of u){let u=Math.sqrt(1-w*w);for(let y=0;y<d;y++){let d=Math.floor(y/(m+1)),b=(d+y%(m+1)/m)*Math.PI/2,P=Math.cos(b),A=Math.sin(b),k=(0===d||3===d?1:-1)*(.5*p-f)+P*(f-n),z=(d<2?1:-1)*(.5*h-f)+A*(f-n);e.push(t+k,x,s+z),o.push(P*u,w,A*u),r.push(v,g,M),2===v?i.push(k,z):i.push(2*k/p,2*z/h),3===v?a.push((1964+108*k/p)/2048,1-(504+846*z/h)/1024):a.push(l(t+k)/2048,1-c(s+z)/1024)}}for(let t=1;t<u.length;t++){let e=x+(t-1)*d;for(let t=0;t<d;t++){let o=e+t,a=e+(t+1)%d;n.push(o,o+d,a,a,o+d,a+d)}}let w=x+(u.length-1)*d;for(let t=1;t<d-1;t++)n.push(w,w+t+1,w+t)}s(0,-.392,2.667,1.035,.044,1,[[0,.0026,1,.56],[.004,.0024,1,.19],[.009,.001,1,.034]]);let p=[[0,.002,.04,.028],[.001,.009,.16,.076],[.002,.013,.55,.18],[.0038,.0148,.91,.242],[.0065,.0152,1,.115]];for(let e of t)s(e.x,e.z,e.width,e.depth,.016,0,p);for(let t of(s(0,.592,1.52,.788+.06,.054+.03,2,[[0,.0018,1,0]]),[-1,1]))s(1.445*t,-.392,.126,1.018,.009,3,[[0,.001,1,0]]);return{position:new Float32Array(e),normal:new Float32Array(o),local:new Float32Array(i),paint:new Float32Array(r),uv:new Float32Array(a),index:new Uint16Array(n)}}(k),I=new a.f(t,{position:{size:3,data:S.position},normal:{size:3,data:S.normal},local:{size:2,data:S.local},paint:{size:3,data:S.paint},uv:{size:2,data:S.uv},index:{data:S.index}}),(j=new r.f(t,{vertex:f,fragment:v,transparent:!0,uniforms:{tInk:{value:L}}})).setBlendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA),(N=new i.f(t,{geometry:I,program:j})).setParent(O),()=>{N.setParent(null),I.remove(),j.remove(),t.deleteTexture(L.texture)})),{laptop:_,phone:E,hinge:H,site:T,dispose(){B.forEach(t=>t()),C.remove(),T.remove()}}},"U",0,1.57,"Y",0,m,"X",0,3.104],14072)};
Rush.parts[60208] = e=>{"use strict";var a=e.i(63816);let t={model:3,light:2,signature:1},r=[],n=!1;e.s(["f",0,function(e,i,l){let o=r.find(a=>a.kind===e&&!a.owner&&!a.gl.isContextLost())??function(e){if(n||r.filter(a=>a.kind===e).length>=t[e])return;let i=(0,a.f)("");i.width=i.height=1;let l=i.getContext("webgl2",{alpha:!0,premultipliedAlpha:"model"!==e,antialias:"light"!==e,depth:"light"!==e});if(!l){n=!0;return}let o={kind:e,gl:l,canvas:i};return i.addEventListener("webglcontextlost",e=>{e.preventDefault(),n=!0,o.owner?.()}),i.addEventListener("webglcontextrestored",()=>{n=r.some(e=>e.gl.isContextLost())}),r.push(o),o}(e);if(!o)return;let s=()=>l();return o.owner=s,o.canvas.className=i,{canvas:o.canvas,release(){o.owner===s&&(o.owner=void 0,function({canvas:e,gl:a,kind:t}){e.remove(),e.removeAttribute("style"),e.className="",e.width=e.height=1,"model"===t&&delete a.renderer,a.isContextLost()||(a.useProgram(null),a.bindVertexArray(null),a.bindFramebuffer(a.FRAMEBUFFER,null),a.activeTexture(a.TEXTURE0),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.pixelStorei(a.UNPACK_ALIGNMENT,4),a.disable(a.SCISSOR_TEST),a.disable(a.CULL_FACE),a.disable(a.DEPTH_TEST),a.disable(a.BLEND),a.blendFunc(a.ONE,a.ZERO),a.depthMask(!0),a.depthFunc("model"===t?a.LEQUAL:a.LESS),a.frontFace(a.CCW))}(o))}}}])};
Rush.parts[10046] = t=>{"use strict";var e=t.i(55880),o=t.i(21663),a=t.i(99925),i=t.i(14072),r=t.i(45956);t.s(["deliveryPhone",0,function(t,n){let s={canvas:t,antialias:!0,alpha:!0,premultipliedAlpha:!1};if(!t.getContext("webgl2",s))throw Error("WebGL2 unavailable");let l=new o.f(s),{gl:c}=l,p=new a.f(c,{image:new Uint8Array([5,7,12,255]),width:1,height:1}),h=(0,i.p)(c,p,p,p,1,"phone"),f=4*i.Y,v=new e.f(c,{fov:360*Math.atan(.6*i.U/f)/Math.PI,aspect:i.Y/i.U});h.phone.position.z=-f;let u=Math.min(1280,Math.ceil(1.2*n*Math.max(1.35,(0,r.t)(window.devicePixelRatio||1))));return l.setSize(u,Math.round(u*i.U/i.Y)),t.removeAttribute("style"),{draw(t){h.phone.rotation.y=t,l.render({scene:h.phone,camera:v})},dispose(){h.dispose(),c.deleteTexture(p.texture)}}}])};
Rush.parts[52187] = e=>{"use strict";let a="#111827",t="#606c80",r="#1554df",n="#f2f5fa",i="#fff";function l(e,t,r,i,o=document.createElement("canvas")){o.width=Math.round(e*i),o.height=Math.round(t*i);let s=o.getContext("2d");function d(e,a,t,r,n,i){s.beginPath(),s.roundRect(e,a,t,r,n),s.fillStyle=i,s.fill()}return s.scale(o.width/e,o.height/t),s.textBaseline="middle",s.lineJoin="round",s.lineCap="round",d(0,0,e,t,0,n),{c:s,canvas:o,text:function(e,t,n,i,l=a,o=500,d="left"){s.font=`${o} ${i}px ${r}`,s.letterSpacing=-i*(i>=40?.043:.022)+"px",s.fillStyle=l,s.textAlign=d,s.fillText(e,t,n)},box:d,stroke:function(e,a,t,r=0,n=0){s.save(),s.translate(r,n),s.strokeStyle=a,s.lineWidth=t,s.stroke(new Path2D(e)),s.restore()}}}e.s(["orderScreens",0,function(e,o,s=1,d){let c,m,u=getComputedStyle(document.documentElement).getPropertyValue("--font-heading").trim()||"system-ui";return{get desktop(){return c??=function({count:e,total:o,remaining:s},d,c,m,u){let{c:f,canvas:p,text:h,box:k,stroke:g}=l(1584,960,c,m,u);k(0,0,272,960,0,i),f.drawImage(d,32,43,154,154*d.naturalHeight/d.naturalWidth),h("CRM",200,66,21,r,700),k(18,132,236,62,16,"#e5efff"),h("CRM",38,253,18,t,700),h("ERP",38,528,18,t,700),[["Genel bakış","M2 3H11V12H2ZM17 3H26V12H17ZM2 18H11V27H2ZM17 18H26V27H17Z"],["Talepler","M1 16L6 5H22L27 16V25H1ZM1 16H9L11 19H17L19 16H27"],["Müşteriler","M1 25Q2 17 11 17T21 25M6 9a5 5 0 1 0 10 0a5 5 0 1 0-10 0M21 5Q27 10 21 14M22 18Q27 20 27 25"],["Teklifler","M5 2H18L24 8V27H5ZM17 2V9H24M10 15H19M10 20H16"],["Siparişler","M2 8L14 2L26 8V21L14 27L2 21ZM2 8L14 14L26 8M14 14V27M8 5L20 11"],["Sevkiyat","M2 22V6H17V22H11M17 12H23L27 17V22H25M4 22a3 3 0 1 0 6 0a3 3 0 1 0-6 0M19 22a3 3 0 1 0 6 0a3 3 0 1 0-6 0"],["Muhasebe","M4 3H24V27L19 24L14 27L9 24L4 27ZM9 10H19M9 16H16"]].forEach(([e,a],n)=>{let i=163+66*n+83*(n>0)+77*(n>3);g(a,n?t:r,2.3,38,i-15),h(e,84,i,23,n?"#414c5e":r,n?500:600)}),k(32,865,54,54,27,a),h("S",59,893,25,i,600,"center"),h("Satış ekibi",100,893,22),g("M222 889l6 6 6 -6",t,2.5),h("Genel bakış",320,78,50,a,600),h("Örnek veriler",1288,79,22,t,500,"right"),k(1320,49,216,58,17,i),g("M1347 68H1370V89H1347ZM1352 64V71M1365 64V71M1347 75H1370",t,2.3),h("Son 7 gün",1385,79,21),g("M1493 75l7 7 7 -7",t,2.5),k(316,150,750,377,30,i),h("Bugünkü satış",354,202,25,t),h(o,351,270,65,a,600),[330,390,450].forEach(e=>k(356,e,658,2,0,"#edf0f5"));let b="M356 418 C412 418 420 367 466 367 S531 397 576 397 S640 334 686 334 S752 350 796 350 S862 286 906 286 S969 226 1016 226",y=f.createLinearGradient(0,215,0,455);y.addColorStop(0,"#3276ff80"),y.addColorStop(1,"#3276ff05"),f.fillStyle=y,f.fill(new Path2D(b+"V450H356Z")),g(b,r,7),k(995,205,42,42,21,"#1554df22"),k(1002,212,28,28,14,i),k(1006,216,20,20,10,r),["6 gün önce","5 gün önce","4 gün önce","3 gün önce","2 gün önce","Dün","Bugün"].forEach((e,a)=>h(e,356+110*a,485,18,6===a?r:t,500,"center")),k(1090,150,448,377,30,i),h("K-24 stok durumu",1126,202,26,a,600);let v=e+s,M=2*Math.PI,E=M*e/v;for(let[e,a,t]of(f.lineWidth=31,f.lineCap="butt",[[0,E,r],[E,M,"#b9d1ff"]]))f.beginPath(),f.arc(1314,347,93,e-Math.PI/2+.03,a-Math.PI/2-.03),f.strokeStyle=t,f.stroke();return h(String(v),1314,334,54,a,600,"center"),h("Depoda",1314,377,20,t,500,"center"),k(1153,480,15,15,8,r),h(`Ayrılan  ${e}`,1180,488,22),k(1345,480,15,15,8,"#b9d1ff"),h(`Kalan  ${s}`,1372,488,22),k(316,550,1222,375,30,i),h("Son teklifler",354,601,31,a,600),h("Tümünü gör",1496,601,22,r,600,"right"),[["Koru Mimarlık",`${e} \xe7alışma koltuğu`,o,"Onaylandı","#11725b","#def7ee"],["Ada Tasarım","4 toplantı masası","56.400 TL","Taslak",t,n],["Kuzey Ofis","6 keson","11.700 TL","Onaylandı","#11725b","#def7ee"],["Doğa Yayınları","7 kitaplık","39.200 TL","İncelemede","#925b14","#fff1d8"]].forEach(([e,r,n,i,l,o],s)=>{let d=675+66*s;k(354,d-33,1145,1.5,0,"#e8edf4"),h(e,354,d,24,a,600),h(r,663,d,23,t),h(n,1175,d,24,a,600,"right"),k(1288,d-20,166,40,20,o),h(i,1371,d,20,l,600,"center"),g("M0 0l6 6 -6 6",t,2,1490,d-6)}),p}(e,o,u,s,d?.desktop)},get mobile(){return m??=function({count:e,total:o},s,d,c){let{c:m,canvas:u,text:f,box:p,stroke:h}=l(720,1570,s,d,c),k=m.createLinearGradient(0,0,0,900);k.addColorStop(0,i),k.addColorStop(.4,"#e8ebef"),k.addColorStop(1,n),p(0,0,720,900,0,k),f("9:41",78,51,30,a,700),p(249,21,222,62,31,"#060609"),p(421,40,22,22,11,"#121420");for(let e=0;e<4;e++)p(552+10*e,52-5*e,7,9+5*e,2,a);p(607,39,50,22,6,a),p(659,45,4,10,2,a),p(239,1538,242,10,5,a),h("M76 139L60 155L76 171",a,6),f("Sipariş detayı",360,157,34,a,600,"center");for(let e=0;e<3;e++)p(617+17*e,151,9,9,5,a);p(251,253,218,218,109,"#151b230c"),p(266,268,188,188,94,"#151b231a");let g=m.createLinearGradient(330,283,385,445);return g.addColorStop(0,"#121318"),g.addColorStop(.07,"#94b2cc"),g.addColorStop(.11,"#e4e6e6"),g.addColorStop(.17,"#535760"),g.addColorStop(.4,"#16171c"),g.addColorStop(.75,"#050609"),g.addColorStop(.93,"#5f554f"),g.addColorStop(1,"#13141b"),p(279,281,162,162,81,g),h("M322 362L350 390L401 335",i,15),f("Sipariş onaylandı",360,544,60,a,600,"center"),f("Koru Mimarlık",360,624,41,t,500,"center"),f(o,360,746,92,a,600,"center"),p(38,858,644,532,42,i),f("Sipariş özeti",80,930,38,a,600),f("#1042",640,930,31,t,500,"right"),[["Yetkili","Ece Yılmaz"],["Ürün","K-24 çalışma koltuğu"],["Ayrılan stok",`${e} adet`],["Teslim günü","Perşembe"]].forEach(([e,n],i)=>{let l=1036+99*i;p(80,l-50,560,2,0,"#eef1f6"),f(e,80,l,31,t,400),f(n,640,l,32,3===i?r:a,600,"right")}),f("Örnek işlem",360,1453,26,t,400,"center"),u}(e,u,s,d?.mobile)}}}])};
Rush.parts[12876] = t=>{"use strict";var e=t.i(55880),o=t.i(21663),a=t.i(99925),i=t.i(37821),r=t.i(14072),l=t.i(83393),n=t.i(45956);let s=`
precision highp float;
varying vec4 coat;
varying vec3 n,eye;
uniform sampler2D desktop,mobile;
void main() {
  vec2 uv=coat.xy;
  vec3 rgb=coat.z>.5?texture2D(mobile,uv).rgb:texture2D(desktop,uv).rgb;
  vec3 r=reflect(-normalize(eye),normalize(n));
  float d=r.x+.46*uv.x-.22*uv.y-.16;
  float reflection=.042*exp2(-d*d*40.)+.016*exp2(-d*d*520.);
  gl_FragColor=vec4(mix(rgb,vec3(.9,.94,1.),reflection),1.);
}`,c=2*Math.tan(18*Math.PI/360);t.s(["createShowcase",0,function(t,p,h){let f={canvas:t,alpha:!0,antialias:!0,premultipliedAlpha:!1};if(!t.getContext("webgl2",f))return null;let v=new o.f(f),u=v.gl,m=new i.f,d=new e.f(u,{fov:18}),g=(0,n.o)()?2:4,[x,w,M,b,y]=[...p,h.desktop,h.mobile].map(t=>new a.f(u,{image:t,anisotropy:g,minFilter:u.LINEAR_MIPMAP_LINEAR,magFilter:u.LINEAR})),P=(0,r.p)(u,x,x,M,1.65,"both",s),{laptop:k,phone:A,hinge:z,site:L}=P;k.setParent(m),A.setParent(m);let S={desktop:{value:x},mobile:{value:M}};L.uniforms=S;let I=1,R=!0;function N(t,e,o,a){t.position.set((e-.5)*a,(.5-o)*a/I,-a/(I*c))}return{resize(t,e){R=(I=t/e)<=1.07||t<=660,v.dpr=Math.min((0,n.t)(2),window.devicePixelRatio||1,Math.sqrt(28e5/t/e)),v.setSize(t,e)},draw(t,e,o){let a="myco"===t,i="taxi"===t,n="quarmenu"===t,s="crm"===t,c=a?o:(0,l.J)(e,.31,0),p=s?0:(0,l.J)(e,.72,1),h=(0,l.J)(e,.02,.98)-.5,f=c-p;k.visible=!n,A.visible=n||s;let u=a?x:i?w:n?M:b;if(S.desktop.value=u,S.mobile.value=s?y:u,k.visible){let t=a?c:0,e=(R?Math.min(.69,.397/I):Math.min(.405,.648/I))*(s?.88:1)*(1+h*(a?.115:i?-.1:.065)-.23*t),o=R?s?.45:a?.555:.441:a?.703:i?.282:.264,l=R?.602:s?.442:.45;N(k,o+(R?0:a?.04:i?.065:-.025)*h+(i?-.42:-.135)*f,l+(a?.24:i?.13:.26)*c-.225*p-.025*h,r.X/e),k.rotation.set(.06+1.32*t+(i?.18:.095)*p,a?-.255+.32*h-.62*c:i?.32-.34*h+.59*c:.17-.17*h+.24*c,a?.046+.14*f:i?-.072+.155*h-.21*f:-.018-.085*f),z.rotation.x=.213-1.59*t}if(A.visible){let t=s?R?Math.min(.307,.59*I):Math.min(.42,.293*I):R?Math.min(.395,.79*I):.626,e=R?s?.781:.5:s?.437:.658,o=R?s?.678:.644:s?.595:.484;N(A,e+(s?.17:.38)*f-.023*h,o+(s?.38:.12)*c-.31*p-.043*h,r.U*I/(t*(1+.1*h))),A.rotation.set(-.04-.24*c,s?-.15-.35*c:-.265+.48*h-1.02*f,s?.047-.19*c:-.107+.196*h-.32*f)}let g=-k.position.z,P=-A.position.z;d.perspective({aspect:I,near:Math.max(.1,Math.min(k.visible?g-3.6:1/0,A.visible?P-1.2:1/0)),far:Math.max(k.visible?g+3.6:0,A.visible?P+1.2:0)}),v.render({scene:m,camera:d})},dispose(){for(let t of(P.dispose(),[x,w,M,b,y]))u.deleteTexture(t.texture)}}},"showcaseDisplay",0,function(t,e,o){if(!e){if(!o||t.naturalWidth<=864)return t;let e=document.createElement("canvas");return e.width=864,e.height=Math.round(e.width*t.naturalHeight/t.naturalWidth),e.getContext("2d").drawImage(t,0,0,e.width,e.height),e}let a=document.createElement("canvas"),i=o?.6:1;a.width=720*i,a.height=1570*i;let r=a.getContext("2d");r.scale(i,i),r.fillStyle="#fff",r.fillRect(0,0,720,1570),r.drawImage(t,0,90,720,720*t.naturalHeight/t.naturalWidth),r.fillStyle="#050506",r.beginPath(),r.roundRect(260,17,200,56,29),r.fill(),r.font="bold 26px -apple-system, sans-serif",r.fillText("9:41",92,56);for(let t=0;t<4;t++)r.fillRect(542+10*t,51-5*t,7,7+5*t);return r.beginPath(),r.roundRect(593,34,40,22,6),r.fill(),r.fillRect(636,41,3,8),r.fillRect(243,1544,234,9),a}])};
Rush.parts[63627] = t=>{"use strict";let e=`#version 300 es
precision highp float;
uniform vec4 frame; // aspect, pixel scale, scroll, seconds
uniform vec2 counts;
uniform bool filament;
out vec3 tint;
out float halo;
const float tau = 6.28318530718;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 hash(float p){
  vec3 q = fract(vec3(p) * vec3(.1031,.1030,.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xxy + q.yzz) * q.zyx);
}
void main(){
  float aspect = frame.x, p = frame.z, time = frame.w;
  float narrow = step(aspect,1.07);
  float id = float(gl_InstanceID) * (filament ? 4. : 1.);
  float v = (id + .5)/counts.y;
  vec3 rng = hash(id * counts.x + float(gl_VertexID));
  float u = (float(gl_VertexID) + hash(id).x)/counts.x;
  float t = time * .385;
  float open = smoothstep(.0,.22,p);
  float slide = smoothstep(.52,.71,p);
  float lock = smoothstep(.277,.465,p - .048 * (v-.5));
  float jet = smoothstep(.875,1.,p);
  float pulse = sin(p * 22. - 1.);
  float arc = v*tau;
  float dust = filament ? 0. : step(.9,rng.x);
  float scatter = filament ? 0. : .001 + .065*dust + step(.986,rng.x)*.19;

  // Roll the view along the travelling folds. Variation across the sheet
  // brings some of the threads through focus as the camera approaches.
  float q = u - .5;
  float flow = 9.*q + 10.*p + 1.6*sin(5.*q + p*9.) + .54*sin(.53*t);
  float phase = flow + arc + .48*sin(arc + t);
  vec3 pos = vec3(q*1.72*aspect, .16*sin(flow) + .15*sin(phase), .20*cos(phase)+.20*sin(flow+.3));
  pos.y += .042*cos(2.*phase+flow+t*.68) + .032*cos(phase+2.*arc-t);
  pos.z += .094*sin(phase-arc*.37+t);
  pos.x += .18*cos(phase+flow);
  pos.yz = turn(.6 + .7*pulse + p*7.) * pos.yz;
  pos.xy = turn(-.18 + .34*sin(p*16.)) * pos.xy;
  pos += (rng.yzx-.5)*scatter;
  float lens = 1./(1.-.94*pos.z);
  vec2 wave = pos.xy * lens;
  wave = mix(vec2(.16*aspect,0.), wave, open);

  // Fold the long edge into four concave quadrants. Twisting the cross
  // section makes a luminous seam travel the length of each curved petal.
  float a = 4.*u;
  float s = fract(a);
  float bend = 4.*s*(1.-s);
  float twist = arc + a*3.14159 - t*1.28;
  float depth = sin(twist);
  vec2 point = vec2((1.-s)*(1.-s),s*s);
  float line = smoothstep(.66,.8,v);
  twist = mix(twist,t*.75+tau*a + 2.*sin(arc*2.),line);
  point += bend * ((.082*cos(twist) + .032*sin(2.*arc-t+tau*a) - .043)*(1.-line));
  point *= mix(.81 + .17*cos(arc+a*1.570796+t*.66) + .024*sin(twist*2.), .93+.046*cos(twist), line);
  point = turn(floor(a)*1.570796) * point;
  point = turn(.052*depth+.02*sin(t)+.44*(1.-lock)) * point;
  point += .054 * bend * vec2(sin(arc-t),cos(arc-t));
  point += (rng.yz-.5)*scatter*2.7;
  point *= 1./(1.-.12*depth);
  vec2 destination = mix(vec2(-.232*aspect,.02),vec2(0.,.215),narrow);
  vec2 target = mix(vec2(0.,.01),destination,slide);
  float size = mix(min(.364,.41*aspect),mix(.226,min(.124,.34*aspect),narrow),slide);

  // The inner fibres trail the leading edge briefly on the way to the
  // answer. Both the delay and the lateral billow disappear at rest.
  float drift = 4.*slide*(1.-slide);
  float lag = smoothstep(.55,1.,sin(arc*2.+u*tau-t));
  vec2 star = point*size + target;
  star -= destination*lag*drift*(.34+.16*dust);
  star += drift*vec2(destination.y,-destination.x)*.15*lag*sin(u*tau+arc);
  vec2 screen = mix(wave,star,lock);

  // Leading edges enter the next frame first. The stream behind them
  // contracts and falls into the same spot.
  if(p > .866){
    vec2 side = normalize(vec2(-destination.y,destination.x));
    float trail = smoothstep(.88,.997,p + .076*q);
    float burst = sin(jet*3.14159);
    vec2 streak = target*(1.-trail-q*burst*.92);
    streak += side*burst*(.037*sin(6.*u-jet*3.)+.025*sin(arc+u*8.)*(1.-u));
    streak += (rng.yz-.5)*scatter*burst*.64;
    screen = mix(screen,streak,smoothstep(.876,.945,p+.01*sin(arc)));
  }
  gl_Position = vec4(2.*screen/vec2(aspect,1.),0.,1.);

  float shine = .5+.5*cos(phase*1.8 - t*1.34 - p*13.);
  float spec = .5+.5*cos(a*tau + arc*2. - t*2.);
  float light = mix(shine,spec,lock);
  // Leave dark lanes between the silver reflections. The caustic follows
  // the actual fold so the colour separation survives the turn into a star.
  vec2 petal = turn(-.02*sin(t))*point;
  float seam = dot(sqrt(abs(petal)), vec2(1.))-.94+.017*sin(t + a*tau);
  float ray = mix(.16*cos(phase-.5*t), seam, lock);
  vec3 edge = (ray+vec3(.018,0.,-.018))/.026;
  vec3 spectrum = exp2(-edge*edge);
  vec3 split = vec3(.88,.25,.055)*spectrum.r + vec3(.08,.48,.1)*spectrum.g
             + vec3(.044,.27,.87)*spectrum.b;
  vec3 color = mix(vec3(.038,.043,.055), vec3(.34,.37,.42), light*light);
  color += vec3(.69,.68,.65)*smoothstep(.79,.995,light);
  color += split*(.96-.32*slide);
  color *= 1.-.28*dust;
  float peak = mix(lens*lens,.72+.26*depth,lock);
  float gain = mix(1.14,.99,lock) * (1.-.47*slide) * (1.-narrow*.27) * (.57 + .53*light) * peak;
  gain *= (.06+.94*open)*smoothstep(.0,.095,p)*(1.-smoothstep(.967,1.,p))*(1.-.66*jet);
  gain *= 1.-smoothstep(.896,.947,p)*smoothstep(.29,.5,abs(q));
  halo = step(.943,rng.z);
  float glint = step(.992,rng.y);
  float diameter = mix(1.08+peak,1.75,lock) + glint*2.3 + dust*.75;
  gl_PointSize = max(1.4,frame.y*mix(diameter,12.+rng.y*21.,halo));
  tint = color*gain*mix(.42 + rng.z + glint*1.7,.145,halo);
  if(filament) tint = color*gain*mix(.29,.098,lock)*frame.y;
}`,a=`#version 300 es
precision highp float;
uniform bool filament;
in vec3 tint;
in float halo;
out vec4 pixel;
void main(){
  vec3 light = tint;
  if(!filament){
    vec2 d = gl_PointCoord*2.-1.;
    float face = max(0.,1.-dot(d,d));
    light *= face*face*mix(1.,face*face,halo);
  }
  pixel = vec4(light,max(light.r,max(light.b,light.g)));
}`;t.s(["createSearchLight",0,function(t){let o=t.getContext("webgl2",{alpha:!0,antialias:!1,depth:!1});if(!o)throw Error("Search light requires WebGL2");let s=o.createProgram();for(let[t,i]of[[o.VERTEX_SHADER,e],[o.FRAGMENT_SHADER,a]]){let e=o.createShader(t);o.shaderSource(e,i),o.compileShader(e),o.attachShader(s,e),o.deleteShader(e)}if(o.linkProgram(s),!o.getProgramParameter(s,o.LINK_STATUS)){let t=o.getProgramInfoLog(s);throw o.deleteProgram(s),Error(`Search light shader failed: ${t}`)}let i=o.getUniformLocation(s,"filament"),r=o.getUniformLocation(s,"frame"),n=o.getUniformLocation(s,"counts"),l=0,c=1;return{resize(e,a){if(!e||!a)return;let s=Math.min(2,devicePixelRatio,Math.sqrt(21e5/e/a));l=e/a;let i=Math.round(e*s),r=Math.round(a*s);t.width!==i&&(t.width=i),t.height!==r&&(t.height=r),c=t.height/900,o.viewport(0,0,t.width,t.height)},draw(t,e){if(!l||o.isContextLost())return;let a=l<=1.07?384:640,p=l<=1.07?72:112;o.clear(o.COLOR_BUFFER_BIT),t<=0||t>=1||(o.useProgram(s),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE),o.uniform4f(r,l,c,t,e),o.uniform2f(n,a,p),o.uniform1i(i,0),o.drawArraysInstanced(o.POINTS,0,a,p),o.uniform1i(i,1),o.drawArraysInstanced(o.LINE_STRIP,0,a,p/4))},dispose(){o.useProgram(null),o.deleteProgram(s)}}}])};
Rush.parts[75999] = e=>{"use strict";var t=e.i(55880),o=e.i(21663),a=e.i(99925),i=e.i(37821),r=e.i(14072),s=e.i(83393),l=e.i(94964),n=e.i(80075),c=e.i(56850);let p=`
precision highp float;
attribute vec2 position;
attribute vec4 locationSeed;
uniform float dolly,aspect;
varying vec2 uv;
varying float seed,dist,side;
void main(){
  uv=position+.5;
  seed=locationSeed.w;
  vec3 centre=locationSeed.xyz;
  float z=centre.z-dolly*8.15;
  float x=(centre.x+.26*sin(z*.64+seed*3.))*min(1.,.53+aspect*.34);
  float y=centre.y+.26*cos(seed*7.+dolly*4.);
  float angle=.48*sin(seed*19.+dolly*3.)-sign(x)*.16;
  vec2 p=position*vec2(.382,.833);
  float depth=z+sin(angle)*p.x;
  p.x*=cos(angle);
  p.y+=.03*sin(seed*6.)*position.x;
  vec2 point=vec2(x,y)+p;
  float turn=.19*cos(dolly*4.4-.35);
  point=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*point;
  point.x+=depth*.075*sin(dolly*6.);
  side=abs(point.x/aspect)/max(.1,depth);
  dist=z;
  gl_Position=depth<.55?vec4(3.,3.,3.,1.):vec4(point.x*2./aspect,point.y*2.,depth*.9998,depth);
}`,f=`
precision highp float;
varying vec2 uv;
varying float seed,dist,side;
uniform float exposure;
uniform sampler2D coast,studio,perfume,overlay;
void main(){
  vec2 p=(abs(uv-.5)-vec2(.335,.424))*vec2(.459,1.);
  float d=length(max(p,0.))+min(max(p.x,p.y),0.)-.075;
  if(d>0.)discard;
  vec2 st=(uv-.5)*vec2(.688,1.)+.5;
  vec3 img=seed>.73?texture2D(coast,st).rgb:seed>.54?texture2D(studio,st).rgb:texture2D(perfume,st).rgb;
  vec4 ui=texture2D(overlay,uv);
  vec3 c=mix(img,ui.rgb,ui.a);
  // Sweep the studio light across the glass as the camera passes each phone.
  float strip=uv.x+.44*uv.y-.68+.24*sin(seed*16.+dist*.9);
  float reflection=exp2(-strip*strip*29.);
  c=mix(c,vec3(.96,.97,1.),.12*reflection);
  c=mix(c,vec3(.02,.022,.03),smoothstep(-.015,-.012,d));
  vec3 bevel=mix(vec3(.52,.68,.86),vec3(.91,.71,.51),smoothstep(.26,.78,uv.x));
  c+=mix(bevel*.5,vec3(.94,.96,1.),reflection)*smoothstep(-.006,-.002,d);
  float fade=exp(-dist*.176)*smoothstep(.64,1.38,dist);
  float f=exposure*(.58+.42*smoothstep(.0,.32,side))*fade;
  gl_FragColor=vec4(mix(c,vec3(.14,.15,.18),.16),clamp(f*1.62,0.,1.));
}`;var v=e.i(45956);let h=2*Math.tan(23*Math.PI/360),u=(e,t,o)=>e+(t-e)*o,d=`
precision highp float;
varying vec4 coat;
varying vec3 n,eye;
uniform sampler2D film,still,reel,sponsored,product,cart,paid;
uniform float streaming,wide,aspect,glow,focus,branded,page,tap;
uniform vec2 size;

vec3 picture(vec2 p){
  if(streaming>.5) return texture2D(film,p).rgb;
  return texture2D(still,vec2(.5+(p.x-.5)*.844,p.y)).rgb;
}
void main(){
  vec2 uv=coat.xy;
  vec2 screen=gl_FragCoord.xy/size;
  // The clip is portrait. Sample only the clear water above the bottle for
  // the two out-of-focus sides of the wide shot. Do not stretch the product.
  float portrait=1.-step(1.07,aspect);
  vec2 pivot=vec2(.5+focus,.435-.065*portrait*glow);
  vec2 windowUv=(screen-pivot)*vec2(aspect/.5625,1.)*mix(.675,.744,glow)+.5;
  vec2 st=mix((uv-.5)*vec2(.815,1.)+.5,windowUv,wide);
  float wing=smoothstep(.32,.5,abs(st.x-.5));
  vec3 color=picture(clamp(st,0.,1.));
  if(wing>0.){
    vec2 wave=mat2(.952,.306,-.306,.952)*vec2(.5625*st.x,st.y);
    wave+=.023*sin(wave.yx*17.+.17*sin(29.*wave));
    vec2 q=vec2(.5+.46*sin(wave.y*3.54-1.4),.905+.086*cos(wave.x*12.));
    vec3 pool=picture(q)*.46+picture(q+.004)*.27+picture(q-.004)*.27;
    color=mix(color,pool,wing);
    color*=1.-.23*wing;
  }
  color*=1.-wide*mix((.15+.84*glow)*(1.-smoothstep(.04,.68,screen.x)),.52*glow*smoothstep(.54,.85,screen.y),portrait);
  color*=1.-wide*(.49*smoothstep(.76,1.,screen.y)+.44*(1.-smoothstep(.0,.23,screen.y)));
  vec4 ui=mix(texture2D(reel,uv),texture2D(sponsored,uv),branded);
  color=mix(color,ui.rgb,ui.a*(1.-wide));
  if(page>0.){
    vec2 pickup=vec2(uv.x, uv.y-clamp(1.-page,.0,1.)*.062);
    color=mix(color,texture2D(product,pickup).rgb,clamp(page,0.,1.));
    color=mix(color,texture2D(cart,uv).rgb,clamp(page-1.,0.,1.));
    color=mix(color,texture2D(paid,uv).rgb,clamp(page-2.,0.,1.));
  }
  if(tap>0.){
    float d=length((uv-vec2(.5,1.-1404./1570.))*vec2(.459,1.));
    vec3 ring=exp(-abs(d-.089*tap+vec3(.002,0.,-.002))*193.);
    color+=sin(tap*3.14159)*(.62*ring+.31*exp(-d*27.));
  }
  vec3 r=reflect(-normalize(eye),normalize(n));
  float band=r.x+.42*uv.x-.29*uv.y-.09;
  float shine=.077*exp2(-band*band*28.)+.027*exp2(-band*band*530.);
  gl_FragColor=vec4(mix(color,vec3(.92,.96,1.),shine*(1.-wide)),1.);
}`;e.s(["createCampaign",0,function(e,m,x,g,w){let y={canvas:e,alpha:!0,antialias:!0,premultipliedAlpha:!1};if(!e.getContext("webgl2",y))throw Error("WebGL 2 unavailable");let b=new o.f(y),M=b.gl,P=new i.f,z=new t.f(M,{fov:23}),A=e=>new a.f(M,{image:e,anisotropy:w?2:4,minFilter:M.LINEAR_MIPMAP_LINEAR}),[L,k,S]=x.map(A),[D,I,F,C,N]=[g.reel,g.sponsored,g.product,g.cart,g.paid].map(A),R=new a.f(M,{image:m,generateMipmaps:!1,minFilter:M.LINEAR,magFilter:M.LINEAR}),_=(0,r.p)(M,L,L,D,1.65,"phone",d),{phone:j,site:E}=_;j.setParent(P);let V=function(e,t,o,a,i){let r=[],v=[];for(let e=6;e>=0;e--)for(let t=-7;t<=7;t++)for(let o=-4;o<=4;o++){if(0===t&&0===o)continue;let a=(Math.sin(317*e+17*t+53*o)+1)/2;for(let[i,s]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])r.push(i-.5,s-.5),v.push(.69*t+(e%2-.5)*.27,1.25*o+(a-.5)*.45,1.68+1.86*e+.63*a,a)}let h=new l.f(e,{position:{size:2,data:new Float32Array(r)},locationSeed:{size:4,data:new Float32Array(v)}}),u={coast:{value:t},studio:{value:o},perfume:{value:a},overlay:{value:i},dolly:{value:0},aspect:{value:1},exposure:{value:0}},d=new c.f(e,{vertex:p,fragment:f,uniforms:u,transparent:!0,depthWrite:!1,cullFace:!1}),m=new n.f(e,{geometry:h,program:d,frustumCulled:!1});return{mesh:m,set(e,t){u.aspect.value=t,u.dolly.value=(0,s.J)(e,3.04,4.56),u.exposure.value=(0,s.J)(e,2.91,3.53)*(1-.9*(0,s.J)(e,3.9,4.39))*(1-(0,s.J)(e,4.43,5)),m.visible=u.exposure.value>.001},dispose(){h.remove(),d.remove()}}}(M,S,k,L,I);V.mesh.setParent(P);let T={film:{value:L},still:{value:L},streaming:{value:0},reel:{value:D},sponsored:{value:I},product:{value:F},cart:{value:C},paid:{value:N},wide:{value:1},glow:{value:0},focus:{value:0},branded:{value:0},page:{value:0},tap:{value:0},aspect:{value:1},size:{value:[1,1]}};E.uniforms=T;let U=1,H=!0;return{async prepareMobile(e){if(await (0,v.r)(),e()){if(L.update(),D.update(),I.update(),await (0,v.r)(),e()){for(let e of[F,C,N])e.update();await (0,v.r)(),e()&&(k.update(),await (0,v.r)(),e()&&S.update())}}},resize(t,o){t&&o&&(H=(U=t/o)<=1.07,b.dpr=Math.min((0,v.t)(2),window.devicePixelRatio||1,Math.sqrt(247e4/t/o)),b.setSize(t,o),T.size.value=[e.width,e.height],T.aspect.value=U)},draw(e,t){let o=(t,o)=>(0,s.J)(e,t,o),a=o(.78,1.32),i=o(1.45,2.18),l=o(2.57,3.22),n=o(3.14,3.91),c=o(3.91,4.59),p=o(4.54,5.86),f=o(6.36,6.95),v=n-c,d=m.readyState>=2;d&&t&&(R.needsUpdate=!0),T.film.value=d?R:L,T.streaming.value=+d,T.wide.value=1-o(1.49,1.93),T.focus.value=H?0:.222*a,T.glow.value=a,T.branded.value=o(2.83,3.1),T.page.value=o(4.6,4.81)+o(5.08,5.24)+o(5.49,5.71),T.tap.value=o(4.44,4.71)+o(4.96,5.19)+o(5.37,5.62),T.tap.value>=1&&(T.tap.value%=1);let x=Math.max(1.36,2.47*U),g=H?Math.min(.455,.91*U):.64,w=x*Math.pow(g/x,i)*(1-.73*v)*(1+.044*l+.05*p)+((H?Math.min(.45,.92*U):.69)-g)*c,y=u(.5,H?.5:.7,o(1.52,1.99))+(H?0:-.2*n+.19*c)+.38*f,M=u(.5,H?.626:.49,o(1.5,2.03))+(H?-.125:0)*v+.29*f+.026*Math.sin(l*Math.PI)-.009*p,A=r.U*U/w;j.position.set((y-.5)*A,(.5-M)*A/U,-A/(U*h)),j.rotation.set(-.08*i+.12*l-.11*p+.2*v,-.35*i+.42*l-.42*v-.22*c+.21*p+.8*f,-.106*i+.156*l-.12*c+.092*p-.2*v+.28*f),V.set(e,U),z.perspective({aspect:U,near:Math.max(.04,-j.position.z-1),far:-j.position.z+2}),b.render({scene:P,camera:z})},dispose(){for(let e of(V.dispose(),_.dispose(),[R,L,S,k,D,I,F,C,N]))M.deleteTexture(e.texture)}}}],75999)};
Rush.parts[15603] = t=>{"use strict";var e=t.i(55880),o=t.i(94964),s=t.i(80075),a=t.i(56850),i=t.i(21663),r=t.i(99925),l=t.i(54051),n=t.i(45956);let h=`
attribute vec3 position;
attribute vec4 surface;
uniform mat4 modelViewMatrix, projectionMatrix;
varying vec3 p, eye;
varying vec4 finish;
void main(){
  p=position;
  finish=surface;
  vec4 view=modelViewMatrix*vec4(position,1.);
  eye=-view.xyz*mat3(modelViewMatrix);
  gl_Position=projectionMatrix*view;
}`,c=`
precision highp float;
uniform sampler2D sea, label;
uniform mat4 modelViewMatrix;
varying vec3 p,eye;
varying vec4 finish;

float glow(float d,float width){
  float s=d/width;
  return exp2(-s*s);
}
float softbox(float x,float center,float span,float blur){
  return 1.-smoothstep(span-blur,span+blur,abs(x-center));
}
// Long studio strip lights and black flags reflected by the curved chrome.
// Evaluate in world space so highlights slide independently of the label.
vec3 studio(vec3 ray) {
  vec3 d=mat3(modelViewMatrix)*ray;
  float a=atan(d.x,d.z)+.06*p.y+.14*p.x;
  float v=.39+.21*d.y+.08*p.y;
  v+=.69*softbox(a,-.47,.36,.17)+.51*softbox(a,.65,.44,.23);
  v+=.62*softbox(a,-2.12,.195,.04)+.52*softbox(a,2.1,.46,.05);
  v-=.37*softbox(a,-1.27,.23,.036)+.32*softbox(a,1.39,.185,.025);
  v-=.33*softbox(a,.097,.084,.015);
  v+=.97*glow(a+.893,.03)+.68*glow(a-1.67,.039);
  v+=.47*glow(d.y-.74,.18)-.22*glow(d.y+.64,.102);
  return mix(vec3(.016,.018,.027),vec3(.98,.99,1.01),max(v,0.));
}

float roundBox(vec2 p,vec2 dimensions,float radius) {
  vec2 q=abs(p)-dimensions+radius;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
}

void main() {
  vec3 v=normalize(eye), n=normalize(finish.xyz);
  vec3 reflected=studio(reflect(-v,n));
  if(finish.w>.5){
    float az=atan(n.x,n.z);
    float polish=.022*cos(az*435.)+.013*sin(az*733.);
    float cap=smoothstep(.481,.52,p.y);
    float seam=glow(p.y-.98,.053)+glow(p.y-.508,.019);
    float reflection=glow(az-.37,.31)*cap;
    vec3 metal=reflected*(.93-.34*seam);
    metal+=polish+.16*glow(p.y-.986,.006)-.28*glow(p.y-.506,.005);
    metal+=vec3(.19,.23,.30)*reflection-.11*glow(az+.44,.35);
    metal+=.98*glow((p.y-.986)-.004*cos(az*16.),.014)*glow(az+.42,.12);
    metal-=.19*glow(p.y-.957,.01)*glow(az+.12,.22);
    if(finish.w>1.5)metal*=.16;
    metal*=.81+.19*smoothstep(.48,.64,p.y);
    gl_FragColor=vec4(metal,1.);
    return;
  }

  // Trace through the glass analytically. The inner and rear faces of
  // the flask shift independently at oblique viewing angles.
  vec3 ray=refract(-v,n,1./1.51);
  vec3 pos=p+vec3(0.,.295,0.);
  vec2 front=pos.xy+ray.xy*(.175-pos.z)/min(ray.z,-.28);
  vec2 back=pos.xy+ray.xy*(-.195-pos.z)/min(ray.z,-.28);
  float rim=-roundBox(pos.xy,vec2(.705),.135);
  float inner=-roundBox(front-vec2(0.,.052),vec2(.613,.578),.112);
  float rear=-roundBox(back-vec2(0.,.052),vec2(.613,.578),.112);
  float side=1.-smoothstep(.146,.247,pos.z);
  float seam=roundBox(vec2(pos.z,pos.y-.058),vec2(.166,.57),.071);
  float base=roundBox(vec2(pos.x,pos.z),vec2(.594,.153),.061);
  float inset=mix(seam,base,smoothstep(.42,.96,abs(n.y)));
  float through=mix(smoothstep(.0,.027,inner),1.-smoothstep(-.042,.025,inset),side);
  float edge=1.-smoothstep(.0,.118,rim);
  float bounce=glow(inner,.053)+glow(rear,.05)+edge+side;
  float thin=glow(inner,.009)+.7*glow(rear,.009);
  float caustic=sin(51.*rim+3.8*pos.x)*.024*edge;

  // Sample only the clear sunlit water above the bottle in the campaign photograph.
  vec2 uv=vec2(.48,.855)+front*vec2(.414,.17)+.08*ray.xy+caustic;
  uv.y=clamp(uv.y,.734,.998);
  vec3 water=texture2D(sea,uv).rgb;
  float intensity=smoothstep(.54,.85,water.g);
  vec3 liquid=mix(vec3(.54,.84,.883),vec3(.943,.986,1.),clamp(.54+.4*pos.y-.185*pos.x,0.,1.));
  liquid+=.20*(water-vec3(.28,.65,.7))+.075*intensity;
  float pool=smoothstep(.46,.625,front.y);
  liquid+=.06*pool;
  liquid-=vec3(.22,.13,.12)*smoothstep(.35,.56,front.y)*glow(front.x,.315);
  liquid+=.1*glow(front.x+.315,.23);
  liquid-=vec3(.085,.03,.019)*glow(front.x-.45,.225);
  liquid-=vec3(.24,.107,.082)*glow(rear-.07,.094);
  vec3 glass=mix(vec3(.28,.30,.33),liquid,through);
  glass+=vec3(.056,.031,.001)*glow(front.y-.48,.18);
  glass-=vec3(.43,.323,.289)*glow(rear-.017,.025);
  glass+=.26*glow(inner-.025,.021);
  glass=mix(glass,reflected,clamp(.04+.29*bounce+.54*pow(max(0.,1.-abs(dot(n,v))),3.),0.,1.));
  glass-=vec3(.65,.54,.5)*glow(rim-.068,.009);
  glass+=.47*glow(rim-.05,.009);
  glass-=vec3(.53,.475,.425)*thin;
  glass+=.41*glow(inner+.011,.004)+.35*glow(rear+.012,.006);
  glass+=.11*glow(front.y-.56,.006)*through;
  glass-=.135*glow(front.y-.574,.006)*through;
  // Glass bottom, the cast shoulders below the chrome and the side windows.
  float bottom=glow(pos.y+.578,.085);
  float bent=pos.y+.584+.0026*cos(pos.x*12.)+.009*pos.x+.009*ray.x;
  float shoulder=glow(pos.y-.691,.076)*glow(pos.x,.24);
  glass-=vec3(.36,.235,.178)*bottom;
  glass+=.48*glow(bent-.015,.009)+.34*glow(bent+.025,.004);
  glass+=.37*glow(rim-.014,.008);
  glass-=.34*glow(rim-.026,.007);
  glass-=.45*shoulder;
  glass+=.58*glow(1.-abs(pos.x)*5.-(pos.y-.661)*13.,.25)*shoulder;
  vec3 sideGlass=mix(liquid*.77,reflected,.49);
  sideGlass-=.24*glow(inset+.036,.036)+.39*glow(inset,.005);
  sideGlass+=.43*glow(inset-.01,.01)+.47*glow(abs(pos.z)-.196,.006);
  glass=mix(glass,sideGlass,side);
  // Curved edge reflections.
  float streak=ray.x*.7+ray.y*1.2+1.21*pos.x-.34*pos.y;
  float glint=.62*glow(streak-.08,.09)+.4*glow(streak+.61,.08)-.62*glow(streak-.31,.077);
  glass+=glint*min(1.,edge+.4*thin);
  glass+=glow(rim-.026,.004)*.48;
  float shine=2.*reflect(-v,n).x+.42*pos.x+.22*pos.y;
  glass+=.09*glow(shine-.47,.18)+.021*glow(shine-.23,.013);
  glass-=.17*glow(shine+1.14,.08)*through;
  // Keep Kıyı's water visible through the front. The dark outer wall
  // separates the two refracted edges of the studio light.
  float wall = 1.-smoothstep(.025,.103,rim);
  vec3 split = (rim-.052 + vec3(.008,0.,-.008))/.013;
  glass *= 1.-.38*wall;
  glass += vec3(.44,.43,.46)*exp2(-split*split)*(.62+.38*sin(shine*3.));
  // The liquid's meniscus is slightly raised where it meets the glass.
  float line=front.y-.534-.025*pow(min(1.,abs(front.x)/.59),8.);
  glass+=through*(.15*glow(line,.005)-.095*glow(line-.01,.009));
  vec2 typography=(pos.xy-vec2(0.,.026))/vec2(.817,.409)+.5;
  float ink=texture2D(label,typography).a*step(.249,p.z);
  glass=mix(glass,vec3(.035,.061,.069),ink);
  gl_FragColor=vec4(glass,1.);
}`;t.s(["createFragrance",0,function(t,f,p=(0,n.o)()){let g={canvas:t,width:t.width,height:t.height,alpha:!0,antialias:!0,premultipliedAlpha:!1};if(!t.getContext("webgl2",g))throw Error("WebGL2 unavailable");let u=t.style.width,d=t.style.height,m=new i.f(g);t.style.width=u,t.style.height=d;let w=m.gl,v=new r.f(w,{image:p?(0,l.m)(f,384):f}),y=new r.f(w,{image:function(t){let e=document.createElement("canvas");e.width=t?512:1024,e.height=e.width/2;let o=e.getContext("2d");function s(t,e,s,a){o.font="500 "+e+"px Arial, sans-serif",Array.from(t).forEach((e,i)=>o.fillText(e,512+(i-(t.length-1)/2)*s,a))}return t&&o.scale(.5,.5),o.textAlign="center",s("KIYI",182,264,223),s("EAU DE PARFUM",48,50,387),e}(p),magFilter:w.LINEAR,minFilter:w.LINEAR_MIPMAP_LINEAR,anisotropy:2}),x=function(t,e){let s=[],a=[],i=[],r=e?20:32,l=4*r;function n(t=!1){let e=s.length/3-l;for(let o=0;o<l;o++){let s=e+o,a=e+(o+1)%l;t?i.push(s-l,s,a-l,a-l,s,a):i.push(s-l,a-l,s,a-l,a,s)}}let h=e?12:20;for(let t=-1;t<=h+1;t++){let e=-1===t||t===h+1,o=Math.min(1,Math.max(0,t/h))*Math.PI,i=.135-.084*(1-Math.sin(o)),c=.084*Math.cos(o)+(t<=h/2?.17:-.17);for(let f=0;f<=+(t===h/2);f++){for(let t=0;t<l;t++){let l=Math.floor(t/r),n=(l+t%r/(r-1))*Math.PI/2,h=Math.cos(n),p=Math.sin(n),g=(0===l||3===l?.57:-.57)+i*h,u=(l<2?.57:-.57)+i*p;s.push(e?0:g,(e?0:u)-.295,f?-.17:c),a.push(h*Math.sin(o),p*Math.sin(o),Math.cos(o),0)}t>=0&&n(!0)}}function c(t,e,o,i,r=!1){for(let r=0;r<l;r++){let n=r*Math.PI*2/l;s.push(Math.sin(n)*e,t,Math.cos(n)*e),a.push(Math.sin(n)*Math.cos(o),Math.sin(o),Math.cos(n)*Math.cos(o),i)}r||n()}function f(t,e,o,s,a=1){c(t,0,-Math.PI/2,a,!0);for(let i=-1;i<=1;i+=2)for(let r=0;r<=6;r++){let l=(i<0?r-6:r)*Math.PI/12;c((i<0?t:e)+s*(Math.sin(l)-i),o+s*(Math.cos(l)-1),l,a)}c(e,0,Math.PI/2,a)}return f(.399,.433,.209,.011),f(.433,.495,.163,.005),f(.484,.506,.224,.004,2),f(.493,1,.241,.012),new o.f(t,{position:{size:3,data:new Float32Array(s)},surface:{size:4,data:new Float32Array(a)},index:{data:new Uint16Array(i)}})}(w,p),b=new a.f(w,{vertex:h,fragment:c,uniforms:{sea:{value:v},label:{value:y}}}),M=new s.f(w,{geometry:x,program:b,frustumCulled:!1}),A=new e.f(w,{fov:17,aspect:1});return A.position.z=7.87,{draw(t,e){M.rotation.set(e,t,0),m.render({scene:M,camera:A})},dispose(){x.remove(),b.remove(),w.deleteTexture(y.texture),w.deleteTexture(v.texture)}}}])};
Rush.parts[19873] = t=>{"use strict";var e=t.i(83393),o=t.i(15603),s=t.i(45956),a=t.i(60208);async function i(t,e,i){let r,l=!1,n=(0,a.f)("model","",()=>{l=!0});if(!n)return[t,t];let h=n.canvas;h.width=h.height=e?480:740;try{r=(0,o.createFragrance)(h,t);let a=[];for(let o of[-.17,.13]){if(e&&await (0,s.r)(),!i())return;if(l)return[t,t];let n=document.createElement("canvas");n.width=n.height=h.width,r.draw(o,.04),n.getContext("2d").drawImage(h,0,0),a.push(n)}return a}catch{return[t,t]}finally{r?.dispose(),n.release()}}let r="#0c2a2d",l="#096653";async function n(t,o,a){let n=(0,s.o)(),h=await i(o,n,a);if(!h||!a())return;let c=n?.8:1;t.width=1650*c,t.height=1e3*c;let f=t.getContext("2d");f.scale(c,c);let p=getComputedStyle(document.documentElement).getPropertyValue("--font-heading")||"system-ui",g=(t,e,o,s,a=r,i=!1,l=!1)=>{f.font=(l?"400 ":"500 ")+s+"px "+(l?"Georgia, serif":p),f.textAlign=i?"center":"left",f.textBaseline="middle",f.letterSpacing=s*(l?-.025:-.03)+"px",f.fillStyle=a,f.fillText(t,e,o)};function u(t,e,o,s,a,i){f.beginPath(),f.roundRect(t,e,o,s,a),f.fillStyle=i,f.fill()}function d(t,e=r,o=3){f.lineWidth=o,f.strokeStyle=e,f.stroke(new Path2D(t))}let m=f.createLinearGradient(100,205,760,948);m.addColorStop(0,"#d2e7e8"),m.addColorStop(.5,"#eef7f6"),m.addColorStop(1,"#accfd6");let w=f.createLinearGradient(950,140,1510,828);function v(t,e,o){let s=h[t],a=(t?524:416)*o;f.save(),f.translate(e,694),f.scale(1,.11);let i=f.createRadialGradient(0,0,0,0,0,.49*a);i.addColorStop(0,"#06273466"),i.addColorStop(1,"#0a425600"),f.fillStyle=i,f.fillRect(-a,-a,2*a,2*a),f.restore(),s instanceof HTMLCanvasElement?f.drawImage(s,e-a/2,699-a,a,a):(f.save(),f.beginPath(),f.roundRect(e-.3*a,695-.9*a,.6*a,.9*a,18),f.clip(),f.drawImage(s,e-.3*a,695-.9*a,.6*a,.9*a),f.restore()),g(t?"100 ml":"50 ml",e,770,43,r,!0),g(t?"3.150 TL":"1.850 TL",e,828,34,"#385156",!0)}w.addColorStop(0,"#e9f5f0"),w.addColorStop(1,"#d1e4e9");let y="";return(t,o)=>{var s;let a,i,n=(0,e.J)(t,2.03,2.51),h=(0,e.J)(t,2.69,3.02),p=(0,e.J)(t,2.92,3.15),x=(0,e.J)(t,3.12,3.38),b=(0,e.J)(t,3.36,3.55),M=(0,e.J)(t,3.76,4.04),A=o?(0,e.J)(t,1.908,2.2)-(0,e.J)(t,3.8,4.04):0,z=o?(0,e.J)(t,2.64,3.17):0,I=[n,h,p,x,b,M,A,z].map(t=>t.toFixed(3)).join("/");return I!==y&&(y=I,u(0,0,1650,1e3,0,"#fcfcf8"),f.globalAlpha=1-A,g("Koleksiyon",58,73,26),g("Hikâyemiz",242,73,26),g("K  I  Y  I",825,73,55,r,!0,!0),g("Sepetim",1444,73,26),d("M1563 64h28l3 28h-34z M1570 64v-6a7 7 0 0 1 14 0v6"),f.globalAlpha=A,g("K  I  Y  I",426+819*z,73,55,r,!0,!0),f.globalAlpha=1,d("M0 130H1650","#ced8d7",1.6),u(30,158,793,810,14,m),v(0,426-175*n,1),n>0&&(f.globalAlpha=n,v(1,591+81*(1-n),.71+.29*n),f.globalAlpha=1),g("E A U   D E   P A R F U M",943,277,25,"#537273"),g("Kıyı",937,390,126,r,!1,!0),g("Bergamot ve deniz tuzu.",945,508,38),g((a=n>.57)?"3.150 TL":"1.850 TL",944,600,49),u(1249,591,15,15,8,l),g("Stokta",1280,600,32,l),u(942,665,177,78,40,a?"#e2edeb":r),g("50 ml",1031,704,31,a?r:"#fff",!0),f.globalAlpha=n,u(1138,665,183,78,40,r),g("100 ml",1230,704,31,"#fff",!0),f.globalAlpha=1,u(941,786,565,94,49,r),g("Sepete ekle",1223,833,36,"white",!0),h>0&&M<1&&(s=h-M,f.save(),f.translate(0,855*(1-s)),f.shadowColor="#041d3930",f.shadowBlur=32*c,u(873,158,744,810,24,w),f.shadowBlur=0,f.shadowColor="transparent",u(924,223,68,68,34,r),g("K",958,258,38,"white",!0,!0),g("Kıyı Asistan",1015,257,37),d("M1507 255h40",r,4),f.globalAlpha=s*p,u(1051,363+44*(1-p),511,104,48,r),g("100 ml stokta var mı?",1307,416+44*(1-p),43,"white",!0),f.globalAlpha=s*x,u(924,508+(i=54*(1-x)),595,169,48,"#ffffff"),g("Evet, 100 ml stokta.",971,565+i,44),g("Fiyatı 3.150 TL.",971,622+i,44),f.globalAlpha=s*b,u(929,784,40,40,20,l),d("M938 804l8 8 15-17","white",3.8),g("Fiyat ve stok bilgisi doğrulandı",988,806,31,l),f.restore()),!0)}}t.s(["createShop",0,n])};
Rush.parts[63250] = t=>{"use strict";var e=t.i(55880),o=t.i(21663),a=t.i(99925),i=t.i(37821),r=t.i(14072),n=t.i(83393),s=t.i(45956);let l=2*Math.tan(18*Math.PI/360),p=(t,e,o)=>t+(e-t)*o;function c(t,e){if(t<0)return{x:.5,y:.425,width:Math.min(.81,1.06/e),yaw:0,tilt:.04,roll:0,hinge:.12};let o=e<=1.07,a=(0,n.J)(t,1.04,1.58),i=(0,n.J)(t,1.82,2.43),r=(0,n.J)(t,2.64,3.17),s=(0,n.J)(t,3.65,4.16),l=(0,n.J)(t,4.6,5.04),c=(0,n.J)(t,5.04,5.84),h=o?Math.min(.738,.406/e):Math.min(.443,.692/e),f=o?2.04:Math.min(1.24,Math.max(1.035,1.71/e)),m=o?2.13:Math.max(f,Math.min(1.47,1.97/e)),v=p(p(p(h*(.61+.39*a),p(f,m,r),i),h,s),o?Math.min(.81,.82/e):Math.min(.61,.838/e),l)*Math.pow(.038,c),u=o?.5+v*p(.242,-.255,r):p(.515,1.016-.5*m,r),d=p(p(p((o?.526:.7)+.18*(1-a),u,i),o?.477:.296,s),.5,l),x=p(p((o?.615:.457)+.29*(1-a),o?.518:.529,i),o?.61:.444,s)+(o?-.122:-.038)*l,g=1-i+s;return{x:d,y:p(x,.5,c),width:v,tilt:.084*g+.41*(1-a),yaw:-.254*(1-i)+.206*s-.206*l+.17*c,roll:-.045*(1-i)+.04*s-.04*l-.18*c,hinge:.18*g-1.1*(1-a)}}t.s(["createSupportStage",0,function(t,n){let p={canvas:t,alpha:!0,antialias:!0,premultipliedAlpha:!1};if(!t.getContext("webgl2",p))throw Error("Laptop requires WebGL2");let h=new o.f(p),f=h.gl,m=new i.f,v=new e.f(f,{fov:18}),u=new a.f(f,{image:n,generateMipmaps:!1,minFilter:f.LINEAR,magFilter:f.LINEAR}),d=(0,r.p)(f,u,u,u,1.65,"laptop");d.laptop.setParent(m),d.site.uniforms.reveal.value=1;let x=1;return{resize(t,e){x=t/e,h.dpr=Math.min(devicePixelRatio,(0,s.t)(2),Math.sqrt(265e4/t/e)),h.setSize(t,e)},draw(t,e){let{width:o,x:a,y:i,tilt:n,yaw:s,roll:p,hinge:f}=c(t,x),g=r.X/o,w=g/(x*l);d.laptop.position.set((a-.5)*g,(.5-i)*g/x,-w),d.laptop.rotation.set(n,s,p),d.hinge.rotation.x=f,e&&(u.needsUpdate=!0),v.perspective({aspect:x,near:Math.max(.1,w-3.6),far:w+3.6}),h.render({scene:m,camera:v})},dispose(){d.dispose(),f.deleteTexture(u.texture)}}},"supportCamera",0,c])};
Rush.parts[46753] = A=>{"use strict";var g=A.i(35968),B=A.i(94295),C=A.i(45956);async function Q(A,B,C){let Q=document.createElement("canvas");Q.width=C?1536:2048,Q.height=Q.width/2;let w=Q.getContext("2d",{alpha:!1});w.scale(Q.width/4096,Q.width/4096);let E=atob(g.C),o=0,e=()=>{let A=0,g=0,B=0;do A|=(127&(g=E.charCodeAt(o++)))<<B,B+=7;while(128&g)return A},D=()=>{let A=e();return A>>>1^-(1&A)},t=0,a=0;for(w.beginPath();o<E.length;){let A=e();for(let g=0;g<A;g++)t+=D(),a+=D(),0===g?w.moveTo(t,a):w.lineTo(t,a);w.closePath()}w.fillStyle="red",w.fill("evenodd"),w.globalCompositeOperation="lighter",w.lineWidth=2,w.strokeStyle="#00f000",w.stroke(),C&&await C();let s=12356,I=()=>(s=Math.imul(s,1664525)+0x3c6ef35f>>>0)/0x100000000,c=atob(g.E),i=5*Math.floor(c.length/10);for(let A=0;A<c.length;A+=5){C&&A===i&&await C();let g=256*c.charCodeAt(A)+c.charCodeAt(A+1),B=256*c.charCodeAt(A+2)+c.charCodeAt(A+3),Q=c.charCodeAt(A+4)/200;for(let A=0;A<3;A++)w.beginPath(),w.arc(g,B,(0===A?2:1===A?5:11)*(.5+Q),0,2*Math.PI),w.fillStyle=0===A?"#0000ff":1===A?"#000042":"#000010",w.fill();w.fillStyle="#0000eb";for(let A=0;A<30*Q;A++){let A=2*I()*Math.PI,C=I()**2*(10+17*Q);w.fillRect(g+Math.sin(A)*C,B+Math.cos(A)*C,1.8,1.8)}}C&&await C(),A.bindTexture(A.TEXTURE_2D,B),A.texParameteri(A.TEXTURE_2D,A.TEXTURE_MIN_FILTER,A.LINEAR_MIPMAP_LINEAR),A.texParameteri(A.TEXTURE_2D,A.TEXTURE_WRAP_T,A.CLAMP_TO_EDGE),A.texImage2D(A.TEXTURE_2D,0,A.RGBA,A.RGBA,A.UNSIGNED_BYTE,Q),A.generateMipmap(A.TEXTURE_2D),Q.width=Q.height=1}let w=`#version 300 es
uniform vec4 frame;
out vec2 at;
void main() {
  vec2 pos = vec2(gl_VertexID==1 ? 3. : -1., gl_VertexID==2 ? 3. : -1.);
  gl_Position=vec4(pos,0,1);
  at=(pos-frame.xy)/frame.zw;
}`,E=`#version 300 es
precision highp float;
uniform sampler2D map;
uniform mat3 basis;
uniform float progress, scale, phase;
in vec2 at;
out vec4 outColor;
const float pi=3.14159265;
${B.f}
float hash(vec2 c){
 vec3 d=fract(c.xyx*vec3(.1031,.11369,.13787));
 d+=dot(d,d.yzx+19.19);
 return fract((d.x+d.y)*d.z);
}
void main(){
 float r=length(at);
 // A twilight halo sits behind the smaller, luminous screens before the planet resolves.
 float solid=smoothstep(.438,.585,phase);
 float nearLimb=1.-smoothstep(1.,1.3,r);
 float night=smoothstep(.08,.34,phase)*(1.-solid);
 vec3 sky=vec3(.138,.159,.196)*night*(.36+exp(-abs(r-.96)*15.)*.5)*nearLimb;
 float mist=exp(-abs(r-1.)*32.)*smoothstep(.32,.445,phase)*(1.-solid);
 sky+=vec3(.57,.63,.71)*mist;
 if(r>=1.31 || phase<.438) {outColor=vec4(sky,sky.b); return;}
 float dist=r-1.;
 float light=max(0., dot(at/max(r,.001),normalize(vec2((.37+.24*progress)*(1.-smoothstep(.75,.99,phase)),1.))));
 float edge=.17+.83*pow(light,2.5);
 float gleam=pow(light,80.);
 float width=max(.0007,.5/scale);
 float inside=1.-smoothstep(-width,width,dist);
 vec3 atmosphere=glassLimb(dist,scale,edge,gleam);
 atmosphere*=1.-smoothstep(1.16,1.31,r);
 vec3 ground=vec3(0.);
 if(inside>0.){
  float z=sqrt(max(0.,1.-r*r));
  vec3 n=vec3(at,z);
  vec3 world=basis*n;
  vec2 uv=vec2(.5+atan(world.x,world.z)/(2.*pi),.5-asin(clamp(world.y,-1.,1.))/pi);
  vec3 geo=texture(map,uv).rgb;
  float daylight=smoothstep(-.62,.36,dot(n,normalize(vec3(.45,.86,-.6))));
  float rim=pow(1.-z,2.);
  float glancing=pow(1.-z,5.);
  vec3 ocean=mix(vec3(.015,.018,.024),vec3(.067,.075,.092),daylight);
  vec3 land=mix(vec3(.075,.088,.109),vec3(.19,.216,.248),daylight);
  ground=mix(ocean,land,geo.r);
  vec2 cells=uv*vec2(438.,219.);
  float aa=clamp(100./scale/max(z,.1),.018,.45);
  float dotMatrix=1.-smoothstep(.175-aa,.175+aa,length(fract(cells)-.5));
  float pattern=mix(dotMatrix,.098,smoothstep(.26,.45,aa))*(1.-smoothstep(.82,.931,phase));
  ground+=(.65+.35*hash(floor(cells)))*pattern*geo.r*vec3(.52,.57,.64);
  ground+=geo.g*vec3(.16,.178,.217)*(.64+.36*daylight);
  ground+=vec3(1.,.75,.56)*pow(geo.b,.85)*(1.72-.89*daylight);
  ground*=1.-.83*smoothstep(.836,.974,phase);
  ground+=vec3(.053,.075,.103)*rim;
  ground+=vec3(.28,.31,.343)*edge*(rim+.7*glancing)*(1.-.69*smoothstep(.838,.966,phase));
  ground+=vec3(.143,.164,.202)*pow(max(0.,dot(n,normalize(vec3(.35,.78,.22)))),6.);
  ground+=(hash(gl_FragCoord.xy)-.5)*.009;
 }
 // Premultiplied alpha lets the haze die away over the page's starfield.

 vec3 color=sky+solid*(inside*ground+atmosphere*mix(1.,.6,inside));
 // Keep every premultiplied colour component within alpha on WebKit.
 float alpha=max(solid*inside,max(color.r,max(color.g,color.b)));
 outColor=vec4(color,alpha);
}`,o=`#version 300 es
precision highp float;
uniform mat3 basis;
uniform float scale, progress, time;
uniform vec4 arrivals[9], frame;
out vec2 crossTrack;
out vec3 position;
out float alpha, amount;
vec3 place(vec2 ll) {
 vec2 w=radians(ll);
 return vec3(sin(w.x)*cos(w.y),sin(w.y),cos(w.x)*cos(w.y));
}
vec3 point(vec3 a, vec3 b, float lift, float x){
 float theta=acos(dot(a,b));
 vec3 dir=(sin((1.-x)*theta)*a+sin(x*theta)*b)/sin(theta);
 return dir*(1.002+sin(x*3.1415926)*lift);
}
void main(){
 vec4 flight=arrivals[gl_InstanceID];
 vec3 source=place(vec2(28.98,41.01))*basis;
 vec3 dest=place(flight.xy)*basis;
 float end=smoothstep(flight.w,flight.w+.176,progress);
 float index=float(gl_VertexID/2-1)/90.;
 float x=clamp(index,0.,1.)*end;
 position=point(source,dest,flight.z,x);
 vec2 diff=point(source,dest,flight.z,x+.002).xy-point(source,dest,flight.z,x-.002).xy;
 vec2 along=normalize(diff);
 float cap=index<0.?-1.:index>1.?1.:0.;
 vec2 offset=vec2((gl_VertexID%2==1)?1.:-1.,cap);
 crossTrack=offset*6.;
 vec2 finalPos=position.xy+(along*crossTrack.y+vec2(-along.y,along.x)*crossTrack.x)/scale;
 gl_Position=vec4(frame.xy+frame.zw*finalPos,0.,1.);
 float head=fract(time*.245+flight.w*5.);
 float beacon=length((position.xy-dest.xy))*scale;
 amount=exp(-beacon*.26)+exp(-abs(x-head)*47.)+.84*exp(-abs(x-end)*17.)*(1.-end);
 alpha=smoothstep(flight.w,flight.w+.035,progress)*(1.-smoothstep(.68,.88,progress));
}`,e=`#version 300 es
precision highp float;
in vec2 crossTrack;
in vec3 position;
in float alpha, amount;
out vec4 outColor;
void main(){
 if(alpha<=0.|| (position.z<0.&&length(position.xy)<1.)) discard;
 float d=length(crossTrack);
 float halo=exp(-.14*d*d);
 float beam=exp(-1.63*d*d);
 vec3 line=vec3(.80,.868,.976)*beam*.85+vec3(.26,.36,.52)*halo*.42;
 vec3 glint=vec3(1.,.91,.78)*(halo*.85 + beam);
 vec3 light=alpha*(line+amount*glint);
 outColor=vec4(light,max(light.r,max(light.g,light.b)));
}`,D=`#version 300 es
precision highp float;
uniform mat3 basis;
uniform float progress, scale, time;
uniform vec4 arrivals[9], frame;
out float alpha, pulse, home;
void main(){
 home=gl_VertexID==9?1.:0.;
 vec4 node=home>.5?vec4(28.98,41.01,.0,-.12):arrivals[gl_VertexID];
 vec2 w=radians(node.xy);
 vec3 point=vec3(sin(w.x)*cos(w.y),sin(w.y),cos(w.x)*cos(w.y))*basis;
 gl_Position=vec4(frame.xy+frame.zw*point.xy,0.,1.);
 pulse=fract(time*.53+node.w*3.);
 gl_PointSize=(home>.5?62.:33.)*clamp(scale/410.,.66,1.45);
 alpha=smoothstep(node.w+.1,node.w+.19,progress)*(1.-smoothstep(.7,.89,progress))*smoothstep(0.,.065,point.z);
}`,t=`#version 300 es
precision highp float;
in float alpha, pulse, home;
out vec4 outColor;
void main(){
 float d=length(gl_PointCoord-.5)*2.;
 float dotCore=1.-smoothstep(.092,.162,d);
 float pulseRing=home*(1.-pulse)*exp(-350.*pow(abs(d-.1-pulse*.8),2.));
 vec3 aura=vec3(.37,.52,.69)*exp(-8.2*d*d);
 vec3 color=dotCore*vec3(.94,.98,1.)+aura+vec3(.65,.75,.86)*.62*pulseRing;
 outColor=vec4(color*alpha,max(color.r,max(color.g,color.b))*alpha);
}`,a=new Float32Array([-.12,51.51,.22,.069,55.27,25.2,.22,.1,2.35,48.86,.135,.142,103.82,1.35,.32,.185,-74,40.71,.38,.225,18.42,-33.92,.25,.267,13.4,52.52,.105,.301,-7.59,33.57,.18,.343,77.21,28.61,.19,.374]),s=`#version 300 es
precision highp float;
uniform float phase, time, distanceZ, focal, aspect, layers;
uniform vec4 frame;
uniform float ratios[12];
out vec2 st;
flat out float ratio, imageId, brightness, dissolve, shine;

float seed(float n) {
  vec3 h = fract(vec3(n)*vec3(.2131,.1176,.0937));
  h += dot(h,h.yzx+32.83);
  return fract((h.x+h.y)*h.z);
}
mat2 spin(float t){ return mat2(cos(t),sin(t),-sin(t),cos(t)); }
void main() {
  int j=gl_InstanceID;
  float row=float(j/47-29), col=float(j%47-23);
  float k=seed(float(j)+17.);
  float h=seed(float(j)+732.);
  float i=seed(float(j)+324.);
  float hold=smoothstep(.28,.48,phase);
  float enter=smoothstep(.008,.088,phase);
  float turn=smoothstep(.147,.54,phase);
  float lat=.048*(row+.1*(i-.5)*(1.-hold));
  float lon=.076*(col+.23*sin(row*21.)+.17*(h-.5)*(1.-hold)) / max(cos(lat),.43);
  if(abs(lon)>1.74) {gl_Position=vec4(3.,3.,0.,1.);return;}
  lon+=turn*(.27+.042*sin(.32*time));
  float pitch=turn*(.055+.018*sin(time*.24));
  float roll=-.265*sin(phase*12.)+.026*sin(time*.28)*enter;
  mat2 bank=spin(roll), tilt=spin(pitch);
  vec3 n=vec3(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat));
  vec3 right=vec3(cos(lon),0.,-sin(lon)), up=cross(n,right);
  n.yz=tilt*n.yz; n.xy=bank*n.xy;
  right.yz=tilt*right.yz; right.xy=bank*right.xy;
  up.yz=tilt*up.yz; up.xy=bank*up.xy;
  float wobble=(.014*(h-.5)+.005*sin(time*.73+9.*k))*(1.-hold);
  vec3 centre=n*(1.+wobble);
  float facing=(n.z*(1.+distanceZ)-1.)*inversesqrt(max(.0001,1.+pow(1.+distanceZ,2.)-2.*(1.+distanceZ)*n.z));
  if(facing<.03 || (row==0.&&col==0.&&phase<.127)) {gl_Position=vec4(3.,3.,0.,1.);return;}
  float theta=(k-.5)*.42*(1.-hold);
  right=right*cos(theta)+n*sin(theta);
  st=vec2(float(gl_VertexID%2),float(gl_VertexID/2));
  imageId=mod(col+row*3.+mod(floor((col+row)*.25),2.)+672.,layers);
  ratio=ratios[int(imageId)];
  vec2 plate=spin(.215*(i-.5)*(1.-hold))*((st-.5)*vec2(ratio,1.));
  plate*=.037*mix(1.04,1.,step(.8,ratio))*min(1.,1.59/ratio)*(.92+.15*h);
  dissolve=smoothstep(.334+.082*k,.466+.06*k,phase);
  vec3 corner=centre+(right*plate.x+up*plate.y)*(1.-dissolve);
  float depth=1.+distanceZ-corner.z;
  vec2 offset=(st-.5)*vec2(1./aspect,1.)*.013*dissolve;
  vec2 pos=frame.xy+2.*focal*corner.xy/vec2(aspect,1.)/depth+offset;
  gl_Position=vec4(pos*depth,0.,depth);
  float surface=smoothstep(.03,.77,facing);
  float fade=(1.-smoothstep(.45+.094*i,.579+.025*i,phase));
  brightness=enter*(.14+.86*surface)*(.76+.24*i)*fade;
  if(row==0.&&col==0.) brightness*=smoothstep(.127,.212,phase);
  shine=.32+.55*h+.44*sin(k*17.+phase*21.+time);
}`,I=`#version 300 es
precision highp float;
uniform highp sampler2DArray panels;
in vec2 st;
flat in float ratio, imageId, brightness, dissolve, shine;
out vec4 pixel;
void main() {
  vec2 uv=vec2(st.x,1.-st.y);
  float bevel=ratio<.8?.048:.038;
  vec2 q=(abs(uv-.5)-.5)*vec2(ratio,1.)+bevel;
  float box=length(max(q,0.))+min(max(q.x,q.y),0.)-bevel;
  float f=clamp(fwidth(box),.0001,.05);
  float border=1.-smoothstep(-.014-f,-.014+f,box);
  vec3 surface=texture(panels,vec3(uv,imageId)).rgb;
  surface=mix(surface,vec3(.4,.43,.48),.08+.56*smoothstep(.15,.86,dissolve));
  surface=mix(vec3(.028,.032,.04),surface,border);
  surface+=vec3(.56,.62,.68)*smoothstep(-max(.008,f),0.,box);
  float coverage=1.-smoothstep(-f,f,box);
  surface*=coverage;
  vec3 light=mix(surface,vec3(.80,.868,.976)*(shine+.62),dissolve);
  float spot=1.-smoothstep(.08,.5,length(st-.5));
  light*=mix(1.,spot,dissolve);
  float alpha=max(coverage*(1.-dissolve),max(light.r,max(light.g,light.b)));
  pixel=vec4(light,alpha)*brightness;
}`;async function c(A,g,B,C){let Q=document.createElement("canvas"),w=Q.getContext("2d",{alpha:!1});Q.width=C?320:512,Q.height=.75*Q.width;let E=Math.min(12,B.length),o=new Float32Array(12);A.activeTexture(A.TEXTURE1),A.bindTexture(A.TEXTURE_2D_ARRAY,g);let e=1+Math.floor(Math.log2(Q.width));A.texStorage3D(A.TEXTURE_2D_ARRAY,e,A.RGBA8,Q.width,Q.height,E),A.texParameteri(A.TEXTURE_2D_ARRAY,A.TEXTURE_WRAP_T,A.CLAMP_TO_EDGE),A.texParameteri(A.TEXTURE_2D_ARRAY,A.TEXTURE_WRAP_S,A.CLAMP_TO_EDGE),A.texParameteri(A.TEXTURE_2D_ARRAY,A.TEXTURE_MIN_FILTER,A.LINEAR_MIPMAP_LINEAR);for(let g=0;g<E;g++){C&&g%3==0&&await C();let E=B[g],e="naturalWidth"in E?E.naturalWidth:E.width,D="naturalHeight"in E?E.naturalHeight:E.height;o[g]=Math.min(1.92,Math.max(.45,e/D)),w.fillStyle="white",w.fillRect(0,0,Q.width,Q.height),w.drawImage(E,0,0,Math.min(e,D*o[g]),Math.min(D,e/o[g]),0,0,Q.width,Q.height),A.texSubImage3D(A.TEXTURE_2D_ARRAY,0,0,0,g,Q.width,Q.height,1,A.RGBA,A.UNSIGNED_BYTE,Q)}return A.generateMipmap(A.TEXTURE_2D_ARRAY),A.activeTexture(A.TEXTURE0),Q.width=Q.height=1,{n:E,ratios:o}}async function i(A,g,B,C,i,M){if(!g.length)throw Error("Project pages unavailable");let h=new Float32Array(4);function r(g,B){let Q=A.createProgram();for(let[w,E]of(C.push(Q),[[A.VERTEX_SHADER,g],[A.FRAGMENT_SHADER,B]])){let g=A.createShader(w);A.shaderSource(g,E),A.compileShader(g),A.attachShader(Q,g),A.deleteShader(g)}return A.linkProgram(Q),Q}let l=B&&A.getExtension("KHR_parallel_shader_compile"),F=r(w,E),n=r(o,e),U=r(D,t),R=r(s,I);B&&(A.flush(),await B()),await Q(A,i,B);let G=await c(A,M,g,B);if(B){await B();for(let g=0;l&&g<24&&!C.every(g=>A.getProgramParameter(g,l.COMPLETION_STATUS_KHR));g++)await B()}function H(g){if(!A.getProgramParameter(g,A.LINK_STATUS))throw Error(A.getAttachedShaders(g)?.map(g=>A.getShaderInfoLog(g)).join("\n")||A.getProgramInfoLog(g)||"Earth program unavailable");(A.useProgram(g),A.uniform4fv(A.getUniformLocation(g,"arrivals[0]"),a),g===R)&&(A.uniform1i(A.getUniformLocation(g,"panels"),1),A.uniform1f(A.getUniformLocation(g,"layers"),G.n),A.uniform1fv(A.getUniformLocation(g,"ratios[0]"),G.ratios));let B={frame:A.getUniformLocation(g,"frame"),phase:A.getUniformLocation(g,"phase"),distanceZ:A.getUniformLocation(g,"distanceZ"),focal:A.getUniformLocation(g,"focal"),aspect:A.getUniformLocation(g,"aspect"),basis:A.getUniformLocation(g,"basis"),progress:A.getUniformLocation(g,"progress"),scale:A.getUniformLocation(g,"scale"),time:A.getUniformLocation(g,"time")};return(C,Q,w,E,o,e=0,D=0)=>{A.useProgram(g),A.uniform4fv(B.frame,h),A.uniform1f(B.phase,o),A.uniform1f(B.focal,D),A.uniform1f(B.distanceZ,e),A.uniform1f(B.aspect,A.canvas.width/A.canvas.height),A.uniformMatrix3fv(B.basis,!1,C),A.uniform1f(B.progress,Q),A.uniform1f(B.time,E),A.uniform1f(B.scale,w)}}return{planet:H(F),routes:H(n),nodes:H(U),mosaic:H(R),frame:h}}function M(A,g,B){let C=Math.max(0,Math.min(1,(B-A)/(g-A)));return C*C*(3-2*C)}let h=(A,g,B)=>A+(g-A)*B;async function r(A,g,B){let Q=A.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1});if(!Q)throw Error("Network requires WebGL2");let w=(0,C.o)(),E=async()=>{if(await (0,C.r)(),!B()||Q.isContextLost())throw Error("Earth preparation interrupted")},o=[],e=Q.createTexture(),D=Q.createTexture(),t=()=>{for(let A of(Q.useProgram(null),o))Q.deleteProgram(A);Q.deleteTexture(e),Q.deleteTexture(D)},a=await i(Q,g,w?E:void 0,o,e,D).catch(A=>{throw t(),A}),s=new Float32Array(9),I=0;return{resize(g,B){if(!(g&&B))return;let w=Math.min((0,C.t)(2),Math.max(1.14,devicePixelRatio),Math.sqrt(237e4/g/B));A.width=Math.round(g*w),A.height=Math.round(B*w),I=g/B,Q.viewport(0,0,A.width,A.height)},draw(g,B){if(!I||Q.isContextLost())return;let C=g<0;C&&(g=.7);let E=I<=1.07,o=C?0:M(.38,.655,g),e=M(.78,.998,g),D=.65*Math.min(1,.57+.36*I),t=(E?.083:.055)*Math.exp(7.16*h(g,.398,M(.31,.49,g))),c=C?Math.min(.42*I,.425):E?Math.min(.395*I,.195):Math.min(.26*I,.37),i=(3.25*Math.max(1,I)-c)*e*e,r=h(D/Math.sqrt(t*(t+2)),c,M(.278,.57,g))+i,l=Math.sqrt(1+(D/r)**2)-1,F=h(h(.5,E?.5:.7,o),.5,e),n=h(.5,E?.315:.5,o),U=n-c,R=n+i+(.54-U)*e**3-.09*Math.sin(e*Math.PI)**2;a.frame[0]=2*F-1,a.frame[1]=1-2*R,a.frame[2]=2*r/I,a.frame[3]=2*r;let G=M(.478,.97,g),H=.47+(g-.69)*1.68+.047*Math.sin(.39*B),Y=.44-.25*(g-.69)+.026*Math.cos(.24*B)-.86*e,k=-.09+(g-.67)*.9,f=Math.cos(H),x=Math.sin(H),J=Math.cos(Y),m=Math.sin(Y),d=Math.cos(k),L=Math.sin(k);s[0]=f*d-x*m*L,s[1]=J*L,s[2]=-x*d-f*m*L,s[3]=-f*L-x*m*d,s[4]=J*d,s[5]=x*L-f*m*d,s[6]=J*x,s[7]=m,s[8]=J*f;let p=r*A.height;if(Q.disable(Q.BLEND),Q.clear(Q.COLOR_BUFFER_BIT),g>.08){if(w){let g=Math.ceil(1.31*p)+1;Q.enable(Q.SCISSOR_TEST),Q.scissor(Math.floor(F*A.width)-g,Math.floor((1-R)*A.height)-g,2*g,2*g)}a.planet(s,G,p,B,g),Q.drawArrays(Q.TRIANGLES,0,3),w&&Q.disable(Q.SCISSOR_TEST)}Q.enable(Q.BLEND),g>.008&&g<.609&&(Q.blendFunc(Q.ONE,Q.ONE_MINUS_SRC_ALPHA),a.mosaic(s,G,p,B,g,l,D),Q.drawArraysInstanced(Q.TRIANGLE_STRIP,0,4,2773)),g>.5&&G<.89&&(Q.blendFunc(Q.ONE,Q.ONE),a.routes(s,G,p,B,g),Q.drawArraysInstanced(Q.TRIANGLE_STRIP,0,186,9),a.nodes(s,G,p,B,g),Q.drawArrays(Q.POINTS,0,10))},dispose:t}}A.s(["createNetworkEarth",0,r])};
Rush.parts[18545] = e=>{"use strict";var t=e.i(45956);let o=[[[100,934],[159,806,245,593,298,457],[313,422,331,399,371,400],[390,397,410,403,440,423],[473,443,501,450,528,425],[647,308,782,178,900,65]],[[100,934],[221,827,354,706,466,601],[497,573,535,565,565,583],[596,603,619,619,647,613],[683,609,703,583,716,548],[775,390,846,204,900,65]]],r=`#version 300 es
precision highp float;
in vec3 normal;
in vec3 position;
in float seam;
uniform vec2 clock;
out vec4 color;
float light(float d,float width) {
  float v=d/width;
  return exp(-v*v);
}
void main(){
  vec3 n = normalize(normal);
  vec3 eye = normalize(vec3(position.xy,position.z - 2.64));
  vec3 r = reflect(eye,n);
  float fresnel = pow(1.-abs(dot(eye,n)),3.);
  float edge = position.x + position.y;
  float pulse = smoothstep(.48,.82,clock.x);
  float sweep = light(edge + 1.36 - 2.72*pulse,.18);
  float shift = .18*sin(clock.y*.7)*(1.-seam);
  // Long studio softboxes, a pair of thin kicker lights and a dark floor.
  float key = r.y + .47*r.x - .09*r.z + shift;
  float side = r.x - .16*r.y + .1*r.z;
  float strip = r.y + .88*r.x - .23*r.z;
  float fill = light(key-.76,.23)*.4 + light(key-.74,.085)*.53;
  fill += light(key-.6,.12)*.12;
  fill += light(side+.78,.18)*.28 + light(side+.72,.061)*.45;
  fill += light(strip+.96,.26)*.16 + light(strip+.88,.083)*.31;
  fill += light(strip+.69,.04)*.24;
  float cool = light(side-.89,.092) + .23*light(side-.5,.3);
  // The last reflection of the glass travels along the bend, even in the small logo.
  float width=.042+.55*fwidth(key);
  vec3 band=(key-.60+vec3(.023,0.,-.023))/width;
  vec3 dispersion=exp(-band*band);
  vec3 ink = vec3(.024,.027,.038) + vec3(.042,.047,.053)*(.5+.5*r.y);
  vec3 finish = ink + vec3(.96,.975,1.)*fill*(1.-.43*seam) + vec3(.28,.30,.33)*cool;
  finish += vec3(.48,.51,.56)*fresnel*(1.-.48*seam);
  finish += vec3(.53,.56,.61)*sweep*(.35+fill) + dispersion*.46;
  finish += vec3(.33,.36,.40)*seam*(smoothstep(.36,.91,edge)+.46*light(strip-.62,.18));
  color = vec4(finish,1.);
}`;async function i(e,i){let l,a=(0,t.o)(),s=a?56:84,n=a?2:1,c=e.getContext("webgl2",{alpha:!0,antialias:!0,depth:!0});if(!c)throw Error("Signature requires WebGL2");let h=a&&c.getExtension("KHR_parallel_shader_compile"),f=c.createProgram();for(let[e,t]of[[c.VERTEX_SHADER,`#version 300 es
precision highp float;
uniform highp sampler2D profile;
uniform vec2 clock;
out vec3 normal;
out vec3 position;
out float seam;

const float tau = 6.283185307;
mat2 turn(float a){ return mat2(cos(a),sin(a),-sin(a),cos(a)); }
float progress, settle, time, pull;
vec3 surface(int row, float theta) {
  vec4 edge = texelFetch(profile, ivec2(row,0), 0);
  float u = float(row) / 320.;
  float t = (u - .5) * tau;
  float x = -cos(u*.5*tau);
  float r = sin(u*.5*tau);
  float v = cos(theta);
  float z = sin(theta);

  // A travelling ripple in the shell straightens as the tips draw apart.
  vec3 drop = vec3(x,r*v,r*z);
  float wave = .110*sin(dot(drop,vec3(2.6,1.25,1.7)) + time*.72)
    + .076*sin(dot(drop,vec3(-2.1,3.,2.3)) - time*.48)
    + .059*cos(dot(drop,vec3(1.4,-2.5,4.5)) + time*.6);
  drop *= .329 * (1.+wave);
  drop.x *= 1. + pull*.38;
  drop.yz *= 1. - pull*.48;
  drop.y += pull*.095*sin(3.92*x - 1.2*progress);
  drop.z += pull*.12*cos(3.97*x + time*.34);
  drop.xy = turn(.826)*drop.xy;

  vec2 axis = (edge.xy+edge.zw)*.5;
  vec2 radius = (edge.xy-edge.zw)*.5;
  float depth = (.23*length(radius)+.084*sin(u*tau*.5))*z;
  depth += .018*sin(t*.92-.68)*sin(u*tau*.5);
  vec3 mark = vec3(axis + radius*v, depth);
  vec3 p = mix(drop,mark,settle);

  // Turn in the lens before unfolding onto the exact vector profile.
  p.xz = turn(-.86*pull)*p.xz;
  p.xy = turn((-1. + .22*sin(.3*time))*(1.-settle) + .32*pull)*p.xy;
  return p*(1.-.09*pull);
}

void main() {
  progress = clock.x;
  time = clock.y;
  settle = smoothstep(.19,.79,progress);
  pull = sin(3.14159265*smoothstep(.13,.77,progress));
  int i = (gl_VertexID/2)*${n};
  float theta = float(gl_InstanceID + gl_VertexID%2)*tau/${s}.;
  vec3 p = surface(i,theta);
  int k = clamp(i,1,319);
  vec3 du = surface(min(k+4,320),theta) - surface(max(k-4,0),theta);
  vec3 dv = surface(k,theta+.002) - surface(k,theta-.002);
  normal = normalize(cross(dv,du));
  position = p;
  seam = settle;
  float lens = 1. - .39*(1.-settle)*p.z;
  gl_Position = vec4(2.*p.xy,-p.z,lens);
}`],[c.FRAGMENT_SHADER,r]]){let o=c.createShader(e);c.shaderSource(o,t),c.compileShader(o),c.attachShader(f,o),c.deleteShader(o)}if(c.linkProgram(f),a){c.flush();for(let e=0;e<16;e++){if(await (0,t.r)(),!i()||c.isContextLost())return void c.deleteProgram(f);if(!h||c.getProgramParameter(f,h.COMPLETION_STATUS_KHR))break}}if(!c.getProgramParameter(f,c.LINK_STATUS)){let e=c.getProgramInfoLog(f);throw c.deleteProgram(f),Error("Signature shader unavailable: "+e)}let p=c.createTexture();c.bindTexture(c.TEXTURE_2D,p),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.NEAREST),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.NEAREST),c.texImage2D(c.TEXTURE_2D,0,c.RGBA32F,321,1,0,c.RGBA,c.FLOAT,(l=new Float32Array(1284),o.forEach((e,t)=>{let o=[{x:e[0][0],y:e[0][1],s:0}];for(let t=1;t<e.length;t++){let r=e[t-1],i=e[t];for(let e=1;e<=84;e++){let t=e/84,l=1-t,a=e=>l**3*r[r.length-2+e]+3*l*l*t*i[e]+3*l*t*t*i[e+2]+t**3*i[e+4],s=a(0),n=a(1),c=o[o.length-1];o.push({x:s,y:n,s:c.s+Math.hypot(s-c.x,n-c.y)})}}let r=1;for(let e=0;e<=320;e++){let i=o[o.length-1].s*(e/320);for(;o[r].s<i;)r++;let a=o[r-1],s=o[r],n=(i-a.s)/(s.s-a.s);l[4*e+2*t]=(a.x+(s.x-a.x)*n)/1e3-.5,l[4*e+2*t+1]=.5-(a.y+(s.y-a.y)*n)/1e3}}),l));let d=c.getUniformLocation(f,"clock");return{resize(o,r){let i=Math.min(1024,Math.ceil(Math.min(o,r)*Math.min((0,t.t)(2),Math.max(1.5,devicePixelRatio))));i&&(e.width!==i||e.height!==i)&&(e.width=e.height=i,c.viewport(0,0,i,i))},draw(e,t){c.isContextLost()||(c.clear(c.COLOR_BUFFER_BIT|c.DEPTH_BUFFER_BIT),c.enable(c.DEPTH_TEST),c.useProgram(f),c.uniform2f(d,e,t),c.drawArraysInstanced(c.TRIANGLE_STRIP,0,(320/n+1)*2,s))},dispose(){c.deleteTexture(p),c.deleteProgram(f)}}}e.s(["createSignature",0,i])};
Rush.parts[3902] = A=>{"use strict";var B=A.i(94295),g=A.i(35968);let C=`#version 300 es
void main(){
 gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`,Q=`#version 300 es
precision highp float;
uniform sampler2D atlas;
uniform vec3 globe;
uniform vec2 eye;
out vec4 colour;
${B.f}
float grain(vec2 p){
 vec3 q=fract(p.xyx*.1031);
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float valnoise(vec2 uv){
 vec2 q=floor(uv);
 vec2 f=fract(uv);
 f=f*f*(3.-2.*f);
 return mix(mix(grain(q),grain(q+vec2(1.,0.)),f.x),mix(grain(q+vec2(0.,1.)),grain(q+1.),f.x),f.y);
}
void main(){
 vec2 at=(gl_FragCoord.xy-globe.xy)/globe.z;
 float d=length(at)-1.;
 float sun=max(dot(at/max(.0001,length(at)),normalize(vec2(.24,1.))),0.);
 float day=.12+.88*sun*sun;
 vec3 sky=glassLimb(d,globe.z,day,pow(sun,120.));
 float land=1.-smoothstep(-1.,1.,d*globe.z);
 if(d<0.){
  float z=sqrt(max(0.,1.-dot(at,at)));
  vec2 uv=vec2(.5+(eye.x+atan(at.x,cos(eye.y)*z-sin(eye.y)*at.y))/6.2831853,.5-asin(clamp(cos(eye.y)*at.y+sin(eye.y)*z,-1.,1.))/3.14159265);
  vec3 geo=texture(atlas,uv).rgb;
  vec3 sea=vec3(.022,.026,.035);
  vec2 terrain=uv*vec2(186.,156.);
  float relief=valnoise(terrain)+valnoise(terrain*4.)*.6+valnoise(terrain*12.)*.42;
  vec3 soil=vec3(.11,.125,.146)*(.55+relief*.38);
  vec3 ground=mix(sea,soil,geo.r)+vec3(.11,.128,.147)*geo.g;
  ground+=pow(1.-z,2.)*vec3(.222,.25,.292)*day;
  float light=pow(geo.b,.78)*(.45+1.5*grain(floor(uv*vec2(8192.,4096.))));
  ground+=vec3(1.,.75,.56)*light*(.6+.4*z)*geo.r;
  sky+=ground*land;
 }
 float alpha=min(1.,land+max(sky.r,max(sky.g,sky.b)));
 colour=vec4(min(vec3(1.),sky)+(grain(gl_FragCoord.xy)-.5)*.014*alpha,alpha);
}`,w=Math.PI/180;function E(A,B,g){let C=Math.max(0,Math.min(1,(A-B)/(g-B)));return C*C*(3-2*C)}function D(A,B){return[Math.sin(A*w)*Math.cos(B*w),Math.sin(B*w),Math.cos(A*w)*Math.cos(B*w)]}let I=D(29.04,40.98),M=D(4.77,51.82),o=Math.acos(I.reduce((A,B,g)=>A+B*M[g],0));A.s(["createAtlas",0,function(A){let B=A.getContext("2d"),D=function(){let A=document.createElement("canvas"),B=A.getContext("webgl2",{antialias:!1,depth:!1,alpha:!0});if(!B)return;let w=B.createProgram();for(let[A,g]of[C,Q].entries()){let C=B.createShader(A?B.FRAGMENT_SHADER:B.VERTEX_SHADER);B.shaderSource(C,g),B.compileShader(C),B.attachShader(w,C),B.deleteShader(C)}if(B.linkProgram(w),!B.getProgramParameter(w,B.LINK_STATUS))return void B.deleteProgram(w);B.useProgram(w);let E=function(A){let B=document.createElement("canvas");B.width=4096,B.height=B.width/2;let C=B.getContext("2d",{alpha:!1}),Q=atob(g.C),w=0,E=()=>{let A=0,B=0,g=0;do A|=(127&(B=Q.charCodeAt(w++)))<<g,g+=7;while(128&B)return A},D=()=>{let A=E();return A>>>1^-(1&A)},I=0,M=0;for(C.beginPath();w<Q.length;){let A=E();for(let B=0;B<A;B++)I+=D(),M+=D(),0===B?C.moveTo(I,M):C.lineTo(I,M);C.closePath()}C.fillStyle="red",C.fill("evenodd"),C.globalCompositeOperation="lighter",C.lineWidth=1,C.strokeStyle="#00f000",C.stroke();let o=12356,F=()=>(o=Math.imul(o,1664525)+0x3c6ef35f>>>0)/0x100000000,c=atob(g.E);for(let A=0;A<c.length;A+=5){let B=256*c.charCodeAt(A)+c.charCodeAt(A+1),g=256*c.charCodeAt(A+2)+c.charCodeAt(A+3),Q=c.charCodeAt(A+4)/200*(.3+.68*F());for(let A=0;A<6*Q;A++){let A=B,w=g,E=F()*Math.PI*2,D=4+27*F()*Q;for(let B=0;B<D;B++)A+=2*Math.sin(E),w+=1.4*Math.cos(E),E+=F()-.5,C.fillStyle="#000006",C.fillRect(A-2,w-2,4,4),C.fillStyle=.24>F()?"#0000b6":"#000038",C.fillRect(A+2*F()-1,w+2*F()-1,1,1)}}let e=A.createTexture();return A.bindTexture(A.TEXTURE_2D,e),A.texParameteri(A.TEXTURE_2D,A.TEXTURE_MIN_FILTER,A.LINEAR_MIPMAP_LINEAR),A.texParameteri(A.TEXTURE_2D,A.TEXTURE_WRAP_T,A.CLAMP_TO_EDGE),A.texImage2D(A.TEXTURE_2D,0,A.RGBA,A.RGBA,A.UNSIGNED_BYTE,B),A.generateMipmap(A.TEXTURE_2D),B.width=B.height=1,e}(B),D=B.getUniformLocation(w,"globe"),I=B.getUniformLocation(w,"eye");return{render(g,C,Q,w,E,M,o){if(!B.isContextLost())return(A.width!==g||A.height!==C)&&(A.width=g,A.height=C,B.viewport(0,0,g,C)),B.uniform3f(D,Q,C-w,E),B.uniform2f(I,M,o),B.drawArrays(B.TRIANGLES,0,3),A},dispose(){B.deleteTexture(E),B.deleteProgram(w),B.getExtension("WEBGL_lose_context")?.loseContext()}}}(),F=-1;return{draw(g){let C=A.clientWidth,Q=A.clientHeight;if(!C||!Q)return;let c=Math.min(2,window.devicePixelRatio,Math.sqrt(17e5/(C*Q))),e=Math.round(C*c),U=Math.round(Q*c);if(A.width!==e||A.height!==U)A.width=e,A.height=U;else if(g===F)return;F=g,B.setTransform(e/C,0,0,U/Q,0,0),B.clearRect(0,0,C,Q);let R=E(g,0,.77),G=Math.min(C,Q)*(.4+1.07*R+.16*g),s=(79-61*E(g,0,.53)-1.6*g)*w,H=(11-13*R)*w,t=.5*C,Y=.51*Q+.75*G*E(g,0,.67),k=D?.render(e,U,t*c,Y*c,G*c,s,H);if(k)B.drawImage(k,0,0,C,Q);else{let A=B.createRadialGradient(t,Y,0,t,Y,1.2*G);A.addColorStop(0,"#07080a"),A.addColorStop(.8,"#313640"),A.addColorStop(.829,"#c99372"),A.addColorStop(.833,"#f3f7ff"),A.addColorStop(.84,"#617589"),A.addColorStop(1,"#090a0e00"),B.fillStyle=A,B.fillRect(0,0,C,Q)}for(let A of[!0,!1]){let g=B.createLinearGradient(0,0,A?C:0,A?0:Q);g.addColorStop(0,"transparent"),g.addColorStop(.12,"black"),g.addColorStop(.81,"black"),g.addColorStop(1,"transparent"),B.globalCompositeOperation="destination-in",B.fillStyle=g,B.fillRect(0,0,C,Q)}if(B.globalCompositeOperation="source-over",g<.27)return;function h(A){let B=Math.sin((1-A)*o)/Math.sin(o),g=Math.sin(A*o)/Math.sin(o),[C,Q,w]=I.map((A,C)=>B*A+g*M[C]),E=G*(1+.097*Math.sin(Math.PI*A));return{x:t+E*(Math.cos(s)*C-Math.sin(s)*w),y:Y-E*(Math.cos(H)*Q-Math.sin(H)*(Math.cos(s)*w+Math.sin(s)*C))}}let a=E(g,.34,.64),J=h(a);B.save(),B.beginPath();for(let A=0;A<=80;A++){let g=h(A/80*a);B.lineTo(g.x,g.y)}B.globalAlpha=E(g,.27,.38),B.shadowColor="#a6c9ee",B.shadowBlur=6*c,B.lineWidth=1.3,B.strokeStyle="#e8f4ff",B.stroke(),B.fillStyle="white",B.beginPath(),B.arc(J.x,J.y,2.6,0,2*Math.PI),B.fill();let i=Math.min(23,Math.max(15,.027*C));for(let[A,Q]of(B.font="500 "+i+"px -apple-system, BlinkMacSystemFont, Arial, sans-serif",B.textAlign="center",["Kadıköy","Amsterdam"].entries())){let{x:w,y:D}=h(A);B.globalAlpha=A?E(g,.56,.67):E(g,.27,.38),B.shadowColor="#aad1fc",B.shadowBlur=10*c,B.beginPath(),B.arc(w,D,4.4,0,2*Math.PI),B.fill(),B.beginPath(),B.arc(w,D,11,0,2*Math.PI),B.strokeStyle="#c2ddf7ba",B.lineWidth=1,B.stroke(),B.shadowColor="#010307",B.shadowBlur=5*c;let I=B.measureText(Q).width/2+7,M=Math.max(I,Math.min(C-I,w)),o=D+i+17;B.strokeStyle="#090b0f88",B.lineWidth=2,B.strokeText(Q,M,o),B.fillText(Q,M,o)}B.restore()},dispose(){D?.dispose()}}}])};
Rush.parts[45055] = e=>{"use strict";var t=e.i(55880),r=e.i(21663),i=e.i(99925),a=e.i(37821),o=e.i(80075),n=e.i(56850),l=e.i(53222);let s=`
  precision highp float;
  uniform vec3 uColor;
  uniform float uMetal;
  uniform float uSurface;
  uniform float uPower;
  uniform vec2 uWindow;
  uniform sampler2D tMap;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec2 vUv;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 view = normalize(vView);
    vec3 reflection = reflect(-view, n);
    float key = max(dot(n, normalize(vec3(-.6, .9, 1.5))), 0.);
    float fill = max(dot(n, normalize(vec3(1., -.3, .8))), 0.);
    float softbox = pow(max(dot(reflection, normalize(vec3(-.65, .8, 1.))), 0.), 18.);
    float edgeLight = pow(max(dot(reflection, normalize(vec3(.9, .2, .25))), 0.), 42.);
    float fresnel = pow(1. - max(dot(n, view), 0.), 4.);
    vec3 base = uSurface > 1.5 ? texture2D(tMap, vUv).rgb : uColor;
    vec3 color = base * (.42 + .48 * key + .16 * fill) + (softbox * .75 + edgeLight * .9 + fresnel * .17) * uMetal;
    if (uSurface > .5 && uSurface < 1.5) {
      // uWindow: how far down the page the window starts, and how much of the page it shows.
      vec3 page = texture2D(tMap, vec2(vUv.x, 1. - (uWindow.x + (1. - vUv.y) * uWindow.y))).rgb;
      color = mix(vec3(.012, .013, .017), page, uPower) + vec3(softbox * .05 + fresnel * .05);
    }
    gl_FragColor = vec4(color, 1.);
  }
`,c={W:3.04,D:2.15,BASE:.11,H:2.13,LID:.05},f={W:2.86,H:2.86/1.65,Y:c.H-.06-2.86/1.65/2};function u(e,t){return(r,i,a,n=0,l=0,s=0,c=!1)=>{t.push(i);let f=new o.f(e,{geometry:i,program:a});return f.position.set(n,l,s),f.setParent(r),c&&(f.rotation.x=-Math.PI/2),f}}let{W:h,D:d,BASE:p,H:m,LID:v}=c,{W:g,H:w}=f,x=[0,.5],M=[.08,.5],y=[.54,.94];e.s(["createLaptopModel",0,function(e,o){let b,P,A,S,z,I,E,F=new r.f({canvas:o,alpha:!0,antialias:!0,depth:!0,dpr:Math.min(window.devicePixelRatio||1,1.5)}),R=F.gl;R.clearColor(0,0,0,0);let C=new a.f,L=new a.f;L.setParent(C);let W=new t.f(R,{fov:30,near:.1,far:60});W.position.z=12;let T=(b=[],A=(P=document.createElement("canvas")).getContext("2d"),P.width=1024,P.height=Math.round(1024*c.D/c.W),S=(e,t,r,i,a,o)=>{A.fillStyle=o,A.beginPath(),A.roundRect(e,t,r,i,a),A.fill()},A.fillStyle="#ced0d5",A.fillRect(0,0,P.width,P.height),S(84,34,856,372,14,"#bcbec3"),z=46,[[14,30],[14,54],[14,54],[13,54],[12,54],[10,54]].forEach(([e,t],r)=>{let i=(832-8*(e-1))/e;for(let a=0;a<e;a++){if(5===r&&a>=3&&a<=5){3===a&&S(96+a*(i+8),z,3*i+16,t,7,"#16171a");continue}S(96+a*(i+8),z,i,t,7,"#16171a")}z+=t+7}),S(322,446,380,228,16,"#c4c6cb"),A.strokeStyle="#afb1b6",A.lineWidth=2,A.beginPath(),A.roundRect(322,446,380,228,16),A.stroke(),I=new i.f(R,{image:P,generateMipmaps:!1,minFilter:R.LINEAR,magFilter:R.LINEAR}),E=(e,t,r=0,i=I)=>{let a=new n.f(R,{vertex:l.vertex,fragment:s,uniforms:{uColor:{value:e},uMetal:{value:t},uSurface:{value:r},uPower:{value:0},uWindow:{value:[0,1]},tMap:{value:i}}});return b.push(a),a},{programs:b,deckTexture:I,aluminum:E([.81,.82,.85],.55),deck:E([1,1,1],.4,2),black:E([.009,.011,.016],.12),lens:E([.03,.04,.07],.3),screen:e=>E([1,1,1],0,1,e)}),N=new i.f(R,{generateMipmaps:!0,minFilter:R.LINEAR_MIPMAP_LINEAR,magFilter:R.LINEAR,anisotropy:8}),j=T.screen(N),k=function(e,t,r){let{W:i,D:o,BASE:n,H:s,LID:h}=c,d=new a.f,p=new a.f;p.setParent(d);let m=new a.f;m.position.set(0,n/2,-o/2+.02),m.setParent(d);let v=[],g=[],w=u(e,v),x=u(e,g);return w(p,(0,l.bodyGeometry)(e,i,o,n,.14,.035),t.aluminum,0,0,0,!0),w(p,(0,l.faceGeometry)(e,i-.04,o-.04,.12),t.deck,0,n/2+.001,0,!0),x(m,(0,l.bodyGeometry)(e,i,s,h,.14,.02),t.aluminum,0,s/2,-h/2),x(m,(0,l.faceGeometry)(e,i-.05,s-.05,.12),t.black,0,s/2,.001),x(m,(0,l.faceGeometry)(e,f.W,f.H,.02),r,0,f.Y,.003),x(m,(0,l.faceGeometry)(e,.028,.028,.014),t.lens,0,s-.045,.002),(0,l.batchDevice)(e,p,v),(0,l.batchDevice)(e,m,g),{root:d,hinge:m,geometries:[...v,...g]}}(R,T,j),D=k.root;D.setParent(L);let U=k.hinge,G=T.programs,H=T.deckTexture,O=1024/(g/w)/4096,V=j.uniforms.uWindow.value,B=!1,_=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},Y=(e,[t,r])=>_((e-t)/(r-t)),q=e=>{let t=Y(e,M);U.rotation.x=Math.PI/2-t*(Math.PI/2+.3),D.position.set(0,-.08-.92*t,.55*t),L.rotation.set(.52-.2*t,0,0),j.uniforms.uPower.value=B?_((t-.3)/.45):0,V[0]=Y(e,y)*(1-O),V[1]=O},K=12,Z=!0,J=!1,Q=!1,X=0,$=Number(e.dataset.laptopProgress??0),ee=()=>{if(X=0,Z&&J&&!Q&&!document.hidden){let t,r,i;q($),t=Y($,x),i=(r=K*(.68+.32*t))*Math.tan(15*Math.PI/180)*1.25*(1-t),W.position.set(0,i,r),W.lookAt([0,i,0]),F.render({scene:C,camera:W}),"webgl"!==e.dataset.laptopRenderer&&(e.dataset.laptopRenderer="webgl")}},et=()=>{X||!Z||!J||Q||document.hidden||(X=requestAnimationFrame(ee))},er=()=>{$=Number(e.dataset.laptopProgress??0),cancelAnimationFrame(X),ee()},ei=()=>{F.setSize(e.clientWidth,e.clientHeight);let t=e.clientWidth/Math.max(1,e.clientHeight);W.perspective({aspect:t});let r=t<1?.92:.74,i=.6*Math.tan(15*Math.PI/180),a=Math.tan(15*Math.PI/180)*t*r,o=(e,t,r,o)=>{let n=0;for(let l of t)for(let t of r)for(let r of o){let o=e[0]*l+e[4]*t+e[8]*r+e[12],s=e[1]*l+e[5]*t+e[9]*r+e[13],c=e[2]*l+e[6]*t+e[10]*r+e[14];n=Math.max(n,c+Math.abs(o)/a*1.04,c+Math.abs(s)/i*1.04)}return n},n=6;for(let e=30;e<=60;e++)q(e/60),C.updateMatrixWorld(),n=Math.max(n,o(D.worldMatrix,[-h/2,h/2],[-p/2,p/2],[-d/2,d/2]),o(U.worldMatrix,[-h/2,h/2],[0,m],[-v,0]));K=n,q($),et()},ea=new IntersectionObserver(([e])=>{(J=e.isIntersecting)?et():(cancelAnimationFrame(X),X=0)}),eo=new ResizeObserver(ei),en=t=>{t.preventDefault(),Q=!0,cancelAnimationFrame(X),X=0,delete e.dataset.laptopRenderer},el=()=>{document.hidden?(cancelAnimationFrame(X),X=0):et()},es=new Image;return es.decoding="async",es.onload=()=>{Z&&!Q&&(N.image=es,B=!0,et())},es.src="site/sora-site.webp",ea.observe(e),eo.observe(e),e.addEventListener("laptop-progress",er),o.addEventListener("webglcontextlost",en),document.addEventListener("visibilitychange",el),ei(),()=>{Z=!1,cancelAnimationFrame(X),es.onload=null,ea.disconnect(),eo.disconnect(),e.removeEventListener("laptop-progress",er),o.removeEventListener("webglcontextlost",en),document.removeEventListener("visibilitychange",el),delete e.dataset.laptopRenderer,k.geometries.forEach(e=>e.remove()),G.forEach(e=>e.remove()),R.deleteTexture(H.texture),R.deleteTexture(N.texture)}}],45055)};
Rush.parts[53222] = e=>{"use strict";var t=e.i(55880),r=e.i(94964),i=e.i(80075),o=e.i(56850),a=e.i(21663),n=e.i(99925),l=e.i(37821);let s=`
  precision highp float;
  attribute vec3 position;
  attribute vec3 normal;
  attribute vec2 uv;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform mat3 normalMatrix;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec2 vUv;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.);
    vNormal = normalize(normalMatrix * normal);
    vView = -view.xyz;
    vUv = uv;
    gl_Position = projectionMatrix * view;
  }
`,f=`
  precision highp float;
  uniform vec3 uColor;
  uniform float uMetal;
  uniform float uScreen;
  uniform sampler2D tScreen;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec2 vUv;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 view = normalize(vView);
    vec3 reflection = reflect(-view, n);
    float key = max(dot(n, normalize(vec3(-.6, .9, 1.5))), 0.);
    float fill = max(dot(n, normalize(vec3(1., -.3, .8))), 0.);
    float softbox = pow(max(dot(reflection, normalize(vec3(-.65, .8, 1.))), 0.), 18.);
    float edgeLight = pow(max(dot(reflection, normalize(vec3(.9, .2, .25))), 0.), 42.);
    float fresnel = pow(1. - max(dot(n, view), 0.), 4.);
    vec3 color = uColor * (.42 + .48 * key + .16 * fill);
    color += (softbox * .75 + edgeLight * .9 + fresnel * .17) * uMetal;
    if (uScreen > 1.5) {
      vec4 decal = texture2D(tScreen, vUv);
      if (decal.a < .5) discard;
      color = decal.rgb * (.55 + .4 * key) + softbox * .12;
    } else if (uScreen > .5) {
      color = texture2D(tScreen, vUv).rgb * (.97 + .03 * key);
      color += vec3(softbox * .035 + fresnel * .045);
    }
    gl_FragColor = vec4(color, 1.);
  }
`;function c(e,t,r){let i=[];return[[e/2-r,t/2-r],[-e/2+r,t/2-r],[-e/2+r,-t/2+r],[e/2-r,-t/2+r]].forEach(([e,t],o)=>{for(let a=0;a<=16;a++){let n=(o+a/16)*Math.PI/2;i.push([e+r*Math.cos(n),t+r*Math.sin(n),Math.cos(n),Math.sin(n)])}}),i}function h(e,t,i,o,a,n){let l=[],s=[],f=[],h=[],u=[];for(let e=-1;e<=1;e+=2)for(let t=0;t<=6;t++){let r=(-1===e?t:6-t)/6*Math.PI/2;u.push({inset:n*(1-Math.sin(r)),z:e*(o/2-n+n*Math.cos(r)),side:Math.sin(r),nz:e*Math.cos(r)})}let p=c(t,i,a).length;for(let e of(u.forEach((e,r)=>{c(t-2*e.inset,i-2*e.inset,a-e.inset).forEach(([o,a,n,c],d)=>{if(l.push(o,a,e.z),s.push(n*e.side,c*e.side,e.nz),f.push(o/t+.5,a/i+.5),r<u.length-1){let e=r*p+d,t=r*p+(d+1)%p,i=e+p,o=t+p;h.push(e,t,i,t,o,i)}})}),[-1,1])){let t=-1===e?0:u.length-1,r=l.length/3;l.push(0,0,e*o/2),s.push(0,0,e),f.push(.5,.5);for(let i=0;i<p;i++){let o=t*p+i,a=t*p+(i+1)%p;h.push(r,1===e?o:a,1===e?a:o)}}return new r.f(e,{position:{size:3,data:new Float32Array(l)},normal:{size:3,data:new Float32Array(s)},uv:{size:2,data:new Float32Array(f)},index:{data:new Uint16Array(h)}})}function u(e,t,i,o){let a=[0,0,0],n=[0,0,1],l=[.5,.5],s=[],f=c(t,i,o);return f.forEach(([e,r],o)=>{a.push(e,r,0),n.push(0,0,1),l.push(e/t+.5,r/i+.5),s.push(0,o+1,(o+1)%f.length+1)}),new r.f(e,{position:{size:3,data:new Float32Array(a)},normal:{size:3,data:new Float32Array(n)},uv:{size:2,data:new Float32Array(l)},index:{data:new Uint16Array(s)}})}function p(e,t,o,a=e=>e.program){let n=new Map;for(let e of[...t.children]){e.updateMatrix();let t=n.get(a(e))??[];t.push(e),n.set(a(e),t)}let l=[],s=new Map;for(let[o,a]of n){let n=a[0].program,f=[],c=[],h=[],u=[];for(let e of a){let t=e.geometry.attributes,r=t.position.data,i=t.normal.data,o=f.length/3,a=e.matrix;for(let e=0;e<r.length;e+=3){let t=r[e],o=r[e+1],n=r[e+2];f.push(a[0]*t+a[4]*o+a[8]*n+a[12],a[1]*t+a[5]*o+a[9]*n+a[13],a[2]*t+a[6]*o+a[10]*n+a[14]);let l=i[e],s=i[e+1],h=i[e+2];c.push(a[0]*l+a[4]*s+a[8]*h,a[1]*l+a[5]*s+a[9]*h,a[2]*l+a[6]*s+a[10]*h)}for(let e of(h.push(...t.uv.data),t.index.data))u.push(e+o);e.setParent(null)}let p=new r.f(e,{position:{size:3,data:new Float32Array(f)},normal:{size:3,data:new Float32Array(c)},uv:{size:2,data:new Float32Array(h)},index:{data:new Uint16Array(u)}});l.push(p);let d=new i.f(e,{geometry:p,program:n,frustumCulled:!1});d.setParent(t),s.set(o,d)}return o.forEach(e=>e.remove()),o.splice(0,o.length,...l),s}function d(e,t,r){let i=e.getContext("2d");e.width=600,e.height=1260;let o=(e,t,r,o,a,n)=>{i.fillStyle=n,i.beginPath(),i.roundRect(e,t,r,o,a),i.fill()};i.fillStyle="#faf9f6",i.fillRect(0,0,600,1260),i.fillStyle="#19191c",i.font="600 22px Arial",i.fillText("9:41",44,48),o(236,17,128,38,20,"#101012");for(let e=0;e<4;e++)o(490+8*e,44-4*e,5,7+4*e,1,"#19191c");if(o(535,29,31,17,5,"#19191c"),i.font="52px Georgia",i.fillText("sora",40,150),o(506,101,54,54,27,"#e8e5ef"),i.font="24px Georgia",i.fillStyle="#37333e",i.fillText("a.",523,135),i.fillStyle="#18181b",i.font="58px Arial",i.fillText(t.greeting[0],40,245),i.font="italic 64px Georgia",i.fillText(t.greeting[1],40,314),o(32,362,536,592,22,"#e7dfd1"),r?.naturalWidth){i.save(),i.beginPath(),i.roundRect(32,362,536,592,22),i.clip();let e=Math.max(536/r.naturalWidth,592/r.naturalHeight);i.drawImage(r,32-(r.naturalWidth*e-536)*.3,362,r.naturalWidth*e,r.naturalHeight*e);let t=i.createLinearGradient(0,720,0,954);t.addColorStop(0,"transparent"),t.addColorStop(1,"#171913a6"),i.fillStyle=t,i.fillRect(32,720,536,234),i.restore()}i.fillStyle="#fff",i.font="18px Arial",i.fillText(t.place,64,855),i.font="42px Georgia",i.fillText(t.villa,64,913),i.fillStyle="#72706c",i.font="16px Arial",i.fillText(t.forYou,40,1008),i.fillStyle="#242328",i.font="26px Arial",i.fillText(t.nextEscape,40,1048),i.textAlign="center",o(424,988,136,62,31,"#202025"),i.fillStyle="white",i.font="20px Arial",i.fillText(t.explore,492,1027),i.fillStyle="#e0ded9",i.fillRect(40,1100,520,1),i.font="19px Arial",i.fillStyle="#6565a8",i.fillText(t.explore,105,1152),i.fillStyle="#79787c",i.fillText(t.saved,300,1152),i.fillText(t.profile,510,1152),i.textAlign="start",o(214,1225,172,7,4,"#202025")}e.s(["batchDevice",0,p,"bodyGeometry",0,h,"createPhoneModel",0,function(e,r,c){let m=new a.f({canvas:r,alpha:!0,antialias:!0,depth:!0,dpr:Math.min(window.devicePixelRatio||1,1.5)}),v=m.gl;v.clearColor(0,0,0,0);let x=new l.f,g=new l.f;g.rotation.z=-.38,g.setParent(x);let w=new l.f;w.setParent(g);let M=new t.f(v,{fov:40,near:.1,far:50});M.position.z=10;let y=document.createElement("canvas");d(y,c);let b=new n.f(v,{image:y,generateMipmaps:!1,minFilter:v.LINEAR,magFilter:v.LINEAR}),A=[],S=new o.f(v,{vertex:s,fragment:f,uniforms:{uColor:{value:[1,1,1]},uMetal:{value:0},uScreen:{value:0},tScreen:{value:b}}}),P=new Map,z=(e,t,r=0,i=b)=>({color:e,metal:t,surface:r,texture:i}),C=z([.77,.78,.8],.55),F=z([.91,.91,.9],.14),I=z([.009,.011,.016],.1),T=z([.019,.023,.042],.3),E=z([.028,.038,.078],.32),j=z([.19,.23,.39],.2),R=z([.49,.5,.51],.1),L=z([1,1,1],0,1),U=(e,t,r=0,o=0,a=0)=>{A.push(e);let n=new i.f(v,{geometry:e,program:S});return n.position.set(r,o,a),n.setParent(w),P.set(n,t),n},N=(e,t,r,i,o,a,n)=>{let l=U(u(v,e,t,r),i,o,a,n);return l.rotation.y=Math.PI,l},O=2.9/78*163.4,V=2.9/78*8.75;for(let[e,t]of(U(h(v,2.9/78*78,2.9/78*163.4,2.9/78*8.75,.43,.062),C),N(2.68,3.91,.3,F,0,-.82,-V/2-.002),U(u(v,2.81,5.99,.39),I,0,0,V/2+.001),U(u(v,2.7,5.88,.335),L,0,0,V/2+.004),U(h(v,2.72,1.78,.18,.31,.075),C,0,2.07,-.2),[[.86,2.47],[.13,2.08],[.86,1.69]]))U(h(v,.655,.655,.135,.3275,.026),C,e,t,-.32),N(.568,.568,.284,I,e,t,-.389),N(.472,.472,.236,T,e,t,-.391),N(.29,.29,.145,I,e,t,-.393),N(.21,.21,.105,E,e,t,-.395),N(.12,.12,.06,I,e,t,-.397),N(.047,.026,.013,j,e+.04,t+.047,-.399);for(let e of(N(.25,.25,.125,z([.86,.86,.82],.1),-.96,2.45,-.292),N(.185,.185,.0925,z([1,.99,.93],.15),-.96,2.45,-.294),N(.235,.235,.1175,I,-.96,1.71,-.292),N(.046,.046,.023,I,-.96,2.02,-.292),U(h(v,.045,.69,.13,.022,.01),C,1.463,.64),U(h(v,.045,.3,.12,.022,.01),C,-1.463,1.68),[1.04,.43]))U(h(v,.045,.47,.13,.022,.01),C,-1.463,e);for(let e of(U(h(v,.021,.66,.17,.01,.005),R,1.45,-1.54),U(h(v,.024,.56,.125,.011,.005),C,1.455,-1.54),[-1.45,1.45]))for(let t of[-2.34,2.36])U(h(v,.008,.032,.23,.004,.002),R,e,t);for(let e of(U(u(v,.36,.093,.043),I,0,-O/2-.002,0).rotation.x=Math.PI/2,[-.89,-.76,-.63,.63,.76,.89]))U(u(v,.046,.046,.023),I,e,-O/2-.002,0).rotation.x=Math.PI/2;let W=document.createElement("canvas");W.width=256,W.height=320;let G=W.getContext("2d");G.scale(2.56,2.56),G.fillStyle="#939598";let k=new Path2D("M 73 54 C 72 42 82 35 87 32 C 80 23 69 21 61 24 C 55 26 51 29 47 29 C 42 29 36 24 28 25 C 10 27 3 44 7 63 C 10 78 21 99 30 100 C 36 101 41 96 49 96 C 57 96 61 101 68 99 C 78 96 88 78 90 70 C 80 66 73 61 73 54 Z M 48 24 C 47 13 55 3 68 1 C 69 12 60 24 48 24 Z");G.translate(5,10),G.fill(k);let D=new n.f(v,{image:W,generateMipmaps:!1,minFilter:v.LINEAR,magFilter:v.LINEAR});for(let[e,t]of(N(.47,.5875,.001,z([1,1,1],.2,2,D),0,-.65,-V/2-.006),p(v,w,A,e=>P.get(e))))e&&t.onBeforeRender(()=>{S.uniforms.uColor.value=e.color,S.uniforms.uMetal.value=e.metal,S.uniforms.uScreen.value=e.surface,S.uniforms.tScreen.value=e.texture});P.clear();let B=!0,H=!1,K=!1,Z=0,_=Number(e.dataset.phoneProgress??0),q=e=>{w.rotation.set(-.19+.3*e,2*Math.PI-e*Math.PI*4,-.42+.74*e),w.position.z=.35*Math.sin(e*Math.PI)},Y=()=>{Z=0,B&&H&&!K&&!document.hidden&&(q(_),m.render({scene:x,camera:M}),"webgl"!==e.dataset.phoneRenderer&&(e.dataset.phoneRenderer="webgl"))},J=()=>{Z||!B||!H||K||document.hidden||(Z=requestAnimationFrame(Y))},Q=()=>{_=Number(e.dataset.phoneProgress??0),cancelAnimationFrame(Z),Y()},X=()=>{m.setSize(e.clientWidth,e.clientHeight);let t=e.clientWidth/Math.max(1,e.clientHeight);M.perspective({aspect:t});let r=Math.tan(20*Math.PI/180),i=r*t,o=10;for(let e=0;e<=120;e++){q(e/120),g.updateMatrixWorld();let t=w.worldMatrix;for(let e of[-1.5,1.5])for(let a of[-3.075,3.075])for(let n of[-.405,.18]){let l=t[0]*e+t[4]*a+t[8]*n+t[12],s=t[1]*e+t[5]*a+t[9]*n+t[13],f=t[2]*e+t[6]*a+t[10]*n+t[14];o=Math.max(o,f+Math.abs(l)/i*1.08,f+Math.abs(s)/r*1.08)}}M.position.z=o,q(_),J()},$=new IntersectionObserver(([e])=>{(H=e.isIntersecting)?J():(cancelAnimationFrame(Z),Z=0)}),ee=new ResizeObserver(X),et=t=>{t.preventDefault(),K=!0,cancelAnimationFrame(Z),Z=0,delete e.dataset.phoneRenderer},er=()=>{document.hidden?(cancelAnimationFrame(Z),Z=0):J()},ei=new Image;return ei.onload=()=>{B&&!K&&(d(y,c,ei),b.needsUpdate=!0,J())},ei.src="site/architecture.webp",$.observe(e),ee.observe(e),e.addEventListener("phone-progress",Q),r.addEventListener("webglcontextlost",et),document.addEventListener("visibilitychange",er),X(),()=>{B=!1,cancelAnimationFrame(Z),ei.onload=null,$.disconnect(),ee.disconnect(),e.removeEventListener("phone-progress",Q),r.removeEventListener("webglcontextlost",et),document.removeEventListener("visibilitychange",er),delete e.dataset.phoneRenderer,A.forEach(e=>e.remove()),S.remove(),v.deleteTexture(b.texture),v.deleteTexture(D.texture)}},"faceGeometry",0,u,"vertex",0,s])};
Rush.parts[89335] = e=>{"use strict";var a=e.i(43476),t=e.i(71645),l=e.i(63816),r=e.i(5579);let n=`
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`,i=`
  precision highp float;
  uniform float uTime;
  uniform float uEnergy;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float value = 0.0, amplitude = 0.5;
    for (int i = 0; i < 3; i++) {
      value += amplitude * noise(p);
      p *= 2.03;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    p.x *= uResolution.x / uResolution.y;
    float t = uTime;
    float r = length(p);

    // A breathing, slightly wobbling silhouette.
    float angle = atan(p.y, p.x);
    float wobble = (fbm(vec3(cos(angle) * 1.4, sin(angle) * 1.4, t * 0.32)) - 0.5) * (0.07 + 0.09 * uEnergy);
    float radius = 0.6 + 0.022 * sin(t * 1.25) + 0.035 * uEnergy + wobble;
    float inside = smoothstep(radius + 0.004, radius - 0.008, r);

    // Sphere normal, stirred by two noise fields.
    vec2 q = p / radius;
    float z = sqrt(max(0.0, 1.0 - dot(q, q)));
    vec3 normal = vec3(q, z);
    vec3 flow = vec3(q * 1.8, t * (0.22 + 0.25 * uEnergy));
    vec2 stir = vec2(fbm(flow), fbm(flow + vec3(4.1, 1.7, 2.3))) - 0.5;
    normal = normalize(normal + vec3(stir, 0.0) * (1.0 + 1.6 * uEnergy));

    // Reflect a dark studio with three soft boxes: that is what makes it read as chrome.
    vec3 ray = reflect(vec3(0.0, 0.0, -1.0), normal);
    vec3 colour = mix(vec3(0.06, 0.06, 0.075), vec3(0.62, 0.63, 0.68), smoothstep(-0.3, 0.9, ray.y) * 0.8);
    colour += smoothstep(0.62, 0.92, ray.y) * smoothstep(0.75, 0.2, abs(ray.x)) * 1.35;
    colour += smoothstep(0.42, 0.8, -ray.x) * smoothstep(0.55, 0.08, abs(ray.y - 0.12)) * 0.95;
    colour += smoothstep(0.45, 0.85, ray.x) * smoothstep(0.45, 0.04, abs(ray.y + 0.22)) * 0.7;
    colour *= 0.6 + 0.4 * smoothstep(-0.38, 0.12, ray.y);
    colour += pow(1.0 - z, 2.5) * 0.45;

    // A soft halo outside the surface.
    float halo = exp(-max(r - radius, 0.0) * 7.0) * (0.12 + 0.16 * uEnergy) * (1.0 - inside);
    float alpha = max(inside, halo);
    vec3 result = mix(vec3(0.78, 0.8, 0.88), colour, inside);
    gl_FragColor = vec4(result, alpha);
  }
`;e.s(["default",0,function(){let s=(0,t.useRef)(null);return(0,t.useEffect)(()=>{let a=s.current;if(!a||!window.matchMedia("(prefers-reduced-motion: no-preference)").matches)return;let t=0,r=()=>{},o=async()=>{let l,s=++t,{Mesh:o,Program:d,Renderer:c,Triangle:m}=await e.A(32313);if(s!==t)return;try{l=new c({dpr:Math.min(window.devicePixelRatio||1,1.25),alpha:!0,antialias:!1,premultipliedAlpha:!1})}catch{return}let u=l.gl;u.clearColor(0,0,0,0),a.appendChild(u.canvas);let h=new d(u,{vertex:n,fragment:i,transparent:!0,uniforms:{uTime:{value:0},uEnergy:{value:0},uResolution:{value:[1,1]}}}),f=new o(u,{geometry:new m(u),program:h}),p=()=>{let e=a.clientWidth,t=a.clientHeight;e&&t&&(l.setSize(e,t),h.uniforms.uResolution.value=[e,t])},g=new ResizeObserver(p);g.observe(a),p();let y=0,A=!1,v=0,x=performance.now(),b=e=>{y=0,!A||document.hidden||(y=requestAnimationFrame(b),(!a.checkVisibility||a.checkVisibility({opacityProperty:!0,visibilityProperty:!0}))&&(v+=(Number(a.dataset.energy??0)-v)*.06,h.uniforms.uTime.value=(e-x)/1e3,h.uniforms.uEnergy.value=v,l.render({scene:f}),a.dataset.orbRenderer||(a.dataset.orbRenderer="webgl")))},k=()=>{y||!A||document.hidden||(y=requestAnimationFrame(b))},j=new IntersectionObserver(([e])=>{(A=e.isIntersecting)?k():(cancelAnimationFrame(y),y=0)});j.observe(a),document.addEventListener("visibilitychange",k),r=()=>{cancelAnimationFrame(y),j.disconnect(),g.disconnect(),document.removeEventListener("visibilitychange",k),h.remove(),u.getExtension("WEBGL_lose_context")?.loseContext(),u.canvas.remove(),delete a.dataset.orbRenderer,r=()=>{}}},d=(0,l.Q)(a.closest("[data-service-chapter]")??a,()=>void o(),()=>{t++,r()});return()=>{t++,d(),r()}},[]),(0,a.jsx)("div",{ref:s,className:r.default.orb,"data-ai-orb":!0,"aria-hidden":"true"})}])};
Rush.parts[86522] = e=>{"use strict";var t=e.i(80075),a=e.i(57707),i=e.i(56850),r=e.i(21663),n=e.i(99925);let o=`
  precision highp float;
  attribute vec3 position;
  attribute vec2 uv;
  uniform vec2 uSize;
  uniform vec2 uCanvasSize;
  uniform float uProgress;
  varying vec2 vUv;
  varying float vShade;

  // 0 → 1 → 0 between a and b. Clamped: sin(π) comes out a hair below zero, and pow() of that is NaN.
  float swell(float p, float a, float b) {
    return max(0.0, sin(clamp((p - a) / (b - a), 0.0, 1.0) * 3.14159265));
  }

  void main() {
    vUv = uv;
    float p = clamp(uProgress, 0.0, 1.0);
    // Two beats, after Lusion's reel: first the far half lags behind and rolls away (fling), then the sheet
    // pinches at the waist and tips its lower edge back (settle) before it lies flat at full size.
    float fling = pow(swell(p, 0.0, 0.62), 1.2);
    float settle = pow(swell(p, 0.3, 0.96), 1.6);
    vec2 q = position.xy;
    vec3 point = vec3(q * uSize, 0.0);

    // Fling: right of a line just left of centre the sheet rolls away from the viewer, hardest at mid-height, so
    // the trailing edge goes concave and its corners stay pointed.
    float axis = -0.12;
    float reach = max(0.0, q.x - axis) * uSize.x;
    float bend = fling * (1.5 + 1.3 * (1.0 - 4.0 * q.y * q.y)) / uSize.x;
    if (reach > 0.0 && bend > 0.000001) {
      point.x = axis * uSize.x + sin(bend * reach) / bend;
      point.z = -(1.0 - cos(bend * reach)) / bend;
    }
    float trailing = smoothstep(axis, 0.5, q.x);
    point.y += fling * trailing * trailing * uSize.y * 0.14 * q.y;

    // Settle: the top and bottom edges draw in at the middle while the lower edge tips away.
    point.y *= 1.0 - settle * 0.15 * (1.0 - 4.0 * q.x * q.x);
    point.z -= settle * (0.5 - q.y) * uSize.y * 0.32;
    point.xy *= 1.0 + settle * 0.045;

    float perspective = (uSize.x * 1.45) / (uSize.x * 1.45 - point.z);
    point.xy *= perspective;
    vShade = 1.0 - fling * trailing * 0.2 - settle * (0.5 - q.y) * 0.08;
    gl_Position = vec4(point.xy / uCanvasSize * 2.0, 0.0, 1.0);
  }
`,l=`
  precision highp float;
  uniform sampler2D tVideo;
  uniform vec2 uSize;
  uniform float uVideoAspect;
  uniform float uRadius;
  varying vec2 vUv;
  varying float vShade;

  void main() {
    float aspect = uSize.x / uSize.y;
    vec2 cover = vec2(min(1.0, aspect / uVideoAspect), min(1.0, uVideoAspect / aspect));
    vec2 videoUv = (vUv - 0.5) * cover + 0.5;
    vec4 color = texture2D(tVideo, videoUv);
    // The rounded corners belong to the mesh, so the image and its edge bend together.
    vec2 edge = abs(vUv - 0.5) * uSize - (uSize * 0.5 - uRadius);
    float distance = length(max(edge, 0.0)) + min(max(edge.x, edge.y), 0.0) - uRadius;
    float alpha = 1.0 - smoothstep(-0.75, 0.75, distance);
    gl_FragColor = vec4(color.rgb * vShade, color.a * alpha);
  }
`;e.s(["createReelSurface",0,function(e,s,d){let u;try{u=new r.f({canvas:s,alpha:!0,depth:!1,antialias:!0,dpr:Math.min(window.devicePixelRatio||1,1.5),premultipliedAlpha:!1})}catch{return()=>{}}let c=u.gl,v=new n.f(c,{generateMipmaps:!1,minFilter:c.LINEAR,magFilter:c.LINEAR}),p={tVideo:{value:v},uSize:{value:[1,1]},uCanvasSize:{value:[1,1]},uProgress:{value:Number(e.dataset.reelProgress||0)},uVideoAspect:{value:16/9},uRadius:{value:20}},m=new i.f(c,{vertex:o,fragment:l,uniforms:p,transparent:!0,cullFace:!1,depthTest:!1,depthWrite:!1});if(!c.getProgramParameter(m.program,c.LINK_STATUS))return m.remove(),c.deleteTexture(v.texture),()=>{};let g=new a.f(c,{widthSegments:64,heightSegments:40}),f=new t.f(c,{geometry:g,program:m,frustumCulled:!1}),h=new Image,b=!0,w=!1,x=!1,y=0,S=0,z=-1,A=()=>{if(y=0,b&&!x&&w&&!document.hidden){if(d.readyState>=HTMLMediaElement.HAVE_CURRENT_DATA)v.image=d,v.needsUpdate=z!==d.currentTime,z=d.currentTime,p.uVideoAspect.value=d.videoWidth/d.videoHeight;else{if(!h.complete||!h.naturalWidth)return;v.image=h,p.uVideoAspect.value=h.naturalWidth/h.naturalHeight}u.render({scene:f}),"webgl"!==e.dataset.reelRenderer&&(e.dataset.reelRenderer="webgl"),!d.paused&&("requestVideoFrameCallback"in d?S||(S=d.requestVideoFrameCallback(()=>{S=0,E()})):y=requestAnimationFrame(A))}},E=()=>{!b||y||x||(y=requestAnimationFrame(A))},L=()=>{let t=e.offsetWidth,a=e.offsetHeight;p.uSize.value=[t,a],p.uCanvasSize.value=[1.5*t,1.7*a],u.setSize(1.5*t,1.7*a),E()},R=()=>{p.uProgress.value=Number(e.dataset.reelProgress||0),E()},T=t=>{t.preventDefault(),x=!0,cancelAnimationFrame(y),y=0,delete e.dataset.reelRenderer},q=new IntersectionObserver(([e])=>{(w=e.isIntersecting)&&E()},{rootMargin:"100px"});q.observe(e);let F=new ResizeObserver(L);return F.observe(e),e.addEventListener("ideas:reel-progress",R),d.addEventListener("loadeddata",E),d.addEventListener("play",E),d.addEventListener("seeked",E),document.addEventListener("visibilitychange",E),s.addEventListener("webglcontextlost",T),h.onload=E,h.src=d.poster,L(),()=>{b=!1,cancelAnimationFrame(y),S&&d.cancelVideoFrameCallback(S),q.disconnect(),F.disconnect(),e.removeEventListener("ideas:reel-progress",R),d.removeEventListener("loadeddata",E),d.removeEventListener("play",E),d.removeEventListener("seeked",E),document.removeEventListener("visibilitychange",E),s.removeEventListener("webglcontextlost",T),h.onload=null,delete e.dataset.reelRenderer,g.remove(),m.remove(),c.deleteTexture(v.texture)}}])};
})();