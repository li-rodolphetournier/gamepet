export const HOUR = 3_600_000;
export const STAT_KEYS = ['satiety','happiness','energy','cleanliness','health','affection'] as const;
export type Stat = typeof STAT_KEYS[number];
export type Action = 'feed' | 'play' | 'wash' | 'sleep' | 'wake' | 'pet' | 'heal';
export type Mood = 'idle' | 'happy' | 'hungry' | 'sleeping' | 'dirty' | 'sick' | 'tired';
export type Stats = Record<Stat, number>;
// Server-authoritative tuning. Stats stay normalized 0–100 internally so old
// saves, mood thresholds, progress bars and browser integrations stay valid.
export interface Tuning {
  max: Stats; initial: Stats; decay: Stats;
  recovery: number; offlineHours: number;
  actions: Record<Action, Stats>; xp: Record<Action, number>;
}
export const ACTION_KEYS = ['feed','play','wash','sleep','wake','pet','heal'] as const;
export const INITIAL_STATS: Stats={satiety:85,happiness:80,energy:85,cleanliness:90,health:100,affection:70};
export const ACTION_DELTAS:Record<Action,Partial<Stats>>={
 feed:{satiety:25,cleanliness:-3},play:{happiness:22,energy:-12,satiety:-6,affection:4},
 wash:{cleanliness:35},pet:{affection:16,happiness:5},heal:{health:20},sleep:{},wake:{}
};
export const points = (percent:number, maximum:number)=>percent*maximum/100;
export const percent = (value:number, maximum:number)=>clamp(value*100/maximum);

