import {EXTRA_SHAPES} from './extra-avatar-shapes.ts';
import {BESTIARY_SHAPES} from './bestiary-shapes.ts';
import type {Mood} from './engine.ts';

export const AVATAR_STATES=['idle','happy','hungry','sleeping','playing','dirty','sick','tired','evolving'] as const;
export type AvatarState=typeof AVATAR_STATES[number];
export type AvatarImages=Partial<Record<AvatarState,string>>;
export const PACKS=[
 {id:'pixel',name:'Pixel',description:'Petite créature étoilée',accent:'#6579ff'},
 {id:'fox',name:'Renard',description:'Explorateur des forêts',accent:'#e77b43'},
 {id:'raccoon',name:'Raton laveur',description:'Petit aventurier malicieux',accent:'#607d9c'},
 {id:'flask-blue',name:'Fiole bleue',description:'Créature de laboratoire',accent:'#2378d5'},
 {id:'flask-purple',name:'Fiole pourpre',description:'Créature de laboratoire',accent:'#b15ce2'},
 {id:'dragon',name:'Dragon',description:'Familier fantastique',accent:'#248d82'},
 {id:'capybara',name:'Capybara',description:'Compagnon zen au bord de l’eau',accent:'#b37a48'},
 {id:'cat',name:'Chat',description:'Petit félin curieux',accent:'#e8a34f'},
 {id:'dog',name:'Chien',description:'Fidèle compagnon joueur',accent:'#bf8849'},
 {id:'horse',name:'Cheval',description:'Poulain des grands espaces',accent:'#b87e58'},
 {id:'tortoise',name:'Tortue',description:'Exploratrice tranquille',accent:'#69994c'},
 {id:'shark',name:'Requin',description:'Petit nageur des océans',accent:'#6797b7'},
 {id:'velociraptor',name:'Vélociraptor',description:'Aventurier préhistorique',accent:'#6bab63'},
 {id:'unicorn',name:'Licorne',description:'Compagne enchantée',accent:'#b28cdb'},
 {id:'parrot',name:'Perroquet',description:'Oiseau tropical coloré',accent:'#ec6655'},
 {id:'mouse',name:'Souris',description:'Petite exploratrice aux grandes oreilles',accent:'#9aa4b6'},
 {id:'hamster',name:'Hamster',description:'Boule de poils aux joues rondes',accent:'#dca35f'},
 {id:'rat',name:'Rat',description:'Compagnon curieux et malin',accent:'#8291a3'},
 {id:'lemming',name:'Lemming',description:'Petit rongeur de la toundra',accent:'#a67f54'},
 {id:'pig',name:'Cochon',description:'Petit porcelet tout rose',accent:'#f2a4b7'},
 {id:'boar',name:'Sanglier',description:'Aventurier des sous-bois',accent:'#9e7454'},
 {id:'peacock',name:'Paon',description:'Oiseau haut en couleur',accent:'#297fbb'},
 {id:'snowy-owl',name:'Harfang des neiges',description:'Veilleur blanc des terres arctiques',accent:'#89abc9'},
 {id:'ermine',name:'Hermine',description:'Petite aventurière au pelage hivernal',accent:'#a6bacf'},
 {id:'owl',name:'Chouette',description:'Veilleuse de la nuit',accent:'#b58d64'},
 {id:'eagle',name:'Aigle',description:'Maître des grands espaces',accent:'#976c45'},
 {id:'bear',name:'Ours',description:'Ourson des montagnes',accent:'#a57854'},
 {id:'lion',name:'Lion',description:'Petit roi de la savane',accent:'#e3ad52'},
 {id:'meerkat',name:'Suricate',description:'Petite sentinelle curieuse du désert',accent:'#c99459'},
 {id:'panda',name:'Panda géant',description:'Doux amateur de bambou',accent:'#708c7c'},
 {id:'red-panda',name:'Panda roux',description:'Petit grimpeur des forêts de bambous',accent:'#d87a43'},
 {id:'panther',name:'Panthère',description:'Félin aux reflets sombres',accent:'#626575'},
 {id:'giraffe',name:'Girafe',description:'Curieuse au long cou',accent:'#e0b56d'},
 {id:'gorilla',name:'Gorille',description:'Gentil géant des forêts',accent:'#77727e'},
 {id:'python',name:'Python',description:'Serpent aux écailles dorées',accent:'#c6a463'},
 {id:'alligator',name:'Alligator',description:'Explorateur des marécages',accent:'#78aa64'},
 {id:'axolotl',name:'Axolotl',description:'Petit amphibien souriant',accent:'#efa4bd'},
 {id:'tardigrade',name:'Tardigrade',description:'Minuscule ourson des eaux',accent:'#c3a481'},
 {id:'stegosaurus',name:'Stégosaure',description:'Dinosaure aux plaques dorsales',accent:'#87b56a'},
 {id:'trex',name:'T-Rex',description:'Petit tyrannosaure espiègle',accent:'#9ab568'},
 {id:'diplodocus',name:'Diplodocus',description:'Géant au long cou',accent:'#6ca9a8'},
 {id:'ankylosaurus',name:'Ankylosaure',description:'Dinosaure à la carapace solide',accent:'#a39a6f'},
 {id:'snail',name:'Escargot',description:'Compagnon tranquille à coquille',accent:'#b49a63'},
 {id:'ant',name:'Fourmi',description:'Petite travailleuse courageuse',accent:'#c27f5c'},
 {id:'butterfly',name:'Papillon',description:'Ailes colorées et légères',accent:'#eda64e'},
 {id:'ladybug',name:'Coccinelle',description:'Petit porte-bonheur à pois',accent:'#e67569'},
 {id:'spider',name:'Araignée',description:'Petite sauteuse aux huit pattes',accent:'#8b8298'},
] as const;
export type PackId=typeof PACKS[number]['id'];
// Display families, independent of style and stored pack IDs.
export const PACK_CATEGORIES=[
 {id:'home',name:'Animaux de la maison',packs:['cat', 'dog', 'hamster', 'mouse', 'rat']},
 {id:'farm',name:'Animaux de la ferme',packs:['horse', 'pig']},
 {id:'wild',name:'Animaux sauvages',packs:['bear', 'boar', 'capybara', 'ermine', 'fox', 'giraffe', 'gorilla', 'lemming', 'lion', 'meerkat', 'panda', 'panther', 'raccoon', 'red-panda']},
 {id:'birds',name:'Oiseaux',packs:['eagle', 'owl', 'snowy-owl', 'parrot', 'peacock']},
 {id:'marine',name:'Animaux marins',packs:['shark']},
 {id:'reptiles',name:'Reptiles et amphibiens',packs:['alligator', 'axolotl', 'python', 'tortoise']},
 {id:'prehistoric',name:'Animaux préhistoriques',packs:['ankylosaurus', 'diplodocus', 'stegosaurus', 'trex', 'velociraptor']},
 {id:'mini',name:'Petites créatures',packs:['spider', 'snail', 'ant', 'ladybug', 'butterfly', 'tardigrade']},
 {id:'fantasy',name:'Créatures fantastiques',packs:['dragon', 'unicorn']},
 {id:'original',name:'Mascottes originales',packs:['flask-blue', 'flask-purple', 'pixel']},
] as const satisfies readonly {id:string;name:string;packs:readonly PackId[]}[];

