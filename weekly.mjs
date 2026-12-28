import {rarityOf} from './rarity.mjs';
import {unlock} from './unlock.mjs';
import {giveGift,questEvents,activeWeek,claimDaily,claimQuest,createState,dailyOffer,dutchDay,event,isoDay,itemLabels,nextMidnight,
  recordWeekPuzzle,emptyBank,giftCoins,giftXp,limitDay,startDay,takeBonusXp,validateThemes,visit,weekStart} from './economy.mjs';
import {currentPassLevel,puzzleXp,requiredXp,stageCount,stageCoins,stageReward,trackSkin,stageClaimStatus,claimMilestone} from './pass-track.mjs';
import {timeLeft} from './pass-doom.mjs';
import {mountScene} from './scene.mjs';
import {itemArt} from './capy-art.mjs';
import {extraArt,extraFor,plainExtra,setExtra} from './extras.mjs';
import {giveYearCat} from './newyear.mjs';
import {givePresents} from './kerst.mjs';
import {giveStoryCats} from './verhaal/gifts.mjs';
import {styleOf} from './locker.mjs';
import {canTurn} from './wheel-table.mjs';
import {happyHour,xpFactor} from './casino.mjs';
import {baron} from './moord.mjs';
import {allQuests,applyQuestLog,dailyQuests,gameQuests,settleDays,questGroups,questState} from './battle-quests.mjs';
import {readLog} from './questlog.mjs';
import {rocketWeek,tallyOf} from './vuurpijl.mjs';
import {questArt} from './quest-art.mjs';

const key='weekly.004';
const $=id=>document.getElementById(id);
const dayMs=86400000;
const weekday=new Intl.DateTimeFormat(globalThis.Language?.locale || 'nl-NL',{weekday:'short',timeZone:'UTC'});
const longDay=new Intl.DateTimeFormat(globalThis.Language?.locale || 'nl-NL',{day:'numeric',month:'long',timeZone:'UTC'});
const amount=value=>value.toLocaleString(globalThis.Language?.locale || 'nl-NL');
const text=(tag,content,className)=>{
  const node=document.createElement(tag);
  if (content) node.textContent=content;
  if (className) node.className=className;
  return node;
};
const rewardText=reward=>[reward?.coins && amount(reward.coins)+' muntjes',reward?.item && itemLabels[reward.item]].filter(Boolean).join(' + ');

