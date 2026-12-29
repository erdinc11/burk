const logo='<svg viewBox="0 0 100 110" aria-hidden="true"><path fill="currentColor" d="M1 109 27 50Q31 41 39 45L48 49Q53 51 58 46L99 1 76 62Q73 70 65 68L54 63Q48 61 43 66Z"/></svg>'
document.querySelectorAll('.brand').forEach(el=>el.innerHTML=logo+'rush tech agency')
const appCopy=[
 [312,322,356,366,619,264,'Masada sipariş.','Müşteriniz menüyü açar, siparişini<br>verir ve masadan ödeme yapar.'],
 [375,393,423,430,88,266,'Sahada satış.','Ekibiniz ürünleri müşteriye gösterir,<br>stok durumuna bakar ve teklif hazırlar.'],
 [439,454,472,480,639,284,'Ece Hanım yazdı.','Geçen hafta satış ekibinizle<br>görüşmüştü. Mesajına birlikte bakalım.'],
 [475,483,506,515,695,283,'Hangi koltuk?','Ece Hanım 12 tane istiyor ama<br>mesajında model adı yok.']
]
$('apps').innerHTML=appCopy.map((a,i)=>'<div id="app'+i+'">'+(i<2?'<small>Örnek uygulama</small>':'')+'<h3>'+a[6]+'</h3><p>'+a[7]+'</p></div>').join('')
$('keys').innerHTML=Array.from({length:84},(_,i)=>'<i>'+('1234567890-QWERTYUIOPĞÜASDFGHJKLŞİZXCVBNMÖÇ'.charAt(i%43))+'</i>').join('')
const icon=d=>'<svg viewBox="0 0 32 32" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round"><path d="'+d+'"/></svg>'
const flows=[
 ['Ece Hanım’ın mesajı ve teklif aynı kayıtta.',`<b><i>${icon('M3 5H29V26H3ZM9 5v21M14 12h10M14 17h7')}</i>CRM　│　Müşteri talebi</b><div><div class="user"><i></i><div>Ece Yılmaz<small>Müşteri · Koru Mimarlık</small></div><small>◔ WhatsApp</small></div>“Geçen hafta baktığımız koltuktan <mark>12 tane</mark> alalım.<br>Cumaya yetişir mi?”</div><div class="row">✥　Asistan · 84.000 TL<button data-go="1049">Teklifi incele　→</button></div>`],
 ['Satış ekibi teklifi kontrol edip gönderir.',`<b><i>${icon('M6 2H19L26 9V30H6ZM18 2V11H26M11 17H21M11 22H18')}</i>CRM　│　Satış teklifi</b><div><strong>84.000 TL</strong>K-24 çalışma koltuğu<small>12 × 7.000 TL</small><blockquote>Merhaba Ece Hanım, 12 koltuğu perşembe günü<br>teslim edebiliriz.</blockquote></div><div class="row">✦　Asistanın taslağı<button data-go="1096">Onayla ve gönder　→</button></div>`],
 ['Ece Hanım onaylar, ERP koltukları ayırır.',`<b><i>${icon('M3 8L16 2L29 8V23L16 30L3 23ZM3 8L16 15L29 8M16 15V30M9 5L22 12')}</i>ERP　│　Stok ve tedarik</b><div><div class="row big"><div><small>Depoda</small>28</div><div><small>Ayrılan</small><span class="reserved">12</span></div><div><small>Kalan</small><span class="left">16</span></div></div><div class="bars">${'<i></i>'.repeat(28)}</div><small>K-24 için alt sınır 10 adet. Yeni alım gerekmiyor.</small></div><div class="row">◉　Ece Hanım onayladı<button data-go="1136">Siparişi işle　→</button></div>`],
 ['Bir sipariş, üç sistem.',`<svg viewBox="0 0 600 300"><path stroke="#555a78" fill="none" d="M300 95 C300 178 100 150 100 228 M300 95 V228 M300 95 C300 178 500 150 500 228"/></svg><i>${logo}</i>${[['Sevkiyat','Perşembe','M1 8H20V23H1ZM20 12H26L31 18V23H20M8 24a3 3 0 1 0 0 .1M26 24a3 3 0 1 0 0 .1'],['Muhasebe','84.000 TL','M5 4H27V27L21 25L16 27L11 25L5 27ZM10 10H22M10 15H22M10 20H17'],['WhatsApp','Bilgi verildi','M4 28L6 22A13 13 0 1 1 11 27ZM11 10Q9 19 21 21L22 18L18 16L16 18L13 14L14 12Z']].map(([a,b,d],i)=>'<section style="left:'+200*i+'px"><div style="color:'+['#2f4db7','#ae6046','#347457'][i]+'">'+icon(d)+'</div>'+a+'<small>'+b+'</small></section>').join('')}`]
]
const dots=(i)=>Array.from({length:4},(_,j)=>'<i class="'+(i===j?'active':'')+'"></i>').join('')
flows.forEach(([caption,html],i)=>{
 const card='<article class="'+(i===3?'map':'')+'">'+html+'</article>'
 $('workflow').insertAdjacentHTML('beforeend','<div id="flow'+i+'">'+card+'<p>'+caption+'</p><div class="progress">'+dots(i)+'</div></div>')
 $('software').insertAdjacentHTML('beforeend',card)
 const mini=$('software').lastChild
 mini.style.left=(88+147*(i%2))+'px';mini.style.top=(53+95*Math.floor(i/2))+'px'
})
$('software').insertAdjacentHTML('afterbegin','<b>　Genel bakış　　　　　　　　　　　　　　　　↗　　　Yeni kayıt　＋</b>')
const projects=[
 ['Rush Tech CRM','Ekibimiz görüşmeleri, teklifleri ve onayları aynı müşteri dosyasında takip ediyor.','Süreçlerinizi tek bir ekrandan takip edin.'],
 ['Myco','Kafe sahipleri farklı markaların kahve ekipmanlarını tek katalogda inceliyor.','Kafe sahibi makinesini markaya göre seçip aynı siteden servis talebine ulaşıyor.'],
 ['Quarmenu','Misafirler masadaki QR kodu okutup menüyü kendi cihazlarında açıyor.','Restoran ekibi QR kodu değiştirmeden fiyatları güncelliyor, tükenen ürünleri gizliyor.'],
 ['The Taxi','Yolcu kendi dilinde rotasını seçiyor, ücreti görüyor ve transferini ayırtıyor.','Operasyon ekibi günlük rezervasyonları aynı panelden görüyor ve sürücü atıyor.']
]
const stops=[1199,1224,1248,1274],previews=[1212,1235,1259,1292]
const marketing=[
 ['Sosyal medya.','İçerik takvimini hazırlıyor, ürün videolarını çekip paylaşıyoruz.','Dijital reklam'],
 ['Dijital reklam.','Google ve Meta reklamlarından gelen satışları CRM’inizde izliyoruz.','SEO ve yapay zekâ'],
 ['SEO ve yapay zekâ.','Ürün bilgilerinizi arama motorları ve yapay zekâ için düzenliyoruz.','Sosyal medya']
]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const devices=makeDevices($('devices'))
const cases=makeDevices($('cases'))
if(cases)$('preview').classList.add('solid')
if(devices)$('stage').classList.add('modeled')
const black=sculpture($('metal'),true),blue=sculpture($('blue'),false)
let project=-1,expanded=false
const globe=new Image()
globe.src='assets/earth.webp'
// Warm up the gallery before its short scroll transitions start.
const mediaReady=Promise.allSettled([globe,...document.images].map(image=>image.decode()))
globe.onload=()=>{dirty=true}

