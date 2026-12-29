const $ = id=>document.getElementById(id)
const {sin,cos,PI,abs,min,max,sqrt}=Math, tau=PI*2
const clamp=x=>min(1,max(0,x)),lerp=(a,b,x)=>a+(b-a)*x
const ease=x=>(x=clamp(x),x*x*(3-2*x))
const range=(f,a,b)=>ease((f-a)/(b-a))
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))
function curve(f,keys){
 let i=1
 while(i<keys.length-1 && f>keys[i][0])i++
 const [a,...from]=keys[i-1],[b,...to]=keys[i]
 return mix(from,to,range(f,a,b))
}
// A closed tube whose centre line unwinds from a trefoil to a rippled ring.
function sculpture(canvas,black){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false})
 if(!gl)return fallback(canvas,black)
 const program=gl.createProgram()
 function shader(type,code){
  const sh=gl.createShader(type)
  gl.shaderSource(sh,code);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec2 uv;
 uniform vec4 pose; uniform vec2 stretch, resolution;
 uniform vec4 state;
 varying vec3 normal;
 varying vec2 param;
 vec3 path(float t){
   float u=state.z;
   float a=t*2.+state.x, r=2.02+.82*cos(3.*t+u);
   vec3 knot=vec3(r*cos(a),r*sin(a),1.18*sin(3.*t+u));
   float b=t+state.x, q=2.5+.19*sin(3.*t+u)+.17*sin(2.*t-u*.6);
   vec3 loop=vec3(q*cos(b),q*sin(b),.69*sin(t*3.+u));
   return mix(knot,loop,state.y);
 }
 void main(){
   float t=uv.x, a=uv.y;
   vec3 p=path(t), dir=normalize(path(t+.001)-path(t-.001));
   vec3 w=normalize(cross(dir,vec3(0.,0.,1.))),v=cross(w,dir);
   float twist=.23*sin(4.*t+state.z);
   vec3 n=w*cos(a)+v*sin(a);
   normal=normalize(n+v*twist*cos(a)+dir*.06*sin(5.*t));
   p=p*pose.z+n*pose.w*(1.+.155*sin(t*4.+state.z)+.07*sin(3.*a+t*5.));
   gl_Position=vec4((pose.xy+p.xy*stretch-vec2(600.,354.))*vec2(2.,-2.)/resolution,-p.z/6000.,1.);
   param=uv;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 normal;varying vec2 param;
 uniform vec4 state;
 float band(float x,float w){return exp(-x*x/(w*w));}
 void main(){
   vec3 n=normalize(normal),r=reflect(vec3(0.,0.,-1.),n);
   float a=param.x,b=param.y, t=state.z;
   float x=.58*r.x+.77*r.y+.24*r.z+.12*sin(4.*a+t);
   float y=r.z*.77-r.y*.67+.13*cos(3.*a-t);
   float rim=pow(1.-abs(n.z),2.);
   vec3 c;
   if(state.w>.5){
    c=vec3(.028,.032,.051)+vec3(.062,.046,.052)*(.5+.5*r.z);
    c+=vec3(.44,.46,.52)*(band(x+.59,.28)*smoothstep(-.3,.8,y)+.68*band(x-.78,.17)*smoothstep(.15,.7,r.z));
    c+=vec3(.20,.22,.26)*smoothstep(.69,.72,x)*smoothstep(-.3,.6,y);
    c+=vec3(.35,.36,.41)*(.31*band(y-.03,.035)*smoothstep(.3,.7,x)+rim*.42+.19*band(y+.54,.13));
   }else{
    float k=.5+.5*cos(3.*a+t+1.25*sin(b*2.));
    float light=band(x+.56,.24)*(.26+.82*k)+band(y-.54,.12)*.43;
    float line=band(x+.26,.031)+band(y+.27,.046)+band(x-.62,.062);
    float blue=band(x-.34,.26)*(.45+.67*sin(2.*a+b+t))+band(y+.58,.21);
    c=vec3(.027,.05,.145)+vec3(.025,.17,1.)*blue+vec3(.72,.84,1.)*light;
    c+=vec3(.48,.65,1.)*(line*(.3+k*.5)+rim*1.8);
    c+=vec3(.18,.27,.6)*smoothstep(.05,.9,n.z)*(.45+.55*sin(a*6.+b*4.));
    c+=vec3(.17,.21,.28)*sin(84.*b+3.*sin(8.*a+t))*light;
   }
   gl_FragColor=vec4(c,1.);
 }`)
 gl.linkProgram(program);gl.useProgram(program)
 const vertices=[],indices=[],m=320,n=52
 for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
  vertices.push(i*tau/m,j*tau/n)
  let k=i*(n+1)+j
  if(i<m&&j<n)indices.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
 }
 const buffer=(target,data)=>{gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,data,gl.STATIC_DRAW)}
 buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices))
 const loc=gl.getAttribLocation(program,'uv')
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
 gl.enable(gl.DEPTH_TEST)
 const pose=gl.getUniformLocation(program,'pose'),state=gl.getUniformLocation(program,'state')
 return (x,y,r,width,rotation,unwind,time,sx=1,sy=1)=>{
  gl.uniform2f(gl.getUniformLocation(program,"resolution"),...canvas.view)
  gl.uniform2f(gl.getUniformLocation(program,"stretch"),sx,sy)
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform4f(pose,x,y,r,width);gl.uniform4f(state,rotation,unwind,time,+black)
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 }
}
function fallback(canvas,black){
 const c=canvas.getContext('2d')
 return (x,y,r,w,a,u,t)=>{
  const [cw,ch]=canvas.view,z=canvas.width/cw;c.setTransform(z,0,0,z,(cw-1200)*z/2,(ch-708)*z/2);c.clearRect((1200-cw)/2,(708-ch)/2,cw,ch)
  for(let i=0;i<28;i++){
   c.beginPath()
   for(let j=0;j<=320;j++){
    let v=j*tau/320,q=r*lerp(2+.82*cos(3*v+t),2.5+.18*sin(3*v+t),u),p=(2-u)*v+a
    c.lineTo(x+q*cos(p),y+q*sin(p))
   }
   c.strokeStyle=black?'hsl(228 15% '+(7+23*(.5+.5*cos(i*.21)))+'%)':'hsl(226 85% '+(47+35*cos(i*.36))+ '%)'
   c.lineWidth=w*2*(1-i/28);c.stroke()
  }
 }
}
