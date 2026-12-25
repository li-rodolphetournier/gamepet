import {smoothHomeKeyframes,smoothFoxKeyframes,foxSmoothRows,smoothUrl} from './smooth-animation.ts';
import artwork from '../artwork/illustrated-motion.json';
import {hasSpriteAnimation,isSpritePet,HOME_MOTIONS,homeDuration,homeFramePosition,homeKeyframes,WILD_PETS,BIRD_PETS,MARINE_PETS,REPTILE_PETS,PREHISTORIC_PETS,MINI_PETS,FANTASY_PETS,ORIGINAL_PETS} from './home-animation.ts';
import {mountGamePet} from './widget.ts';
import {AVATAR_STATES,PACKS,PACK_CATEGORIES,avatarSvg,MAX_IMAGE_BYTES,safeImage,type AvatarState,type PackId} from './avatars.ts';
import {AVATAR_STYLES,atlasPosition} from './avatar-styles.ts';
import {avatarArtUrl,avatarPoseUrl,avatarHomeUrl,avatarIdleUrl,avatarActionUrl} from './avatar-art.ts';
import {foxMotion,isFoxActionMotion,FOX_IDLE_DURATION,FOX_ACTION_MOTIONS,foxIdleKeyframes,foxActionKeyframes,foxActionDuration} from './fox-animation.ts';
import {defaultConfig,normalizeConfig,parseConfig,type GamePetConfig} from './settings.ts';
import {readDemoConfig,saveDemoConfig} from './demo-storage.ts';

