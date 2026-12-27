export const ROUTES={
 companion:'/compagnon',collection:'/collection',wardrobe:'/dressing',potions:'/potions',recycling:'/recyclage',eggs:'/oeufs',loyalty:'/calendrier',missions:'/quetes',shop:'/boutique',admin:'/admin',balance:'/admin/equilibrage',studio:'/admin/studio',widget:'/widget'
} as const;
export type Screen=keyof typeof ROUTES;
export const PLAYER_MENU=[['companion','Compagnon'],['collection','Collection'],['wardrobe','Dressing'],['potions','Potions'],['recycling','Recyclage'],['eggs','Œufs'],['loyalty','Calendrier'],['missions','Quêtes'],['shop','Boutique']] as const;
export const ADMIN_MENU=[['admin','Catalogue et réglages'],['balance','Équilibrage'],['studio','Studio de test']] as const;
export const TITLES:Record<Screen,string>={companion:'Mon compagnon',collection:'Ma collection',wardrobe:'Mon dressing',potions:'Mon inventaire de potions',recycling:'Recyclage des doublons',eggs:'Éclosion des œufs',loyalty:'Calendrier de fidélité',missions:'Quêtes et visites',shop:'Boutique',admin:'Administration du jeu',balance:'Équilibrage des animaux',studio:'Studio de test',widget:'Compagnon flottant'};
export function screenForPath(path:string):Screen|undefined{return path==='/'?'companion':(Object.keys(ROUTES) as Screen[]).find(k=>ROUTES[k]===path.replace(/\/$/,''));}
export function adminScreen(screen:Screen){return screen==='admin'||screen==='balance'||screen==='studio';}
