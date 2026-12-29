// Static entry point for the scroll scenes. No Next server or remote API.
(() => {
  const cache = new Map()
  function load(id) {
    id = Number(id)
    if (cache.has(id)) return cache.get(id).exports
    const group = Rush.groups[id] || [id]
    const factory = Rush.parts[group[0]]
    if (!factory) throw Error('Unknown component ' + id)
    for (const key of group) cache.set(key, {exports:{}})
    const module = cache.get(group[0])
    factory({
      g: globalThis, r: load, i(key) {
        const value = load(key)
        if (value?.__esModule) return value
        return Object.assign({default:value}, value)
      },
      A: key => Promise.resolve().then(() => load(Rush.scenes[key])),
      v: (value, key = group[0]) => {cache.get(key).exports = value},
      s(entries, key = group[0]) {
        const target = cache.get(key).exports
        Object.defineProperty(target, '__esModule', {value:true})
        for(let i = 0; i < entries.length;) {
          const name = entries[i++], get = entries[i++]
          if (get === 0) target[name] = entries[i++]
          else Object.defineProperty(target,name,{enumerable:true,get})
        }
      }
    },module,module.exports)
    return cache.get(id).exports
  }

  const React = load(71645), h = React.createElement
  const route = location.pathname.split('/').pop().replace(/\.html$/, '')
  const home = !Rush.pages[route]
  const link = href => {
    if (typeof href !== 'string' || !href.startsWith('/')) return href
    const [path, anchor] = href.slice(1).split('#')
    if (!path) return (home ? '' : './') + (anchor ? '#' + anchor : './')
    if (Rush.pages[path]) return path+'.html'+(anchor ? '#'+anchor : '')
    return '#'+path
  }
  Rush.router = {push: path => location.assign(link(path))}
  Rush.Link = function Link({href, prefetch, scroll, replace, ...props}) {
    return h('a', {...props, href:link(href)})
  }
  Rush.ImageView = function ImageView({fill,priority,unoptimized,fetchPriority,quality,placeholder,loading,style,...props}) {
    return h('img', {...props, decoding:'async', 'data-nimg':fill?'fill':'1',
      loading:priority?'eager':loading||'lazy', fetchPriority,
      style:{color:'transparent', ...fill && {position:'absolute',height:'100%',width:'100%',inset:0},...style}})
  }
  Rush.prepareEmail = async (values) => {
    const fields = values instanceof FormData ? [...values] : Object.entries(values)
    const body = fields.filter(([key,value])=>value && !key.startsWith('$')).map(([key,value])=>key+' — '+value).join('\n')
    location.href = 'mailto:info@rushtechagency.com?subject=Rush%20Tech%20Agency&body='+encodeURIComponent(body)
    const message = 'Talebinizi iletmek için açılan e-postayı gönderin. Henüz bir kayıt yapılmadı.'
    return fields.some(([key])=>['mode','date','phone'].includes(key)) && route!=='iletisim' ? {ok:false,message} : message
  }
  // Fish Audio Elif demo. Each hex digit tracks 1/12 second of the recording.
  Rush.playSample = (audio, onPlay, onEnd) => {
    const envelope = "ffefeb3fffb5ed39ffcdd8f9fac2cab5000000ffaffcfa2ffefea94cdbbf80000fceceeffefecfdfb2eabdcf99c2befbacdfffef7696000000"
    let active = true
    const fail = () => {
      if (active) onEnd("Ses oynatılamadı. Lütfen tekrar deneyin.")
    }
    audio.onplaying = () => { if (active) onPlay() }
    audio.onended = () => { if (active) onEnd() }
    audio.onerror = fail
    audio.src = "site/demo.mp3"
    audio.play().catch(fail)
    return {
      level() {
        if (!active || audio.paused) return 0
        return parseInt(envelope[Math.floor(12 * audio.currentTime)] || '0', 16) / 15
      },
      dispose() {
        active = false
        audio.onplaying = audio.onended = audio.onerror = null
        audio.pause()
        audio.removeAttribute('src')
        audio.load()
      }
    }
  }
  Rush.motion = makeMotion(React,load)
  function meetingDates(){
    const day = new Date(new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Istanbul'})+'T12:00:00Z')
    const result = []
    const fmt = options => day.toLocaleDateString('tr-TR',{...options,timeZone:'UTC'})
    for(let i=1;i<=21;i++){
      day.setUTCDate(day.getUTCDate()+1)
      if(day.getUTCDay()%6) result.push({value:day.toISOString().slice(0,10),weekday:fmt({weekday:'short'}),day:String(day.getUTCDate()),month:fmt({month:'short'}),label:fmt({day:'numeric',month:'long',weekday:'long'})})
    }
    return result
  }
  function component(id,props,...children) {
    return h(load(id).default,props,...children)
  }
  function page(node,index){
    if(!Array.isArray(node)) return node
    if(node[0]!=='$') return node.map(page)
    let [,type,key,props]=node
    props={...props,key:key??index}
    if(props.children) props.children=page(props.children)
    if(props.dates) props.dates=meetingDates()
    if(type==='a') props.href=link(props.href)
    if(type==='$1') type=React.Fragment
    if(type===85437) type=Rush.ImageView
    if(typeof type==='number') return component(type,props)
    return h(type,props)
  }
  // Native links within visual components can also use root-based paths.
  document.addEventListener('click',event=>{
    const a = event.target.closest?.('a[href^="/"]')
    if(a) a.setAttribute('href',link(a.getAttribute('href')))
  },true)
  function homepage(){
    return h('div',{className:'_1gIWIq_site','data-iz':true},
      component(94972),
      h('a',{className:'_1gIWIq_skip',href:'#hizmetler'},'Hizmetlere geç'),
      component(6721),
      component(17212,null,
        h('main',null,component(80982),component(85665),component(41052),component(5077),component(20021)),
        component(61159,{preview:false})))
  }
  load(46480).createRoot(document.getElementById('rush')).render(home ? homepage() : page(Rush.pages[route]))
})()
