import {houseSvg, icons} from './capy-art.mjs';

const ns='http://www.w3.org/2000/svg';
const asset='./assets/';
const accessories={
  crown:[220,8,134,100], bow:[150,57,110,91], orange:[252,9,112,100],
  'star-glasses':[252,53,209,142], 'flower-wreath':[189,36,190,80],
  eikelhoed:[229,8,126,102], esdoornstrik:[153,49,99,94], oogstkroon:[210,14,160,105],
  sterrenhaarspeld:[166,56,85,66], planeetbril:[252,54,216,137], noorderlichtkroon:[220,2,142,105],
  kerstmuts:[215,-62,215,165], 'warme-sjaal':[120,255,350,235], rendiergewei:[165,-90,250,190]
};
const effects={
  pet:{marks:['♡','♥','✦'],color:'#d56891'},
  play:{marks:['✷','●','✦'],color:'#b879bf'},
  food:{marks:['✦','•','◆'],color:'#bf754e'},
  water:{marks:['◊','●','◦'],color:'#59a7bb'},
  clean:{marks:['○','◌','◦'],color:'#5eabb5'},
  sleep:{marks:['z','Z','✦'],color:'#8870af'},
  wake:{marks:['✦','☀','✧'],color:'#c68b42'},
  outfit:{marks:['✧','✦','✧'],color:'#bc8847'}
};
const needLook={food:{icon:'food',color:'#e58a4e'},water:{icon:'drink',color:'#4ea9cc'},clean:{icon:'clean',color:'#5aa892'},joy:{icon:'joy',color:'#d86f93'}};
const rooms=['living','kitchen','bath','bedroom'];
const coats={honey:'#d79a5c',cocoa:'#9a6a48',cream:'#ecc896',rose:'#d99482'};
const categories=[
  ['all','Alles',[]],['food','Eten',['Eten']],['drinks','Drinken',['Drinken']],
  ['care','Verzorging',['Verzorging']],['house','Inrichting',['Speelgoed','Meubel']],['looks','Accessoires',['Accessoire']]
];
const descriptions={
  ball:'Speelgoed voor de woonkamer', duck:'Speelgoed voor de badkamer',
  rug:'Kleed voor de woonkamer', pillow:'Kussen voor de slaapkamer', plant:'Plant voor de keuken'
};

function html(tag,name,text) {
  const element=document.createElement(tag);
  if (name) element.className=name;
  if (text) element.textContent=text;
  return element;
}

// A drawn icon when there is one, otherwise the item's own emoji in the same frame.
export function iconFor(id,fallback='') {
  const key=plainId(id);
  const holder=html('span','ch-icon');
  holder.setAttribute('aria-hidden','true');
  if (icons[key]) holder.innerHTML=icons[key];
  else holder.append(html('span','ch-emoji',fallback));
  return holder;
}

function art(file,symbol,box) {
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox',box.join(' '));
  svg.setAttribute('aria-hidden','true');
  const use=document.createElementNS(ns,'use');
  use.setAttribute('href',asset+file+'#'+symbol);
  use.setAttribute('width',600);
  use.setAttribute('height',600);
  svg.append(use);
  return svg;
}

// Battlepass prizes carry their week in the id; the drawings only know the thing itself.
export const plainId=id=>id.replace(/^pass-\d{4}-\d{2}-\d{2}-/,'');
function accessoryArt(item,small=false) {
  if (!item) return null;
  const key=plainId(item.id);
  if (small && icons[key]) return iconFor(key);
  if (Object.hasOwn(accessories,key)) return art('capy-accessories.svg',key,small?accessories[key]:[0,0,600,600]);
  return html('span','capy-pin'+(small?' thumb':''),item.icon);
}

function daypart(hour=new Date().getHours()) {
  return hour<6 || hour>=22 ? 'night' : hour<11 ? 'morning' : hour<18 ? 'day' : 'evening';
}