const $=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const input=(id:string)=>$<HTMLInputElement>(id);
const select=(id:string)=>$<HTMLSelectElement>(id);
const status=$<HTMLElement>('status');
const form=$<HTMLFormElement>('settings');
const preview=$<HTMLElement>('preview');
type WordPressStudio={config:GamePetConfig;defaultConfig:GamePetConfig;ajaxUrl:string;nonce:string;previewUrl:string;adminUrl:string};
const wpConfigNode=document.getElementById('gamepet-wp-settings');
const wpStudio:WordPressStudio|null=wpConfigNode?JSON.parse(wpConfigNode.textContent||'null'):null;
let current=wpStudio?normalizeConfig(wpStudio.config):readDemoConfig();
if(wpStudio){
 input('siteId').readOnly=true;
 for(const a of document.querySelectorAll<HTMLAnchorElement>('a[href="./exemple.html"]')){a.href=wpStudio.previewUrl;a.target='_blank';a.rel='noopener';}
 const home=document.querySelector<HTMLAnchorElement>('nav a[aria-current]');if(home)home.href=wpStudio.adminUrl;
}
let draft=normalizeConfig(current);
let images={...draft.avatars};
let generation=0;
const states:Record<AvatarState,string>={idle:'Repos / par défaut',happy:'Heureux',hungry:'Faim',sleeping:'Sommeil',playing:'Jeu',dirty:'Sale',sick:'Malade',tired:'Fatigué',evolving:'Évolution'};
const rules:Record<string,string>={satiety:'Satiété / h',happiness:'Bonheur / h',energy:'Énergie / h',cleanliness:'Propreté / h',affection:'Affection / h',sleepRecovery:'Récupération sommeil / h',maxOfflineHours:'Absence maximale (h)'};
function message(s:string,error=false){status.textContent=s;status.dataset.error=String(error);}
for(const style of AVATAR_STYLES){
 const o=document.createElement('option');o.value=style.id;o.textContent=style.name;select('avatarStyle').append(o);
 const b=document.createElement('button');b.type='button';b.className='style-card';b.dataset.style=style.id;b.setAttribute('aria-pressed','false');
 const picture=document.createElement('span');picture.className='style-picture';
 const art=avatarArtUrl(style.id,'fox');
 if(art){const img=document.createElement('img');img.src=art;img.alt='';img.loading='lazy';picture.append(img);}else picture.innerHTML=avatarSvg('fox','happy');
 const title=document.createElement('strong');title.textContent=style.name;b.append(picture,title);
 b.addEventListener('click',()=>{select('avatarStyle').value=style.id;update();});$('styles').append(b);
}
for(const category of PACK_CATEGORIES){
 const filterOption=document.createElement('option');filterOption.value=category.id;filterOption.textContent=category.name;select('pack-category-filter').append(filterOption);
 const group=document.createElement('optgroup');group.label=category.name;group.dataset.category=category.id;
 const section=document.createElement('section');section.className='pack-category';section.dataset.category=category.id;
 const heading=document.createElement('h3');heading.id='pack-category-'+category.id;heading.textContent=category.name;
 section.setAttribute('aria-labelledby',heading.id);
 const grid=document.createElement('div');grid.className='pack-grid';
 for(const id of category.packs){
  const pack=PACKS.find(p=>p.id===id)!;
  const option=document.createElement('option');option.value=pack.id;option.textContent=pack.name;group.append(option);
  const btn=document.createElement('button');btn.type='button';btn.className='pack-card';btn.dataset.pack=pack.id;btn.setAttribute('aria-pressed','false');
  const picture=document.createElement('span');picture.className='pack-picture';picture.innerHTML=avatarSvg(pack.id,'happy');
  const name=document.createElement('strong');name.textContent=pack.name;
  const desc=document.createElement('small');desc.textContent=pack.description;
  btn.append(picture,name,desc);
  btn.addEventListener('click',()=>{select('pack').value=pack.id;input('accent').value=pack.accent;update();});grid.append(btn);
 }
 select('pack').append(group);section.append(heading,grid);$('packs').append(section);
}
function filterPacks(){
 const id=select('pack-category-filter').value;
 for(const section of $('packs').querySelectorAll<HTMLElement>('.pack-category'))section.hidden=!!id&&section.dataset.category!==id;
}
select('pack-category-filter').addEventListener('change',filterPacks);
select('pack').addEventListener('change',()=>{
 const category=select('pack').selectedOptions[0]?.parentElement?.dataset.category;
 if(select('pack-category-filter').value&&category){select('pack-category-filter').value=category;filterPacks();}
});
for(const state of AVATAR_STATES){
 const o=document.createElement('option');o.value=state;o.textContent=states[state];select('preview-state').append(o);
 const row=document.createElement('div');row.className='avatar-row';
 const label=document.createElement('label');label.htmlFor='url-'+state;label.textContent=states[state];
 const field=document.createElement('input');field.type='text';field.id='url-'+state;field.placeholder='https://… ou /images/avatar.webp';field.maxLength=2048;
 field.addEventListener('change',()=>{
   const value=field.value.trim();
   if(value&&!safeImage(value,document.baseURI)){field.value='';message('URL non autorisée : '+states[state]+'.',true);}
   if(field.value)images[state]=field.value;else delete images[state];
   update();
 });
 const upload=document.createElement('input');upload.type='file';upload.id='file-'+state;upload.accept='image/png,image/webp,image/jpeg';upload.setAttribute('aria-label','Importer '+states[state]);
 upload.addEventListener('change',async()=>{
   const file=upload.files?.[0];if(!file)return;
   const epoch=generation;
   try{
    if(!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>MAX_IMAGE_BYTES)throw new Error('Choisis un PNG, WebP ou JPEG de 180 Ko maximum.');
    // Decode before accepting; reject broken assets, not only their extension/MIME.
    const bitmap=await createImageBitmap(file);
    try{if(bitmap.width>2048||bitmap.height>2048)throw new Error('Image de 2048 × 2048 pixels maximum.');}finally{bitmap.close();}
    const data=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file);});
    if(epoch!==generation)return;
    if(!safeImage(data,document.baseURI))throw new Error('Image non valide.');
    images[state]=data;field.value='';update();message(states[state]+' : image locale chargée. Enregistre ou exporte la configuration.');
   }catch(e){if(epoch===generation)message(e instanceof Error?e.message:'Image invalide.',true);}
   finally{upload.value='';}
 });
 const clear=document.createElement('button');clear.type='button';clear.className='secondary small';clear.textContent='Effacer';clear.addEventListener('click',()=>{generation++;delete images[state];field.value='';update();});
 const mark=document.createElement('small');mark.id='mark-'+state;
 row.append(label,field,upload,clear,mark);$('custom-avatars').append(row);
}
const feedingOption=document.createElement('option');feedingOption.value='feeding';feedingOption.textContent='Manger (animation)';feedingOption.hidden=true;feedingOption.disabled=true;select('preview-state').append(feedingOption);
type PreviewState=AvatarState|'feeding';
for(const [key,labelText] of Object.entries(rules)){
 const wrapper=document.createElement('label');wrapper.textContent=labelText;
 const field=document.createElement('input');field.id='rule-'+key;field.type='number';field.min=key==='maxOfflineHours'?'1':'0';field.max=key==='maxOfflineHours'?'168':'100';field.step='1';
 wrapper.append(field);$('rule-fields').append(wrapper);
}
function showFields(config:GamePetConfig){
 generation++;draft=normalizeConfig(config);if(wpStudio)draft.siteId=wpStudio.config.siteId;images={...draft.avatars};
 for(const key of ['siteId','name','accent','width','zIndex'] as const)input(key).value=String(draft[key]);
 input('avatarUrl').value=draft.avatarUrl.startsWith('data:')?'':draft.avatarUrl;
 for(const key of ['theme','pack','avatarStyle','corner'] as const)select(key).value=draft[key];
 for(const key of ['enabled','floating','startMinimized','showStats','showActions'] as const)input(key).checked=draft[key];
 for(const state of AVATAR_STATES){const value=images[state]||'';input('url-'+state).value=value.startsWith('data:')?'':value;input('file-'+state).value='';}
 for(const [key,value] of Object.entries(draft.rules.decay))input('rule-'+key).value=String(value);
 input('rule-sleepRecovery').value=String(draft.rules.sleepRecovery);
 input('rule-maxOfflineHours').value=String(draft.rules.maxOfflineHours);
 drawPreview();
}
function readFields(){
 const decay=Object.fromEntries(['satiety','happiness','energy','cleanliness','affection'].map(k=>[k,input('rule-'+k).valueAsNumber]));
 const avatarUrl=input('avatarUrl').value.trim()|| (draft.avatarUrl.startsWith('data:')?draft.avatarUrl:'');
 return normalizeConfig({version:1,siteId:input('siteId').value,name:input('name').value,accent:input('accent').value,
 width:input('width').valueAsNumber,zIndex:input('zIndex').valueAsNumber,theme:select('theme').value,pack:select('pack').value,avatarStyle:select('avatarStyle').value,corner:select('corner').value,
 enabled:input('enabled').checked,floating:input('floating').checked,startMinimized:input('startMinimized').checked,
 showStats:input('showStats').checked,showActions:input('showActions').checked,avatars:images,avatarUrl,
 rules:{decay,sleepRecovery:input('rule-sleepRecovery').valueAsNumber,maxOfflineHours:input('rule-maxOfflineHours').valueAsNumber}});
}
const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)');
let motionTest=false;
function updateMotionInfo(){
 const info=$('motion-info'),state=select('preview-state').value,button=$<HTMLButtonElement>('motion-test');
 const applicable=hasSpriteAnimation(draft.pack,draft.avatarStyle)&&(state==='feeding'||AVATAR_STATES.includes(state as AvatarState));
 const canTest=applicable&&motionQuery.matches;
 if(!canTest)motionTest=false;
 const pet=preview.querySelector('game-pet');
 if(pet?.hasAttribute('preview'))pet.toggleAttribute('allow-preview-motion',motionTest&&canTest);
 info.hidden=!applicable;button.hidden=!applicable;
 button.textContent=canTest?(motionTest?'Arrêter le test des animations':'Tester les animations'):'Rejouer l’animation';
 button.setAttribute('aria-pressed',String(motionTest));
 if(!applicable)return;
 const stateDetails:Record<string,string>={hungry:'Faim : le renard examine son bol vide et réclame à manger.',dirty:'Sale : il inspecte sa patte couverte de boue et baisse les oreilles.',sick:'Malade : mouvement lent du visage et des oreilles.',tired:'Fatigue : le renard baille avant de somnoler.',evolving:'Évolution : expression émerveillée et petites lueurs dorées.'};
 const homeDetails:Record<string,string>={idle:'Repos : clignements naturels et pauses.',happy:'Joie : expression et mouvement de la patte.',hungry:'Faim : petit regard suppliant vers le bol vide.',feeding:'Repas : trois images de dégustation.',sleeping:'Sommeil : trois poses de respiration lente.',playing:'Jeu : trois poses avec le ballon.',dirty:'Sale : mouvement de la patte couverte de boue.',sick:'Malade : mouvement lent du visage et des oreilles.',tired:'Fatigué : bâillement.',evolving:'Évolution : petites lueurs dorées.'};
 const wild=(WILD_PETS as readonly string[]).includes(draft.pack);
 const wildDetails:Record<string,string>={...homeDetails,idle:'Repos : petits mouvements de tête et d’oreilles.',sleeping:'Sommeil : respiration localisée au buste, tête et pattes immobiles.',feeding:'Repas : inclinaison du museau et mastication.',dirty:'Sale : mouvement de tête et de la patte.'};
 const bird=(BIRD_PETS as readonly string[]).includes(draft.pack);
 const birdDetails:Record<string,string>={...wildDetails,happy:'Joie : mouvement des ailes et du bec.',playing:'Jeu : battement des ailes et mouvement du corps.',idle:'Repos : petits mouvements de tête.',feeding:'Repas : inclinaison du bec.'};
 const member=(packs:readonly string[])=>packs.includes(draft.pack);
 const marineDetails:Record<string,string>={...wildDetails,idle:'Repos : petits mouvements des nageoires et de la queue.',playing:'Jeu : nage et battements de nageoires.',sleeping:'Repos sous-marin : mouvement local des branchies et du flanc.'};
 const reptileDetails:Record<string,string>={...wildDetails,idle:'Repos : mouvements lents de tête et du corps.',playing:'Jeu : mouvement des membres, de la queue ou ondulation.',sleeping:'Sommeil : mouvement doux des parties souples.'};
 const miniDetails:Record<string,string>={...wildDetails,idle:'Repos : antennes, tête ou corps en mouvement.',playing:'Jeu : mouvement des ailes, pattes ou du corps.',sleeping:'Sommeil : petits mouvements localisés des parties souples.'};
 const originalDetails:Record<string,string>={...wildDetails,idle:'Repos : petites expressions et mouvements.',sleeping:'Sommeil : respiration douce ou ondulation du liquide.'};
 const detail=isSpritePet(draft.pack)&&!(draft.pack==='fox'&&draft.avatarStyle==='cartoon')?(bird?birdDetails[state]:member(MARINE_PETS)?marineDetails[state]:member(REPTILE_PETS)?reptileDetails[state]:member(MINI_PETS)?miniDetails[state]:member(ORIGINAL_PETS)?originalDetails[state]:wild||member(PREHISTORIC_PETS)||member(FANTASY_PETS)?wildDetails[state]:homeDetails[state]):stateDetails[state]??(state==='sleeping'?'Respiration illustrée : six images, tête, pattes et queue immobiles.':state==='feeding'?'Repas : six images successives, du premier croc à la mastication.':state==='playing'?'Jeu : six images de mouvement avec le ballon.':state==='happy'?'Joie : six images, sourire et petit geste de la patte.':'Clignements et remuement de queue pendant l’attente (cycle de 14 secondes).');
 const provenance=(artwork.pets as Record<string,{styles:Record<string,{status:string}>}>)[draft.pack]?.styles[draft.avatarStyle]?.status;
 const artLabel=provenance==='pending-redraw'?'Séquence provisoire : dessin à reprendre. ':provenance==='redrawn'?'Animation illustrée : images distinctes dessinées pour chaque action. ':provenance==='existing-illustrated'?'Animation illustrée existante. ':'';
 const comparison=select('animation-quality').value==='natural'?'Transitions naturelles : succession de vrais dessins, aucune déformation. ':select('animation-quality').value==='original'?'Version originale : poses clés seules. ':'Ancienne interpolation calculée, uniquement pour comparer. ';
 const artDetail=comparison+(provenance==='redrawn'?artLabel:artLabel+detail);
 info.textContent=canTest?(motionTest?'Test actif dans cet aperçu seulement. '+artDetail:'Mouvement réduit activé par ton système. Clique sur « Tester les animations » pour voir le mouvement dans cet aperçu uniquement.'):artDetail;
}
$('motion-test').addEventListener('click',()=>{if(motionQuery.matches){motionTest=!motionTest;updateMotionInfo();}else{(preview.querySelector('game-pet') as HTMLElement & {restartPreviewAnimation?:()=>void})?.restartPreviewAnimation?.();}});
motionQuery.addEventListener('change',updateMotionInfo);
function selectPreview(state:PreviewState){
 select('preview-state').value=state;
 preview.querySelector('game-pet')?.setAttribute('preview-mood',state);
 updateMotionInfo();
 for(const button of $('pose-gallery').querySelectorAll<HTMLButtonElement>('.pose-card'))button.setAttribute('aria-pressed',String(button.dataset.pose===state));
}
let galleryPlaying=true;
const galleryCSS=document.createElement('style');
galleryCSS.textContent=[
 ...HOME_MOTIONS.map(m=>`@keyframes gallery-home-${m}{${homeKeyframes(m)}}@keyframes gallery-smooth-home-${m}{${smoothHomeKeyframes(m)}}`),
 `@keyframes gallery-fox-idle{${foxIdleKeyframes()}}@keyframes gallery-smooth-fox-idle{${smoothFoxKeyframes('idle')}}`,
 ...FOX_ACTION_MOTIONS.map(m=>`@keyframes gallery-fox-${m}{${foxActionKeyframes(m)}}@keyframes gallery-smooth-fox-${m}{${smoothFoxKeyframes(m)}}`)
].join('');
document.head.append(galleryCSS);
function updateGalleryMotion(){
 const gallery=$('pose-gallery'), toggle=$<HTMLButtonElement>('gallery-motion-toggle');
 const reduced=motionQuery.matches;
 gallery.dataset.motion=String(galleryPlaying&&!reduced);
 toggle.disabled=reduced;
 toggle.textContent=reduced?'Vignettes fixes (mouvement réduit)':galleryPlaying?'Mettre les vignettes en pause':'Animer les vignettes';
 toggle.setAttribute('aria-pressed',String(galleryPlaying&&!reduced));
}
$('gallery-motion-toggle').addEventListener('click',()=>{galleryPlaying=!galleryPlaying;updateGalleryMotion();});
motionQuery.addEventListener('change',updateGalleryMotion);
function drawPoseGallery(){
 const smooth=select('animation-quality').value==='smooth';
 const gallery=$('pose-gallery'), art=avatarPoseUrl(draft.avatarStyle,draft.pack), key=draft.avatarStyle+'/'+draft.pack+'/'+smooth;
 if(gallery.dataset.selection!==key){
  gallery.dataset.selection=key;gallery.replaceChildren();
  for(const state of AVATAR_STATES){
   const b=document.createElement('button');b.type='button';b.className='pose-card';b.dataset.pose=state;
   const picture=document.createElement('span');picture.className='pose-thumb';
   const pos=atlasPosition(state,draft.pack);
   const builtin=avatarHomeUrl(draft.pack,state,draft.avatarStyle);
   const fox=foxMotion(draft.pack,draft.avatarStyle,state,false,true);
   const foxSrc=fox==='idle'?avatarIdleUrl(draft.avatarStyle,draft.pack):isFoxActionMotion(fox)?avatarActionUrl(fox):null;
   if(builtin||foxSrc){
    const img=document.createElement('img');img.className='pose-tile pose-motion';img.alt='';img.loading='lazy';
    const source=(builtin||foxSrc)!;
    function setup(useSmooth:boolean){
      img.style.left='0%';img.style.top=builtin?homeFramePosition(state,0).top:'0%';
      img.style.width=useSmooth?(builtin?'1200%':'600%'):'300%';
      img.style.height=builtin?'500%':useSmooth&&fox?`${foxSmoothRows(fox)*100}%`:'200%';
      const prefix=useSmooth?'gallery-smooth-':'gallery-';
      img.style.animation=builtin?`${prefix}home-${state} ${homeDuration(state)}ms steps(1,end) infinite`:fox==='idle'?`${prefix}fox-idle ${FOX_IDLE_DURATION}ms steps(1,end) infinite`:isFoxActionMotion(fox)?`${prefix}fox-${fox} ${foxActionDuration(fox)}ms steps(1,end) infinite`:'none';
      img.onerror=()=>{if(useSmooth)setup(false);else picture.innerHTML=avatarSvg(draft.pack,state);};
      img.src=useSmooth?smoothUrl(source)!:source;
    }
    setup(smooth);picture.append(img);
   }else if(art){const img=document.createElement('img');img.className='pose-tile';img.src=art;img.alt='';img.loading='lazy';img.style.left=pos.left;img.style.top=pos.top;img.style.height=`${pos.rows*100}%`;picture.style.transform=pos.posture;
      if(pos.badge){const badge=document.createElement('span');badge.className='pose-indicator';badge.textContent=pos.badge;picture.append(badge);}
      img.onerror=()=>{picture.innerHTML=avatarSvg(draft.pack,state);};picture.append(img);}
   else picture.innerHTML=avatarSvg(draft.pack,state);
   const name=document.createElement('strong');name.textContent=states[state];b.append(picture,name);
   b.addEventListener('click',()=>selectPreview(state));gallery.append(b);
  }
 }
 for(const button of gallery.querySelectorAll<HTMLButtonElement>('.pose-card'))button.setAttribute('aria-pressed',String(button.dataset.pose===select('preview-state').value));
 updateGalleryMotion();
}
function drawPreview(){
 const animated=hasSpriteAnimation(draft.pack,draft.avatarStyle);feedingOption.hidden=!animated;feedingOption.disabled=!animated;
 if(!animated&&select('preview-state').value==='feeding')select('preview-state').value='idle';
 for(const button of $('styles').querySelectorAll<HTMLButtonElement>('.style-card'))button.setAttribute('aria-pressed',String(button.dataset.style===draft.avatarStyle));
 for(const button of $('packs').querySelectorAll<HTMLButtonElement>('.pack-card')){
   button.setAttribute('aria-pressed',String(button.dataset.pack===draft.pack));
   const picture=button.querySelector<HTMLElement>('.pack-picture')!;
   const pack=PACKS.find(p=>p.id===button.dataset.pack)!;
   if(picture.dataset.style!==draft.avatarStyle){
     picture.dataset.style=draft.avatarStyle;picture.replaceChildren();
     const src=avatarArtUrl(draft.avatarStyle,pack.id);
     if(src){const img=document.createElement('img');img.src=src;img.alt='';img.loading='lazy';img.onerror=()=>{picture.innerHTML=avatarSvg(pack.id,'happy');};picture.append(img);}
     else picture.innerHTML=avatarSvg(pack.id,'happy');
   }
 }
 for(const state of AVATAR_STATES)$('mark-'+state).textContent=images[state]?.startsWith('data:')?'Image locale intégrée':images[state]?'Image externe renseignée':'Mascotte intégrée / repli';
 drawPoseGallery();
 preview.replaceChildren();
 const pet=mountGamePet({...draft,enabled:true},preview,true);
 pet?.setAttribute('animation-quality',select('animation-quality').value);
 pet?.setAttribute('preview-mood',select('preview-state').value);
 updateMotionInfo();
 $('preview-description').textContent=(draft.enabled?'Widget activé':'Widget désactivé sur le site')+' · '+(draft.floating?'Flottant':'Intégré')+' · '+AVATAR_STYLES.find(s=>s.id===draft.avatarStyle)?.name+' · '+draft.width+' px';
 $('summary').textContent=JSON.stringify(draft,(key,value)=>typeof value==='string'&&value.startsWith('data:')?'[image intégrée, '+Math.round(value.length/1024)+' Ko encodés]':value,2);
}
function update(){draft=readFields();drawPreview();}
form.addEventListener('input',e=>{const target=e.target;if(target===select('pack-category-filter'))return;if(target instanceof HTMLInputElement&&(target.type==='file'||target.id.startsWith('url-')))return;update();});
form.addEventListener('submit',async e=>{
 e.preventDefault();update();
 if(!form.reportValidity())return;
 const button=form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
 if(button.disabled)return;
 button.disabled=true;
 try{
  if(wpStudio){
   const payload=new URLSearchParams({action:'gamepet_preview_save',nonce:wpStudio.nonce,config:JSON.stringify(draft)});
   const response=await fetch(wpStudio.ajaxUrl,{method:'POST',credentials:'same-origin',body:payload});
   const result=await response.json();
   if(!response.ok||!result.success)throw new Error(result.data?.message||'Enregistrement refusé. Recharge les réglages et réessaie.');
   current=normalizeConfig(result.data.config);showFields(current);message('Configuration enregistrée dans WordPress. L’aperçu privé du site l’utilise maintenant.');
  }else{saveDemoConfig(draft);current=normalizeConfig(draft);showFields(current);message('Configuration enregistrée dans ce navigateur. La page de test l’utilise maintenant.');}
 }catch(e){message(wpStudio?(e instanceof Error?e.message:'Enregistrement WordPress impossible.'):'Stockage local saturé ou indisponible. Exporte la configuration pour ne rien perdre.',true);}
 finally{button.disabled=false;}
});
$('revert').addEventListener('click',()=>{showFields(current);message('Modifications non enregistrées annulées.');});
$('defaults').addEventListener('click',()=>{showFields(wpStudio?wpStudio.defaultConfig:defaultConfig());message('Valeurs par défaut chargées. Enregistre pour les appliquer.');});
$('export').addEventListener('click',()=>{
 update();
 const blob=new Blob([JSON.stringify(draft,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='gamepet-'+draft.siteId+'.json';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),2000);
 message('Fichier de configuration exporté. Il contient les réglages, pas la progression.');
});
input('import').addEventListener('change',async()=>{
 const file=input('import').files?.[0];if(!file)return;
 try{if(file.size>3_000_000)throw new Error('Fichier trop volumineux.');showFields(parseConfig(await file.text()));message('Configuration importée dans le formulaire. Enregistre pour l’appliquer.');}
 catch(e){message(e instanceof Error?e.message:'Fichier non valide.',true);}
 finally{input('import').value='';}
});
select('preview-state').addEventListener('change',()=>selectPreview(select('preview-state').value as PreviewState));
select('animation-quality').addEventListener('change',()=>{preview.querySelector('game-pet')?.setAttribute('animation-quality',select('animation-quality').value);drawPoseGallery();updateMotionInfo();});
showFields(current);