export interface Rules {
  decay: Pick<Stats, 'satiety'|'happiness'|'energy'|'cleanliness'|'affection'>;
  sleepRecovery: number;
  maxOfflineHours: number;
}
export interface PetState {
  version: 1;
  name: string;
  stats: Stats;
  maxStats?: Stats;
  sleeping: boolean;
  xp: number;
  updatedAt: number;
  lastActionAt: Partial<Record<Action, number>>;
}
export const DEFAULT_RULES: Rules = {
  decay: {satiety:4,happiness:3,energy:5,cleanliness:2,affection:1},
  sleepRecovery:12, maxOfflineHours:24,
};
const actions: readonly Action[] = ACTION_KEYS;
export const clamp = (n: number) => Math.min(100, Math.max(0, n));
function validNumber(n: unknown): n is number { return typeof n === 'number' && Number.isFinite(n); }
export function normalizeRules(input: Partial<Rules> = {}): Rules {
  const decay = {...DEFAULT_RULES.decay};
  for(const key of Object.keys(decay) as (keyof Rules['decay'])[]) {
    const n = input.decay?.[key];
    if(validNumber(n)) decay[key] = Math.min(100,Math.max(0,n));
  }
  return {
    decay,
    sleepRecovery: validNumber(input.sleepRecovery) ? clamp(input.sleepRecovery) : DEFAULT_RULES.sleepRecovery,
    maxOfflineHours: validNumber(input.maxOfflineHours) ? Math.min(168,Math.max(1,input.maxOfflineHours)) : DEFAULT_RULES.maxOfflineHours,
  };
}
export function createPet(name = 'Pixel', now = Date.now(), tuning?:Tuning): PetState {
  const stats={...INITIAL_STATS};
  if(tuning)for(const k of STAT_KEYS)stats[k]=percent(tuning.initial[k],tuning.max[k]);
  return {version:1,name: name.trim().slice(0,24)||'Pixel',stats,...(tuning?{maxStats:{...tuning.max}}:{}),sleeping:false,xp:0,updatedAt:validNumber(now)?now:Date.now(),lastActionAt:{}};
}
// Save input is untrusted. Reject corrupt or incompatible state rather than executing or coercing it.
export function restorePet(raw: unknown): PetState | null {
  if(!raw || typeof raw!=='object') return null;
  const x = raw as Partial<PetState>;
  if(x.version!==1 || typeof x.name!=='string' || typeof x.sleeping!=='boolean' ||
    !validNumber(x.xp)||x.xp<0||!validNumber(x.updatedAt)||x.updatedAt<0||!x.stats) return null;
  const stats = {} as Stats;
  for(const key of STAT_KEYS) {
    const v=x.stats[key];
    if(!validNumber(v)||v<0||v>100) return null;
    stats[key]=v;
  }
  const lastActionAt: PetState['lastActionAt']={};
  for(const a of actions){
    const t=x.lastActionAt?.[a];
    if(validNumber(t)&&t>=0) lastActionAt[a]=Math.min(t,x.updatedAt);
  }
  const maxStats=x.maxStats&&STAT_KEYS.every(k=>validNumber(x.maxStats?.[k])&&x.maxStats![k]>=1&&x.maxStats![k]<=10000)?{...x.maxStats}:undefined;
  return {version:1,...(maxStats?{maxStats}:{}),name:x.name.trim().slice(0,24)||'Pixel',stats,sleeping:x.sleeping,xp:Math.min(Number.MAX_SAFE_INTEGER,Math.floor(x.xp)),updatedAt:x.updatedAt,lastActionAt};
}
// Deterministic timestamp catch-up; no requirement for background timers.
export function advance(pet: PetState, now=Date.now(), input: Partial<Rules>={}, tuning?:Tuning): PetState {
  const rules=normalizeRules(input);
  const end=validNumber(now)?Math.max(pet.updatedAt,now):pet.updatedAt;
  const hours=Math.min(tuning?.offlineHours??rules.maxOfflineHours,(end-pet.updatedAt)/HOUR);
  const stats={...pet.stats};
  const rates={...rules.decay,energy:pet.sleeping?-rules.sleepRecovery:rules.decay.energy};
  if(tuning) {
    for(const k of Object.keys(rates) as (keyof typeof rates)[])rates[k]=tuning.decay[k]*100/tuning.max[k];
    if(pet.sleeping)rates.energy=-tuning.recovery*100/tuning.max.energy;
  }
  // Health decreases only while a critical need is below 20. Compute exact duration of the union.
  const intervals: [number,number][]=[];
  for(const k of Object.keys(rates) as (keyof typeof rates)[]){
    const rate=rates[k];
    if(k!=='affection'){
      if(rate>0){const start=Math.max(0,(stats[k]-20)/rate); if(start<hours) intervals.push([start,hours]);}
      else if(rate<0 && stats[k]<20) intervals.push([0,Math.min(hours,(20-stats[k])/-rate)]);
      else if(rate===0 && stats[k]<20) intervals.push([0,hours]);
    }
    stats[k]=clamp(stats[k]-rate*hours);
  }
  intervals.sort((a,b)=>a[0]-b[0]);
  let stressed=0, finish=0;
  for(const [a,b] of intervals){stressed+=Math.max(0,b-Math.max(a,finish));finish=Math.max(finish,b);}
  stats.health=clamp(stats.health-(tuning?tuning.decay.health*100/tuning.max.health:2)*stressed);
  return {...pet,stats,...(tuning?{maxStats:{...tuning.max}}:{}),updatedAt:end,lastActionAt:{...pet.lastActionAt}};
}
export function mood(pet: PetState): Mood {
  if(pet.sleeping) return 'sleeping';
  if(pet.stats.health<35) return 'sick';
  if(pet.stats.satiety<30) return 'hungry';
  if(pet.stats.energy<25) return 'tired';
  if(pet.stats.cleanliness<30) return 'dirty';
  return pet.stats.happiness>=75?'happy':'idle';
}
export function level(pet: PetState): number { return 1+Math.floor(pet.xp/100); }
export function interact(pet:PetState, action:Action, now=Date.now(),rules:Partial<Rules>={},tuning?:Tuning): {pet:PetState; accepted:boolean; reason?:'sleeping'|'cooldown'|'not-needed'|'low-energy'} {
  const next=advance(pet,now,rules,tuning);
  if(next.sleeping && action!=='wake') return {pet:next,accepted:false,reason:'sleeping'};
  if(!next.sleeping && action==='wake') return {pet:next,accepted:false,reason:'not-needed'};
  if(action==='play' && next.stats.energy<12) return {pet:next,accepted:false,reason:'low-energy'};
  if(action!=='sleep' && action!=='wake' && next.updatedAt-(next.lastActionAt[action]??-Infinity)<15_000) return {pet:next,accepted:false,reason:'cooldown'};
  const delta:Partial<Stats>={...ACTION_DELTAS[action]};
  if(tuning)for(const k of STAT_KEYS)delta[k]=tuning.actions[action][k]*100/tuning.max[k];
  let beneficial=false;
  for(const k of STAT_KEYS){const d=delta[k]??0;if(d>0&&next.stats[k]<95)beneficial=true;}
  if(action!=='sleep'&&action!=='wake'&&!beneficial)return {pet:next,accepted:false,reason:'not-needed'};
  for(const k of STAT_KEYS)next.stats[k]=clamp(next.stats[k]+(delta[k]??0));
  if(action==='sleep')next.sleeping=true;
  if(action==='wake')next.sleeping=false;
  next.lastActionAt[action]=next.updatedAt;
  if(beneficial)next.xp=Math.min(Number.MAX_SAFE_INTEGER,next.xp+(tuning?tuning.xp[action]:5));
  return {pet:next,accepted:true};
}