export const MAX_IMAGE_BYTES=180_000;
export function isAvatarState(x:unknown):x is AvatarState{return AVATAR_STATES.includes(x as AvatarState);}
export const LEGACY_PACKS=['pixel','fox','raccoon','flask-blue','flask-purple','dragon'] as const;
export function isExtendedPack(pack:PackId):boolean{return !LEGACY_PACKS.some(p=>p===pack);}
export function normalizePack(x:unknown):PackId{return PACKS.some(p=>p.id===x)?x as PackId:'pixel';}
// Local custom files are raster-only, bounded, and never injected as markup.
// HTTP/HTTPS assets are rendered as ordinary <img> elements, never as inline SVG.
export function safeImage(value:unknown,base:string):string|null{
 if(typeof value!=='string'||!value.trim())return null;
 const v=value.trim();
 if(v.startsWith('data:')){
   const m=/^data:image\/(png|webp|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(v);
   if(!m||m[2].length>Math.ceil(MAX_IMAGE_BYTES/3)*4||m[2].length%4!==0)return null;
   return v;
 }
 if(v.length>2048)return null;
 try{const u=new URL(v,base);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}
}
export function normalizeImages(raw:unknown,base:string):AvatarImages{
 const images:AvatarImages={};
 if(!raw||typeof raw!=='object')return images;
 for(const state of AVATAR_STATES){
   const url=safeImage((raw as Record<string,unknown>)[state],base);
   if(url)images[state]=url;
 }
 return images;
}
export function avatarCandidates(images:AvatarImages,state:AvatarState,legacy?:string|null):string[]{
 return [...new Set([images[state],images.idle,legacy].filter((x):x is string=>!!x))];
}
export function resolveAvatarState(normal:Mood,transient?:AvatarState):AvatarState{
 return normal==='sleeping'?normal:transient||normal;
}

const outline='#30344d';
const shapes:Record<PackId,{body:string;faceY:number;eyeX:number;faceColor:string}>={
 ...EXTRA_SHAPES,
 ...BESTIARY_SHAPES,
 pixel:{faceY:72,eyeX:20,faceColor:'#292d48',body:`<path d="M37 54Q19 27 33 14Q46 12 53 43M88 43Q98 8 111 19Q123 38 103 58" fill="#8bbfff" stroke="${outline}" stroke-width="3"/><path d="M41 43Q23 19 70 21Q118 20 113 68Q134 95 106 120Q70 139 33 119Q7 96 24 68Z" fill="#8b8bfa" stroke="${outline}" stroke-width="3"/><path d="M41 43Q36 26 70 26Q107 25 109 52" fill="none" stroke="#bde3ff" stroke-width="5" stroke-linecap="round"/><ellipse cx="70" cy="106" rx="33" ry="18" fill="#e1efff"/><path d="M70 97l3 5 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#ffca55"/>`},
 fox:{faceY:65,eyeX:20,faceColor:'#392a32',body:`<path d="M90 105Q137 117 126 80Q138 101 116 125Q102 137 70 119Z" fill="#e87939" stroke="${outline}" stroke-width="3"/><path d="M119 90Q136 108 116 125L106 128Q117 110 119 90" fill="#fff1d7"/><ellipse cx="68" cy="108" rx="32" ry="24" fill="#e87939" stroke="${outline}" stroke-width="3"/><path d="M29 52L24 15Q29 9 53 37M111 52L116 15Q111 9 87 37" fill="#e87939" stroke="${outline}" stroke-width="3"/><path d="M34 38L32 23Q39 28 45 37M106 38L108 23Q101 28 95 37" fill="#ffc8bd"/><path d="M27 58Q38 35 70 35Q102 35 113 58L116 76Q99 104 70 106Q41 104 24 76Z" fill="#f39444" stroke="${outline}" stroke-width="3"/><path d="M27 75Q48 70 70 92Q92 70 113 75Q100 99 70 103Q40 99 27 75" fill="#fff0d5"/><ellipse cx="70" cy="83" rx="6" ry="4" fill="#3e2930"/><path d="M49 121h12m18 0h12" stroke="#6b3b33" stroke-width="5" stroke-linecap="round"/>`},
 raccoon:{faceY:66,eyeX:20,faceColor:'#181e30',body:`<path d="M95 105Q135 88 135 111Q135 132 94 124" fill="#879aab" stroke="${outline}" stroke-width="3"/><path d="M108 101l5 22m9-26 5 22" stroke="#475568" stroke-width="7"/><ellipse cx="69" cy="108" rx="33" ry="25" fill="#8b9aaa" stroke="${outline}" stroke-width="3"/><ellipse cx="70" cy="111" rx="22" ry="17" fill="#d9e3ea"/><circle cx="33" cy="34" r="15" fill="#778a9a" stroke="${outline}" stroke-width="3"/><circle cx="107" cy="34" r="15" fill="#778a9a" stroke="${outline}" stroke-width="3"/><circle cx="33" cy="34" r="8" fill="#e6c2c6"/><circle cx="107" cy="34" r="8" fill="#e6c2c6"/><path d="M24 64Q23 35 70 35Q117 35 116 64Q122 96 70 105Q18 96 24 64Z" fill="#a2afbb" stroke="${outline}" stroke-width="3"/><path d="M28 58Q51 46 66 64L66 82Q47 92 31 76ZM112 58Q89 46 74 64L74 82Q93 92 109 76Z" fill="#445067"/><ellipse cx="70" cy="88" rx="24" ry="13" fill="#dfebef"/><ellipse cx="70" cy="83" rx="6" ry="4" fill="#252c38"/>`},
 'flask-blue':flask('#20bfe5','#9cecf9',false),
 'flask-purple':flask('#a65ce0','#edc8ff',true),
 dragon:{faceY:66,eyeX:20,faceColor:'#173c41',body:`<path d="M91 96Q130 91 127 66Q139 102 121 115Q109 127 85 120Z" fill="#3bb7a4" stroke="${outline}" stroke-width="3"/><path d="M42 88L15 69L18 105L47 109M98 88L125 69L122 105L93 109" fill="#a2d4f4" stroke="${outline}" stroke-width="3"/><ellipse cx="70" cy="108" rx="33" ry="25" fill="#32b69a" stroke="${outline}" stroke-width="3"/><ellipse cx="70" cy="112" rx="22" ry="15" fill="#f1db95"/><path d="M37 52Q22 26 39 15L53 40M103 52Q118 26 101 15L87 40" fill="#ffdb83" stroke="${outline}" stroke-width="3"/><path d="M24 61Q25 37 70 36Q115 37 116 61L116 80Q109 106 70 106Q30 106 24 80Z" fill="#45c9aa" stroke="${outline}" stroke-width="3"/><path d="M55 41l6-14 9 12 9-12 6 14" fill="#78e0aa" stroke="${outline}" stroke-width="2"/><ellipse cx="70" cy="89" rx="25" ry="12" fill="#a5efc2"/><circle cx="62" cy="83" r="2" fill="#387a70"/><circle cx="78" cy="83" r="2" fill="#387a70"/>`},
};
function flask(liquid:string,shine:string,faceted:boolean){
 const glass=faceted
  ?'M53 28H87V44L109 60L121 91L109 119L91 130H49L31 119L19 91L31 60L53 44Z'
  :'M53 28H87V45Q87 50 98 57Q121 69 121 94Q121 126 86 130H54Q19 126 19 94Q19 69 42 57Q53 50 53 45Z';
 const fluid=faceted
  ?'M27 81Q49 73 70 81Q91 89 113 81L118 93L106 116L89 126H51L34 116L22 93Z'
  :'M25 81Q47 73 70 81Q93 89 115 81L118 94Q118 123 85 126H55Q22 123 22 94Z';
 return {faceY:88,eyeX:19,faceColor:'#26394d',body:`<path d="M29 96Q13 85 10 97Q11 110 31 109M111 96Q127 85 130 97Q129 110 109 109" fill="${shine}" stroke="${outline}" stroke-width="3" stroke-linecap="round"/><path d="M47 125Q35 134 48 137H59Q65 135 63 127M77 127Q75 135 81 137H92Q105 134 93 125" fill="${liquid}" stroke="${outline}" stroke-width="3"/><path d="${glass}" fill="#dbeefa" stroke="${outline}" stroke-width="3"/><path data-part="liquid" d="${fluid}" fill="${liquid}"/><path d="M28 80Q49 73 70 81Q91 89 112 81" fill="none" stroke="${shine}" stroke-width="2.5"/><path d="M55 47Q37 63 31 77" fill="none" stroke="white" opacity=".92" stroke-width="5" stroke-linecap="round"/><path d="M56 32H84" stroke="white" opacity=".9" stroke-width="3" stroke-linecap="round"/><rect x="49" y="13" width="42" height="19" rx="5" fill="#b78e62" stroke="${outline}" stroke-width="3"/><path d="M54 19h32" stroke="#e1c4a0" stroke-width="3" stroke-linecap="round"/><rect x="48" y="29" width="44" height="5" rx="2" fill="#afd2e5" stroke="${outline}" stroke-width="1.5"/>${faceted?'<path d="M31 60L45 74L39 108L49 125M109 60L95 74L101 108L91 125" fill="none" stroke="#fff" opacity=".5" stroke-width="2.5"/>':''}<circle data-part="bubble" cx="47" cy="111" r="4" fill="none" stroke="${shine}" stroke-width="2"/><circle data-part="bubble" cx="88" cy="116" r="3" fill="${shine}"/><circle cx="95" cy="98" r="2" fill="#fff" opacity=".7"/>`};
}
const VECTOR_POSES:Record<AvatarState,string>={
 idle:'translate(70 72) scale(.96) translate(-70 -72)',
 happy:'translate(70 68) rotate(-5) scale(.95 1.03) translate(-70 -72)',
 hungry:'translate(66 81) rotate(12) scale(.88 .91) translate(-70 -72)',
 sleeping:'translate(70 95) rotate(-70) scale(.73 .78) translate(-70 -72)',
 playing:'translate(70 64) rotate(16) scale(.83) translate(-70 -72)',
 dirty:'translate(71 83) rotate(-8) scale(.91 .86) translate(-70 -72)',
 sick:'translate(68 87) rotate(18) scale(.85 .79) translate(-70 -72)',
 tired:'translate(71 86) rotate(-3) scale(.98 .81) translate(-70 -72)',
 evolving:'translate(70 65) scale(.97 1.02) translate(-70 -72)',
};
export function avatarSvg(pack:PackId,state:AvatarState):string{
 const v=shapes[normalizePack(pack)], y=v.faceY, left=70-v.eyeX,right=70+v.eyeX;
 const sleepy=state==='sleeping'||state==='tired';
 const sad=state==='hungry'||state==='sick'||state==='dirty';
 const eyes=state==='tired'?`<g fill="${v.faceColor}"><ellipse cx="${left}" cy="${y}" rx="7" ry="4"/><ellipse cx="${right}" cy="${y}" rx="7" ry="4"/></g>`:sleepy?`<path d="M${left-7} ${y}q7 6 14 0m${right-left-14} 0q7 6 14 0" fill="none" stroke="${v.faceColor}" stroke-width="3" stroke-linecap="round"/>`:
 `<g fill="${v.faceColor}"><ellipse cx="${left}" cy="${y}" rx="7" ry="10"/><ellipse cx="${right}" cy="${y}" rx="7" ry="10"/></g><g fill="white"><circle cx="${left+2}" cy="${y-3}" r="2.5"/><circle cx="${right+2}" cy="${y-3}" r="2.5"/></g>`;
 const mouth=state==='happy'||state==='playing'||state==='evolving'||state==='tired'?`<ellipse cx="70" cy="${y+15}" rx="${state==='tired'?5:8}" ry="${state==='tired'?7:5}" fill="${v.faceColor}"/>`:state==='sleeping'?'<ellipse cx="70" cy="91" rx="4" ry="3" fill="#30344d"/>':`<path d="M63 ${y+15}q7 ${sad?-7:8} 14 0" stroke="${v.faceColor}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 const decoration:Partial<Record<AvatarState,string>>={
 sleeping:'<text x="109" y="19" fill="#6475d1" stroke="white" stroke-width=".5" font-size="16" font-family="system-ui" font-weight="800">Zz</text>',
 hungry:'<path d="M113 12Q121 3 129 12Q139 25 121 36Q103 25 113 12" fill="#ed695a" stroke="#903b46" stroke-width="2"/><path d="M121 11l5-7" stroke="#328c54" stroke-width="3"/>',
 dirty:'<g fill="#92704b" opacity=".78"><circle cx="28" cy="85" r="5"/><circle cx="113" cy="101" r="7"/><circle cx="94" cy="119" r="4"/></g>',
 sick:'<rect x="101" y="35" rx="4" width="25" height="13" transform="rotate(18 113 42)" fill="#f3e7d4" stroke="#bf987c"/><path d="M110 41h7m-3-3v6" stroke="#d65d65" stroke-width="2"/>',
 playing:'<path d="M112 20l5 9 10 1-7 7 2 10-10-5-9 5 2-10-7-7 10-1z" fill="#ffbf3e" stroke="#c18a32"/><circle cx="24" cy="103" r="8" fill="#ff73a1" stroke="#bc4771"/>',
 evolving:'<g fill="#ffcc57"><path d="M14 30l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><path d="M123 8l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><path d="M128 100l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/></g>',
 happy:'<path d="M117 25Q110 18 105 25Q100 33 117 44Q134 33 129 25Q124 18 117 25" fill="#ff9cba" opacity=".92"/>',
 tired:'<path d="M122 11Q109 25 124 35Q100 34 104 16Q110 4 122 11" fill="#f3c554"/>',
 };
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" aria-hidden="true" data-pack="${normalizePack(pack)}" data-state="${state}"><ellipse cx="70" cy="132" rx="43" ry="5" fill="#303c70" opacity=".14"/><g data-pose="${state}" transform="${VECTOR_POSES[state]}">${v.body}${eyes}${mouth}</g>${decoration[state]||''}</svg>`;
}

// Build-time original-style animation frames. Reuse the exact vector character
// shapes; animate facial parts, a paw, props and local breathing, not the image.
export function homeVectorFrameSvg(pack:PackId,motion:import('./home-animation.ts').HomeMotion,frame:0|1|2):string{
 const v=shapes[normalizePack(pack)],y=v.faceY,l=70-v.eyeX,r=70+v.eyeX;
 const state:AvatarState=motion==='eat'?'idle':motion;
 const color=v.faceColor;
 let body=v.body;
 const isFlask=pack==='flask-blue'||pack==='flask-purple';
 if(isFlask){
  body=body.replace('cx="47" cy="111"',`cx="47" cy="${111-frame*4}"`).replace('cx="88" cy="116"',`cx="88" cy="${116-frame*3}"`);
 }
 const amount=[0,2.7,5.6][frame];
 if(pack==='dragon'&&(motion==='happy'||motion==='playing'||motion==='evolving'||motion==='idle')){
  const lift=[0,10,20][frame];
  body=body.replace('M42 88L15 69L18 105L47 109M98 88L125 69L122 105L93 109',`M42 88L15 ${69-lift}L18 ${105-lift/2}L47 109M98 88L125 ${69-lift}L122 ${105-lift/2}L93 109`);
 }
 if(pack==='unicorn'&&(motion==='idle'||motion==='happy'||motion==='playing'))body=body.replace('M100 101Q141 98 123 127',`M100 101Q${141-4*frame} ${98-frame*2} ${123+2*frame} ${127-frame*3}`);

 // Movement of anatomical parts for non-mammals and original mascots.
 if(pack==='shark'){
  const f=[0,4,-3][frame];
  if(motion==='idle'||motion==='happy'||motion==='playing'||motion==='evolving'){
   body=body.replace('M106 78L133 56L129 95L108 96',`M106 78L${133-f} ${56+f*2}L129 ${95-f}L108 96`);
   body=body.replace('M25 86L4 108L40 107M112 87L136 109L100 107',`M25 86L4 ${108-f}L40 107M112 87L136 ${109-f}L100 107`);
  }
  if(motion==='sleeping')body=body.replace('M39 79l-4 9m11-7l-4 9m59-11l4 9m-11-7l4 9',`M39 79l-4 ${9+amount}m11-7l-4 ${9+amount}m59-11l4 ${9+amount}m-11-7l4 ${9+amount}`);
 }
 if(pack==='axolotl'&&(motion==='idle'||motion==='playing'||motion==='happy')){
  const f=frame*3;
  body=body.replace('M40 43L13 20M38 52L8 48M39 62L13 80M100 43L127 20M102 52L132 48M101 62L127 80',`M40 43L13 ${20-f}M38 52L8 ${48-f}M39 62L13 ${80+f}M100 43L127 ${20-f}M102 52L132 ${48-f}M101 62L127 ${80+f}`);
 }
 if(pack==='butterfly'&&(motion==='happy'||motion==='playing'||motion==='evolving'||motion==='idle')){
  // The colored markings are part of the wings, and fold with their outline.
  const fold=[1,.87,.72][frame];
  body=body.replace(/(<path d="M60 77[\s\S]*?<ellipse cx="107" cy="109"[^>]*\/>)/,match=>`<g transform="translate(70 0) scale(${fold} 1) translate(-70 0)">${match}</g>`);
 }
 if(pack==='snail'&&(motion==='idle'||motion==='happy'||motion==='playing')){
  body=body.replace('M32 46L24 20M51 45L60 20',`M32 46L${24+frame*2} ${20-frame*2}M51 45L${60-frame*2} ${20-frame*2}`);
  body=body.replace(/<ellipse cx="24" cy="18"/,`<ellipse cx="${24+frame*2}" cy="${18-frame*2}"`).replace(/<ellipse cx="60" cy="18"/,`<ellipse cx="${60-frame*2}" cy="${18-frame*2}"`);
 }
 if(pack==='ant'||pack==='ladybug'||pack==='spider'){
  if(motion==='playing'||motion==='happy'||motion==='idle'){
   const f=[0,3,-2][frame];
   body=body.replace(/M46 (\d+)Q20 (\d+) 11 (\d+)M94 (\d+)Q120 (\d+) 129 (\d+)/g,(_,a,b,c,d,e,g)=>`M46 ${a}Q20 ${Number(b)+f} 11 ${Number(c)-f}M94 ${d}Q120 ${Number(e)-f} 129 ${Number(g)+f}`);
  }
 }
 if(motion==='sleeping'){
  // Soft parts only: no expansion of a shell, armor, or glass outline.
  const expand=(cx:number,cy:number,rx:number,ry:number)=>body=body.replace(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`,`<ellipse cx="${cx}" cy="${cy-amount/3}" rx="${rx+amount/3}" ry="${ry+amount/2}"`);
  if(pack==='python')expand(68,96,44,22);
  if(pack==='snail')expand(79,114,52,15);
  if(pack==='ant')expand(70,108,27,29);
  if(pack==='spider')expand(70,99,36,33);
  if(pack==='butterfly')expand(70,90,13,38);
  if(pack==='pixel')expand(70,106,33,18);
  if(pack==='dragon'){expand(70,108,33,25);expand(70,112,22,15)}
  if(pack==='tortoise')expand(70,76,23,9);
  if(pack==='ladybug')body=body.replace('M54 29L43 12M86 29L97 12',`M54 29L43 ${12+amount}M86 29L97 ${12+amount}`);
  if(pack==='tardigrade')body=body.replace('M30 49Q8 86 31 116Q70 139 109 116Q132 86 110 49Z',`M30 49Q${8-amount} 86 31 116Q70 ${139+amount/2} 109 116Q${132+amount} 86 110 49Z`);
  if(pack==='flask-blue'||pack==='flask-purple'){
   body=body.replace('Q47 73 70 81Q93 89 115 81',`Q47 ${73-amount} 70 81Q93 ${89+amount} 115 81`).replace('Q49 73 70 81Q91 89 113 81',`Q49 ${73-amount} 70 81Q91 ${89+amount} 113 81`);
   body=body.replace('Q49 73 70 81Q91 89 112 81',`Q49 ${73-amount} 70 81Q91 ${89+amount} 112 81`);
  }
 }

 if(['eagle','owl','snowy-owl','peacock','parrot'].includes(pack)&&(motion==='happy'||motion==='playing'||motion==='evolving')){
  const lift=[0,15,23][frame];
  body=body.replace('M39 80Q10 59 12 95Q25 124 48 109M101 80Q130 59 128 95Q115 124 92 109',`M39 80Q10 ${59-lift} 12 ${95-lift}Q25 124 48 109M101 80Q130 ${59-lift} 128 ${95-lift}Q115 124 92 109`);
  body=body.replace('M44 76Q10 56 13 95Q25 124 46 112M96 76Q130 56 127 95Q115 124 94 112',`M44 76Q10 ${56-lift} 13 ${95-lift}Q25 124 46 112M96 76Q130 ${56-lift} 127 ${95-lift}Q115 124 94 112`);
 }
 // Farm animals retain their original markings; their tail and hooves move independently.
 if(pack==='horse'&&motion==='idle')body=body.replace('M98 103Q139 100 124 126','M98 103Q'+(139-3*frame)+' '+(100-3*frame)+' '+(124+2*frame)+' '+(126-3*frame));
 if(pack==='pig'&&motion==='idle')body=body.replace('M100 112q40 0 25-18q-12-9-13 6','M100 112q'+(40-2*frame)+' '+(-frame*2)+' 25-18q-12-9-13 6');
 if(motion==='sleeping'){
  if(pack==='fox')body=body.replace(/<ellipse cx="68" cy="108" rx="32" ry="24"/,`<ellipse cx="68" cy="${108-amount/2}" rx="${32+amount/2}" ry="${24+amount}"`);
  if(pack==='raccoon')body=body.replace(/<ellipse cx="69" cy="108" rx="33" ry="25"/,`<ellipse cx="69" cy="${108-amount/2}" rx="${33+amount/2}" ry="${25+amount}"`).replace(/<ellipse cx="70" cy="111" rx="22" ry="17"/,`<ellipse cx="70" cy="${111-amount/2}" rx="${22+amount/2}" ry="${17+amount}"`);
  if(pack==='ermine')body=body.replace(/<ellipse cx="70" cy="102" rx="22" ry="35"/,`<ellipse cx="70" cy="${102-amount/2}" rx="${22+amount/2}" ry="${35+amount}"`).replace(/<ellipse cx="70" cy="109" rx="13" ry="23"/,`<ellipse cx="70" cy="${109-amount/2}" rx="${13+amount/2}" ry="${23+amount}"`);
  // Only the two chest/belly ellipses change; face, paws, and tail remain fixed.
  body=body.replace(/<ellipse cx="70" cy="(107|111|113)" rx="(33|34|22|23)" ry="(25|17)"/g,(_,cy,rx,ry)=>
   '<ellipse cx="70" cy="'+(Number(cy)-amount/2)+'" rx="'+(Number(rx)+amount/2)+'" ry="'+(Number(ry)+amount)+'"');
 }
 if((motion==='happy'||motion==='dirty'||motion==='playing')&&frame>0){
  // Move the existing right paw instead of adding a third limb.
  const pawY=motion==='playing'?112-frame*5:105-frame*8;
  const pawX=motion==='playing'?102+frame*3:100+frame*3;
  body=body.replace(/M4[23] 126h14m(?:26|28) 0h14/g,match=>(pack==='horse'||pack==='pig'||['bear','boar','capybara','ermine','giraffe','gorilla','lemming','lion','panther'].includes(pack)?match.split('m')[0]:match.slice(0,10))+'M90 123Q99 113 '+pawX+' '+pawY);
 }
 let ry=10, dx=0, dy=0, closed=false;
 switch(motion){
  case 'idle': ry=[10,4,0][frame];closed=frame===2;break;
  case 'happy': ry=[10,7,0][frame];closed=frame===2;break;
  case 'sleeping': closed=true;break;
  case 'eat': ry=[10,5,8][frame];dy=[2,4,1][frame];break;
  case 'hungry': ry=[9,7,11][frame];dy=[1,4,-2][frame];dx=[1,3,0][frame];break;
  case 'playing': ry=[10,11,7][frame];dx=[-2,-3,1][frame];break;
  case 'dirty': ry=[9,8,6][frame];dx=[0,2,4][frame];break;
  case 'sick': ry=[5,2,0][frame];closed=frame===2;break;
  case 'tired': ry=[5,2,0][frame];closed=frame===2;break;
  case 'evolving': ry=[8,12,10][frame];dy=[0,-2,-1][frame];break;
 }
 const eyes=closed
  ? `<path d="M${l-7} ${y}q7 ${motion==='happy'?'-6':'6'} 14 0m${r-l-14} 0q7 ${motion==='happy'?'-6':'6'} 14 0" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`
  : `<g fill="${color}" data-part="eyes"><ellipse cx="${l+dx}" cy="${y+dy}" rx="7" ry="${ry}"/><ellipse cx="${r+dx}" cy="${y+dy}" rx="7" ry="${ry}"/></g>${ry>=5?`<g fill="white"><circle cx="${l+dx+2}" cy="${y+dy-3}" r="2"/><circle cx="${r+dx+2}" cy="${y+dy-3}" r="2"/></g>`:''}`;
 const my=pack==='horse'?99:pack==='pig'?99:y+15;
 let mouth=`<path d="M63 ${my}q7 8 14 0" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
 if(motion==='sleeping')mouth=`<ellipse cx="70" cy="${my}" rx="4" ry="3" fill="${color}"/>`;
 if(motion==='happy'||motion==='playing'||motion==='evolving')mouth=`<ellipse cx="70" cy="${my}" rx="${[6,8,10][frame]}" ry="${[3,5,6][frame]}" fill="${color}"/>`;
 if(motion==='tired'||motion==='eat'||motion==='sick')mouth=`<ellipse cx="70" cy="${my}" rx="${(motion==='tired'?[3,7,2]:motion==='eat'?[4,6,3]:[3,5,3])[frame]}" ry="${(motion==='tired'?[2,10,2]:motion==='eat'?[2,5,3]:[2,4,2])[frame]}" fill="${color}"/>`;
 if(motion==='hungry'||motion==='dirty')mouth=`<path d="M63 ${my}q7 ${[-4,-7,-9][frame]} 14 0" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
 const bowl=(food:boolean)=>`<ellipse cx="112" cy="117" rx="18" ry="6" fill="#be8754" stroke="#6b4f3e" stroke-width="2"/>${food?`<ellipse cx="112" cy="117" rx="${[12,9,6][frame]}" ry="3" fill="#7f562f"/>`:''}<path d="M94 118L99 132H125L130 118Z" fill="#d2a06c" stroke="#6b4f3e" stroke-width="2"/>`;
 const foodBowl=(food:boolean)=>pack==='butterfly'?`<g transform="translate(${frame*2} 0)"><path d="M115 132v-20" stroke="#619c57" stroke-width="3"/><circle cx="115" cy="109" r="9" fill="#eaa4d2"/><circle cx="115" cy="109" r="4" fill="${food?'#ffd561':'#b89d75'}"/></g>`:['snail','ant','spider','ladybug','tardigrade'].includes(pack)?`<g>${food?'<path d="M107 129Q94 109 121 112Q129 125 107 129Z" fill="#83b257"/><path d="M107 129l12-15" stroke="#527748" stroke-width="2"/>':'<ellipse cx="115" cy="125" rx="10" ry="4" fill="none" stroke="#9f8566" stroke-width="2"/>'}</g>`:['shark','axolotl','alligator'].includes(pack)?`<g transform="translate(${frame*3} 0)">${food?'<ellipse cx="113" cy="111" rx="8" ry="5" fill="#70b5d3"/><path d="M106 111l-8-5v10Z" fill="#5591b2"/><circle cx="117" cy="110" r="1" fill="#26354a"/>':'<circle cx="115" cy="112" r="6" stroke="#8ebfdf" stroke-width="2" fill="none"/>'}</g>`:pack==='horse'||pack==='pig'?`<g><path d="M92 113L98 131H129L135 113Z" fill="#bd8c57" stroke="#6b4f3e" stroke-width="2"/><ellipse cx="113.5" cy="113" rx="21" ry="6" fill="#835f3a"/>${food?`<ellipse cx="113.5" cy="112" rx="${[17,13,9][frame]}" ry="4" fill="${pack==='horse'?'#d9b752':'#b99051'}"/>`:''}</g>`:bowl(food);
 const decor:Partial<Record<import('./home-animation.ts').HomeMotion,string>>={
   eat:foodBowl(true)+ (frame===1?'<circle cx="87" cy="92" r="3" fill="#926637"/>':''),
   hungry:foodBowl(false),
   sleeping:`<g fill="#6475d1" opacity="${[.55,.8,1][frame]}"><path d="M105 11h12l-12 11h12" fill="none" stroke="#6475d1" stroke-width="3" stroke-linejoin="round"/><path d="M119 6h9l-9 8h9" fill="none" stroke="#6475d1" stroke-width="2"/></g>`,
   happy:`<path d="M117 25Q110 18 105 25Q100 33 117 44Q134 33 129 25Q124 18 117 25" fill="#ff9cba" opacity="${[.5,.8,1][frame]}" transform="translate(0 ${-frame*4})"/>`,
   playing:`<g transform="translate(${[8,19,30][frame]} 0)"><circle cx="12" cy="118" r="9" stroke="#31446d" stroke-width="2" fill="#6eacff"/><path d="M4 114Q12 120 19 111" stroke="#ffce55" stroke-width="4" fill="none"/></g>`,
   dirty:'<g fill="#92704b" opacity=".8"><circle cx="28" cy="85" r="5"/><circle cx="113" cy="101" r="7"/><circle cx="94" cy="119" r="4"/></g>',
   sick:'<rect x="101" y="35" rx="4" width="25" height="13" transform="rotate(18 113 42)" fill="#f3e7d4" stroke="#bf987c"/><path d="M110 41h7m-3-3v6" stroke="#d65d65" stroke-width="2"/>'+(frame===1?'<path d="M86 89l7-3m-6 10l9 1" stroke="#a9b6ca" stroke-width="2"/>':''),
   tired:'<path d="M122 11Q109 25 124 35Q100 34 104 16Q110 4 122 11" fill="#f3c554"/>',
   evolving:`<g fill="#ffcc57" opacity="${[.55,1,.8][frame]}" transform="translate(${frame-1} ${-frame*2})"><path d="M14 30l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><path d="M123 8l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><path d="M128 100l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/></g>`
 };
 const groundedRest=['shark','tortoise','python','alligator','axolotl','ankylosaurus','diplodocus','stegosaurus','trex','velociraptor','snail','spider','ant','ladybug','butterfly','tardigrade'];
 const pose=isFlask?(motion==='sleeping'?'translate(70 94) rotate(-52) scale(.79) translate(-70 -72)':'translate(70 72) scale(.91) translate(-70 -72)'):motion==='sleeping'&&pack==='shark'?'translate(70 81) scale(.94 .86) translate(-70 -72)':motion==='sleeping'&&groundedRest.includes(pack)?'translate(70 88) scale(.89 .78) translate(-70 -72)':VECTOR_POSES[state];
 const awakeMotion:Partial<Record<import('./home-animation.ts').HomeMotion,readonly [number,number,number][]>>={
  idle:[[0,0,0],[0,-1,-2],[0,1,2]],happy:[[0,0,0],[-2,-5,-3],[2,-8,4]],
  eat:[[0,0,0],[2,4,8],[1,1,3]],playing:[[0,0,0],[-4,-6,-6],[5,-9,7]],
  hungry:[[0,0,0],[2,3,5],[4,4,8]],dirty:[[0,0,0],[-3,1,-6],[3,0,6]],
  sick:[[0,0,0],[1,2,-3],[-1,3,2]],tired:[[0,0,0],[0,3,3],[0,5,5]],evolving:[[0,0,0],[-2,-4,-3],[2,-7,3]],
 };
 const travel=awakeMotion[motion]?.[frame];
 const awake=travel?`translate(${travel[0]} ${travel[1]}) rotate(${travel[2]} 70 72) `:'';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" data-pack="${normalizePack(pack)}" data-motion="${motion}" data-frame="${frame}"><ellipse cx="70" cy="132" rx="43" ry="5" fill="#303c70" opacity=".14"/><g transform="${awake}${pose}">${body}${eyes}${mouth}</g>${decor[motion]??''}</svg>`;
}
