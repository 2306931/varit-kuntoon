(()=>{
const $=id=>document.getElementById('f'+id), c=$('photo'), svg=$('marks'), msg=t=>$('msg').textContent=t
let points=[], editing=true, serial=0, detector, drag, eye, ranked, choice
const tips=[
['Soikea',1.39,.89,.76,0,'Kokeile pyöristettyä suorakaidetta, jonka yläreuna seuraa kulmia.','Sivujakaus ja kevyt tekstuuri päällä säilyttävät mittasuhteet. Kokeile lyhyttä tasapartaakin.','Solisluuhun ulottuva kerrostus tai polkka jättää poskipäät näkyviin.',0],
['Pyöreä',1.16,.90,.83,-1,'Selkeä ylälinja ja kulmikas kehys tuovat vastapainoa kaarille.','Lyhyet sivut ja kohotettu etuosa tuovat korkeutta. Parrassa jätä kärkeen hieman pituutta.','Kokeile leuan alle ulottuvaa polkkaa ja pitkää sivuotsatukkaa.',0],
['Neliö',1.18,.97,.94,1,'Pyöreä linssi pehmentää leukakulmien vaikutelmaa. Korosta kulmia suoralla kehyksellä.','Kokeile pehmeää sivujakausta ja loivaa häivytystä. Pyöristä halutessasi parran kulmat.','Leukalinjan alapuolelle päättyvä aaltoileva leikkaus pehmentää kulmia.',2],
['Pitkänomainen',1.59,.94,.85,0,'Korkea, pyöreähkö linssi katkaisee pitkää pystylinjaa.','Jätä sivuille täyteläisyyttä ja kampaa etuosa matalaksi. Pidä parta leuasta lyhyenä.','Kokeile otsatukkaa ja poskien tasolle asettuvaa volyymia.',2],
['Sydän',1.33,1.01,.67,0,'Kevyt soikea kehys jättää otsan seudun ilmavaksi.','Viisto etuosa ja hieman täyteläisempi leukaparta tasapainottavat kapeaa leukaa.','Kokeile leuan tasolta levenevää polkkaa ja pehmeää verho-otsatukkaa.',1],
['Timantti',1.37,.79,.69,0,'Kevyesti kohoavat ulkokulmat tuovat leveyttä ohimoille.','Jätä ohimoille pituutta ja suosi sivulle kaartuvaa etuosaa.','Kokeile sivujakausta ja leuan kohdalla ulospäin kaartuvia latvoja.',3],
['Kolmio',1.3,.82,1.01,0,'Vahva yläreuna tuo painoa kasvojen yläosaan.','Kokeile täyteläistä etuosaa ja jätä ohimoille leveyttä. Rajaa parta läheltä leukakulmia.','Kerrostus ohimoilta ja sivuotsatukka tuovat painoa kasvojen yläosaan.',3]]
function draw(){
 const w=c.width,h=c.height,s=w/(svg.clientWidth||300)
 svg.setAttribute('viewBox','0 0 '+w+' '+h)
 if(editing){
 const r=points.map(p=>p.join(','))
 svg.innerHTML='<polyline points="'+[0,2,4,6,1,7,5,3,0].map(i=>r[i]).join(' ')+'" fill="none" stroke="white" stroke-width="'+s*1.6+'"/>'+[0,2,4,6].map(i=>'<polyline points="'+r[i]+' '+r[i+1]+'" stroke="white" stroke-dasharray="'+s*4+'"/>').join('')+points.map(([x,y],i)=>'<circle data-i="'+i+'" cx="'+x+'" cy="'+y+'" r="'+s*7+'" fill="'+(i<2?'#704679':'#285979')+'" stroke="white" stroke-width="'+s*2+'"/>').join('')
 return
 }
 const k=$('shape').selectedIndex
 if(k===4){svg.innerHTML='';return}
 const [x,y]=eye||[(points[4][0]+points[5][0])/2,points[0][1]*.54+points[1][1]*.46]
 const width=points[5][0]-points[4][0],scale=width*$('size').value/20000
 const lens=['M9 -17Q42 -24 91 -17Q96 -14 89 16Q86 26 26 23Q12 21 9 -17Z','M9 0A40 25 0 1 0 89 0A40 25 0 1 0 9 0','M11 0A36 36 0 1 0 83 0A36 36 0 1 0 11 0','M9 -9Q25 -22 94 -29Q88 28 45 26Q12 25 9 -9Z'][k]
 svg.innerHTML='<g transform="translate('+x+' '+(y+width*$('height').value/100)+') scale('+scale+')" fill="none" stroke="'+$('color').value+'" stroke-width="4" stroke-linejoin="round"><path d="'+lens+'"/><path transform="scale(-1 1)" d="'+lens+'"/><path d="M-12 -4Q0 -13 12 -4M-100 -8H-'+[92,87,82,89][k]+'M100 -8H'+[92,87,82,89][k]+'"/></g>'
}
svg.onpointerdown=e=>{if(!editing||!e.target.dataset.i)return;serial++;drag=+e.target.dataset.i;svg.setPointerCapture(e.pointerId);msg('Tarkista myös hiusraja ja leuan kärki.')}
svg.onpointermove=e=>{if(drag==null)return;const b=svg.getBoundingClientRect();points[drag]=[Math.max(0,Math.min(c.width,(e.clientX-b.left)*c.width/b.width)),Math.max(0,Math.min(c.height,(e.clientY-b.top)*c.height/b.height))];draw()}
svg.onpointerup=svg.onpointercancel=()=>drag=null
async function auto(){
 const id=++serial
 msg('Haetaan pisteitä… Voit myös siirtää niitä itse.')
 const timeout=setTimeout(()=>{if(serial===id){serial++;msg('Lataus viivästyi. Aseta pisteet käsin.')}},16000)
 try{
 if(!detector){
 const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
 const {FaceLandmarker,FilesetResolver}=await import(base+'/vision_bundle.mjs')
 detector=await FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'IMAGE',numFaces:2})
 }
 if(serial!==id)return
 const faces=detector.detect(c).faceLandmarks
 if(faces.length!==1){msg('Kuvaan tarvitaan yhdet selkeät kasvot. Voit asettaa pisteet käsin.');return}
 const at=i=>[faces[0][i].x*c.width,faces[0][i].y*c.height]
 const a=at(33),b=at(263)
 if(Math.abs(b[1]-a[1])>Math.abs(b[0]-a[0])*.13||Math.abs(at(1)[0]-(a[0]+b[0])/2)>Math.abs(b[0]-a[0])*.14){msg('Pää näyttää kallistuneelta tai kääntyneeltä. Kokeile uutta kuvaa.');return}
 points=[10,152,103,332,234,454,172,397].map(at)
 eye=[(a[0]+b[0])/2,(a[1]+b[1])/2]
 draw();msg('Pisteet löytyivät. Siirrä ylin piste hiusrajaan ja tarkista muut.')
 }catch{if(serial===id)msg('Automaattihaku ei onnistunut. Kohdista pisteet käsin.')}finally{clearTimeout(timeout)}
}
function edit(){
 serial++;editing=true;$('edit').hidden=false;$('out').hidden=$('try').hidden=true;$('info').hidden=false;draw();msg('Siirrä pisteet kasvojen reunoille.')
}
$('auto').textContent='Hae pisteet verkkomallilla';$('auto').onclick=auto;$('back').onclick=edit
$('snap').onclick=()=>$('cam').click();$('file').onclick=()=>$('gallery').click()
for(const input of [$('cam'),$('gallery')])input.onchange=async()=>{
 const file=input.files[0];if(!file)return
 input.value='';const id=++serial,img=new Image(),url=URL.createObjectURL(file)
 try{img.src=url;await img.decode();if(id!==serial)return
 const f=Math.min(1,1100/Math.max(img.width,img.height))
 c.width=Math.round(img.width*f);c.height=Math.round(img.height*f);c.getContext('2d').drawImage(img,0,0,c.width,c.height)
 $('stage').style.width=540*c.width/c.height+'px'
 $('start').hidden=true;$('work').hidden=$('clear').hidden=false;$('error').textContent=''
 eye=null;points=[[.5,.15],[.5,.85],[.28,.32],[.72,.32],[.25,.51],[.75,.51],[.31,.72],[.69,.72]].map(([x,y])=>[c.width*(.5+(x-.5)*Math.min(1,c.height/c.width)),c.height*(.5+(y-.5)*Math.min(1,c.width/c.height))])
 $('jaw').selectedIndex=0;$('height').value=0;$('size').value=98;edit();if($('net').checked)auto()
 }catch{$('error').textContent='Kuva ei auennut. Kokeile JPG- tai PNG-kuvaa.'}finally{URL.revokeObjectURL(url)}
}
$('clear').onclick=()=>{serial++;points=[];eye=null;c.width=1;svg.innerHTML='';$('start').hidden=$('info').hidden=false;$('work').hidden=$('clear').hidden=$('out').hidden=true;$('error').textContent=''}
function suggest(reset){
 const t=choice,k=$('style').selectedIndex
 $('pair').innerHTML=ranked.map(([r])=>'<button aria-pressed="'+(t===r)+'">'+r[0]+'</button>').join('')
 Array.from($('pair').children).forEach((btn,i)=>btn.onclick=()=>{choice=ranked[i][0];suggest(true)})
 $('tips').innerHTML=['Kehykset','Miesten hiukset ja parta','Naisten hiukset'].map((title,i)=>i&&k&&i!==k?'':'<article><h3>'+title+'</h3><p>'+t[5+i]+'</p></article>').join('')
 if(reset)$('shape').selectedIndex=t[8];draw()
}
$('go').onclick=()=>{
 const p=points,H=p[1][1]-p[0][1],width=i=>p[i+1][0]-p[i][0],W=width(4),l=H/W,a=width(2)/W,j=width(6)/W
 if(W<1||l<.88||l>2.1||a<.52||a>1.3||j<.43||j>1.35||[2,4,6].some(i=>Math.abs(p[i][1]-p[i+1][1])>.13*H||p[i][1]<=p[i-2][1]||p[i][1]>=p[1][1])||Math.abs(p[0][0]-p[1][0])>.2*W){msg('Tarkista pisteet. Leveyspisteiden tulee olla pareittain samalla korkeudella otsasta leukaan.');return}
 serial++;editing=false
 const jaw=+$('jaw').value
 ranked=tips.map(t=>[t,((l-t[1])/.18)**2+((a-t[2])/.13)**2+((j-t[3])/.15)**2+(jaw&&t[4]&&jaw!==t[4]?2:0)]).sort((a,b)=>a[1]-b[1]).slice(0,2)
 choice=ranked[0][0]
 $('title').textContent=choice[0]+' tai '+ranked[1][0][0].toLowerCase()
 $('why').textContent='Kun poskipäiden leveys on 100, kasvojen pituus on '+Math.round(l*100)+', otsan leveys '+Math.round(a*100)+' ja leukalinjan leveys '+Math.round(j*100)+'. Valitse muoto, jonka vinkkejä haluat kokeilla.'
 $('out').hidden=$('try').hidden=false;$('info').hidden=$('edit').hidden=true;msg('Kokeile eri kehyksiä tai vaihda muotoa tuloksista.');suggest(true)
 if(innerWidth<751)$('out').scrollIntoView({block:'start'})
}
$('style').onchange=()=>suggest(false)
for(const name of ['shape','height','size','color'])$(name).oninput=draw
window.addEventListener('resize',()=>{if(points.length)draw()})
})()