export function initCapyPresentation($,listItems) {
  const scene=$('capy-scene'), petButton=$('capy-pet'), strip=$('capy-furniture');
  const layer=$('capy-accessory-model'), particles=$('capy-fx');
  const preview=$('capy-preview'), previewLayer=$('capy-preview-accessory');
  const meters=new Map();
  let previousRoom, previousAccessory, reactionTimer, walkTimer;
  let shopFilter='all', shopData;

  strip.innerHTML=houseSvg;
  for (const holder of document.querySelectorAll('#capy-dialog [data-icon]')) holder.innerHTML=icons[holder.dataset.icon] || '';
  petButton.querySelector('.capy-portrait').draggable=false;

  function portrait(pet) {
    const accessory=listItems().find(item=>item.id===pet.accessory);
    if (previousAccessory!==pet.accessory) {
      const graphic=accessoryArt(accessory);
      layer.replaceChildren(...(graphic?[graphic]:[]));
      layer.dataset.accessory=accessory?.id || '';
      previousAccessory=pet.accessory;
    }
  }

  // Owned furniture appears in the drawing itself; pass rewards without a drawing sit on a little shelf.
  function room(roomId,items) {
    scene.dataset.daypart=daypart();
    const index=rooms.indexOf(roomId);
    if (previousRoom!==roomId) {
      scene.style.setProperty('--room',index);
      if (previousRoom && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        clearTimeout(walkTimer);
        scene.dataset.walk=rooms.indexOf(previousRoom)<index ? 'right' : 'left';
        walkTimer=setTimeout(()=>delete scene.dataset.walk,700);
      }
      previousRoom=roomId;
    }
    const owned=new Set(items.map(item=>plainId(item.id)));
    for (const drawn of strip.querySelectorAll('[data-item]')) drawn.classList.toggle('owned',owned.has(drawn.dataset.item));
    const extras=items.filter(item=>!strip.querySelector('[data-item="'+plainId(item.id)+'"]'));
    const decor=$('capy-decor');
    const signature=extras.map(item=>item.id).join(',');
    if (decor.dataset.items===signature) return;
    decor.dataset.items=signature;
    decor.replaceChildren(...extras.slice(-4).map(item=>{
      const chip=html('span','ch-souvenir',item.icon);
      chip.title=item.label;
      return chip;
    }));
  }

  function stats(pet,needs) {
    const box=$('capy-needs');
    let lowest;
    for (const [key,need] of Object.entries(needs)) {
      if (!meters.has(key)) {
        const card=html('div','ch-need');
        card.style.setProperty('--tint-need',needLook[key].color);
        const ring=html('span','ch-ring');
        ring.innerHTML='<svg viewBox="0 0 44 44" aria-hidden="true"><circle class="ch-ring-track" cx="22" cy="22" r="18"/><circle class="ch-ring-fill" cx="22" cy="22" r="18" pathLength="100"/></svg>';
        ring.append(iconFor(needLook[key].icon,need.icon));
        const value=html('b','ch-need-value');
        const text=html('span','ch-need-text');
        text.append(html('span','ch-need-name',need.label),value);
        card.append(ring,text);
        card.setAttribute('role','meter');
        card.setAttribute('aria-label',need.label);
        card.setAttribute('aria-valuemin','0');
        card.setAttribute('aria-valuemax','100');
        box.append(card);
        meters.set(key,{card,value});
      }
      const {card,value}=meters.get(key);
      const amount=Math.round(pet.needs[key]);
      if (card.getAttribute('aria-valuenow')!==String(amount)) {
        value.textContent=amount+'%';
        card.setAttribute('aria-valuenow',amount);
        card.querySelector('.ch-ring-fill').style.strokeDasharray=amount+' 100';
      }
      card.classList.toggle('low',amount<35);
      if (!lowest || amount<lowest[1]) lowest=[key,amount];
    }
    return lowest;
  }

  // Swatches, chips and a wardrobe drive the (hidden) selects that capy.js reads.
  function pickers() {
    for (const picker of document.querySelectorAll('#capy-setup [data-picker]')) {
      const select=$(picker.dataset.picker);
      picker.replaceChildren(...[...select.options].map(option=>{
        const choice=html('button','ch-choice');
        choice.type='button';
        choice.setAttribute('aria-pressed',option.value===select.value);
        choice.setAttribute('aria-label',option.textContent);
        if (select.id==='capy-color') {
          const dot=html('span','ch-swatch');
          dot.style.background=coats[option.value] || '#ccc';
          choice.append(dot,html('span','ch-choice-label',option.textContent));
        } else if (select.id==='capy-accessory') {
          const look=html('span','ch-look');
          const graphic=option.value ? accessoryArt(listItems().find(item=>item.id===option.value),true) : html('span','ch-none','–');
          if (graphic) look.append(graphic);
          choice.append(look,html('span','ch-choice-label',option.textContent));
        } else choice.textContent=option.textContent;
        choice.onclick=()=>{
          select.value=option.value;
          select.dispatchEvent(new Event('change'));
        };
        return choice;
      }));
    }
  }

  function updatePreview() {
    preview.dataset.coat=$('capy-color').value;
    preview.dataset.pattern=$('capy-pattern').value;
    const graphic=accessoryArt(listItems().find(item=>item.id===$('capy-accessory').value));
    previewLayer.replaceChildren(...(graphic?[graphic]:[]));
    preview.classList.remove('outfit-preview-pop');
    void preview.offsetWidth;
    preview.classList.add('outfit-preview-pop');
    pickers();
  }
  for (const name of ['capy-color','capy-pattern','capy-accessory']) $(name).addEventListener('change',updatePreview);

  function react(kind) {
    const effect=effects[kind];
    if (!effect || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearTimeout(reactionTimer);
    petButton.removeAttribute('data-motion');
    void petButton.offsetWidth;
    petButton.dataset.motion=kind;
    particles.replaceChildren(...Array.from({length:7},(_,i)=>{
      const piece=html('span','capy-fx-piece',effect.marks[i%effect.marks.length]);
      piece.style.setProperty('--dx',((i-3)*25)+'px');
      piece.style.setProperty('--dy',(-34-Math.abs(i-3)*8)+'px');
      piece.style.setProperty('--lag',i*35+'ms');
      piece.style.color=effect.color;
      return piece;
    }));
    reactionTimer=setTimeout(()=>{
      delete petButton.dataset.motion;
      particles.replaceChildren();
    },1250);
  }

  // An item flies from the tray to the capybara before the effect lands.
  function toss(from,item) {
    if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start=from.getBoundingClientRect(), end=petButton.getBoundingClientRect();
    const flyer=iconFor(item.id,item.icon);
    flyer.classList.add('ch-flyer');
    flyer.style.left=start.left+start.width/2-16+'px';
    flyer.style.top=start.top+start.height/2-16+'px';
    flyer.style.setProperty('--tx',(end.left+end.width/2)-(start.left+start.width/2)+'px');
    flyer.style.setProperty('--ty',(end.top+end.height*.45)-(start.top+start.height/2)+'px');
    $('capy-dialog').append(flyer);
    flyer.addEventListener('animationend',()=>flyer.remove());
  }

  function tile({icon,fallback,label,detail,count,onClick,disabled,kind='care'}) {
    const control=html('button','ch-tile ch-tile-'+kind);
    control.type='button';
    control.disabled=!!disabled;
    control.append(iconFor(icon,fallback));
    const text=html('span','ch-tile-text');
    text.append(html('span','ch-tile-label',label));
    if (detail) text.append(html('small','ch-tile-detail',detail));
    control.append(text);
    if (count!=null) control.append(html('span','ch-count',String(count)));
    control.onclick=()=>onClick(control);
    return control;
  }

  function roomTab(id,label,pressed,onClick) {
    const control=html('button','ch-room-tab');
    control.type='button';
    control.setAttribute('aria-pressed',pressed);
    control.append(iconFor(id),html('span','',label));
    control.onclick=onClick;
    return control;
  }

  function purchase(item) {
    const status=$('capy-shop-status');
    status.classList.remove('capy-purchased');
    void status.offsetWidth;
    status.classList.add('capy-purchased');
    status.prepend(item.type==='Accessoire' ? (accessoryArt(item,true) || iconFor(item.id,item.icon)) : iconFor(item.id,item.icon));
  }
  function shopCategory(category) {
    shopFilter=categories.some(([key])=>key===category) ? category : 'all';
    $('capy-store').scrollTop=0;
  }
  const filterButtons=new Map(categories.map(([key,label])=>{
    const control=html('button','ch-filter',label);
    control.type='button';
    control.onclick=()=>{
      shopCategory(key);
      $('capy-shop-status').replaceChildren();
      renderShop();
    };
    $('capy-shop-filters').append(control);
    return [key,control];
  }));
  function shop(items,stock,balance,buy) {
    shopData={items,stock,balance,buy};
    renderShop();
  }
  function renderShop() {
    const {items,stock,balance,buy}=shopData;
    const [, , types]=categories.find(([key])=>key===shopFilter);
    for (const [key,control] of filterButtons) control.setAttribute('aria-pressed',key===shopFilter);
    const shelf=$('capy-products');
    const focused=shelf.contains(document.activeElement) ? document.activeElement.dataset.buy : null;
    shelf.replaceChildren(...items.filter(item=>!types.length || types.includes(item.type)).map(item=>{
      const amount=stock[item.id] || 0;
      const owned=!item.effect && amount>0;
      const shortfall=Math.max(0,item.cost-balance);
      const card=html('article','ch-product'+(owned?' owned':''));
      const image=html('span','ch-product-art');
      image.dataset.kind=item.type;
      image.append(item.type==='Accessoire' ? (accessoryArt(item,true) || iconFor(item.id,item.icon)) : iconFor(item.id,item.icon));
      if (item.effect && amount) image.append(html('span','ch-count',String(amount)));
      const effect=item.effect?({food:'Honger',water:'Dorst',clean:'Hygiëne'})[item.effect]+' +'+item.gain:
        descriptions[item.id] || 'Draagbaar accessoire';
      const control=html('button','ch-buy');
      control.type='button';
      control.dataset.buy=item.id;
      control.disabled=owned || shortfall>0;
      if (owned) control.textContent='In bezit';
      else {
        control.append(iconFor('coin'),html('span','',String(item.cost)));
        if (shortfall) control.title='Nog '+shortfall+' muntjes nodig';
      }
      control.setAttribute('aria-label',owned?item.label+' in bezit':
        shortfall?item.label+' · nog '+shortfall+' muntjes nodig':item.label+' kopen voor '+item.cost+' muntjes');
      control.onclick=()=>buy(item);
      card.append(image,html('strong','ch-product-title',item.label),html('small','ch-product-detail',effect),control);
      return card;
    }));
    if (focused) {
      const control=shelf.querySelector('[data-buy="'+focused+'"]');
      (control && !control.disabled ? control : filterButtons.get(shopFilter)).focus({preventScroll:true});
    }
  }
  const picture=item=>(item.type==='Accessoire' && accessoryArt(item,true)) || iconFor(item.id,item.icon);
  return {picture,portrait,room,stats,updatePreview,react,toss,tile,roomTab,purchase,shop,shopCategory};
}
