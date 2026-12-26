import {parseOutfit} from '../../core/src/wardrobe.ts';
import {NaturalPlayer} from './natural-player.ts';
import {speciesProps} from '../../animations/src/species-props.ts';
import {propSvg} from '../../animations/src/prop-art.ts';
import type {NaturalMotion} from '../../animations/src/natural-transition.ts';
import {smoothHomeKeyframes,smoothFoxKeyframes,foxSmoothRows,smoothUrl} from '../../animations/src/smooth-animation.ts';
import {advance,createPet,interact,level,mood,restorePet,STAT_KEYS,type Action,type PetState,type Stat,type Rules} from '../../core/src/engine.ts';
import {DEFAULT_PLACEMENT,readPlacement,toPixels,fromPixels,type Placement} from './placement.ts';
import {avatarSvg,normalizePack,safeImage,normalizeImages,avatarCandidates,resolveAvatarState,isAvatarState,type AvatarState} from '../../animations/src/avatars.ts';
import {avatarArtUrl,avatarPoseUrl,avatarIdleUrl,avatarActionUrl,avatarHomeUrl} from '../../animations/src/avatar-art.ts';
import {normalizeStyle,STATE_BADGES,atlasPosition} from '../../animations/src/avatar-styles.ts';
import {configAttributes,initialCorner,normalizeConfig,parseConfig} from './settings.ts';
import {foxMotion,foxIdleKeyframes,FOX_IDLE_DURATION,FOX_ACTION_MOTIONS,isFoxActionMotion,foxActionDuration,foxActionKeyframes} from '../../animations/src/fox-animation.ts';
import {HOME_MOTIONS,homeMotion,homeDuration,homeFramePosition,homeKeyframes} from '../../animations/src/home-animation.ts';

