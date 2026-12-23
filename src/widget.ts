import {advance,createPet,interact,level,mood,restorePet,STAT_KEYS,type Action,type PetState,type Stat,type Rules} from './engine.ts';

const labels:Record<Stat,[string,string]>={satiety:['Satiété','🍎'],happiness:['Bonheur','⭐'],energy:['Énergie','⚡'],cleanliness:['Propreté','💧'],health:['Santé','❤️'],affection:['Affection','💜']};
const actions:[Action,string,string][]=[['feed','Nourrir','🍎'],['play','Jouer','🎲'],['wash','Laver','💧'],['sleep','Dormir','🌙'],['wake','Réveiller','☀️'],['pet','Câliner','💜'],['heal','Soigner','🩹']];
const moods={happy:'Heureux !',idle:'Tout va bien',hungry:'Un petit creux…',sleeping:'Chut, je dors',dirty:'Un bain ?',sick:'Je ne me sens pas bien',tired:'Un peu fatigué'};
const feedback={sleeping:'Il faut le réveiller avant.',cooldown:'Attends quelques secondes avant de recommencer.','not-needed':'Pas besoin pour le moment !','low-energy':'Il est trop fatigué pour jouer.'};
const sheet = `
:host{display:block;color-scheme:light dark;font:500 14px/1.45 system-ui,sans-serif;--accent:#656cff;--bg:#fcfcff;--panel:#f0f3ff;--ink:#1a2038;--muted:#525b73;--line:#dce1f0;--bar:#525be0;--track:#dfe3f0;color:var(--ink);max-width:390px}
:host([theme="dark"]){--bg:#13192a;--panel:#202b46;--ink:#f4f6ff;--muted:#b9c9e8;--line:#35415d;--bar:#879dff;--track:#394766}
@media(prefers-color-scheme:dark){:host(:not([theme="light"])){--bg:#13192a;--panel:#202b46;--ink:#f4f6ff;--muted:#b9c9e8;--line:#35415d;--bar:#879dff;--track:#394766}}
*{box-sizing:border-box} .pet{border:1px solid var(--line);background:var(--bg);border-radius:25px;padding:17px;box-shadow:0 12px 30px #152b5020}
header{display:flex;align-items:center;justify-content:space-between;gap:8px} h2{font-size:20px;margin:0;overflow-wrap:anywhere} .eyebrow{font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:var(--muted);font-weight:800}.level{background:var(--panel);border-radius:999px;padding:7px 10px;white-space:nowrap;font-weight:800}
.scene{position:relative;display:grid;place-items:center;min-height:180px;background:radial-gradient(ellipse at 50% 70%,#7cc4ff33,transparent 70%),var(--panel);border-radius:19px;margin:13px 0 10px;overflow:hidden;padding:15px 8px 8px}
.art{width:136px;height:136px;display:grid;place-items:center;animation:bob 3s ease-in-out infinite}.art svg,.art img{width:100%;height:100%;object-fit:contain}.art img[hidden],.art svg[hidden]{display:none}
.scene[data-mood=sleeping] .art{animation:none;transform:rotate(-8deg) translateY(6px)}.scene[data-mood=sleeping] .eye{opacity:0}.scene[data-mood=sleeping] .closed{opacity:1}.closed{opacity:0}.scene[data-mood=hungry] .mouth,.scene[data-mood=sick] .mouth{transform:rotate(180deg);transform-origin:70px 82px}
@keyframes bob{50%{transform:translateY(-5px)}}@media(prefers-reduced-motion:reduce){.art{animation:none}}
.mood{font-weight:750;margin:4px 0 2px;color:var(--ink)}.stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;margin:14px 0}
.stat{min-width:0}.stat label{display:flex;justify-content:space-between;gap:4px;font-size:12px}.stat b{font-variant-numeric:tabular-nums}progress{display:block;width:100%;height:8px;margin:4px 0;border:0;border-radius:20px;overflow:hidden;appearance:none;background:var(--track)}progress::-webkit-progress-bar{background:var(--track)}progress::-webkit-progress-value{background:var(--bar);border-radius:20px}progress::-moz-progress-bar{background:var(--bar);border-radius:20px}.stat[data-low=true] progress::-webkit-progress-value{background:#e77667}.stat[data-low=true] progress::-moz-progress-bar{background:#e77667}
.actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}button{font:inherit;min-height:44px;background:var(--panel);border:1px solid var(--line);border-radius:12px;color:var(--ink);cursor:pointer;padding:7px 3px;font-weight:700;font-size:12px;transition:box-shadow .15s,transform .15s}button:hover{box-shadow:0 3px 8px #545ed633;transform:translateY(-1px)}button:focus-visible{outline:3px solid var(--accent);outline-offset:3px}button:disabled{opacity:.45;cursor:default;transform:none}button[hidden]{display:none}button span{font-size:18px;display:block}
.note{font-size:12px;color:var(--muted);margin:10px 0 0;min-height:34px}.save{font-size:11px;color:var(--muted);margin:0}.xp{font-size:11px;color:var(--muted)}
@media(max-width:300px){.actions{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
const mascot=`<svg viewBox="0 0 140 140" aria-hidden="true"><defs><linearGradient id="fur" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#90d5ff"/><stop offset="1" stop-color="#7b6cf6"/></linearGradient></defs><ellipse cx="70" cy="127" rx="43" ry="7" fill="#303c70" opacity=".14"/><path d="M37 54Q19 27 33 14Q46 12 53 43M88 43Q98 8 111 19Q123 38 103 58" fill="url(#fur)" stroke="#384571" stroke-width="3"/><path d="M41 43Q23 19 70 21Q118 20 113 68Q134 95 106 120Q70 139 33 119Q7 96 24 68Z" fill="url(#fur)" stroke="#384571" stroke-width="3"/><ellipse cx="70" cy="102" rx="33" ry="20" fill="#e1efff" opacity=".8"/><ellipse cx="48" cy="70" rx="8" ry="12" fill="#25304b" class="eye"/><ellipse cx="92" cy="70" rx="8" ry="12" fill="#25304b" class="eye"/><circle cx="50" cy="66" r="3" fill="white" class="eye"/><circle cx="94" cy="66" r="3" fill="white" class="eye"/><path class="closed" d="M41 70q7 6 14 0m30 0q7 6 14 0" fill="none" stroke="#25304b" stroke-width="3" stroke-linecap="round"/><ellipse cx="33" cy="86" rx="8" ry="4" fill="#ffcce1"/><ellipse cx="107" cy="86" rx="8" ry="4" fill="#ffcce1"/><path d="M63 81q7 9 14 0" class="mouth" fill="none" stroke="#25304b" stroke-linecap="round" stroke-width="3"/><path d="M70 94l3 5 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#ffca55"/></svg>`;
function safeAvatar(value:string|null):string|null{
  if(!value)return null;
  try{const u=new URL(value,document.baseURI);return ['http:','https:'].includes(u.protocol)?u.href:null;}catch{return null;}
}
export class GamePet extends HTMLElement {
  private root:ShadowRoot;
  private state!:PetState;
  private key='';
  private rules:Partial<Rules>={};
  private timer?:number;
  private storageAvailable=true;
  private note='';
  constructor(){super();this.root=this.attachShadow({mode:'open'});}
  connectedCallback(){
    if(this.timer!==undefined)return;
    const site=(this.getAttribute('site-id')||'default').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,64)||'default';
    this.key='gamepet:v1:'+site;
    try{const r=JSON.parse(this.getAttribute('rules')||'{}');this.rules=r&&typeof r==='object'?r:{};}catch{this.rules={};}
    const accent=this.getAttribute('accent');
    if(accent&&/^#[a-fA-F0-9]{6}$/.test(accent)) this.style.setProperty('--accent',accent);
    this.state=this.read()||createPet(this.getAttribute('pet-name')||'Pixel');
    this.state=advance(this.state,Date.now(),this.rules);this.write();
    this.root.innerHTML=`<style>${sheet}</style><section class="pet" aria-label="Compagnon virtuel"><header><div><div class="eyebrow">GamePet · Compagnon</div><h2 id="name"></h2></div><div class="level" id="level"></div></header><div class="scene"><div class="art">${mascot}<img hidden alt="Avatar du compagnon" referrerpolicy="no-referrer" /></div><div class="mood"></div><div class="xp"></div></div><div class="stats">${STAT_KEYS.map(k=>`<div class="stat" data-stat="${k}"><label for="stat-${k}"><span>${labels[k][1]} ${labels[k][0]}</span><b></b></label><progress id="stat-${k}" max="100" value="0" aria-label="${labels[k][0]}"></progress></div>`).join('')}</div><div class="actions">${actions.map(([a,l,i])=>`<button type="button" data-action="${a}"><span aria-hidden="true">${i}</span>${l}</button>`).join('')}</div><p class="note" role="status" aria-live="polite"></p><p class="save"></p></section>`;
    this.root.addEventListener('click',this.onClick);
    window.addEventListener('storage',this.onStorage);
    document.addEventListener('visibilitychange',this.onVisibility);
    this.applyAvatar();
    this.render();
    this.timer=window.setInterval(()=>{if(!document.hidden)this.refresh();},60_000);
  }
  static get observedAttributes(){return ['avatar-url'];}
  attributeChangedCallback(){if(this.isConnected&&this.root.querySelector('img'))this.applyAvatar();}
  disconnectedCallback(){
    if(this.timer!==undefined)window.clearInterval(this.timer);
    this.timer=undefined;this.root.removeEventListener('click',this.onClick);
    window.removeEventListener('storage',this.onStorage);document.removeEventListener('visibilitychange',this.onVisibility);
  }
  private read():PetState|null{try{const v=localStorage.getItem(this.key);return v?restorePet(JSON.parse(v)):null;}catch{this.storageAvailable=false;return null;}}
  private write(){try{localStorage.setItem(this.key,JSON.stringify(this.state));}catch{this.storageAvailable=false;}}
  private refresh(){const stored=this.read();if(stored&&stored.updatedAt>=this.state.updatedAt)this.state=stored;this.state=advance(this.state,Date.now(),this.rules);this.write();this.render();}
  private onVisibility=()=>{if(!document.hidden)this.refresh();};
  private onStorage=(e:StorageEvent)=>{if(e.key===this.key){const s=this.read();if(s&&s.updatedAt>=this.state.updatedAt){this.state=s;this.render();}}};
  private onClick=(e:Event)=>{
    const target=e.target instanceof Element?e.target.closest<HTMLButtonElement>('button[data-action]'):null;
    if(!target||target.disabled)return;
    const a=target.dataset.action as Action;if(!actions.some(([x])=>x===a))return;
    const stored=this.read();if(stored&&stored.updatedAt>=this.state.updatedAt)this.state=stored;
    const r=interact(this.state,a,Date.now(),this.rules);
    this.state=r.pet;this.note=r.accepted?(a==='sleep'?'Bonne nuit !':a==='wake'?'Bonjour !':'Bien joué !'):feedback[r.reason!];
    this.write();this.render();
  };
  private applyAvatar(){
    const img=this.root.querySelector('img')!,svg=this.root.querySelector('svg')!;
    const showDefault=()=>{img.hidden=true;svg.removeAttribute('hidden');};
    const url=safeAvatar(this.getAttribute('avatar-url'));
    if(!url){img.removeAttribute('src');showDefault();return;}
    img.onload=()=>{img.hidden=false;svg.setAttribute('hidden','');};img.onerror=showDefault;showDefault();img.src=url;
  }
  private render(){
    this.root.querySelector('#name')!.textContent=this.state.name;
    this.root.querySelector('#level')!.textContent='Niv. '+level(this.state);
    this.root.querySelector<HTMLElement>('.scene')!.dataset.mood=mood(this.state);
    this.root.querySelector('.mood')!.textContent=moods[mood(this.state)];
    this.root.querySelector('.xp')!.textContent=(this.state.xp%100)+' / 100 XP';
    for(const k of STAT_KEYS){const row=this.root.querySelector<HTMLElement>('[data-stat="'+k+'"]')!;const n=Math.round(this.state.stats[k]);row.querySelector('b')!.textContent=n+'%';row.querySelector('progress')!.value=n;row.dataset.low=String(n<30);}
    for(const b of this.root.querySelectorAll<HTMLButtonElement>('button[data-action]')){
      const a=b.dataset.action;b.hidden=a==='wake'?!this.state.sleeping:a==='sleep'&&this.state.sleeping;
      b.disabled=this.state.sleeping&&a!=='wake';
    }
    this.root.querySelector('.note')!.textContent=this.note||'Prends soin de ton petit compagnon.';
    this.root.querySelector('.save')!.textContent=this.storageAvailable?'Sauvegarde locale · pas de compte':'Sauvegarde indisponible sur ce navigateur';
  }
}
if(!customElements.get('game-pet'))customElements.define('game-pet',GamePet);