export function initWeekly({read,write,transact,refreshWallet,openPuzzle,wear,useItem,feedback}) {
  const pass=$('pass-dialog'), wheel=$('wheel-dialog');
  const stored=()=>read(key,null);
  const data=()=>stored() || createState();
  let config, pickedWeek, pickedStage, displayedWeek, displayedLevel, displayedXp, hudTimer, lastPaint, lastPassData, toastTimer, questTab='dag';

  const today=()=>isoDay(dutchDay(Date.now()));
  // Quests outside the theme that can be claimed now: this week's game quests and today's challenges.
  const extraQuests=weekId=>[...gameQuests(weekId),...(isoDay(weekStart(dutchDay(Date.now())))===weekId?dailyQuests(today()):[])];
  function enter(current) {
    const day=dutchDay(Date.now());
    if (current.daily.lastActive===undefined) {
      const old=read('wheel',{});
      if (Number.isInteger(old.visitDay) && old.visitDay<=day) {
        current.daily.lastActive=old.visitDay;
        current.daily.streak=old.streak || 1;
      }
    }
    visit(current,day);
    giveGift(current);
    giveYearCat(current,isoDay(day));
    givePresents(current,isoDay(day));
    giveStoryCats(current,read('verhaal.001',null));
    // A style won further along the pass needs its cat. Whoever forgot to collect that one gets it as well.
    for (const id of Object.keys(current.passSkins || {})) {
      const style=styleOf('pass-'+id), base=style?.pass && style.of.slice(5);
      if (!base || current.passSkins[base]) continue;
      const prize=config?.themes.flatMap(theme=>theme.passItems || []).find(item=>item.type==='Skin' && item.id===base);
      if (prize) current.passSkins[base]={id:base,name:prize.label,art:'skin-'+base+'.svg'};
    }
    const active=activeWeek(current,config,day);
    for (const week of Object.values(current.weeks)) if (week!==active) emptyBank(week);
    startDay(active,day);
    // Pass XP from the Kattenhoeve. Only reads the farm save; never writes it.
    const farm=read('farm.001',null);
    takeBonusXp(current,active,'farm',farm?.id,farm?.pass?.total,day);
    // Battlepass quests from the side games. Only reads their tally; never writes it.
    applyQuestLog(active,isoDay(current.latestWeek),readLog());
    // Older weeks too: a challenge finished on Sunday is still paid out on Monday.
    for (const week of Object.values(current.weeks)) settleDays(week,isoDay(day));
    // The goal of Cat Mail, reached on a day when this week had not been opened here yet.
    const mail=read('nacht.001',null);
    for (let i=0;i<7;i++) {
      const date=isoDay(current.latestWeek+i);
      if (!(mail?.days?.[date]>=3000) || mail.paid?.[date] || active.mail?.[date]) continue;
      (active.mail ||= {})[date]=true;
      active.xp=Math.max(active.xp,requiredXp(Math.min(stageCount,currentPassLevel(active)+2)));
    }
    // XP that was won on the prize wheel; at most ten times a day.
    const {spinDay,xp:wheelXp}=read('wheel',{});
    takeBonusXp(current,active,'wheel','wheel',wheelXp,day,300);
    const spinWeek=Number.isInteger(spinDay) && spinDay<=day ? current.weeks[isoDay(weekStart(spinDay))] : null;
    if (spinWeek) {
      (spinWeek.spinDays ||= {})[spinDay]=true;
      spinWeek.events.spin=Math.max(spinWeek.events.spin || 0,Object.keys(spinWeek.spinDays).length);
    }
    return active;
  }
  async function change(action=()=>{}) {
    if (!config) return null;
    const result=await transact(()=>{
      const current=data();
      const before=JSON.stringify(current), had=new Map(Object.values(current.weeks || {}).map(week=>[week,week.xp]));
      const week=enter(current);
      const result=action(current,week);
      // Happy hour: whatever came in just now counts twice.
      const gained=week.xp-(had.get(week) ?? week.xp);
      if (gained>0) week.xp+=gained*(xpFactor(Date.now())-1);
      limitDay(current,week,requiredXp(stageCount));
      if (before!==JSON.stringify(current) && !write(key,current)) return null;
      return result;
    });
    render();
    return result;
  }

  // A short message when XP comes in, on top of whatever is open.
  const hud=text('div','','pass-hud');
  hud.setAttribute('role','status');
  const hudLabel=text('strong'), hudXp=text('span');
  hud.append(hudLabel,hudXp);
  function placeHud() {
    const open=[...document.querySelectorAll('dialog[open]')];
    const top=open.reduce((latest,item)=>(order.get(item)||0)>=(order.get(latest)||0)?item:latest,null);
    const parent=top || document.body;
    if (hud.parentElement!==parent) parent.prepend(hud);
  }
  let orderId=0;
  const order=new WeakMap();
  let displayedExtra=0;
  function render() {
    const current=stored();
    if (!current) return;
    const id=isoDay(current.latestWeek), week=current.weeks[id], level=currentPassLevel(week);
    if (displayedWeek===id && week.xp>displayedXp) {
      const up=level>displayedLevel;
      hudLabel.textContent=up?'Level '+level+' gehaald!':'+'+amount(week.xp-displayedXp)+' XP';
      hudXp.textContent=happyHour()?'Happy hour ×2':up?'':'Battlepass '+level;
      hud.classList.add('show');
      clearTimeout(hudTimer);
      hudTimer=setTimeout(()=>hud.classList.remove('show'),2600);
      if (up) for (const ring of [$('bp-ring'),$('pass-ring')]) {
        ring.classList.remove('up');
        void ring.offsetWidth;
        ring.classList.add('up');
      }
    }
    // Above the most of a day everything goes into a present with coins (economy.mjs).
    const extra=week.dayXp?.extra || 0;
    if (displayedWeek===id && extra>displayedExtra) {
      const won=Math.floor(extra/giftXp)-Math.floor(displayedExtra/giftXp);
      hudLabel.textContent=won?'Cadeau! +'+amount(won*giftCoins)+' muntjes':'+'+amount(extra-displayedExtra)+' XP';
      hudXp.textContent=won?'':'Cadeau '+extra%giftXp+' van '+giftXp;
      hud.classList.add('show');
      clearTimeout(hudTimer);
      hudTimer=setTimeout(()=>hud.classList.remove('show'),2600);
    }
    displayedExtra=extra;
    displayedWeek=id;
    displayedLevel=level;
    displayedXp=week.xp;
    renderBanner(current,week,level,id);
    if (pass.open) renderPass(current,id);
    if (wheel.open) renderDaily(current);
  }

  function renderPass(current,latest) {
    const weeks=Object.keys(current.weeks).sort().reverse();
    if (!current.weeks[pickedWeek]) pickedWeek=latest;
    const week=current.weeks[pickedWeek], level=currentPassLevel(week), theme=week.theme;
    const snapshot=JSON.stringify([weeks,pickedWeek,week,today(),happyHour()]);
    if (lastPassData===snapshot) return;
    lastPassData=snapshot;
    const skin=week.track?.skin || trackSkin(week);
    const active=pickedWeek===latest;
    const weekPicker=$('week-picker');
    if (weekPicker.options.length!==weeks.length || weekPicker.options[0]?.value!==latest) {
      weekPicker.replaceChildren(...weeks.map(id=>new Option(current.weeks[id].theme.name+(id===latest?' (nu)':', '+longDay.format(new Date(id+'T00:00:00Z'))),id)));
    }
    weekPicker.value=pickedWeek;
    $('week-picker').closest('label').hidden=weeks.length<2;
    $('theme-name').textContent=theme.name;
    $('pass-time').textContent=active?timeLeft(Date.now()):'Deze pass is voorbij';
    pass.dataset.mood=theme.mood || '';
    const hero=$('pass-hero');
    for (const [name,color] of Object.entries(theme.colors)) hero.style.setProperty('--theme-'+name,color);
    // Every pass has the same garden; weeks without their own look get a wash of their colour.
    hero.style.setProperty('--wash',['kerst','oudjaar','casino','moord'].includes(theme.mood)?0:.24);
    mountScene($('pass-scene'),{mood:theme.mood,night:document.documentElement.dataset.theme==='dark' || theme.mood==='doom',falling:false});
    const picture=$('theme-image');
    picture.hidden=!skin && !theme.image;
    if (skin || theme.image) {
      picture.src=theme.image==='capy-portrait.webp' && !skin ? './capy-portrait.webp' : './assets/'+(skin?.art || theme.image.split('/').at(-1));
      picture.alt=skin?'Te winnen op level '+stageCount+': '+skin.name:'';
    }
    const top=level>=stageCount, from=requiredXp(level), to=top?from:requiredXp(level+1);
    $('pass-level').textContent=level;
    $('pass-ring').style.setProperty('--p',top?1:Math.max(0,Math.min(1,(week.xp-from)/(to-from))));
    $('pass-xp').textContent=top?'Alle levels gehaald!':'Nog '+amount(to-week.xp)+' XP';
    const present=week===current.weeks[latest] && (week.dayXp?.extra>0 || top && week.dayXp), waiting=week.dayXp?.bank || 0;
    $('pass-next').textContent=present?'Cadeau: '+(week.dayXp.extra || 0)%giftXp+' van '+giftXp+' XP':top?amount(week.xp)+' XP verdiend':'tot level '+(level+1);
    if (present && waiting && !top) $('pass-xp').textContent='Morgen +'+amount(waiting)+' XP';
    const stamp=pickedWeek+':'+level;
    const advanced=lastPaint!==stamp;
    lastPaint=stamp;
    const list=$('tiers'), scroll=list.scrollLeft;
    // Only the levels with something on them. A week without its own prizes has no trail, just one line about it.
    const all=Array.from({length:stageCount},(_,i)=>i+1);
    const stops=all.filter(stage=>stageReward(week,stage) || (stage===stageCount && skin) || stageCoins(week,stage));
    list.hidden=!stops.length;
    const ready=stops.filter(stage=>stageClaimStatus(current,week,stage)==='ready');
    if (advanced || !stops.includes(pickedStage)) pickedStage=null;
    list.replaceChildren(...stops.map((stage,index)=>{
      const prize=stageReward(week,stage), status=stageClaimStatus(current,week,stage), last=stage===stageCount, coins=stageCoins(week,stage);
      const prizeSkin=last?skin:prize?.skin, name=coins?rewardText({coins}):prizeSkin?.name || prize?.label || 'Level '+stage;
      const next=stops[index+1];
      const item=text('li','','stop '+(status==='ready'?'ready':status==='claimed'?'claimed':stage<=level?'open':'locked')+
        (stage<=level?' reached':'')+(next && next<=level?' passed':'')+(coins?' coins-stop':last?' finale':''));
      const button=text('button');
      button.type='button';
      button.dataset.stage=stage;
      button.setAttribute('aria-pressed',stage===pickedStage);
      button.setAttribute('aria-label','Level '+stage+', '+name+', '+(status==='ready'?'klaar om op te halen':status==='claimed'?'in bezit':stage<=level?'gehaald':'nog niet gehaald'));
      const art=text('span','','stop-art');
      if (prizeSkin) {
        const image=text('img');
        image.src='./assets/'+prizeSkin.art;
        image.alt='';
        art.dataset.rarity=rarityOf(prizeSkin.id).key;
        art.append(image);
      } else if (coins) {
        const image=text('img');
        image.src='./assets/coin.svg';
        image.alt='';
        art.append(image);
      } else {
        if (prize?.type==='Extra') art.dataset.rarity=rarityOf(plainExtra(prize.id)).key;
        art.append(prizeArt(prize));
      }
      button.append(art,text('span',status==='ready'?'Haal op':name,'stop-name'));
      button.onclick=()=>status==='ready'?collect(stage):select(stage);
      const path=text('span','','stop-path');
      path.setAttribute('aria-hidden','true');
      path.append(text('b',String(stage)));
      item.append(button,path);
      return item;
    }));
    async function collect(stage) {
      const weekId=pickedWeek;
      for (const button of list.querySelectorAll('button')) button.disabled=true;
      const receipt=await change(state=>claimMilestone(state,state.weeks[weekId],stage));
      if (receipt) celebrate(receipt);
      else for (const button of list.querySelectorAll('button')) button.disabled=false;
    }
    function select(stage) {
      pickedStage=stage;
      for (const button of list.querySelectorAll('button')) button.setAttribute('aria-pressed',Number(button.dataset.stage)===stage);
      const prize=stageReward(week,stage), prizeSkin=stage===stageCount?skin:prize?.skin, xp=requiredXp(stage);
      const coins=stageCoins(week,stage), status=stageClaimStatus(current,week,stage), name=coins?rewardText({coins}):prizeSkin?prizeSkin.name+' ('+rarityOf(prizeSkin.id).label.toLowerCase()+')':prize?.label || 'Level '+stage;
      $('stage-info').textContent=status==='claimed'?(coins?name+' opgehaald.':name+' is van jou. '+whereIs(prize,prizeSkin)):
        stage<=level?name+' is gehaald.':active?name+': nog '+amount(xp-week.xp)+' XP':name+' was te halen op level '+stage+'.';
    }
    function jump(stage) {
      const stop=list.querySelector('[data-stage="'+stage+'"]')?.parentElement;
      if (stop) list.scrollLeft=stop.offsetLeft-list.offsetLeft-(list.clientWidth-stop.offsetWidth)/2;
    }
    if (pickedStage) select(pickedStage);
    else $('stage-info').textContent=!stops.length?(active?'Deze week zijn er geen prijzen. Je verdient wel gewoon XP met elk spel.':'Deze week waren er geen prijzen.'):
      ready.length?(ready.length===1?'Er ligt 1 beloning voor je klaar.':'Er liggen '+ready.length+' beloningen voor je klaar.'):'';
    const here=ready[0] || stops.find(stage=>stage>level) || stops.at(-1);
    if (advanced && here) jump(here);
    else list.scrollLeft=scroll;
    renderQuests(week,pickedWeek,pickedWeek===latest);
    const old=pickedWeek===latest?leftBehind(current):0, back=$('pass-before');
    back.hidden=!old;
    back.textContent='Vorige week: nog '+old+' klaar';
    back.onclick=()=>{ pickedWeek=weekBefore(current); pickedStage=undefined; render(); pass.scrollTop=0; };
    // What else there is to do in the casino week. Open the first time you see it.
    const extra=$('casino-extra');
    extra.hidden=!active || theme.mood!=='casino';
    extra.classList.toggle('happy',happyHour());
    if (!extra.hidden && !read('seen-casino',false)) { extra.open=true; write('seen-casino',true); }
  }

  const prizeArt=prize=>prize?.type==='Extra'?extraArt(prize.id,'prize-art'):itemArt({id:prize?.id || '',icon:prize?.icon},'prize-art');
  const whereIs=(prize,skin)=>skin?'Je kiest hem bij Katten.':prize?.type==='Extra'?'Je zet het aan bij Katten, onder Extra’s.':prize?.type==='Accessoire'?'Je capibara kan het dragen.':'Het staat in je capibarahuis.';

  // Challenges, grouped per game.
  const artFor={tuin:'tuin',hoeve:'hoeve',blokken:'blokken',renner:'renner',bus:'bus',post:'post'};
  // How far you are. A row counts as it is now; a riddle only tells that you are getting warm.
  const runOf=quest=>readLog()?.runs?.[quest.event] || 0;
  function progressOf(quest,count) {
    if (quest.secret) return count?'Warm! Ga zo door.':'Zoek het zelf uit.';
    if (quest.run) return 'Nu '+amount(Math.min(quest.target,runOf(quest)))+' van '+amount(quest.target)+' op rij';
    return amount(count)+' van '+amount(quest.target);
  }
  // The final of the week: a stamp for every quest that is done.
  function finaleOf(quest,quests,status) {
    const row=text('div','','quest-stamps');
    row.setAttribute('aria-hidden','true');
    row.append(...quests.filter(item=>item.key).map(item=>{
      const stamp=text('i','',status.get(item)==='open'?'':'done');
      stamp.innerHTML=questArt(item.key);
      return stamp;
    }));
    return row;
  }
  function renderQuests(week,weekId,active) {
    const factor=active?xpFactor(Date.now()):1;
    const quests=allQuests(week,weekId,active?today():undefined), status=new Map(quests.map(quest=>[quest,questState(week,quest)]));
    const ready=quests.filter(quest=>status.get(quest)==='ready');
    const all=$('quest-claim-all');
    all.hidden=!ready.length;
    all.textContent='Haal '+amount(factor*ready.reduce((sum,quest)=>sum+quest.xp,0))+' XP op';
    all.onclick=async()=>{
      all.disabled=true;
      try { await change(state=>ready.map(quest=>claimQuest(state.weeks[weekId],quest.id,extraQuests(weekId)))); }
      finally { all.disabled=false; }
    };
    // Two tabs: the short daily challenges and the long weekly ones.
    const hasDaily=quests.some(quest=>quest.day), tab=hasDaily?questTab:'week';
    const tabOf=quest=>quest.day?'dag':'week';
    $('quest-tabs').replaceChildren(...(hasDaily?[['dag','Vandaag'],['week','Deze week']]:[]).map(([id,name])=>{
      const own=quests.filter(quest=>tabOf(quest)===id);
      const button=text('button',name);
      button.type='button';
      button.append(text('small',own.filter(quest=>status.get(quest)==='claimed').length+'/'+own.length));
      button.setAttribute('aria-pressed',String(id===tab));
      button.classList.toggle('has-ready',own.some(quest=>status.get(quest)==='ready'));
      button.onclick=()=>{ questTab=id; renderQuests(week,weekId,active); };
      return button;
    }));
    $('quest-hint').textContent=!hasDaily?'':tab==='dag'?'Morgen staan hier 20 nieuwe challenges.':'Je hebt tot en met zondag. Wat je vandaag doet, telt hier ook mee.';
    const order={ready:0,open:1,claimed:2};
    const finals=quests.some(quest=>quest.finale), groups=finals && tab==='week'?[...questGroups].sort((a,b)=>(b.id==='bonus')-(a.id==='bonus')):questGroups;
    $('quests').replaceChildren(...groups.map(group=>{
      const items=quests.filter(quest=>quest.group===group.id && tabOf(quest)===tab)
        .sort((a,b)=>order[status.get(a)]-order[status.get(b)]);
      if (!items.length) return null;
      const box=text('section','','quest-group'+(items[0].finale?' finale':''));
      const head=text('div','','quest-head');
      if (artFor[group.id]) {
        const picture=text('img');
        picture.src='./assets/spel-'+artFor[group.id]+'.svg';
        picture.alt='';
        head.append(picture);
      }
      head.append(text('h3',items[0].finale?items[0].name:group.name));
      if (active && (group.href || group.id==='tuin')) {
        const play=text(group.href?'a':'button','Speel','link');
        if (group.href) play.href=group.href;
        else play.onclick=()=>{ if (openPuzzle()) pass.close(); };
        head.append(play);
      }
      box.append(head,...items.map(quest=>{
        const state=status.get(quest), count=Math.min(quest.target,questEvents(week,quest)?.[quest.event] || 0);
        const row=text('div','','quest '+state+(quest.key?' special':''));
        const dot=text('span','','quest-dot'), info=text('div','','quest-text');
        dot.style.setProperty('--p',(quest.run && state==='open'?Math.min(quest.target,runOf(quest)):quest.secret && state==='open'?0:count)/quest.target);
        if (quest.key) dot.innerHTML=questArt(state==='claimed'?'tik':quest.key);
        if (quest.key) info.append(text('b',quest.name));
        info.append(text(quest.key?'span':'strong',quest.secret && state!=='open'?quest.secret:quest.label));
        if (state==='open') info.append(text('small',progressOf(quest,count)));
        if (quest.finale) info.append(finaleOf(quest,quests,status));
        row.append(dot,info);
        if (state!=='ready') row.append(text('span',state==='claimed'?'Klaar':factor*quest.xp+' XP','quest-xp'));
        else {
          const claim=text('button','+'+factor*quest.xp+' XP','claim');
          claim.type='button';
          claim.setAttribute('aria-label',quest.label+': haal '+factor*quest.xp+' XP op');
          claim.onclick=async()=>{
            claim.disabled=true;
            try { await change(current=>claimQuest(current.weeks[weekId],quest.id,extraQuests(weekId))); }
            finally { if (claim.isConnected) claim.disabled=false; }
          };
          row.append(claim);
        }
        return row;
      }));
      return box;
    }).filter(Boolean));
  }

  // What still waits in the week before this one, and that week.
  const weekBefore=current=>isoDay(current.latestWeek-7);
  function leftBehind(current) {
    const id=weekBefore(current), week=current.weeks[id];
    if (!week) return 0;
    return Array.from({length:stageCount},(_,i)=>i+1).filter(stage=>stageClaimStatus(current,week,stage)==='ready').length+allQuests(week,id,undefined).filter(quest=>questState(week,quest)==='ready').length;
  }
  // The Battlepass line on the home screen: your level, the way to the next one, and what is ready.
  function renderBanner(current,week,level,weekId) {
    const banner=$('pass-open'), theme=week.theme, top=level>=stageCount;
    const from=requiredXp(level), to=top?from:requiredXp(level+1);
    $('bp-level').textContent=level;
    $('bp-theme').textContent='Battlepass';
    $('bp-ring').style.setProperty('--p',top?1:Math.max(0,Math.min(1,(week.xp-from)/(to-from))));
    const happy=happyHour();
    banner.classList.toggle('happy',happy);
    $('bp-sub').textContent=happy?'Dubbele XP tot 21:00':top?'Alle levels gehaald!':theme.name+', nog '+amount(to-week.xp)+' XP';
    const quests=allQuests(week,weekId,today());
    const tiers=Array.from({length:stageCount},(_,i)=>i+1).filter(stage=>stageClaimStatus(current,week,stage)==='ready').length;
    const ready=tiers+quests.filter(quest=>questState(week,quest)==='ready').length;
    const alert=$('bp-alert'), old=leftBehind(current);
    alert.hidden=!ready && !old;
    alert.textContent=(ready || old)+' klaar';
    banner.setAttribute('aria-label','Battlepass '+theme.name+', level '+level+' van '+stageCount+(ready?', '+ready+' klaar om op te halen':''));
    // A gold dot on the wheel while today's present is still waiting.
    const day=dutchDay(Date.now());
    $('wheel-open').classList.toggle('has-gift',day>(current.daily.lastClaim ?? -Infinity) || canTurn(read('wheel',{})));
  }

  // From Friday the time that is left counts down on the home screen, until Monday at midnight.
  let endsAt=0;
  function tickEnd() {
    const now=Date.now(), day=dutchDay(now), monday=weekStart(day)+7, late=monday-day<=3, pill=$('bp-end');
    pill.hidden=!late;
    if (!late) return;
    if (endsAt<=now || dutchDay(endsAt)!==monday) for (endsAt=nextMidnight(now);dutchDay(endsAt)<monday;) endsAt=nextMidnight(endsAt);
    const left=Math.max(0,Math.floor((endsAt-now)/1000)), two=n=>String(n).padStart(2,'0'), days=Math.floor(left/86400);
    const clock=(days?days+'d ':'')+two(Math.floor(left/3600)%24)+':'+two(Math.floor(left/60)%60)+':'+two(left%60);
    pill.lastElementChild.textContent=clock;
  }
  tickEnd();
  setInterval(tickEnd,1000);

  function celebrate(receipt) {
    if (receipt.coins) {
      $('tiers').querySelector('[data-stage="'+receipt.stage+'"]')?.parentElement.classList.add('won');
      $('stage-info').textContent=rewardText(receipt)+' opgehaald.';
      feedback?.('speed');
      return;
    }
    const name=receipt.item?.label || receipt.skin?.name;
    if (!name) return;
    const stop=$('tiers').querySelector('[data-stage="'+receipt.stage+'"]')?.parentElement;
    stop?.classList.add('won');
    $('stage-info').textContent=name+' is van jou! '+whereIs(receipt.item,receipt.skin);
    feedback?.('speed');
    unlock(receipt.skin
      ? {name,art:'./assets/'+receipt.skin.art,rarity:rarityOf(receipt.skin.id),detail:'Een nieuwe kat voor je verzameling.',action:{label:'Kies '+name.replace(/^De /,'de '),run:()=>wear?.('pass-'+receipt.skin.id)}}
      : receipt.item.type==='Extra' ? {name,art:prizeArt(receipt.item),rarity:rarityOf(plainExtra(receipt.item.id)),detail:whereIs(receipt.item),action:{label:'Zet aan',run:()=>setExtra(plainExtra(receipt.item.id))}}
      : {name,art:prizeArt(receipt.item),detail:whereIs(receipt.item),action:{label:receipt.item.type==='Accessoire'?'Trek aan':'Zet neer',run:()=>useItem?.(receipt.item)}});
  }

  function renderDaily(current) {
    const day=dutchDay(Date.now()), {daily}=current;
    $('daily-calendar').replaceChildren(...Array.from({length:7},(_,index)=>{
      const date=day-6+index;
      const active=date<=daily.lastActive && date>daily.lastActive-daily.streak;
      const tile=text('li','',active?'active':'');
      tile.setAttribute('aria-label',weekday.format(new Date(date*dayMs))+(active?', geweest':''));
      tile.append(text('i'),text('span',weekday.format(new Date(date*dayMs))));
      return tile;
    }));
    const claimed=day<=(daily.lastClaim ?? -Infinity);
    const prize=dailyOffer(daily.streak);
    $('daily-info').textContent=claimed?'Morgen ligt er weer iets voor je klaar.':
      'Vandaag: '+rewardText(prize.base)+(prize.bonus?', en '+rewardText(prize.bonus)+' extra':'');
    $('daily-claim').hidden=claimed;
    $('daily-claim').disabled=claimed;
  }

  $('pass-open').onclick=async()=>{
    await change();
    if (!pass.open) pass.showModal();
    render();
  };
  $('week-picker').onchange=event=>{ pickedWeek=event.target.value; render(); };
  $('daily-claim').onclick=async()=>{
    const reward=await change(current=>claimDaily(current,config,dutchDay(Date.now())));
    if (!reward) return;
    refreshWallet();
    feedback?.('coin');
    for (const part of [reward.base,reward.bonus]) if (part) {
      unlock({name:rewardText(part),art:part.item?prizeArt({id:part.item,icon:'🎁'}):'./assets/coin.svg',
        detail:part===reward.bonus?'Extra, omdat je '+data().daily.streak+' dagen op rij speelt.':'Je dagcadeau. Morgen ligt er weer iets.'});
    }
  };
  new MutationObserver(records=>{
    for (const {target} of records) if (target instanceof HTMLDialogElement && target.open) order.set(target,++orderId);
    placeHud();
    if (wheel.open && records.some(({target})=>target===wheel)) change();
  }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  window.addEventListener('storage',()=>render());
  // Light and dark mode change the garden at the top of the pass.
  new MutationObserver(()=>{ lastPassData=null; if (pass.open) render(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

  return {
    async start() {
      const response=await fetch('./themes.json');
      if (!response.ok) throw Error('Weekthema’s ontbreken');
      config=validateThemes(await response.json());
      await change();
      placeHud();
      setInterval(()=>{ if (!document.hidden) change(); },15000);
      document.addEventListener('visibilitychange',()=>{ if (!document.hidden) change(); });
    },
    win(level) {
      return change(current=>recordWeekPuzzle(current,config,dutchDay(Date.now()),
        'campaign.006.'+level.id,puzzleXp(level)));
    },
    // For the trophies: days in a row, and the passes that were played to the end.
    trophies:()=>({streak:data().daily?.streak || 0,passes:Object.values(data().weeks || {}).filter(week=>week.xp>=requiredXp(stageCount)).length}),
    level:()=>{ const week=data().weeks?.[isoDay(weekStart(dutchDay(Date.now())))]; return week?currentPassLevel(week):0; },
    solvedToday:()=>data().weeks?.[isoDay(weekStart(dutchDay(Date.now())))]?.days?.[today()]?.puzzle || 0,
    spin:()=>change(),
    refresh:()=>change(),
    care:()=>change(current=>event(current,config,dutchDay(Date.now()),'care')),
    coins:()=>data().coins,
    // The murder is solved (zaak.mjs): the Baron comes along with you. Once.
    solveCase:fee=>change(current=>{
      if (current.gifts?.[baron.id]) return false;
      (current.gifts ||= {})[baron.id]=true;
      (current.passSkins ||= {})[baron.id] ||= {...baron};
      current.coins+=fee;
      return true;
    }),
    // Something for the capybara from outside the pass, once (jaar.mjs). True when it is new.
    present:(name,item)=>change(current=>{
      if (current.gifts?.[name]) return false;
      (current.gifts ||= {})[name]=true;
      (current.passItems ||= {})[item.id] ||= {...item};
      return true;
    }),
    // The rocket everybody fills together (raket.mjs). Its XP goes to the pass of that week, also when you collect it later.
    rocket:{
      tally:()=>tallyOf(data().weeks?.[rocketWeek],readLog(),today()),
      claims:()=>data().weeks?.[rocketWeek]?.rocket || {},
      claim:prize=>change((current,active)=>{
        const week=current.weeks[rocketWeek] || active;
        if (week.rocket?.[prize.id]) return false;
        (week.rocket ||= {})[prize.id]=true;
        week.xp+=prize.xp;
        if (week.dayXp) week.dayXp.start+=prize.xp;
        if (prize.skin) (current.passSkins ||= {})[prize.skin.id] ||= {...prize.skin};
        return true;
      })
    },
    // Was this present given (kerst.mjs)?
    gave:name=>Boolean(data().gifts?.[name]),
    items:()=>Object.values(data().passItems || {}).filter(item=>item.type!=='Extra').map(item=>({...item,passExclusive:true})),
    // What this week's pass still has for the capybara; the shop of its house shows it.
    coming() {
      const current=stored(), week=current?.weeks[isoDay(current.latestWeek)];
      if (!week) return [];
      return Array.from({length:stageCount-1},(_,i)=>i+1).map(stage=>({prize:stageReward(week,stage),stage}))
        .filter(({prize})=>prize && !prize.skin && prize.type!=='Extra' && !current.passItems?.[prize.id]).map(({prize,stage})=>({...prize,stage}));
    },
    skins:()=>Object.values(data().passSkins || {}).map(skin=>({...skin,id:'pass-'+skin.id,description:skin.from || 'Verdiend met de Battlepass.'})),
    // The cats you can still win in this week's pass.
    winnable() {
      const current=stored(), week=current?.weeks[isoDay(current.latestWeek)];
      if (!week) return [];
      const prizes=Array.from({length:stageCount-1},(_,i)=>stageReward(week,i+1)?.skin);
      return [...prizes,week.track?.skin || trackSkin(week)].filter(skin=>skin && !current.passSkins?.[skin.id]).map(skin=>({id:'pass-'+skin.id,name:skin.name}));
    },
    skinArt:id=>id.startsWith('pass-') ? data().passSkins?.[id.slice(5)]?.art : undefined,
    // The extras you have, and the ones this week's pass still has: {id, stage}, without a stage when it is yours.
    extras() {
      const current=stored(), week=current?.weeks[isoDay(current.latestWeek)], own=Object.values(current?.passItems || {}).filter(item=>item.type==='Extra').map(item=>({id:plainExtra(item.id)}));
      const coming=!week?[]:Array.from({length:stageCount-1},(_,i)=>i+1).map(stage=>({prize:stageReward(week,stage),stage})).filter(({prize})=>prize?.type==='Extra')
        .map(({prize,stage})=>({id:plainExtra(prize.id),stage})).filter(({id})=>!own.some(item=>item.id===id));
      return [...own,...coming];
    },
    hasItem:item=>Boolean(data().items[item]),
    withStock(pet) {
      if (!pet) return pet;
      const current=data();
      pet.weeklyGrants ||= {};
      for (const item of ['berry','soap','bow','crown']) {
        const total=current.itemGrants?.[item] || 0, received=pet.weeklyGrants[item] || 0;
        if (total<=received) continue;
        pet.stock[item]=(pet.stock[item] || 0)+total-received;
        pet.weeklyGrants[item]=total;
      }
      for (const item of Object.values(current.passItems || {})) if (item.type!=='Extra') pet.stock[item.id]=1;
      return pet;
    }
  };
}
