"use strict";
(()=>{
const $=id=>document.getElementById(id),canvas=$('view'),model=$('mock'),lens=$('lens'),explode=$('explode'),clip=$('clip'),dialog=$('film'),stage=$('stage');
const slow=matchMedia('(prefers-reduced-motion: reduce)');
const color=x=>[0,2,4].map(k=>Math.pow(parseInt(x.slice(k,k+2),16)/255,2.2)).concat(1);
const finishes=[
 ['Tangerine',null,'#bce3d7','#a4d6c9','#8dc7bb','#d7ecdf','#ee582b'],
 ['Lagoon',['127a74','0b6a69','084549','164646'],'#f5deae','#ebc983','#e0b466','#fff1cf','#116561'],
 ['Blue hour',['2d62cc','244591','153a7b','141e44'],'#f0d9cd','#edbda4','#e69e83','#ffe9dc','#335cc8'],
 ['Rose',['cb4764','b63359','881246','64233a'],'#ccdaed','#a9bedf','#88a4d0','#e4e9fb','#c13c60']
];
function skin(id){
 let [name,s,sea,mid,low,soft,sun]=finishes[id];$('tint').textContent=name;
 Object.entries({sea,mid,low,soft,sun}).forEach(([k,v])=>document.documentElement.style.setProperty('--'+k,v));
 document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.color)===id)));
 return s?{'Moroccan orange':color(s[0]),'Soft TPU':color(s[1]),'Pip':color(s[2]),'Seal':color(s[3])}:{};
}
let device=null,rotation=.428,pitch=.149,level=0,target=0,frame=0,tween=null,pointer=null,theme=0,current=skin(0),last=0;
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const render=()=>{
 if(!device){
    if(model.readyState>=1&&!model.hidden&&Math.abs(model.currentTime-level*2.15)>.019)model.currentTime=level*2.15;
    return;
 }
 let dpr=Math.min(2.3,devicePixelRatio||1,1920/Math.max(1,canvas.clientWidth));
 device.draw(Math.max(1,Math.round(canvas.clientWidth*dpr)),Math.max(1,Math.round(canvas.clientHeight*dpr)),rotation,pitch,level,current);
};
function label(show){
 let n=Math.round(100*level);
 lens.value=n;lens.style.setProperty('--amt',n+'%');$('power').value=n+'%';
 let open=show===undefined?level>=.5:show;
 explode.querySelector('span').textContent=open?'Put it back together':'Open the lens';
 explode.querySelector('path').setAttribute('d',open?'M2 12h8m-5-5 5 5-5 5M22 12h-8l5-5m-5 5 5 5':'M2 12h20m-6-6 6 6-6 6M8 6l-6 6 6 6');
}
function tick(now){
 frame=0;
 if(tween){
   let u=slow.matches?1:clamp((now-tween.start)/tween.duration,0,1);
   level=tween.from+(target-tween.from)*(.5-.5*Math.cos(u*Math.PI));
   if(u>=1)tween=null;
   label(target>.5);
 }
 if(document.visibilityState!=='hidden')render();
 if(tween)request();
}
function request(){if(!frame)frame=requestAnimationFrame(tick)}
lens.addEventListener('input',()=>{tween=null;level=target=Number(lens.value)/100;label();request()});
explode.onclick=()=>{
 target=(tween?target:level)>=.5?0:1;
 tween={from:level,start:performance.now(),duration:Math.max(395,Math.abs(target-level)*1340)};
 label(target>.5);
 request();
};
$('reset').onclick=()=>{rotation=.428;pitch=.149;request()};
for(const b of document.querySelectorAll('[data-color]'))b.onclick=()=>{theme=Number(b.dataset.color);current=skin(theme);request()};
canvas.onpointerdown=e=>{
 if(pointer||e.button!==0)return;
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,rot:rotation,vert:pitch};
 canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
 if(!pointer||pointer.id!==e.pointerId)return;
 rotation=pointer.rot+(e.clientX-pointer.x)/Math.max(320,canvas.clientWidth)*5.68;
 pitch=clamp(pointer.vert+(e.clientY-pointer.y)/Math.max(230,canvas.clientHeight)*2.88,-1.3,1.3);
 request();
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>pointer=null;
canvas.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
 e.preventDefault(); const v=e.shiftKey?.398:.187;
 if(e.key==='Home'){$('reset').click();return}
 if(e.key==='ArrowLeft')rotation-=v;
 if(e.key==='ArrowRight')rotation+=v;
 pitch=clamp(pitch+(e.key==='ArrowDown'?v:e.key==='ArrowUp'?-v:0),-1.3,1.3);
 request();
};
let clearNotice;
function notice(text){$('notice').textContent=text;clearTimeout(clearNotice);clearNotice=setTimeout(()=>$('notice').textContent='',3280)}
$('save').onclick=()=>{
 if(!device)return;
 tween=null;label();
 const c=document.createElement('canvas'),g=c.getContext('2d');c.width=1800;c.height=1530;
 const [name,s,sea,mid,low,soft]=finishes[theme];let grd=g.createLinearGradient(0,0,1400,1710);
 grd.addColorStop(0,soft);grd.addColorStop(.41,sea);grd.addColorStop(.74,mid);grd.addColorStop(1,low);
 g.fillStyle=grd;g.fillRect(0,0,c.width,c.height);g.save();g.translate(909,1214);g.scale(1.,.138);
 grd=g.createRadialGradient(0,0,37,0,0,518);grd.addColorStop(0,'rgba(11,35,39,.21)');grd.addColorStop(1,'rgba(11,35,39,0)');
 g.fillStyle=grd;g.fillRect(-555,-555,1110,1110);g.restore();
 device.draw(c.width,c.height,rotation,pitch,level,current);g.drawImage(canvas,0,0);render();
 c.toBlob(blob=>{
   if(!blob){notice('Download unavailable. Try a screenshot.');return}
   const a=document.createElement('a'),url=URL.createObjectURL(blob);
   a.href=url;a.download='Puff-03-'+name.replace(' ','-')+'-'+Math.round(level*100)+'.png';document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),18000);notice('PNG prepared · 1800 × 1530');
 },'image/png');
};
$('watch').onclick=()=>{if(!dialog.showModal){location.href='./study.mp4';return}dialog.showModal();clip.currentTime=0;clip.play().catch(()=>{})};
$('shut').onclick=()=>dialog.close();dialog.oncancel=()=>clip.pause();dialog.onclose=()=>{clip.pause();clip.currentTime=0};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
clip.onerror=()=>{dialog.close();notice('The film could not load. Check your connection.')};
new ResizeObserver(request).observe(stage);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clip.pause();else request()});
function movieMode(){
   if(!model.hidden)return;
   device=null;canvas.hidden=true;document.body.classList.remove('loaded');
   document.body.classList.add('movie');$('mode').textContent='Film preview';
   $('description').textContent='Scrub the lens to see how this camera comes apart in the film. Interactive rotation needs WebGL 2.';
   model.onloadedmetadata=()=>request();
   model.onloadeddata=()=>{$('fallback').hidden=true;request()};
   model.onerror=()=>{model.hidden=true;document.body.classList.remove('movie');$('fallback').hidden=false;$('description').textContent='This camera needs a browser with WebGL 2, or a playable copy of the film.'};
   model.hidden=false;model.preload='auto';model.load();label();
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();movieMode()});
async function start(){
  try{
    const r=await fetch('./puff.glb',{credentials:'omit'});
    if(!r.ok)throw Error('Model unavailable');
    device=Optic.attach(canvas,await r.arrayBuffer());
    canvas.hidden=false;render();
    if(!device.ok())throw Error('Renderer unavailable');
    document.body.classList.add('loaded');$('fallback').hidden=true;$('mode').textContent='Interactive 3D';label();
  }catch(e){console.warn('Using the rendered camera.',e.message);movieMode()}
}
start();
})();