const labels:Record<Stat,[string,string]>={satiety:['Satiété','🍎'],happiness:['Bonheur','⭐'],energy:['Énergie','⚡'],cleanliness:['Propreté','💧'],health:['Santé','❤️'],affection:['Affection','💜']};
const actions:[Action,string,string][]=[['feed','Nourrir','🍎'],['play','Jouer','🎲'],['wash','Laver','💧'],['sleep','Dormir','🌙'],['wake','Réveiller','☀️'],['pet','Câliner','💜'],['heal','Soigner','🩹']];
const moods={happy:'Heureux !',idle:'Tout va bien',hungry:'Un petit creux…',sleeping:'Chut, je dors',dirty:'Un bain ?',sick:'Je ne me sens pas bien',tired:'Un peu fatigué',playing:'On joue !',evolving:'Un nouveau niveau !'};
const feedback={sleeping:'Il faut le réveiller avant.',cooldown:'Attends quelques secondes avant de recommencer.','not-needed':'Pas besoin pour le moment !','low-energy':'Il est trop fatigué pour jouer.'};
const sheet = `
:host{display:block;color-scheme:light dark;font:500 14px/1.45 system-ui,sans-serif;--accent:#656cff;--bg:#fcfcff;--panel:#f0f3ff;--ink:#1a2038;--muted:#525b73;--line:#dce1f0;--bar:#525be0;--track:#dfe3f0;color:var(--ink);max-width:390px}
:host([theme="dark"]){--bg:#13192a;--panel:#202b46;--ink:#f4f6ff;--muted:#b9c9e8;--line:#35415d;--bar:#879dff;--track:#394766}
@media(prefers-color-scheme:dark){:host(:not([theme="light"])){--bg:#13192a;--panel:#202b46;--ink:#f4f6ff;--muted:#b9c9e8;--line:#35415d;--bar:#879dff;--track:#394766}}
*{box-sizing:border-box} .pet{border:1px solid var(--line);background:var(--bg);border-radius:25px;padding:17px;box-shadow:0 12px 30px #152b5020}
header{display:flex;align-items:center;justify-content:space-between;gap:8px} h2{font-size:20px;margin:0;overflow-wrap:anywhere} .eyebrow{font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:var(--muted);font-weight:800}.level{background:var(--panel);border-radius:999px;padding:7px 10px;white-space:nowrap;font-weight:800}
.scene{position:relative;display:grid;place-items:center;min-height:180px;background:radial-gradient(ellipse at 50% 70%,#7cc4ff33,transparent 70%),var(--panel);border-radius:19px;margin:13px 0 10px;overflow:hidden;padding:15px 8px 8px}
.art{width:136px;height:136px;display:grid;place-items:center;animation:bob 3s ease-in-out infinite}.art{position:relative}.art .fallback{width:100%;height:100%;grid-area:1/1}.raster{width:100%;height:100%;grid-area:1/1;position:relative;overflow:hidden}.art .raster img.pose-atlas{position:absolute;width:300%;height:var(--pose-height,300%);max-width:none;object-fit:fill;left:var(--pose-left,0%);top:var(--pose-top,0%)}.raster{transform:var(--pose-posture,none)}.raster[hidden]{display:none}.natural-canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.natural-canvas[hidden]{display:none}.action-prop{position:absolute;z-index:3;width:26%;height:26%;pointer-events:none;transform-origin:center;filter:drop-shadow(0 1px 1px #18283a55)}.action-prop[hidden]{display:none}.wearable-layer{position:absolute;inset:0;pointer-events:none;z-index:3;overflow:visible}.wearable-contact-shadow,.wearable-neck-wrap{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.wearable-contact-shadow[hidden],.wearable-neck-wrap[hidden]{display:none}.wearable-part{position:absolute;pointer-events:none;display:block;filter:drop-shadow(0 .3px .35px #25203630)}.wearable-part[data-wearable-slot=head][data-wearable-style=realistic]{filter:drop-shadow(0 .55px .7px #30241f45)}.wearable-part[data-wearable-slot=head][data-wearable-style=cartoon]{filter:drop-shadow(0 .45px .6px #28203640)}.wearable-part[data-wearable-slot=head][data-wearable-style=manga]{filter:drop-shadow(0 .3px .25px #38253640)}.wearable-part[data-wrap=alpha-clipped]{opacity:0;filter:none}.wearable-part[data-wearable-item=bow-headband]:not([data-wearable-style=vector]){mask-image:linear-gradient(to bottom,#000 0%,#000 85%,#000c 100%)}.wearable-part[hidden]{display:none}.art .wearable-part svg{width:100%;height:auto;display:block;overflow:visible}.action-prop[data-depth=front]{z-index:4}.state-badge{z-index:5}.action-prop svg{display:block;width:100%;height:100%}.action-prop[data-depth=front]{z-index:4}.action-prop[data-style=realistic]{filter:drop-shadow(1px 2px 2px #17202d60)}.action-prop[data-style=manga]{filter:drop-shadow(0 1px 0 #34314740)}.raster{z-index:2;pointer-events:none}.art .fallback{z-index:2}.state-badge{z-index:5}.state-badge{position:absolute;right:0;top:0;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:50%;min-width:24px;height:24px;display:grid;place-items:center;font-size:13px;font-weight:800;box-shadow:0 2px 6px #32325c26}.state-badge[hidden]{display:none}.art svg,.art img{width:100%;height:100%;object-fit:contain;grid-area:1/1}.art .fallback[hidden]{display:none}.art img[hidden],.art svg[hidden]{display:none}
.scene[data-mood=sleeping] .art{animation:none}.scene[data-mood=playing] .art{animation:hop .65s ease-in-out infinite}.scene[data-mood=evolving] .art{animation:glow 1s ease-in-out infinite}@keyframes hop{50%{transform:translateY(-8px) rotate(7deg)}}@keyframes glow{50%{transform:scale(1.09)}}
@keyframes bob{50%{transform:translateY(-5px)}}
.scene[data-micro-motion=idle] .art,.scene[data-micro-motion=action] .art,.scene[data-micro-motion=natural] .art{animation:none;transform:none}
.art .raster img.fox-idle-atlas{position:absolute;width:300%;height:200%;max-width:none;object-fit:fill;left:0;top:0;animation:fox-idle-frames ${FOX_IDLE_DURATION}ms steps(1,end) infinite}
@keyframes fox-idle-frames{${foxIdleKeyframes()}}
.art .raster img.fox-action-atlas{position:absolute;width:300%;height:200%;max-width:none;object-fit:fill;left:0;top:0;animation-timing-function:steps(1,end);animation-iteration-count:infinite}
${FOX_ACTION_MOTIONS.map(m=>'.art .raster img.fox-action-atlas[data-fox-action='+m+']{animation-name:fox-'+m+'-frames;animation-duration:'+foxActionDuration(m)+'ms}@keyframes fox-'+m+'-frames{'+foxActionKeyframes(m)+'}').join('')}

/* Home pets use one of two five-row sprite sheets. Each row is an independent motion. */
.art .raster img.home-animation-atlas{position:absolute;width:300%;height:500%;max-width:none;object-fit:fill;left:0;top:0;animation-timing-function:steps(1,end);animation-iteration-count:infinite}
${HOME_MOTIONS.map(m=>'.art .raster img.home-animation-atlas[data-home-motion='+m+']{left:0;top:'+homeFramePosition(m,0).top+';animation-name:home-'+m+'-frames;animation-duration:'+homeDuration(m)+'ms}@keyframes home-'+m+'-frames{'+homeKeyframes(m)+'}').join('')}
/* Separate pre-rendered in-between images; old atlases remain fallbacks. */
.art .raster img.home-animation-atlas.smooth-atlas{width:1200%}
${HOME_MOTIONS.map(m=>`.art .raster img.home-animation-atlas.smooth-atlas[data-home-motion=${m}]{animation-name:home-smooth-${m}}@keyframes home-smooth-${m}{${smoothHomeKeyframes(m)}}`).join('')}
.art .raster img.fox-idle-atlas.smooth-atlas{width:600%;height:${foxSmoothRows('idle')*100}%;animation-name:fox-smooth-idle}
@keyframes fox-smooth-idle{${smoothFoxKeyframes('idle')}}
${FOX_ACTION_MOTIONS.map(m=>`.art .raster img.fox-action-atlas.smooth-atlas[data-fox-action=${m}]{width:600%;height:${foxSmoothRows(m)*100}%;animation-name:fox-smooth-${m}}@keyframes fox-smooth-${m}{${smoothFoxKeyframes(m)}}`).join('')}
:host([data-motion-paused]) .art .raster img.home-animation-atlas[data-home-motion]{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){:host(:not([preview][allow-preview-motion])) .art .raster img.home-animation-atlas[data-home-motion]{animation:none;transform:none}}

:host([data-motion-paused]) .art,:host([data-motion-paused]) img.fox-idle-atlas,:host([data-motion-paused]) img.fox-action-atlas{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){:host(:not([preview][allow-preview-motion])) .art,:host(:not([preview][allow-preview-motion])) .scene[data-mood] .art,:host(:not([preview][allow-preview-motion])) .scene[data-micro-motion] .art,:host(:not([preview][allow-preview-motion])) .art .raster img.fox-idle-atlas,:host(:not([preview][allow-preview-motion])) .art .raster img.fox-action-atlas[data-fox-action]{animation:none;transform:none}:host(:not([preview][allow-preview-motion])) .art .raster img.fox-idle-atlas,:host(:not([preview][allow-preview-motion])) .art .raster img.fox-action-atlas{left:0;top:0}}
.mood{font-weight:750;margin:4px 0 2px;color:var(--ink)}.stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;margin:14px 0}
.stat{min-width:0}.stat label{display:flex;justify-content:space-between;gap:4px;font-size:12px}.stat b{font-variant-numeric:tabular-nums}progress{display:block;width:100%;height:8px;margin:4px 0;border:0;border-radius:20px;overflow:hidden;appearance:none;background:var(--track)}progress::-webkit-progress-bar{background:var(--track)}progress::-webkit-progress-value{background:var(--bar);border-radius:20px}progress::-moz-progress-bar{background:var(--bar);border-radius:20px}.stat[data-low=true] progress::-webkit-progress-value{background:#e77667}.stat[data-low=true] progress::-moz-progress-bar{background:#e77667}
.actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}button{font:inherit;min-height:44px;background:var(--panel);border:1px solid var(--line);border-radius:12px;color:var(--ink);cursor:pointer;touch-action:manipulation;padding:7px 3px;font-weight:700;font-size:12px;transition:box-shadow .15s,transform .15s}button:hover{box-shadow:0 3px 8px #545ed633;transform:translateY(-1px)}button:focus-visible{outline:3px solid var(--accent);outline-offset:3px}button:disabled{opacity:.45;cursor:default;transform:none}button[hidden]{display:none}button .icon{font-size:18px;display:block}button .icon svg{width:24px;height:24px;display:inline-block;vertical-align:middle}button .action-text{font-size:12px;display:block}
.note{font-size:12px;color:var(--muted);margin:10px 0 0;min-height:34px}.save{font-size:11px;color:var(--muted);margin:0}.xp{font-size:11px;color:var(--muted)}
@media(max-width:300px){.actions{grid-template-columns:repeat(2,minmax(0,1fr))}}
.float-tools{display:none}:host([hide-stats]) .stats,:host([hide-actions]) .actions{display:none}
:host([floating]){position:fixed;left:0;top:0;z-index:var(--gamepet-z-index,1000);width:min(var(--gamepet-width,224px),calc(100vw - 16px));max-width:none;max-height:calc(100dvh - 16px);pointer-events:none;isolation:isolate}
:host([preview][floating]){position:relative;left:auto;top:auto;transform:none;width:min(var(--gamepet-width,224px),100%);pointer-events:auto;z-index:auto}
:host([preview][floating][data-minimized]){width:92px}
:host([preview][floating]) #drag{display:none}
:host([floating]) .pet{padding:5px;border:none;background:transparent;box-shadow:none;border-radius:12px;max-height:calc(100dvh - 16px);overflow-y:auto;scrollbar-width:thin}
:host([floating]) header{justify-content:flex-end;gap:4px}
:host([floating]) header>div:first-child{margin-right:auto;min-width:0;background:var(--bg);border-radius:8px;padding:2px 6px}
:host([floating]) h2{font-size:13px;line-height:1.3}
:host([floating]) .eyebrow{display:none}
:host([floating]) .level{font-size:10px;padding:3px 6px;background:var(--bg)}
:host([floating]) .float-tools{display:flex;gap:4px;pointer-events:auto}
:host([floating]) .float-tools button{width:26px;height:26px;min-height:26px;padding:0;line-height:1;border-radius:8px;background:var(--bg);box-shadow:0 2px 6px #17204222;font-size:16px}
:host([floating]) #drag{cursor:grab;touch-action:none;user-select:none;transform:none}
:host([floating][data-dragging]) #drag{cursor:grabbing}
:host([floating]) .scene{background:transparent;min-height:0;margin:3px 0;padding:0;overflow:visible}
:host([floating]) .art{width:84px;height:84px;filter:drop-shadow(0 3px 3px #13214630)}
:host([floating]) .mood,:host([floating]) .xp{font-size:11px;background:var(--bg);border-radius:8px;padding:1px 5px;margin:0}
:host([floating]) .stats{gap:4px 6px;margin:5px 0;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:5px}
:host([floating]) .stat label{font-size:10px;gap:2px}
:host([floating]) progress{height:5px;margin:2px 0}
:host([floating]) .actions{grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;pointer-events:auto}
:host([floating]) .actions button{background:var(--bg);min-height:30px;padding:3px 0;border-radius:8px}
:host([floating]) .actions button .action-text{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
:host([floating]) .actions button .icon{font-size:17px}
:host([floating]) .note{font-size:10px;margin:4px 0 0;min-height:0;background:var(--bg);border-radius:7px;padding:2px 5px}
:host([floating]) .save{display:none}
:host([floating][data-minimized]){width:92px}
:host([floating][data-minimized]) header>div:first-child,:host([floating][data-minimized]) .level,:host([floating][data-minimized]) .mood,:host([floating][data-minimized]) .xp,:host([floating][data-minimized]) #pet-details{display:none}
:host([floating][data-minimized]) .art{width:72px;height:72px}
:host([preview][floating]:not([data-minimized])) .art,:host([preview]:not([floating])) .art{width:min(180px,100%);height:auto;aspect-ratio:1}
@media(pointer:coarse){button:hover{transform:none}:host([floating][data-minimized]){width:108px}:host([floating]) .float-tools button{width:44px;height:44px;min-height:44px}:host([floating]) .actions{grid-template-columns:repeat(3,minmax(0,1fr))}:host([floating]) .actions button{min-height:44px}}
@media(max-height:350px){:host([floating]) .pet{pointer-events:auto}}

`;
export class GamePet extends HTMLElement {
  private root:ShadowRoot;
  private state!:PetState;
  private key='';
  private rules:Partial<Rules>={};
  private timer?:number;
  private storageAvailable=true;
  private remote?:{load:()=>Promise<PetState>;act:(action:Action)=>Promise<{pet:PetState;accepted:boolean}>};
  private remoteBusy=false;
  /** Attach an authenticated controller before mounting; never write remote state to localStorage. */
  public connectController(controller:{load:()=>Promise<PetState>;act:(action:Action)=>Promise<{pet:PetState;accepted:boolean}>}){
    this.remote=controller;
    if(this.isConnected)void this.refreshRemote();
  }
  private async refreshRemote(){
    if(!this.remote||this.remoteBusy)return;
    this.remoteBusy=true;
    try{const state=restorePet(await this.remote.load());if(state&&this.isConnected){this.state=state;this.note='Compte synchronisé';this.render();}}
    catch{if(this.isConnected){this.note='Synchronisation indisponible';this.render();}}
    finally{this.remoteBusy=false;}
  }
  private async actRemote(a:Action){
    if(!this.remote||this.remoteBusy)return;
    this.remoteBusy=true;
    try{
      const before=level(this.state);const result=await this.remote.act(a);const next=restorePet(result.pet);
      if(!next)throw new Error('Invalid remote state');if(!this.isConnected)return;
      this.state=next;
      if(result.accepted)this.beginAction(a,before);
      this.note=result.accepted?'Action synchronisée':'Action non disponible';this.render();
    }catch{if(this.isConnected){this.note='Synchronisation indisponible';this.render();}}
    finally{this.remoteBusy=false;}
  }

