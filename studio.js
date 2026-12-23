'use strict';
const photo=el('photoCanvas'), pins=el('pins'), lens=el('zoomPin');
function positionPins(data,w,h){
 const used=[];
 for(const point of extracted){
  const rgb=hexRGB(point.hex);
  let min=Infinity;
  for(let i=0;i<data.length;i+=4){
   if(data[i+3]<240)continue;
   const x=(i/4%w+.5)/w,y=(Math.floor(i/4/w)+.5)/h;
   const cost=Math.hypot(...rgb.map((v,j)=>v-data[i+j]))+12*Math.hypot(x-.5,y-.5)+
    used.reduce((sum,p)=>sum+Math.max(0,.15-Math.hypot(p.x-x,p.y-y))*250,0);
   if(cost<min){min=cost;point.x=x;point.y=y}
  }
  used.push(point);
 }
 for(const p of used){
  p.x=crop[0]+p.x*(crop[2]-crop[0]);p.y=crop[1]+p.y*(crop[3]-crop[1]);
 }
}
function renderPins(){
 pins.replaceChildren();el('pinBar').replaceChildren();
 extracted.forEach((p,i)=>{
  if(p.x==null)return;
  const marker=document.createElement('button');
  marker.textContent=i+1;marker.className='pin'+(activeColor===i?' current':'');
  marker.style.cssText='left:'+p.x*100+'%;top:'+p.y*100+'%;--sample:'+p.hex;
  marker.setAttribute('aria-label','Siirrä pistettä '+(i+1)+' nuolinäppäimillä');
  pins.append(marker);
  const key=document.createElement('button');
  key.textContent=i+1;key.style.borderColor=p.hex;key.classList.toggle('current',activeColor===i);
  key.onclick=()=>{activeColor=i;drawAnalysis()};el('pinBar').append(key);
  marker.onkeydown=e=>{
   const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(vector){e.preventDefault();movePoint(i,p.x+vector[0]/photo.width,p.y+vector[1]/photo.height);pins.children[i].focus()}
  };
  marker.onpointerdown=e=>{
   if(cropping||neutralPicking)return;
   marker.setPointerCapture(e.pointerId);
   let pos;
   marker.onpointermove=ev=>{
    pos=coords(ev);const [x,y]=pos;
    marker.style.left=x*100+'%';marker.style.top=y*100+'%';
    lens.hidden=false;lens.style.left=x>.5?'6px':'auto';lens.style.right=x>.5?'auto':'6px';
    const ctx=lens.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.clearRect(0,0,100,100);ctx.drawImage(photo,x*photo.width-12.5,y*photo.height-12.5,25,25,0,0,100,100);
    ctx.strokeStyle='white';ctx.strokeRect(40,40,20,20);ctx.strokeStyle='black';ctx.strokeRect(39,39,22,22);
   };
   marker.onpointerup=()=>{marker.onpointermove=null;lens.hidden=true;activeColor=i;if(pos)movePoint(i,...pos);else drawAnalysis()};
   marker.onpointercancel=()=>{lens.hidden=true;renderPins()};
  };
 });
}
function coords(e){
 const r=photo.getBoundingClientRect();
 return [clamp((e.clientX-r.left)/r.width,crop[0],crop[2]),clamp((e.clientY-r.top)/r.height,crop[1],crop[3])];
}
function movePoint(i,x,y){
 const w=photo.width,h=photo.height;
 x=clamp(x,crop[0],crop[2]);y=clamp(y,crop[1],crop[3]);
 const a=clamp(Math.floor(x*w)-2,0,Math.max(0,w-5)),b=clamp(Math.floor(y*h)-2,0,Math.max(0,h-5));
 const d=photo.getContext('2d').getImageData(a,b,Math.min(w,5),Math.min(h,5)).data;
 const rgb=[[],[],[]];
 for(let k=0;k<d.length;k+=4)if(d[k+3]>=240)rgb.forEach((v,j)=>v.push(d[k+j]));
 if(!rgb[0].length){renderPins();return}
 activeColor=i;
 Object.assign(extracted[i],{x,y,hex:RGBhex(rgb.map(v=>v.sort((a,b)=>a-b)[v.length>>1]))});
 extracted.forEach(p=>{p.edited=true;p.weight=1/extracted.length});
 drawAnalysis();
 el('photoTip').textContent='Piste '+(i+1)+' päivitetty. Kaikilla pisteillä on nyt sama paino. Poimi päävärit palauttaa automaattisen analyysin.';
}
document.addEventListener('DOMContentLoaded',()=>{
 photo.removeEventListener('click',sampleImage);
 photo.addEventListener('click',e=>{if(!cropping&&!neutralPicking&&extracted.length)movePoint(activeColor,...coords(e))});
 for(const id of ['cropToggle','cropApply','cropReset','pickNeutral','resetCorrection','autoColors']){
  el(id).addEventListener('click',syncMode);
 }
 photo.addEventListener('click',syncMode,true);
 function syncMode(){
  pins.hidden=cropping||neutralPicking;
  if(!pins.hidden&&!extracted.some(p=>p.edited))el('photoTip').textContent='Vedä numeroitua pistettä tai valitse numero ja napauta kuvaa. Nuolinäppäimet siirtävät pisteen pikseli kerrallaan.';
 }
 const original=onNewPhoto;
 onNewPhoto=()=>{original();syncMode()};
});
const types=Object.entries(SUBTYPES).flatMap(([season,list])=>list.map(t=>({...t,season})));
const face=el('face'), ctx=face.getContext('2d',{willReadFrequently:true}), select=el('seasonFace');
types.forEach((t,i)=>select.add(new Option(t.label,i)));
let index=4,lock=null,img=null,start=null,step=-1,warm,contrast;
function paint(){
 select.value=index;
 ctx.clearRect(0,0,640,760);
 for(let i=0;i<16;i++){
  const t=types[i<8||lock===null?index:lock];
  ctx.fillStyle=makeColor(t.season,t.id,FAMILIES[i%8],i%2?1:4);
  ctx.beginPath();ctx.moveTo(320,380);ctx.arc(320,380,550,(i-4)*Math.PI/8,(i-3)*Math.PI/8+.002);ctx.fill();
 }
 ctx.save();ctx.beginPath();ctx.ellipse(320,380,218,292,0,0,Math.PI*2);ctx.clip();
 ctx.fillStyle='#f9f8fe';ctx.fillRect(0,0,640,760);
 if(img){
  const f=Math.max(436/img.width,584/img.height)*el('sizeFace').value/100;
  const w=img.width*f,h=img.height*f;
  ctx.drawImage(img,320-w/2+w*el('offsetX').value/200,380-h/2+h*el('offsetY').value/200,w,h);
 }
 ctx.restore();
 el('compareName').textContent=lock===null?types[index].label:types[lock].label+'   |   '+types[index].label;
 el('lockFace').textContent=lock===null?'Kiinnitä vasen puoli':'Vapauta vasen puoli';
}
function change(i){step=-1;el('quiz').replaceChildren();index=(i+12)%12;paint()}
el('prev').onclick=()=>change(index-1);el('next').onclick=()=>change(index+1);
select.onchange=()=>change(+select.value);
face.onpointerdown=e=>{start=e.clientX;face.setPointerCapture(e.pointerId)};
face.onpointerup=e=>{if(start!=null&&Math.abs(e.clientX-start)>35)change(index+(e.clientX<start?1:-1));start=null};
el('lockFace').onclick=()=>{lock=lock===null?index:null;change(index+(lock===null?0:1))};
for(const id of ['sizeFace','offsetX','offsetY'])el(id).oninput=()=>change(index);
for(const [btn,id] of [['selfie','selfieFile'],['libraryPhoto','faceFile']]){
 el(btn).onclick=()=>el(id).click();
 el(id).onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  const url=URL.createObjectURL(file), image=new Image();
  image.onload=()=>{
   URL.revokeObjectURL(url);img=image;el('placeholder').hidden=true;
   el('offsetX').value=el('offsetY').value=0;el('sizeFace').value=100;lock=null;change(index);
  };
  image.onerror=()=>{URL.revokeObjectURL(url);toast('Kuva ei auennut. Kokeile JPG-kuvaa.')};
  image.src=url;e.target.value='';
 };
}
el('estimate').onclick=()=>{
 if(!img){toast('Valitse ensin kasvokuva');return}
 const pixels=ctx.getImageData(180,218,280,324).data,L=[];
 for(let i=0;i<pixels.length;i+=40)L.push(.213*pixels[i]+.715*pixels[i+1]+.072*pixels[i+2]);
 L.sort((a,b)=>a-b);contrast=L[Math.floor(.9*L.length)]-L[Math.floor(.1*L.length)];
 step=0;ask();face.scrollIntoView({block:"center"});
};
function ask(){
 const quiz=el('quiz');
 [lock,index]=step===0?[1,4]:warm?[7,2]:[5,11];paint();
 quiz.innerHTML='<p>Kuvan keskiosan vaaleusero '+Math.round(contrast)+'/255. '+(step===0?'Kumpi tasoittaa ihon sävyä?':'Kummassa katse erottuu paremmin?')+'</p>';
 for(const [side,label] of ['Vasen','Oikea'].entries()){
  const b=document.createElement('button');b.className='outline-btn';
  b.textContent=label+' · '+(step===0?['lämmin','viileä']:['pehmeä','kirkas'])[side];
  b.onclick=()=>{
   if(step===0){warm=!side;step=1;ask();return}
   const group=warm?(side?0:6):(side?9:3);
   index=group+(contrast<60?[0,0,0,1]:contrast>110?[2,1,2,0]:[1,2,1,2])[group/3];
   lock=null;paint();
   quiz.textContent='Kokeile ensin tyyppiä '+types[index].label+'. Vuodenaika perustuu valintoihisi ja alatyyppi kuvan kontrastiin. Arvio on suuntaa antava. Vertaa myös viereisiä tyyppejä.';
  };
  quiz.append(b);
 }
}
el('useFace').onclick=()=>{
 const t=types[index];el('cameraSeason').value=t.season+'-'+t.id;el('cameraSeason').onchange();
 document.querySelector('[data-tab="paletit"]').click();el('paletit').scrollIntoView();
};
face.parentElement.after(el('compareName'),el('quiz'));
paint();
