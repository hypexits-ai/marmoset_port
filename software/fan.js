(() => {
const apps = [
  [
    "Blender",
    "bl.svg",
    "Моделирую предметы для крупных планов. Готовлю игровую сетку и UV-развёртку.",
    "I model products for close-ups and prepare game meshes and UV layouts.",
    "3D-редактор для моделирования, анимации и рендеринга.",
    "A 3D suite for modelling, animation and rendering."
  ],
  [
    "Substance 3D Painter",
    "pt.png",
    "Запекаю карты с high-poly модели. Рисую маски износа и собираю PBR-материалы.",
    "I bake high-poly detail and paint wear masks for PBR materials.",
    "Редактор текстур для рисования материалами прямо на поверхности 3D-модели.",
    "A texturing tool for painting materials directly onto a 3D model."
  ],
  [
    "Unreal Engine",
    "ue.svg",
    "Собираю игровые сцены. Настраиваю свет и проверяю материалы в реальном времени.",
    "I build game scenes, light them and review materials in real time.",
    "Игровой движок для интерактивных сцен и визуализации в реальном времени.",
    "A game engine for interactive scenes and real-time rendering."
  ],
  [
    "Photoshop",
    "ps.png",
    "Дорабатываю текстуры и маски. Ретуширую детали и выравниваю цвет рендера.",
    "I refine textures and masks, retouch details and balance the colours of a render.",
    "Редактор изображений со слоями, масками и инструментами ретуши.",
    "An image editor with layers, masks and retouching tools."
  ],
  [
    "After Effects",
    "ae.png",
    "Делаю моушен-трекинг: привязываю графику к движению в кадре. Собираю рендер-пассы.",
    "I track motion to attach graphics to moving footage and composite render passes.",
    "Программа для моушен-дизайна и композитинга: совмещает съёмку, графику и визуальные эффекты.",
    "A motion graphics and compositing application for combining footage, graphics and visual effects."
  ],
  [
    "Cascadeur",
    "ca.png",
    "Ставлю ключевые позы. Уточняю баланс и перенос веса в движении персонажа.",
    "I pose characters and refine balance and weight shifts in motion.",
    "Редактор анимации персонажей с физическими подсказками для поз и траекторий движения.",
    "A character animation editor with physics-based tools for refining poses and motion."
  ],
  [
    "EmberGen",
    "em.svg",
    "Создаю объёмный дым и огонь. Подбираю форму и скорость симуляции под кадр.",
    "I simulate smoke and fire and tune their shape and speed for each shot.",
    "Симулятор объёмных эффектов для огня, дыма и взрывов в реальном времени.",
    "A real-time volumetric simulator for fire, smoke and explosions."
  ],
  [
    "Higgsfield",
    "hi.png",
    "Пробую композицию и движение камеры с помощью ИИ до финального рендера.",
    "I explore composition and camera motion with AI before the final render.",
    "Платформа для генерации изображений и видео с управлением движением камеры.",
    "An AI image and video platform with camera motion controls."
  ]
];
const host=document.querySelector('software-fan');
const root=host.attachShadow({mode:'open'});
const asset=new URL('.',document.currentScript.src);
const stylesheet=document.createElement('link');
stylesheet.rel='stylesheet';
stylesheet.href=new URL('fan.css',asset);
root.append(stylesheet);
const skeleton=document.querySelector('#software-template');
root.append(skeleton.content.cloneNode(true));
const field=root.querySelector('.deck');
for(const [i,[name,file]] of apps.entries()){
 const fragment=skeleton.ownerDocument.querySelector('#software-card').content.cloneNode(true);
 const card=fragment.querySelector('article');
 card.id='app-'+i;
 card.style.setProperty('--i',i);
 card.style.setProperty('--angle',((i-3)*1.1)+'deg');
 card.style.setProperty('--offset',(i*31)+'px');
 card.querySelector('h3').textContent=name;
 card.querySelector('img').src=new URL(file,asset);
 field.append(fragment);
}
apps.forEach(([name],i)=>{
 const btn=document.createElement('button');
 btn.className=i===0?'hit first':'hit';
 btn.setAttribute('aria-controls','app-'+i);
 btn.setAttribute('aria-label',name);
 btn.style.setProperty('--i',i);
 field.append(btn);
});
const summary=root.querySelector('.summary');
let ru=false;
const deck=root.querySelector('.deck');
const cards=[...deck.querySelectorAll('.card')],hits=[...deck.querySelectorAll('.hit')];
const action=root.querySelector('.action'),current=root.querySelector('.current');
let pinned=-1,shown=-1,last=0;
function show(i){
 shown=i;
 if(i>=0)last=i;
 cards.forEach((card,k)=>{
  card.classList.toggle('active',k===i);
  card.style.setProperty('--shift',i<0||i===k?'0px':k<i?'-7px':'7px');
  card.setAttribute('aria-hidden',String(i!==k));
  hits[k].setAttribute('aria-expanded',String(i===k));
 });
 current.textContent=i<0?(ru?'Колода':'Deck'):hits[i].getAttribute('aria-label');
 action.textContent=pinned<0?(ru?'Раскрыть':'Open'):(ru?'Сложить':'Close');
 summary.hidden=i<0;
 summary.textContent=i<0?'':apps[i][ru?4:5];
}
function pin(i){pinned=i;show(i)}
hits.forEach((hit,i)=>{
 hit.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)};
 hit.onfocus=()=>show(i);
 hit.onclick=e=>{if(!e.detail || performance.now()>ignoreClickUntil)pin(i)};
});
let gesture=null,ignoreClickUntil=0;
function edgeIndex(x,rect,step){
 return Math.max(0,Math.min(hits.length-1,Math.ceil((x-rect.right)/step)+hits.length-1));
}
deck.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'||!e.isPrimary)return;
 const rect=deck.getBoundingClientRect(),step=hits[1].getBoundingClientRect().width;
 const index=edgeIndex(e.clientX,rect,step);
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,rect,step,index,start:index===0?Math.max(0,pinned):index,drag:false};
 // Capture on the touched button so a stationary tap keeps its native target.
 e.target.setPointerCapture(e.pointerId);
});
deck.addEventListener('pointermove',e=>{
 if(!gesture||gesture.id!==e.pointerId)return;
 const g=gesture,dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.drag){
  if(Math.abs(dx)<5 || Math.abs(dy)>Math.abs(dx))return;
  g.drag=true;
 }
 const next=g.index>0?edgeIndex(e.clientX,g.rect,g.step):Math.max(0,Math.min(hits.length-1,g.start+Math.round(dx/(g.rect.width/hits.length))));
 if(next!==shown)show(next);
});
deck.addEventListener('pointerup',e=>{
 if(!gesture||gesture.id!==e.pointerId)return;
 const i=gesture.drag?shown:gesture.index;
 gesture=null;
 ignoreClickUntil=performance.now()+450;
 pin(i);
});
deck.addEventListener('pointercancel',e=>{
 if(gesture?.id===e.pointerId){gesture=null;show(pinned)}
});
deck.onpointerleave=e=>{if(e.pointerType==='mouse')show(pinned)};
deck.onfocusout=e=>{if(!deck.contains(e.relatedTarget))show(pinned)};
action.onclick=()=>pin(pinned<0?last:-1);
function cycle(d){pin(shown < 0 ? (d > 0 ? 0 : cards.length - 1) : (shown+d+cards.length)%cards.length)}
root.querySelector('#prev').onclick=()=>cycle(-1);
root.querySelector('#next').onclick=()=>cycle(1);
deck.onkeydown=e=>{
 if(e.key==='Escape'){pin(-1);e.preventDefault()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){cycle(e.key==='ArrowRight'?1:-1);hits[shown].focus();e.preventDefault()}
};

function setLanguage(){
 ru=host.getAttribute('lang')==='ru';
 cards.forEach((card,i)=>card.querySelector('.copy').textContent=apps[i][ru?2:3]);
 root.querySelector('#prev').setAttribute('aria-label',ru?'Предыдущая программа':'Previous program');
 root.querySelector('#next').setAttribute('aria-label',ru?'Следующая программа':'Next program');
 root.querySelector('.touch-hint').textContent=ru?'Проведи пальцем по колоде, чтобы перелистать карточки.':'Slide your finger across the deck to browse.';
 root.querySelector('.mouse-hint').textContent=ru?'Наведи на значок. Нажми, чтобы оставить карточку открытой.':'Hover over an icon. Click to keep the card open.';
 show(shown);
}
new MutationObserver(setLanguage).observe(host,{attributes:true,attributeFilter:['lang']});
setLanguage();
})();

