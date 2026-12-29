// Device coordinates are in CSS pixels. Both the metal and the live screen
// use the same camera and the same rigid transform around the hinge.
function makeDevices(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true})
 if(!gl)return null
 const program=gl.createProgram()
 function compile(type,source){
  const sh=gl.createShader(type)
  gl.shaderSource(sh,source);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh)
 }
 compile(gl.VERTEX_SHADER,`
 attribute vec3 vertex,normal,color;
 uniform mat4 model;
 uniform vec4 lens;uniform vec2 resolution;
 varying vec3 n,v,tint,local;
 void main(){
   vec3 p=(model*vec4(vertex,1.)).xyz;
   float w=1.-p.z/lens.w;
   vec2 xy=(lens.xy-vec2(600.,354.))*w+p.xy*lens.z;
   gl_Position=vec4(xy*vec2(2.,-2.)/resolution,-p.z*.001,w);
   n=mat3(model)*normal;
   v=vec3(0.,0.,lens.w)-p;
   tint=color;local=vertex;
 }`)
 compile(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 n,v,tint,local;
 void main(){
  vec3 N=normalize(n), V=normalize(v), R=reflect(-V,N);
  float light=dot(N,normalize(vec3(-.46,-.84,.37)));
  float shine=pow(max(0.,1.-abs(R.y*.86+R.x*.23-.23)),10.);
  float rim=pow(1.-abs(dot(V,N)),3.);
  vec3 rgb=tint*(.81+.22*light+.09*R.x+.13*sin(8.*R.y+R.x)+.07*R.z);
  rgb+=vec3(.88,.94,1.)*(.52*shine+.23*rim)*smoothstep(.1,.65,tint.r);
  // Linear softboxes and a contact shadow across the aluminium palm rest.
  float metal=smoothstep(.25,.64,tint.r);
  float strip=exp(-pow(abs((R.x-.14*R.z+.18*R.y)*6.),2.));
  float edge=exp(-pow(abs((R.y-.17*R.z+.48)*13.),2.));
  float brush=fract(sin(dot(floor(local.xy*2.),vec2(19.17,43.52)))*3819.3)-.5;
  float shadow=.23*exp(-max(0.,local.y)/38.);
  rgb+=metal*(vec3(.14,.15,.16)*strip+.23*edge+.023*brush-.078-shadow);
  rgb+=vec3(.02,.023,.03)*(1.-metal)*strip;
  gl_FragColor=vec4(rgb,1.);
 }`)
 gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 const model=gl.getUniformLocation(program,'model'),lens=gl.getUniformLocation(program,'lens')
 const locs=['vertex','normal','color'].map(key=>gl.getAttribLocation(program,key))
 locs.forEach(i=>gl.enableVertexAttribArray(i))
 const silver=[.78,.79,.84],aluminium=[.9,.91,.94],dark=[.075,.078,.098],inset=[.28,.29,.31],steel=[.49,.50,.54]
 function mesh(build){
  const data=[]
  // Rounded chassis with separate front, back and curved bevels.
  function block(x,y,z,w,h,depth,r,bevel,color,slices=8){
   const ring=[]
   for(let corner=0;corner<4;corner++)for(let i=0;i<=slices;i++){
    const a=(corner+i/slices)*PI/2
    const cx=x+(corner===0||corner===3?1:-1)*(w*.5-r),cy=y+(corner<2?1:-1)*(h*.5-r)
    ring.push([cx,cy,cos(a),sin(a)])
   }
   const point=(i,d,radial,angle)=>{
    const [a,b,u,v]=ring[i%ring.length]
    return [a+u*radial,b+v*radial,z+d,u*cos(angle),v*cos(angle),sin(angle),...color]
   }
   for(let side of [-1,1]){
    const mid=[x,y,z+side*depth/2,0,0,side,...color]
    const end=i=>point(i,side*depth/2,r-bevel,side*PI/2)
    for(let i=0;i<ring.length;i++)data.push(...mid,...end(i),...end(i+1))
   }
   const bands=[]
   for(let side of [-1,1])for(let k=0;k<=3;k++){
    const a=side*(side>0?k:3-k)*PI/6
    bands.push([side*(depth*.5-bevel)+bevel*sin(a),r-bevel+bevel*cos(a),a])
   }
   for(let k=1;k<bands.length;k++)for(let i=0;i<ring.length;i++){
    const a=point(i,...bands[k-1]),b=point(i+1,...bands[k-1]),d=point(i,...bands[k]),e=point(i+1,...bands[k])
    data.push(...a,...b,...d,...d,...b,...e)
   }
  }
  build(block)
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
  return m=>{
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   locs.forEach((v,i)=>gl.vertexAttribPointer(v,3,gl.FLOAT,false,36,i*12))
   gl.uniformMatrix4fv(model,false,m.toFloat32Array())
   gl.drawArrays(gl.TRIANGLES,0,data.length/9)
  }
 }
 const body=mesh(add=>{
  add(0,0,-15,256,526,29,46,4,silver,15)
  add(0,0,-1.4,252,522,3.4,44,1,dark,15)
  add(0,0,-29,248,518,3,43,1.4,aluminium,15)
  add(-51,-187,-33,122,124,9,32,3,silver)
  for(const [x,y] of [[-78,-213],[-27,-185],[-78,-159]]){
   add(x,y,-39,48,48,11,24,2,steel,14)
   add(x,y,-45,43,43,3,21.5,1,dark,14)
   add(x,y,-47,26,26,2,13,.4,[.06,.1,.19])
  }
  for(const x of [-127.9,127.9]){
   for(const y of [-194,194])add(x,y,-15,1,4,23,.45,.22,steel)
   for(const y of x>0?[-42,104]:[-164,-104,-39]){
    const h=x>0?(y>0?39:78):(y< -150?21:47)
    add(x,y,-15,2.5,h,12,1,.5,inset)
    add(x*1.008,y,-15,3.6,h-2,10,1.7,1,silver)
   }
  }
 })
 const lid=mesh(add=>{
  add(0,-152,-4,483,307,9,14,3,silver)
  add(0,-152,.25,480,304,2,12,.8,dark)
  add(0,-153,-8.8,40,40,1,12,.3,aluminium)
 })
 const deck=mesh(add=>{
  add(0,148,-7,484,302,14,14,4,[.68,.69,.74])
  add(0,82,.1,419,148,2,7,.8,inset)
  for(let row=0;row<6;row++)for(let col=0;col<14;col++){
   if(row===5&&col>3&&col<10)continue
   const big=row===5&&col===3
   add((col-6.5+(big?3:0))*29.6,22+row*23.9,2.4,big?204.4:27.5,21.8,4.2,3.8,1.35,dark,2)
  }
  add(0,223,0,194,114,1.5,7,.6,steel)
  add(0,223,.65,191,111,1.5,6,.65,[.625,.638,.68])
  add(0,299,-4,76,1,6,.45,.3,steel)
  add(0,1,0,410,8,12,3,1.5,dark)
  for(const x of [-242,242])for(const y of [54,87,125])add(x,y,-8,1.5,y===125?24:16,5,.65,.5,dark)
 })
 const camera=(x,y,s,d,overlay=false)=>{
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.clear((overlay?0:gl.COLOR_BUFFER_BIT)|gl.DEPTH_BUFFER_BIT)
  gl.uniform4f(lens,x,y,s,d)
  gl.uniform2f(gl.getUniformLocation(program,"resolution"),...canvas.view)
 }
 return {
  phone(x,y,s,z,angle,overlay=false){
   camera(x,y,s,1050,overlay)
   body(new DOMMatrix().rotate(0,0,z).rotate(0,angle,0))
  },
  laptop(x,y,s,roll,pitch,yaw,opening){
   camera(x,y,s,1690)
   const hinge=new DOMMatrix().rotate(0,0,roll).rotate(pitch,0,0).rotate(0,yaw,0)
   lid(hinge.rotate(opening,0,0))
   deck(hinge.rotate(90,0,0))
  }
 }
}
