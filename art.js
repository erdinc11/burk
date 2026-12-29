// Both surfaces are live textures. The scroll renderer also samples these
// canvases during the hero wipe and on the rotating phone.
function makeMotion(React, load) {
  const metal = `
    float spec(float d, float width) {
      return exp2(-d*d/(width*width));
    }
    vec3 chrome(vec2 p, float t) {
      // The two curved lobes bulge and turn at different speeds. Measure
      // distance to each rim to shade narrow highlights and satin falloff.
      float pulse=.5-.5*cos(t);
      vec2 q=p*vec2(.50505,-1.);
      float roll=1.46*pulse-.19*sin(t);
      q=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*q+.5;
      float x=q.x, y=q.y;
      x+=pulse*(.12*sin(8.*y+t)+.06*cos(10.*x-2.*y-t)) + .046*sin(t)*cos(y*9.);
      y+=pulse*(.085*cos(8.*x-t)+.06*sin(10.*y+x+t))+.035*sin(2.*t)*sin(10.*x);
      float left=.50*(y-.18)+.054*spec(y-.39,.132)-.10*spec(y-.68,.119)-.046*y*y;
      float d=x-left;
      float line=y-.11-.78*x-1.34*x*x;
      float rim=x-(.438+.83*(y-.48)*(y-.48)+.015*sin(2.*t));
      float bowl=length(vec2((x-.67)*1.94,y-.472))-.404;
      float cut=smoothstep(.22,.34,x);
      float inside=mix(rim,-bowl,smoothstep(.60,.83,y)* (1.-smoothstep(.68,.82,x)));
      float k=.733+.24*(.88-y)+.03*cos(5.4*y+t)-x;
      float neck=(x-.316)-.35*(y-.63);
      float slope=clamp(.68+.46*(y-.18)-x*.28,.0,1.);
      float base=.002+.087*(1.-smoothstep(-.03,.0,line))*(1.-smoothstep(-.02,.02,rim));
      base+=.28*spec(line+.008,.005)*(1.-cut);
      base+=.18*spec(d-.031,.007)*(1.-cut);
      base+=.12*spec(d-.055,.004)*(1.-cut);
      base+=.13*spec(inside+.02,.003)*cut+.085*spec(inside+.038,.003)*cut;
      float light=(.86-.66*smoothstep(.32,1.02,y-1.43*x))*(1.-smoothstep(-.011,.002,d));
      light+=.79*spec(neck-.026,.019)*smoothstep(.58,.77,y)*smoothstep(-.002,.004,neck)*(1.-smoothstep(.037,.046,neck));
      light+=.68*spec(neck+.013,.007)*smoothstep(.67,.91,y);
      float band=spec(inside,.029)*smoothstep(-.004,.004,inside);
      light+=cut*(1.-smoothstep(.68,.78,x))*.78*band;
      float arc=k-.06+.018*sin(6.*y+.4);
      float pool=spec(arc,.123)*smoothstep(-.045,.007,arc)*smoothstep(.02,.14,k);
      light+=.76*pool*smoothstep(.0,.58,y)*smoothstep(.0,.046,inside);
      light+=.59*spec(x-.687,.075)*spec(y-.78,.125)*smoothstep(.0,.042,inside);
      light+=.84*smoothstep(.058,.35,y)*smoothstep(.029,.075,-k)*slope;
      light+=.12*spec(k+.012,.003);
      float split=spec(inside,.004)*cut+spec(d,.005)*(1.-cut);
      vec3 color=vec3(base)+vec3(.93,.95,1.)*min(light,.93);
      color+=vec3(.012,.016,.022)+vec3(.083,.035,.0)*split;
      return color;
    }
    void main() {
      vec2 p=(uv-.5)*vec2(1.98,1.);
      vec3 color=chrome(p,phase);
      color += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.009;
      gl_FragColor=vec4(color,1.);
    }`
  const water = `
    uniform sampler2D product;
    float caustic(vec2 p,float t){
      vec2 v=p;
      float light=0.;
      for(int i=0;i<4;i++){
        v=p+vec2(sin(v.y+t)+cos(1.37*v.x-t),cos(v.x+t)-sin(1.17*v.y-t));
        light+=1./(.17+length(vec2(cos(v.x),sin(v.y))));
        t=t*1.13+.9;
      }
      return pow(light*.18,3.);
    }
    // Interference lines between neighbouring patches of refracted light.
    float ripples(vec2 p, float t) {
      vec2 i=floor(p), f=fract(p);
      float first=9.,second=9.;
      for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) {
        vec2 grid=vec2(float(x),float(y)), cell=i+grid;
        vec2 seed=fract(sin(vec2(dot(cell,vec2(77.3,221.1)),dot(cell,vec2(37.2,73.9))))*41971.27);
        vec2 v=grid+.5-f+.37*sin(t+6.283*seed);
        float d=dot(v,v);
        second=min(second,max(first,d));
        first=min(first,d);
      }
      float width=sqrt(second)-sqrt(first);
      return exp2(-width*width*128.);
    }
    void main() {
      vec2 p=(uv-.5)*vec2(.5625,1.);
      float t=phase;
      vec2 swell=vec2(cos(8.*p.y+2.*t),sin(12.*p.x+t));
      vec2 pool=p+.022*swell;
      float rays=caustic(pool*vec2(37.,58.),t);
      vec3 c=mix(vec3(.012,.26,.30),vec3(.18,.73,.73),.53+.22*sin(pool.y*11.+t)+.23*cos(pool.x*8.-t));
      c+=vec3(.62,.96,1.)*(.20*rays+.046*caustic(pool*vec2(51.,74.),-t));
      c+=.24*exp(-9.*length(pool-vec2(.21,.16*sin(t))));
      vec2 grid=pool*vec2(15.,23.);
      grid+=.19*sin(3.7*grid.yx+t)+.067*sin(grid*8.-t);
      float sun=ripples(grid,t);
      c=mix(c,vec3(.06,.48,.56),.31)+sun*vec3(.34,.31,.28);
      float angle=.212+.094*cos(t);
      vec2 st=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
      st=st/(.496+.037*cos(t))+.5+vec2(-.015+.017*sin(t),.012*sin(t+.3));
      vec4 obj=texture2D(product,clamp(st,0.,1.));
      float shadow=texture2D(product,clamp(st+.047+.013*swell,0.,1.)).a;
      c*=vec3(1.21,.97,1.);
      c *= 1.-shadow*.33;
      vec2 a=abs(st-vec2(.5,.44));
      // Light passes through the front and back panes into the water.
      float glass=(1.-smoothstep(.214,.28,a.x))*(1.-smoothstep(.19,.25,a.y));
      float through=glass*(1.-smoothstep(.087,.29,a.y));
      float printInk=smoothstep(.12,.4,obj.g);
      obj.rgb=mix(obj.rgb,c+.038*rays,glass*.88*printInk);
      obj.rgb+=.063*through*printInk*rays;
      gl_FragColor=vec4(mix(c,obj.rgb,obj.a),1.);
    }`
  function surface(canvas,isHero) {
    const gl = canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true})
    if(!gl) return null
    const program=gl.createProgram()
    function attach(type,src) {
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    attach(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){uv=.5+.5*pos;gl_Position=vec4(pos,0.,1.);}')
    attach(gl.FRAGMENT_SHADER,'precision highp float; varying vec2 uv; uniform float phase;\n'+(isHero?metal:water))
    gl.linkProgram(program)
    gl.useProgram(program)
    const buffer=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    const loc=gl.getAttribLocation(program,'pos')
    gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
    gl.enableVertexAttribArray(loc)
    const phase=gl.getUniformLocation(program,'phase')
    let bottle, model, texture
    if(!isHero) {
      bottle=document.createElement('canvas')
      bottle.width=bottle.height=512
      texture=gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D,texture)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
      const sea=new Image()
      sea.onload=()=>{if(texture)model=load(15603).createFragrance(bottle,sea,false)}
      sea.src='assets/kiyi.webp'
    }
    return {
      draw(time) {
        const turn=time*Math.PI*2/(isHero?140/30:4.5)
        if(bottle) {
          if(!model) return false
          model.draw(.26*Math.cos(turn),.21*Math.sin(turn))
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bottle)
        }
        gl.viewport(0,0,canvas.width,canvas.height)
        gl.uniform1f(phase,turn)
        gl.drawArrays(gl.TRIANGLES,0,3)
        return true
      },
      dispose(){
        model?.dispose()
        gl.deleteTexture(texture||null)
        texture=null
        gl.deleteBuffer(buffer)
        gl.deleteProgram(program)
      }
    }
  }
  return function Motion({kind,ref,className,onPlay,onPause}) {
    const local=React.useRef(null), hero=kind==='metal'
    React.useLayoutEffect(()=>{
      const el=local.current, panel=el.closest('[data-hero-panel]')
      const reduce=matchMedia('(prefers-reduced-motion: reduce)')
      let player, frame=0, last=0, visible=false
      Object.assign(el,{paused:true,readyState:0,currentTime:0,videoWidth:el.width,videoHeight:el.height,poster:hero?'site/hero-background-poster.jpg':'assets/kiyi.webp'})
      const draw=now=>{
        if(el.paused)return
        if(now!==last) {
          el.currentTime+=last?Math.min(.066,(now-last)/1000):0
          last=now
          if(player.draw(el.currentTime)&&!el.readyState){
            el.readyState=4
            el.dispatchEvent(new Event('loadeddata'))
          }
        }
        frame=requestAnimationFrame(draw)
      }
      el.play=async()=>{
        if(!el.paused||hero&&reduce.matches)return
        player??=surface(el,hero)
        if(!player){el.style.visibility='hidden';return}
        el.paused=false
        last=0
        draw(performance.now())
        el.dispatchEvent(new Event('play'))
        el.dispatchEvent(new Event('playing'))
        onPlay?.()
      }
      el.pause=()=>{
        if(el.paused)return
        el.paused=true
        cancelAnimationFrame(frame)
        el.dispatchEvent(new Event('pause'))
        onPause?.()
      }
      if(ref)ref.current=el
      function sync(){
        if(document.hidden||reduce.matches||!visible||panel?.dataset.backgroundVisible==='false')el.pause()
        else if(hero)el.play()
      }
      const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
      if(hero&&panel)observer.observe(panel)
      panel?.addEventListener('hero:background-visibility',sync)
      if(hero&&panel)document.addEventListener('visibilitychange',sync)
      reduce.addEventListener('change',sync)
      return ()=>{
        observer.disconnect()
        document.removeEventListener('visibilitychange',sync)
        panel?.removeEventListener('hero:background-visibility',sync)
        reduce.removeEventListener('change',sync)
        el.pause()
        player?.dispose()
      }
    },[])
    return React.createElement('canvas',{className,ref:local,width:hero?1584:540,height:hero?800:960,
      'data-metal':hero?'':undefined,'aria-label':hero?undefined:'Kıyı Parfüm için üç boyutlu ürün animasyonu'})
  }
}