  private note='';
  private transient?:AvatarState;
  private transientAction?:Action;
  private transientTimer?:number;
  private actionEpoch=0;
  private natural?:NaturalPlayer;
  private beginAction(a:Action,before:number){
    if(this.transientTimer!==undefined)window.clearTimeout(this.transientTimer);
    ++this.actionEpoch;this.transientAction=a;
    this.transient=level(this.state)>before?'evolving':a==='play'?'playing':a==='sleep'?undefined:'happy';
    // Guard if an atlas fails to load. Normal completion is timed from the first
    // visible frame of the fully loaded action, not the click/network response.
    if(this.transient)this.finishActionAfter(15_000,this.actionEpoch);
  }
  private finishActionAfter(duration:number,epoch:number){
    if(epoch!==this.actionEpoch||!this.transient)return;
    if(this.transientTimer!==undefined)window.clearTimeout(this.transientTimer);
    this.transientTimer=window.setTimeout(()=>{if(epoch!==this.actionEpoch)return;this.transient=undefined;this.transientAction=undefined;this.render();},duration);
  }
  private reducedMotion(){return window.matchMedia('(prefers-reduced-motion: reduce)').matches&&!(this.preview&&this.hasAttribute('allow-preview-motion'));}
  private avatarSignature='';
  private imageRequest=0;
  public restartPreviewAnimation(){
    if(!this.hasAttribute('preview'))return;
    if(this.root.querySelector<HTMLCanvasElement>('.natural-canvas:not([hidden])')){this.avatarSignature='';this.render();return;}
    const image=this.root.querySelector<HTMLImageElement>('.raster img');
    if(!image||image.hidden)return;
    image.getAnimations().forEach(animation=>{animation.cancel();animation.play();});
  }
  private placement:Placement={...DEFAULT_PLACEMENT};
  private observer?:ResizeObserver;
  private gesture?:{id:number;x:number;y:number;startX:number;startY:number};
  private touchTap?:{id:number;x:number;y:number;button:HTMLButtonElement};
  private lastTouch?:{button:HTMLButtonElement;time:number};
  private tapButton(e:Event){return e.target instanceof Element?e.target.closest<HTMLButtonElement>('#toggle,button[data-action]'):null;}
  private touchStart=(e:PointerEvent)=>{
    if(!this.floating||e.pointerType!=='touch'||!e.isPrimary)return;
    const button=this.tapButton(e);
    if(button&&!button.disabled)this.touchTap={id:e.pointerId,x:e.clientX,y:e.clientY,button};
  };
  private touchEnd=(e:PointerEvent)=>{
    const t=this.touchTap;if(!t||t.id!==e.pointerId)return;
    this.touchTap=undefined;
    if(e.type==='pointercancel'||Math.hypot(e.clientX-t.x,e.clientY-t.y)>12||t.button!==this.tapButton(e)||t.button.disabled)return;
    // Some mobile browsers suppress the compatibility click immediately after a drag.
    // Activate a genuine touch tap once; suppress its later compatibility click only.
    this.lastTouch={button:t.button,time:Date.now()};
    t.button.click();
  };
  private suppressTouchClick=(e:Event)=>{
    const last=this.lastTouch;
    if(last&&e.isTrusted&&e instanceof MouseEvent&&e.detail>0&&this.tapButton(e)===last.button&&Date.now()-last.time<700){
      e.preventDefault();e.stopImmediatePropagation();
    }
  };
  private get floating(){return this.hasAttribute('floating');}
  private get preview(){return this.hasAttribute('preview');}
  private get placementKey(){return this.key+':placement';}
  private viewport(){return {width:document.documentElement.clientWidth,height:window.innerHeight};}
  private box(){return {width:this.offsetWidth,height:this.offsetHeight};}
  private loadPlacement(){
    const fallback={...DEFAULT_PLACEMENT,...initialCorner(this.getAttribute('start-corner')),minimized:this.hasAttribute('start-minimized')};
    if(this.preview){this.placement=fallback;return;}
    try{this.placement=readPlacement(JSON.parse(localStorage.getItem(this.placementKey)||'null'),fallback);}
    catch{this.placement=fallback;}
  }
  private savePlacement(){if(this.preview)return;try{localStorage.setItem(this.placementKey,JSON.stringify(this.placement));}catch{/* memory fallback */}}
  private position=()=>{
    if(!this.floating||this.preview||!this.isConnected)return;
    const pos=toPixels(this.placement,this.viewport(),this.box());
    this.style.transform='translate3d('+pos.x+'px,'+pos.y+'px,0)';
  };
  private moveTo(x:number,y:number){
    this.placement=fromPixels(x,y,this.placement,this.viewport(),this.box());
    this.position();
  }
  private toggle=()=>{
    this.placement.minimized=!this.placement.minimized;
    this.renderPlacement();this.savePlacement();
  };
  private renderPlacement(){
    this.toggleAttribute('data-minimized',this.placement.minimized);
    const toggle=this.root.querySelector<HTMLButtonElement>('#toggle')!;
    const label=this.placement.minimized?'Afficher GamePet':'Réduire GamePet';
    toggle.textContent=this.placement.minimized?'+':'−';
    toggle.setAttribute('aria-label',label);toggle.title=label;
    toggle.setAttribute('aria-expanded',String(!this.placement.minimized));
    this.position();
  }
  private startDrag=(e:PointerEvent)=>{
    if(!this.floating||!e.isPrimary||e.button!==0)return;
    const rect=this.getBoundingClientRect();
    this.gesture={id:e.pointerId,x:e.clientX,y:e.clientY,startX:rect.left,startY:rect.top};
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this.setAttribute('data-dragging','');
  };
  private drag=(e:PointerEvent)=>{
    const g=this.gesture;if(!g||g.id!==e.pointerId)return;
    e.preventDefault();this.moveTo(g.startX+e.clientX-g.x,g.startY+e.clientY-g.y);
  };
  private endDrag=(e:PointerEvent)=>{
    if(this.gesture?.id!==e.pointerId)return;
    this.gesture=undefined;this.removeAttribute('data-dragging');this.savePlacement();
  };
  private keyDrag=(e:KeyboardEvent)=>{
    const delta:Record<string,[number,number]>={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]};
    if(!delta[e.key])return;
    e.preventDefault();const pos=this.getBoundingClientRect();
    this.moveTo(pos.left+delta[e.key][0],pos.top+delta[e.key][1]);this.savePlacement();
  };
  private initFloating(){
    if(!this.floating)return;
    this.loadPlacement();
    if(this.preview){this.placement.minimized=false;this.root.querySelector('#toggle')!.addEventListener('click',this.toggle);this.renderPlacement();return;}
    const drag=this.root.querySelector<HTMLButtonElement>('#drag')!;
    drag.addEventListener('pointerdown',this.startDrag);drag.addEventListener('pointermove',this.drag);
    for(const ev of ['pointerup','pointercancel','lostpointercapture'] as const)drag.addEventListener(ev,this.endDrag);
    drag.addEventListener('keydown',this.keyDrag);
    this.root.querySelector('#toggle')!.addEventListener('click',this.toggle);
    window.addEventListener('resize',this.position);
    this.observer=new ResizeObserver(this.position);this.observer.observe(this);
    this.renderPlacement();
  }
  constructor(){super();this.root=this.attachShadow({mode:'open'});}
  connectedCallback(){
    if(this.timer!==undefined)return;
    const site=(this.getAttribute('site-id')||'default').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,64)||'default';
    this.key='gamepet:v1:'+site;
    try{const r=JSON.parse(this.getAttribute('rules')||'{}');this.rules=r&&typeof r==='object'?r:{};}catch{this.rules={};}
    const accent=this.getAttribute('accent');
    if(accent&&/^#[a-fA-F0-9]{6}$/.test(accent)){this.style.setProperty('--accent',accent);this.style.setProperty('--bar',accent);}
    const width=this.getAttribute('widget-width'),z=this.getAttribute('z-index');
    if(width&&/^\d+$/.test(width))this.style.setProperty('--gamepet-width',Math.min(360,Math.max(180,Number(width)))+'px');
    if(z&&/^\d+$/.test(z))this.style.setProperty('--gamepet-z-index',String(Math.min(100000,Math.max(1,Number(z)))));
    this.state=this.read()||createPet(this.getAttribute('pet-name')||'Pixel');
    this.state=advance(this.state,Date.now(),this.rules);this.write();
    this.root.innerHTML=`<style>${sheet}</style><section class="pet" aria-label="Compagnon virtuel"><header><div><div class="eyebrow">GamePet · Compagnon</div><h2 id="name"></h2></div><div class="level" id="level"></div><div class="float-tools"><button type="button" id="drag" aria-label="Déplacer GamePet avec la souris, le doigt ou les flèches" title="Déplacer">⠿</button><button type="button" id="toggle" aria-controls="pet-details" aria-expanded="true" aria-label="Réduire GamePet" title="Réduire GamePet">−</button></div></header><div class="scene"><div class="art"><div class="fallback"></div><div class="raster" hidden><img hidden alt="Avatar du compagnon" referrerpolicy="no-referrer" /><canvas class="natural-canvas" hidden width="256" height="256" role="img" aria-label="Avatar du compagnon"></canvas></div><div class="wearable-layer" aria-hidden="true"><canvas class="wearable-contact-shadow" width="256" height="256" hidden></canvas><canvas class="wearable-neck-wrap" width="256" height="256" hidden></canvas><div class="wearable-part" data-wearable-slot="neck" hidden></div><div class="wearable-part" data-wearable-slot="head" hidden></div></div><div class="action-prop" role="img" hidden></div><span class="state-badge" hidden aria-hidden="true"></span></div><div class="mood"></div><div class="xp"></div></div><div id="pet-details"><div class="stats">${STAT_KEYS.map(k=>`<div class="stat" data-stat="${k}"><label for="stat-${k}"><span>${labels[k][1]} ${labels[k][0]}</span><b></b></label><progress id="stat-${k}" max="100" value="0" aria-label="${labels[k][0]}"></progress></div>`).join('')}</div><div class="actions">${actions.map(([a,l,i])=>`<button type="button" data-action="${a}" title="${l}" aria-label="${l}"><span class="icon" aria-hidden="true">${i}</span><span class="action-text">${l}</span></button>`).join('')}</div><p class="note" role="status" aria-live="polite"></p><p class="save"></p></div></section>`;
    this.toggleAttribute('data-motion-paused',document.hidden);
    this.root.addEventListener('click',this.suppressTouchClick,true);
    this.root.addEventListener('click',this.onClick);
    this.root.addEventListener('pointerdown',this.touchStart as EventListener);
    this.root.addEventListener('pointerup',this.touchEnd as EventListener);
    this.root.addEventListener('pointercancel',this.touchEnd as EventListener);
    window.addEventListener('storage',this.onStorage);
    document.addEventListener('visibilitychange',this.onVisibility);
    this.avatarSignature='';
    try{this.natural=new NaturalPlayer(this.root.querySelector<HTMLCanvasElement>('.natural-canvas')!,()=>this.reducedMotion(),this.root.querySelector<HTMLElement>('.action-prop')!,this.root.querySelector<HTMLElement>('.wearable-layer')!);this.natural.setOutfit(parseOutfit(this.getAttribute('avatar-outfit')));}catch{this.natural=undefined;}
    this.render();
    this.initFloating();
    this.timer=window.setInterval(()=>{if(!document.hidden)this.refresh();},60_000);if(this.remote)void this.refreshRemote();
  }
  static get observedAttributes(){return ['avatar-url','avatar-pack','avatar-style','avatar-states','preview-mood','allow-preview-motion','animation-quality','avatar-outfit'];}
  attributeChangedCallback(name:string){if(name==='avatar-outfit'){this.natural?.setOutfit(parseOutfit(this.getAttribute('avatar-outfit')));return;}if(name==='allow-preview-motion'&&!this.root.querySelector<HTMLCanvasElement>('.natural-canvas:not([hidden])'))return;if(this.isConnected&&this.root.querySelector('img')){this.avatarSignature='';this.render();}}
  disconnectedCallback(){
    if(this.timer!==undefined)window.clearInterval(this.timer);
    if(this.transientTimer!==undefined)window.clearTimeout(this.transientTimer);this.transient=undefined;this.transientAction=undefined;this.transientTimer=undefined;this.imageRequest++;this.natural?.stop();this.natural=undefined;
    this.observer?.disconnect();this.observer=undefined;window.removeEventListener('resize',this.position);this.gesture=undefined;this.removeAttribute('data-dragging');
    this.timer=undefined;this.root.removeEventListener('click',this.onClick);
    this.root.removeEventListener('click',this.suppressTouchClick,true);
    this.root.removeEventListener('pointerdown',this.touchStart as EventListener);
    this.root.removeEventListener('pointerup',this.touchEnd as EventListener);
    this.root.removeEventListener('pointercancel',this.touchEnd as EventListener);
    this.touchTap=undefined;this.lastTouch=undefined;
    window.removeEventListener('storage',this.onStorage);document.removeEventListener('visibilitychange',this.onVisibility);
  }
  private read():PetState|null{if(this.preview||this.remote)return null;try{const v=localStorage.getItem(this.key);return v?restorePet(JSON.parse(v)):null;}catch{this.storageAvailable=false;return null;}}
  private write(){if(this.preview||this.remote)return;try{localStorage.setItem(this.key,JSON.stringify(this.state));}catch{this.storageAvailable=false;}}
  private refresh(){if(this.remote){void this.refreshRemote();return;}const stored=this.read();if(stored&&stored.updatedAt>=this.state.updatedAt)this.state=stored;this.state=advance(this.state,Date.now(),this.rules);this.write();this.render();}
  private onVisibility=()=>{this.toggleAttribute('data-motion-paused',document.hidden);if(!document.hidden)this.refresh();};
  private onStorage=(e:StorageEvent)=>{if(e.key===this.key){const s=this.read();if(s&&s.updatedAt>=this.state.updatedAt){this.state=s;this.render();}}};
  private onClick=(e:Event)=>{
    const target=e.target instanceof Element?e.target.closest<HTMLButtonElement>('button[data-action]'):null;
    if(!target||target.disabled)return;
    const a=target.dataset.action as Action;if(!actions.some(([x])=>x===a))return;if(this.remote){void this.actRemote(a);return;}
    const stored=this.read();if(stored&&stored.updatedAt>=this.state.updatedAt)this.state=stored;
    const beforeLevel=level(this.state);
    const r=interact(this.state,a,Date.now(),this.rules);
    this.state=r.pet;
    if(r.accepted)this.beginAction(a,beforeLevel);
    this.note=r.accepted?(a==='sleep'?'Bonne nuit !':a==='wake'?'Bonjour !':a==='wash'?'Une petite toilette !':'Bien joué !'):feedback[r.reason!];
    this.write();this.render();
  };
  private get isWashing(){return (this.preview&&this.getAttribute('preview-mood')==='washing')||!!(this.transient&&this.transientAction==='wash');}
  private get visualState():AvatarState{
    const preview=this.getAttribute('preview-mood');
    if(this.preview&&(preview==='feeding'||preview==='washing'))return 'happy';
    if(this.preview&&preview==='breathing')return 'sleeping';
    return isAvatarState(preview)?preview:resolveAvatarState(mood(this.state),this.transient);
  }
  private applyAvatar(state:AvatarState,forceLegacy=false){
    const img=this.root.querySelector('img')!,fallback=this.root.querySelector<HTMLElement>('.fallback')!;
    const pack=normalizePack(this.getAttribute('avatar-pack'));
    const style=normalizeStyle(this.getAttribute('avatar-style'));
    const art=avatarArtUrl(style,pack);
    const atlas=avatarPoseUrl(style,pack);
    const previewFeed=this.preview&&this.getAttribute('preview-mood')==='feeding';
    const washing=this.isWashing;
    const restOnly=this.preview&&this.getAttribute('preview-mood')==='breathing';
    const motion=foxMotion(pack,style,state,!!this.transient,this.hasAttribute('preview-mood'),previewFeed?'feed':this.transient?this.transientAction:undefined);
    const idleArt=motion==='idle'?avatarIdleUrl(style,pack):null;
    const actionArt=isFoxActionMotion(motion)?avatarActionUrl(motion):null;
    const home=homeMotion(pack,style,state,!!this.transient,this.hasAttribute('preview-mood'),previewFeed?'feed':this.transient?this.transientAction:undefined);
    const homeArt=home?avatarHomeUrl(pack,home,style):null;
    const smoothHome=this.getAttribute('animation-quality')==='original'?null:smoothUrl(homeArt);
    const smoothIdle=this.getAttribute('animation-quality')==='original'?null:smoothUrl(idleArt);
    const smoothAction=this.getAttribute('animation-quality')==='original'?null:smoothUrl(actionArt);
    const scene=this.root.querySelector<HTMLElement>('.scene')!;
    const raster=this.root.querySelector<HTMLElement>('.raster')!;
    const badge=this.root.querySelector<HTMLElement>('.state-badge')!;
    let raw:unknown={};try{raw=JSON.parse(this.getAttribute('avatar-states')||'{}');}catch{/* fallback */}
    const candidates=avatarCandidates(normalizeImages(raw,document.baseURI),state,safeImage(this.getAttribute('avatar-url'),document.baseURI));
    const canvas=this.root.querySelector<HTMLCanvasElement>('.natural-canvas')!;
    const naturalMotion:NaturalMotion|null=washing?'washing':home??(motion==='play'?'playing':motion==='breathing'?'sleeping':motion);
    // The historical comparison is available only in the preview studio.
    // Normal gameplay always uses full, intact illustrated frames.
    const comparison=this.preview&&['original','smooth'].includes(this.getAttribute('animation-quality')||'');
    const useNatural=!forceLegacy&&!comparison&&candidates.length===0&&!!naturalMotion&&!!this.natural;
    const epoch=this.actionEpoch;
    if(useNatural&&naturalMotion){
      const signature=JSON.stringify(['natural',pack,style,naturalMotion,this.transient?epoch:0,this.reducedMotion(),restOnly]);
      if(signature===this.avatarSignature)return;
      this.avatarSignature=signature;const request=++this.imageRequest;
      if(raster.hidden){fallback.innerHTML=avatarSvg(pack,state);fallback.hidden=false;}
      // Leave the previous fully drawn image visible during all asynchronous loads.
      void this.natural!.play(pack,style,naturalMotion,()=>{
       if(request!==this.imageRequest)return;
       canvas.hidden=false;img.hidden=true;raster.hidden=false;fallback.hidden=true;badge.hidden=true;
       raster.style.removeProperty('--pose-posture');scene.dataset.microMotion='natural';
      },()=>{
       if(request!==this.imageRequest)return;
       this.avatarSignature='';this.applyAvatar(state,true);
      },duration=>{if(request===this.imageRequest)this.finishActionAfter(duration+40,epoch);},restOnly,!!this.transient&&this.transientAction==='play');
      return;
    }
    this.natural?.stop();canvas.hidden=true;
    for(const src of comparison&&!forceLegacy?[smoothIdle,smoothAction,smoothHome]:[])if(src&&!candidates.includes(src))candidates.push(src);
    if(idleArt&&!candidates.includes(idleArt))candidates.push(idleArt);
    if(actionArt&&!candidates.includes(actionArt))candidates.push(actionArt);
    if(homeArt&&!candidates.includes(homeArt))candidates.push(homeArt);
    if(atlas&&!candidates.includes(atlas))candidates.push(atlas);
    if(art&&!candidates.includes(art))candidates.push(art);
    const signature=JSON.stringify([pack,style,state,motion,home,candidates,this.transient?epoch:0]);
    if(signature===this.avatarSignature)return;
    this.avatarSignature=signature;
    if(this.transient)this.finishActionAfter(2500,epoch);
    const request=++this.imageRequest;
    // The fallback SVG is generated exclusively from our own constant shapes, not from user markup.
    fallback.innerHTML=avatarSvg(pack,state);
    fallback.hidden=false;img.hidden=true;raster.hidden=true;badge.hidden=true;delete scene.dataset.microMotion;raster.style.removeProperty('--pose-posture');img.classList.remove('fox-idle-atlas','fox-action-atlas','home-animation-atlas','pose-atlas','smooth-atlas');delete img.dataset.foxAction;delete img.dataset.homeMotion;
    const tryNext=(index:number)=>{
      if(request!==this.imageRequest)return;
      if(index>=candidates.length){img.onload=null;img.onerror=null;img.removeAttribute('src');return;}
      const show=()=>{if(request===this.imageRequest){
        const isAtlas=candidates[index]===atlas;
        const isIdle=candidates[index]===idleArt||candidates[index]===smoothIdle;
        const isAction=!!actionArt&&(candidates[index]===actionArt||candidates[index]===smoothAction);
        const isHome=!!homeArt&&(candidates[index]===homeArt||candidates[index]===smoothHome);
        img.classList.toggle('smooth-atlas',[smoothHome,smoothIdle,smoothAction].includes(candidates[index]));
        img.classList.toggle('pose-atlas',isAtlas);
        img.classList.toggle('fox-idle-atlas',isIdle);
        img.classList.toggle('fox-action-atlas',isAction);
        img.classList.toggle('home-animation-atlas',isHome);
        if(isHome&&home)img.dataset.homeMotion=home;else delete img.dataset.homeMotion;
        if(isAction&&isFoxActionMotion(motion))img.dataset.foxAction=motion;else delete img.dataset.foxAction;
        if(isIdle)scene.dataset.microMotion='idle';
        else if(isAction||isHome)scene.dataset.microMotion='action';
        else delete scene.dataset.microMotion;
        const pos=atlasPosition(state,pack);if(isAtlas){img.style.setProperty('--pose-left',pos.left);img.style.setProperty('--pose-top',pos.top);img.style.setProperty('--pose-height',`${pos.rows*100}%`);raster.style.setProperty('--pose-posture',pos.posture);}
        img.hidden=false;raster.hidden=false;fallback.hidden=true;
        badge.textContent=isAtlas?pos.badge:STATE_BADGES[state];badge.hidden=!(isAtlas&&pos.badge||candidates[index]===art&&STATE_BADGES[state]);
      }};
      if(img.src===candidates[index]&&img.complete&&img.naturalWidth>0){show();return;}
      img.onload=show;
      img.onerror=()=>tryNext(index+1);
      img.src=candidates[index];
    };
    tryNext(0);
  }
  private render(){
    this.root.querySelector('#name')!.textContent=this.state.name;
    this.root.querySelector('#level')!.textContent='Niv. '+level(this.state);
    const visual=this.visualState;
    this.root.querySelector<HTMLElement>('.scene')!.dataset.mood=visual;
    this.root.querySelector('.mood')!.textContent=this.isWashing?'Je fais ma toilette !':moods[visual];
    this.applyAvatar(visual);
    this.root.querySelector('.xp')!.textContent=(this.state.xp%100)+' / 100 XP';
    for(const k of STAT_KEYS){const row=this.root.querySelector<HTMLElement>('[data-stat="'+k+'"]')!;const n=Math.round(this.state.stats[k]);const max=this.state.maxStats?.[k];row.querySelector('b')!.textContent=max&&max!==100?Math.round(this.state.stats[k]*max/100)+'/'+max:n+'%';row.querySelector('progress')!.value=n;row.dataset.low=String(n<30);}
    for(const b of this.root.querySelectorAll<HTMLButtonElement>('button[data-action]')){
      const a=b.dataset.action;
      if(a==='feed'||a==='play'){const item=speciesProps(normalizePack(this.getAttribute('avatar-pack')))[a==='feed'?0:1];const verb=a==='feed'?'Nourrir':'Jouer';b.title=verb+' : '+item.label;b.setAttribute('aria-label',verb);const style=normalizeStyle(this.getAttribute('avatar-style'));const iconKey=style+'/'+item.label;if(b.dataset.iconKey!==iconKey){b.querySelector('.icon')!.innerHTML=propSvg(item,style);b.dataset.iconKey=iconKey;}}
      b.hidden=a==='wake'?!this.state.sleeping:a==='sleep'&&this.state.sleeping;
      b.disabled=this.state.sleeping&&a!=='wake';
    }
    this.root.querySelector('.note')!.textContent=this.note||'Prends soin de ton petit compagnon.';
    this.root.querySelector('.save')!.textContent=this.remote?'Compte synchronisé':this.preview?'Aperçu · aucune progression enregistrée':this.storageAvailable?'Sauvegarde locale · pas de compte':'Sauvegarde indisponible sur ce navigateur';
  }
}
if(!customElements.get('game-pet'))customElements.define('game-pet',GamePet);

/** Instantiate once, in the global layout; returns null when disabled. */
export function mountGamePet(input:unknown,parent:HTMLElement=document.body,preview=false):GamePet|null {
 const config=normalizeConfig(input);
 if(!config.enabled&&!preview)return null;
 const element=document.createElement('game-pet') as GamePet;
 const attrs=configAttributes(config);
 for(const [name,value] of Object.entries(attrs))element.setAttribute(name,value);
 if(preview)element.setAttribute('preview','');
 parent.append(element);
 return element;
}
/** Load a versioned configuration file. No account or network is needed for the pet itself. */
export async function mountGamePetFromFile(url:string,parent:HTMLElement=document.body):Promise<GamePet|null>{
 const parsed=new URL(url,document.baseURI);
 if(parsed.origin!==location.origin)throw new Error('Le fichier de configuration doit être hébergé sur le même domaine.');
 const response=await fetch(parsed,{credentials:'same-origin'});
 if(!response.ok)throw new Error('Configuration GamePet indisponible.');
 return mountGamePet(parseConfig(await response.text()),parent);
}