const showcase=[
 '',
 `<div class="showcase equipment">
   <div class="bar">myco<span>Ürünler　　 Servis　　 İletişim　　　 ☰</span></div>
   <section><small>PROFESYONEL SERİ　 /　 01</small><h4>Kahvenin<br>ustaları için.</h4><em>Seriyi incele　↗</em></section>
   <div class="detail"><strong>Kahve ekipmanları</strong><span>01 ───── 03　 →</span></div>
 </div>`,
 `<div class="showcase dishes">
   <div class="bar">Quarmenu<span>Masa 04　　　 TR　 ▾</span></div>
   <section><small>GÜNÜN MENÜSÜ</small><h4>Şefin seçimi</h4></section>
   <div class="cats">Tümü　　　 Kahvaltı　　　 Ana yemek　　　 İçecek</div>
   <div class="plates"><i>Kruvasan</i><i>Deniz ürünleri</i><i>Espresso</i></div>
 </div>`,
 `<div class="showcase transfers">
   <section><div class="bar">The Taxi</div><h4>Private airport<br>transfers.</h4></section>
   <div class="booking"><strong>Where to?</strong><div>○　 Istanbul Airport</div><div>⌖　 Select destination</div><div>◷　 Date &amp; time</div><em>Find a transfer　 →</em></div>
 </div>`
]
function visible(id,alpha,x=0,y=0,s=1,extra=''){
 const st=$(id).style
 st.display=alpha>.001?'':'none'
 if(alpha<=.001)return
 st.opacity=min(1,alpha)
 st.transform='translate3d('+x+'px,'+y+'px,0) scale('+s+') '+extra
}
function phone(f){
 let [x,y,s,rz,ry]=curve(f,[
 [298,780,1160,.95,19,36],[314,414,443,1,10,16],[331,343,367,1,5,5],[356,336,364,1,4,-4],[368,670,365,1.02,-10,-89],[383,830,367,1.01,-7,-29],[401,867,367,1.01,-4,-10],[422,868,367,1.01,-4,-10],[432,668,367,1.02,0,0],[454,335,369,1.073,3,5],[471,335,369,1.073,3,5],[484,335,609,2.04,1,0],[507,335,609,2.04,1,0],[520,381,480,1.73,-1,-3],[526,357,663,1.38,-5,-7],[533,238,1076,1.25,-6,0],[583,192,1170,1.51,9,5],[594,342,476,1.51,4,2],[638,340,471,1.5,3,1],[664,301,463,1.34,-2,0],[693,301,463,1.34,-2,0],[708,-250,550,1.28,-3,0]
 ])
 const chatting=f>570
 if(portrait&&f<520){
  const k=range(f,297,311)*(1-range(f,472,484))
  x=lerp(x,600,k*.90)
  y=lerp(y,184,k);s*=1+.40*k
 }
 visible('handset',1,x-127,y-262,s,'perspective(1050px) rotateZ('+rz+'deg) rotateY('+ry+'deg)')
 if(devices)devices.phone(x,y,s,rz,ry)
 visible('deviceShadow',.35,x-210,y+269*s,.72*s)
 visible('menu',1-range(f,365,369));visible('notify',range(f,427,433),0,-92*(1-range(f,427,433)))
 $('notify').style.backdropFilter='blur('+range(f,430,445)*4+'px)'
 visible('assistant',range(f,433,446)*(1-range(f,516,525)),0,-109*range(f,471,484))
 visible('chat',+chatting)
 document.querySelector('.status').style.color=f<368||(f>437&&!chatting)?'#fff':'#111'
}
function laptop(f){
 const [x,y,s,a,b,r]=curve(f,[
 [194,353,1060,.68,-17,28,1],[205,355,660,.68,-17,21,2],[216,340,493,.70,-20,-16,-6],[225,501,477,.93,-19,13,-3],[239,761,469,1.061,-21,9,2],[256,761,469,1.061,-21,9,2],[267,-481,433,1.06,-15,-5,-2],
 [850,774,758,.93,-14,24,0],[864,741,547,.98,-17,-24,-3],[884,583,570,1.65,-16,-19,-5],[900,583,570,1.65,-16,-19,-5],[911,602,578,1.49,-18,-22,-4],[923,566,551,1.18,-18,-14,-2],[944,595,550,.935,-17,-16,-2],[960,595,550,.935,-17,-16,-2],[974,600,465,.98,-16,0,0],[990,600,465,.98,-16,0,0],[997,600,439,1.05,-9,0,0],[1002,815,925,3.21,0,0,0],[1008,932,1073,4.22,0,0,0]
 ])
 visible('laptop',1,x-240,y,s,'perspective(1690px) rotateZ('+r+'deg) rotateX('+a+'deg) rotateY('+b+'deg)')
 const fade=(f<267?range(f,194,203):range(f,850,864))*(1-range(f,1003,1008))
 $('keyboard').style.opacity=$('lid').style.opacity=fade
 const opening=f<267?lerp(28,7,range(f,194,223)):lerp(13,5,range(f,855,974))
 $('lid').style.transform='rotateX('+opening+'deg)'
 if(devices){
  devices.laptop(x,y,s,r,a,b,opening)
  $('devices').style.opacity=fade
 }
 visible('deviceShadow',fade*.74,x-210+sin(b*PI/180)*165*s,y+(3-205*sin(a*PI/180))*s,s*1.58,'rotate('+r+'deg)')
 $('restaurant').style.display=f<267?'block':'none'
 $('software').style.display=f<267?'none':'block'
 visible('pending',(1-range(f,902,911))*range(f,865,880))
 $('pending').firstChild.style.transform='scale('+(range(f,877,901)*2.6)+')'
 $('pending').firstChild.style.opacity=1-range(f,883,902)
 $('pending').style.color='rgba(255,255,255,'+range(f,883,890)+')'
 $('display').style.background=f>850&&f<912?'#070912':'#edf0f6'
 $('software').style.opacity=range(f,903,911)
 $('software').style.background=f>998?'linear-gradient(90deg,#d1d0d2 15%,#8a8b95 15%,#676779 87%,#ddd 87%)':''
 $('software').style.borderRadius=f>998?'15px':''
 $('software').style.filter=f>998?'blur(.54px)':''
 $('display').style.filter=f>998?'brightness(.88)':f>905&&f<920?'brightness('+(1-.22*range(f,905,910))+')':''
 const enlarge=range(f,997,1002)
 $('software').querySelectorAll('article').forEach((el,i)=>{
  el.style.background=f>998&&i!==3?'#e1e2e6':''
  el.style.opacity=1-enlarge*[0,.42,.08,.3][i]
  el.style.left=(88+(147+5*enlarge)*(i%2))+'px'
  el.style.top=(53+(95+4*enlarge)*Math.floor(i/2))+'px'
 })
 $('software').querySelector('.reserved').textContent='0'
 $('software').querySelector('.left').textContent='28'
}
// The mark follows the actual projected center of the device, including stage scaling.
function markPose(id,r,w){
 const mark=$(id),rect=mark.getBoundingClientRect(),stage=$('stage').getBoundingClientRect()
 const z=stage.width/1200,scale=rect.width/mark.offsetWidth/z
 return [(rect.left+rect.width/2-stage.left)/z,(rect.top+rect.height/2-stage.top)/z,r*scale,w*scale]
}
// The knot's silhouette is asymmetric and rotates. Recenter its bounds in the badge.
function centerMark(p,rot,phase,weight){
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity
 for(let i=0;i<96;i++){
  const t=tau*i/96,r=p[2]*(2.02+.82*cos(3*t+phase)),a=2*t+rot
  const x=r*cos(a),y=r*sin(a),w=p[3]*(1+.155*sin(4*t+phase))
  x0=min(x0,x-w);x1=max(x1,x+w);y0=min(y0,y-w);y1=max(y1,y+w)
 }
 p[0]-=weight*(x0+x1)/2;p[1]-=weight*(y0+y1)/2
}
function ribbon(f,t){
 let args
 if(f<515){
  args=markPose('phoneMark',6.45,4)
 }else if(f<530){
  args=curve(f,[[435,336,448,8,5],[470,336,448,8,5],[484,335,516,13,8],[508,335,516,13,8],[517,394,411,21,13],[524,602,295,40,24],[530,600,331,40,24]])
 }else if(f<583){
  args=curve(f,[[530,600,331,40,24],[570,600,331,40,24],[577,600,314,88,28],[580,590,228,174,34],[583,525,-512,410,34]])
 }else if(f<750){
  args=curve(f,[[583,525,-512,410,34],[598,486,-1390,815,42],[641,475,-1460,844,40],[671,590,-1456,849,41],[738,589,-1455,859,43],[745,521,-250,326,37],[750,601,319,83,33]])
 }else{
  args=curve(f,[[750,601,319,83,33],[767,601,319,83,33],[774,600,353,237,78],[785,603,348,261,89],[833,604,350,263,99],[845,577,330,223,101],[851,456,332,118,51],[858,387,342,46,27],[864,387,342,44,27],[879,544,319,24,14],[901,544,319,24,14],[917,445,359,8,5]])
 }
 if(f>=515&&f<523)args=mix(markPose('phoneMark',6.45,4),args,range(f,515,523))
 if(f>866){
  args=mix(args,markPose('laptopMark',13.5,8),range(f,866,882))
 }
 const unwind=range(f,569,581)*(1-range(f,848,859))
 let rot=.52+.26*sin(.64*t)+f*.00055,phase=t*.31+.004*f
 if(f>=583&&f<750){
  const q=range(f,583,597)*(1-range(f,737,750))
  rot=lerp(rot,.08+sin(t*.13)*.1,q);phase=lerp(phase,.85+.25*sin(t*.28),q)
  const [x,y,r]=args
  const h=(2.5+.19*sin(3*(PI/2-rot)+phase)+.17*sin(2*(PI/2-rot)-phase*.6))*r
  args[1]=lerp(y,lerp(642,683,range(f,630,674))-h,q)
 }
 const wide=range(f,568,577)*(1-range(f,578,584))
 const edges=range(f,767,780)*(1-range(f,844,852))
 if(f>745&&f<852){
  const drift=range(f,745,755)*(1-range(f,844,851))
  rot=lerp(rot,.17+.14*sin(.47*t),drift)
  phase=lerp(phase,.66+.45*sin(t*.46),drift)
 }
 rot=lerp(rot,1.48+.12*sin(t*.41),edges)
 phase=lerp(phase,.66+.19*sin(t*.5),edges)
 rot+=.17*range(f,835,845)*(1-range(f,845,852))
 if(f<525||f>864)centerMark(args,rot,phase,f<525?1-range(f,515,525):range(f,864,882))
 blue(...args,rot,unwind,phase,1+.88*wide+.22*edges,1-.34*wide-.30*edges)
}
function workflow(f){
 const zoom=range(f,1003,1008),out=range(f,1147,1174)
 visible('workflow',zoom,0,-705*out,.92+.08*zoom)
 const shifts=[range(f,1025,1038),range(f,1061,1079),range(f,1101,1118)]
 for(let i=0;i<4;i++){
  const enter=i?shifts[i-1]:1,exit=shifts[i]||0
  visible('flow'+i,enter*(1-exit),i===2?0:((1-enter)-exit)*752,i===2?410*(1-enter):-180*(i===1?exit:0),1-.25*(i===1?exit:0))
 }
 const n=Math.round(12*range(f,1074,1090)),card=$('flow2')
 card.querySelector('.reserved').textContent=n;card.querySelector('.left').textContent=28-n
 card.querySelectorAll('.bars i').forEach((el,i)=>el.classList.toggle('filled',i<n))
 document.querySelectorAll('#flow3 section').forEach((el,i)=>el.style.opacity=range(f,1108+i*3,1119+i*3))
}
function portfolio(f){
 const j=+(f>=1217)+ +(f>=1238)+ +(f>=1263)
 const opening=[1205,1227,1252,1278][j],shown=range(f,opening,opening+(j===3?11:7))
 const enter=range(f,1155,1186),exit=range(f,1297.5,1324)
 visible('projects',1,0,viewH*(1-enter-exit))
 if(j!==project){
  project=j
  $('projectTitle').textContent=projects[j][0]
  $('projectNav').querySelector('div').innerHTML=dots(j)
  for(const id of ['demo','mini']){
   const el=$(id)
   el.innerHTML=showcase[j]
   if(!j){
    const copy=$('software').cloneNode(true)
    copy.removeAttribute('id');copy.removeAttribute('style');copy.className='copy'
    copy.querySelectorAll('button').forEach(button=>button.disabled=true)
    el.replaceChildren(copy)
   }
  }
 }
 expanded=shown>.5
 $('desc').textContent=projects[j][1+Number(expanded)]
 $('show').textContent=expanded?'×　 Kapat':'Önizle　 ↗'
 $('projects').classList.toggle('darkProject',f>=1219)
 $('covers').style.setProperty('--scrim',range(f,1214,1217));$('covers').style.setProperty('--dim',j?shown*.32:0)
 $('projects').style.color=j?'#f7f6f9':'#101116'
 visible('crystal',j?0:1-shown,0,0,1+shown*.18)
 const openingCover=1-range(f,1216,1219)
 $('covers').style.clipPath=openingCover?'inset('+openingCover*12+'% '+openingCover*2+'% round 14px)':''
 const advance=1-range(f,[1212,1235,1260,1308][j],[1217,1238,1263,1314][j])
 visible('preview',shown*advance,0,189*(1-shown),.89+.11*shown)
 if(cases&&shown>0){
  const yaw=-27*(1-shown)-5,pitch=-8,angle=24*(1-shown)+9
  cases.laptop(584,467,.78,0,pitch,yaw,8)
  cases.phone(763,406,.38,0,angle,true)
  $('demo').style.transform='perspective(1318px) rotateX('+pitch+'deg) rotateY('+yaw+'deg) rotateX(8deg)'
  $('mini').style.transform='perspective(399px) rotateY('+angle+'deg)'
 }
 $('covers').style.zIndex=advance<1?'3':'0'
 $('projectTitle').style.opacity=advance
 $('show').style.opacity=advance
 $('desc').style.opacity=advance
 for(let i=1;i<4;i++){
  const t=[0,1217,1238,1263][i],a=range(f,t-3.2,t+1)
  visible('cover'+i,+(i<=j+1)*min(1,a*4.5)*(i===1?.89+.11*range(f,1217,1219):1),0,0,1+.05*range(f,t,t+20))
  $('cover'+i).style.clipPath='inset('+((1-a)*50)+'% '+((1-a)*10)+'% round '+((1-a)*33)+'px)'
 }
}
function market(f){
 const a=range(f,1297.5,1324),b=range(f,1385,1401),k=range(f,1337,1346),l=range(f,1364,1373)
 visible('marketing',1,0,viewH*(1-a-b))
 const i=+(k>.5)+ +(l>.5),copy=marketing[i]
 $('topic').textContent=copy[0];$('tagline').textContent=copy[1];$('more').textContent=copy[2]+'　→'
 $('more').dataset.go=[1360,1382,1330][i]
 visible('topic',abs(2*k-1)*abs(2*l-1))
 visible('social',1-k,0,0,1-.5*k)
 $('camera').style.translate=224*k+'px';$('ocean').style.translate=-224*k+'px'
 visible('search',k,0,12*(1-k)-44*l,.84+.16*k)
 $('answer').style.height=87*l+'px';$('answer').style.opacity=l;$('answer').style.padding=19*l+'px 0'
 $('sponsor').textContent=i===1?'Sponsorlu　Kıyı Parfüm':'Kıyı Parfüm'
 $('headline').textContent=i===1?'Kıyı yaz koleksiyonunu keşfedin':'Kıyı · Ferah yaz parfümü'
}
function earth(f,t){
 let [x,y,r]=curve(f,[[1393,660,1324,563],[1406,660,1124,560],[1415,699,366,673],[1425,872,345,264],[1445,837,351,264],[1453,727,487,394],[1465,602,988,754]])
 if(portrait){
  const k=range(f,1414,1426)*(1-range(f,1445,1456))
  x=lerp(x,600,k);y=lerp(y,85,k);r=lerp(r,378,k)
 }
 visible('earth',1-range(f,1466,1472),0,viewH*(1-range(f,1385,1401)))
 visible('support',1-range(f,1405,1411),0,-225*range(f,1406,1414))
 visible('istanbul',range(f,1417,1427)*(1-range(f,1445,1454)),0,-250*range(f,1445,1454))
 const c=$('planet').getContext('2d')
 const unit=$('planet').width/viewW
 c.setTransform(unit,0,0,unit,(viewW-1200)*unit/2,(viewH-708)*unit/2);c.clearRect((1200-viewW)/2,(708-viewH)/2,viewW,viewH)
 c.save();c.translate(x,y);c.scale(r/600,r/600);c.rotate(.026*sin(t*.36))
 c.globalAlpha=1-.17*range(f,1409,1415)*(1-range(f,1417,1426))
 if(globe.naturalWidth){c.save();c.beginPath();c.arc(0,0,647,0,tau);c.clip();c.drawImage(globe,-669,-682,1350,1350);c.restore()}
 // Add an atmospheric limb, then draw the routes in the same rotating coordinate space.
 // Dawn intensifies as the camera approaches the upper atmosphere.
 const dawn=range(f,1405,1411)*(1-range(f,1416,1426))+range(f,1448,1465)
 if(dawn>0){
  c.save();c.globalAlpha=dawn;c.beginPath();c.arc(0,0,603,0,tau);c.clip()
  const sky=c.createLinearGradient(0,-606,0,-5)
  sky.addColorStop(0,'#07c8ff95');sky.addColorStop(.32,'#0066f0c9');sky.addColorStop(.65,'#0422b2a6');sky.addColorStop(1,'#0b1a9600')
  c.fillStyle=sky;c.fillRect(-604,-607,1208,609)
  c.restore()
 }
 const air=c.createRadialGradient(0,0,461,0,0,698)
 air.addColorStop(0,'#1546fa00');air.addColorStop(.52,'#0957ff37')
 air.addColorStop(.58,'#207aff72');air.addColorStop(.65,'#053fff29');air.addColorStop(1,'#0322fc00')
 c.fillStyle=air;c.fillRect(-700,-700,1400,1400)
 const light=c.createRadialGradient(179,-537,0,179,-537,510)
 light.addColorStop(0,'#009aff78');light.addColorStop(.4,'#0736ed55');light.addColorStop(1,'#032fff00')
 c.fillStyle=light;c.beginPath();c.arc(0,0,601,0,tau);c.fill()
 if(f>1419&&f<1457){
  const fade=1-range(f,1445,1457)
  const ox=37,oy=-285
  function beacon(x,y,r){
   c.fillStyle='#fff';c.beginPath();c.arc(x,y,r,0,tau);c.fill()
   c.strokeStyle='#75bcffbf';c.lineWidth=2;c.beginPath();c.arc(x,y,r*2.2,0,tau);c.stroke()
  }
  c.shadowColor='#348bff';c.shadowBlur=6
  const routes=[[-288,-648,-213,-369],[391,-429,462,-111],[-142,39,29,428],[-150,-436,-251,-194],[249,-213,229,-76]]
  routes.forEach(([a,b,u,v],i)=>{
   const draw=range(f,1419+i*2,1428+2*i)
   if(!draw)return
   const point=k=>[ox*(1-k)**2+2*(1-k)*k*a+k*k*u,oy*(1-k)**2+2*(1-k)*k*b+k*k*v]
   c.globalAlpha=draw*.87*fade;c.lineWidth=2.3;c.strokeStyle='#b8dbffb3'
   c.beginPath();c.moveTo(ox,oy);c.quadraticCurveTo(lerp(ox,a,draw),lerp(oy,b,draw),...point(draw));c.stroke()
   beacon(...point(draw),3.4)
   if(!reduced){
    const head=((t*.27+i*.43)%1)*draw
    c.strokeStyle='#f4fbff';c.beginPath();c.moveTo(...point(max(0,head-.034)));c.lineTo(...point(head));c.stroke()
   }
  })
  c.globalAlpha=range(f,1419,1424)*fade;beacon(ox,oy,6.1)
 }
 if(f>1455){
  const flash=range(f,1455,1465)
  c.translate(0,-469);c.scale(1,.145);c.globalAlpha=flash
  const flare=c.createRadialGradient(0,0,0,0,0,460)
  flare.addColorStop(0,'#fff6e8de');flare.addColorStop(.35,'#bde3ff9c');flare.addColorStop(1,'#65deff00')
  c.fillStyle=flare;c.fillRect(-460,-460,920,920)
 }
 c.restore()
}
function render(f,t){
 const ramp=(a,b)=>range(f,a,b),windowed=(a,b,c,d)=>ramp(a,b)*(1-ramp(c,d))
 const night=f<83||f>521&&f<913||f>1216&&f<1315||f>1396
 $('viewport').classList.toggle('night',night)
 const shade=windowed(517,527,905,914)
 $('base').style.opacity=1-shade
 $('viewport').style.background=shade>0?'radial-gradient(ellipse at 60% 46%,#141728,#0b0b12 68%)':''
 $('base').style.maskImage='none'
 if(f>905&&f<916)$('base').style.opacity=ramp(905,913)
 if(f>905&&f<916)$('base').style.maskImage='linear-gradient(rgba(0,0,0,'+(.16+.84*ramp(911,916))+'),#000 51%)'
 $('base').style.filter=f>998&&f<1009?'brightness('+(1-.25*windowed(998,1002,1003,1008))+')':''
 visible('hero',+(f<111))
 if(f<111){
  const v=ramp(75,111),slope=.136*sin(PI*v)
  $('hero').style.clipPath='polygon(0 '+(50*v+slope*100)+'%,100% '+(50*v-slope*100)+'%,100% '+(100-50*v-slope*100)+'%,0 '+(100-50*v+slope*100)+'%)'
  visible('heroCopy',1-ramp(72,81),0,-160*ramp(72,83))
  black(531+116*sin(.54*t),293+104*sin(.33*t),238,222,3.55+.18*sin(t*.54),.09,t*.61+.62)
 }
 visible('what',windowed(94,113,157,168),0,8-732*ramp(146,170))
 visible('line',windowed(106,112,216,233))
 if(f>=106&&f<233){
  const dy=442*ramp(142,191)+128*ramp(191,214)+104*ramp(215,232)
  $('ink').setAttribute('d','M-67 218C205 277 106 638 288 843 S492 1171 366 1202 C-60 1320 -87 786 389 803 C717 796 1099 980 1390 1291')
  $('ink').setAttribute('transform','translate(0 '+(-dy)+')')
  const draw=curve(f,[[106,0],[122,.103],[146,.176],[181,.308],[193,.319],[204,.52],[213,.62],[226,1]])[0]
  $('ink').style.strokeDasharray=draw+' 1'
 }
 visible('web',windowed(156,168,215,229),66*ramp(196,214),540*(1-ramp(156,185))-67*ramp(188,209)-172*ramp(215,230))
 visible('quar',windowed(228,238,254,263),-422*ramp(254,264))
 visible('mobile',windowed(262,274,284,307),0,-105*ramp(291,310))
 appCopy.forEach(([a,b,c,d,x,y],i)=>visible('app'+i,windowed(a,b,c,d),portrait&&i<3?340:x,(portrait&&i<3?667:y)+28*(1-ramp(a,b)),portrait&&i<3?1.53:1))
 const hasPhone=f>297&&f<534||f>=583&&f<713
 visible('devices',devices&&hasPhone?1:0)
 visible('deviceShadow',0)
 if(hasPhone)phone(f);else visible('handset',0)
 visible('ai',windowed(527,540,572,582))
 $('ai').querySelectorAll('h2').forEach((el,i)=>el.style.translate=((i?1:-1)*350*ramp(570,582))+'px')
 visible('clue',windowed(583,596,642,655),0,116*(1-ramp(583,596)))
 const shift=ramp(694,715)
 visible('history',windowed(648,666,736,747),656-531*shift,0,.93+.07*ramp(649,666))
 visible('links',windowed(645,653,735,745))
 $('wire').setAttribute('d',shift<.5?'M278 307 C424 230 488 343 669 296':'M501 381 Q680 290 739 293')
 $('wire').style.strokeDasharray=(shift<.5?ramp(645,664)*(1-2*shift):2*shift-1)+' 1'
 visible('fileNote',windowed(652,667,693,704))
 visible('result',windowed(699,716,736,747),317*(1-ramp(695,714)))
 visible('match',windowed(704,717,738,746))
 visible('count',windowed(742,753,767,775))
 visible('price',windowed(773,787,832,842))
 const hasLaptop=f>=194&&f<267||f>850&&f<1009
 if(hasLaptop){visible('devices',devices?1:0);laptop(f)}else visible('laptop',0)
 visible('crmTitle',windowed(925,945,960,975),0,-116*ramp(960,974))
 const glAlpha=windowed(436,449,902,911)
 visible('blue',glAlpha)
 if(glAlpha)ribbon(f,t)
 if(f>997&&f<1175)workflow(f);else visible('workflow',0)
 if(f>1154&&f<1325)portfolio(f);else visible('projects',0)
 if(f>1297&&f<1404)market(f);else visible('marketing',0)
 if(f>1384&&f<1472)earth(f,t);else visible('earth',0)
 const foot=ramp(1476,1518)
 visible('contact',ramp(1465,1471),0,-foot*viewH)
 visible('footer',+!!foot,0,(1-foot)*viewH)
}
let scale,position=0,last=0,dirty=true,paused=false,viewW=1200,viewH=708,portrait=false
// Keep the stops reachable even through the faster cuts towards the end.
const travel=[[0,0],[73,.85],[155,2.1],[220,3.3],[266,4.1],[319,5.2],[421,6.9],[515,8.5],[578,9.7],[647,10.7],[710,11.9],[751,12.7],[835,13.9],[920,15.4],[995,16.7],[1154,19.9],[1200,20.9],[1300,23.9],[1390,26.6],[1476,28.9],[1534,30]]
function convert(x,j){
 let i=1
 while(i<travel.length-1&&x>travel[i][j])i++
 const a=travel[i-1],b=travel[i]
 return lerp(a[1-j],b[1-j],clamp((x-a[j])/(b[j]-a[j])))
}
function resize(){
 const progress=scale?scrollY/scale:null
 scale=innerHeight
 $('rail').style.height=31*scale+'px'
 if(progress!==null)scrollTo(0,progress*scale)
 const sx=innerWidth/1200,sy=innerHeight/708
 
 // One scalar for all foreground objects. Extend the camera, never the mesh.
 const zoom=min(sx,sy)
 viewW=innerWidth/zoom;viewH=innerHeight/zoom;portrait=innerWidth/innerHeight<.79
 const style=$('stage').style
 style.setProperty('--dx',(viewW-1200)/2+'px')
 style.setProperty('--dy',(viewH-708)/2+'px')
 style.setProperty('--w',viewW+'px')
 style.setProperty('--h',viewH+'px')
 style.setProperty('--cover',max(viewW/1200,viewH/708))
 document.documentElement.style.setProperty('--ui',max(.87,zoom))
 $('stage').style.transform='translate(-50%,-50%) scale('+zoom+')'
 for(const id of ['metal','blue','planet','devices','cases']){
  const ratio=min(2.25,devicePixelRatio*zoom*(id==='devices'||id==='cases'?1.6:id==='blue'&&zoom<1.2?1.45:1))
  const fixed=id==='metal'||id==='cases',w=fixed?1200:viewW,h=fixed?708:viewH
  $(id).width=Math.round(w*ratio);$(id).height=Math.round(h*ratio)
  $(id).view=[w,h]
 }
 dirty=true
}
function go(f){window.scrollTo({top:convert(f,0)*scale,behavior:'instant'})}
const start=performance.now()
function tick(now){
 requestAnimationFrame(tick)
 if(paused)return
 const dt=min(.06,(now-last)/1000);last=now
 const target=scrollY/scale
 if(target!==position||dirty){
  position+= (target-position)*(reduced?1:1-Math.exp(-dt*10))
  if(abs(target-position)<.0002)position=target
  dirty=true
 }
 const f=convert(position,1)
 if(dirty||(!reduced&&(f<111||f>435&&f<918||f>1390&&f<1470))){
  render(f,reduced?0:(now-start)*.001)
  dirty=false
 }
}
const aside=document.querySelector('aside')
$('services').onclick=()=>$('dropdown').hidden=!$('dropdown').hidden
$('help').onclick=()=>aside.hidden=!aside.hidden
$('close').onclick=()=>aside.hidden=true
document.addEventListener('click',e=>{
 const dest=e.target.closest('[data-go]')
 if(dest)go(Number(dest.dataset.go))
 if(e.target.closest('[data-contact]'))location.href='mailto:info@rushtechagency.com'
 if(!e.target.closest('#services'))$('dropdown').hidden=true
 if(dest||!e.target.closest('#help,aside'))aside.hidden=true
})
$('show').onclick=()=>go((expanded?stops:previews)[project])
$('prev').onclick=()=>go(stops[(project+3)%4])
$('next').onclick=()=>go(stops[(project+1)%4])
addEventListener('keydown',e=>{if(e.key==='Escape'){aside.hidden=true;$('dropdown').hidden=true}})
let sound
$('sound').onclick=()=>{
 if(!sound){
  sound=new AudioContext()
  for(let h of [110,165,220.3,329.6]){
   const tone=sound.createOscillator(),gain=sound.createGain()
   tone.frequency.value=h;gain.gain.value=.015;tone.connect(gain).connect(sound.destination);tone.start()
  }
 }else if(sound.state==='running')sound.suspend();else sound.resume()
 $('sound').classList.toggle('on')
}
resize();addEventListener('resize',resize)
position=scrollY/scale
requestAnimationFrame(tick)
