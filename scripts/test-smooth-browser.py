"""Exercise the full smooth raster catalogue in a real local Chromium build."""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('url');parser.add_argument('--chromium',required=True);args=parser.parse_args()
root=Path(__file__).resolve().parents[1]
meta=json.loads((root/'artwork/illustrated-motion.json').read_text())['pets']
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=args.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':430,'height':900});errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(args.url);page.wait_for_selector('#preview game-pet');page.select_option('#pack','meerkat');page.select_option('#avatarStyle','cartoon');page.select_option('#preview-state','feeding')
 page.wait_for_function("""()=>{const i=document.querySelector('#preview game-pet')?.shadowRoot?.querySelector('img.smooth-atlas');return i?.complete&&i.naturalWidth===2304&&i.dataset.homeMotion==='eat'}""")
 page.select_option('#animation-quality','original');page.wait_for_function("""()=>{const i=document.querySelector('#preview game-pet')?.shadowRoot?.querySelector('img.home-animation-atlas');return i?.complete&&i.naturalWidth===768&&!i.classList.contains('smooth-atlas')}""")
 page.select_option('#animation-quality','smooth');page.wait_for_function("""()=>{const i=document.querySelector('#preview game-pet')?.shadowRoot?.querySelector('img.smooth-atlas');return i?.complete&&i.naturalWidth===2304}""")
 # Exercise every built-in combination through the live component, not a
 # duplicate renderer: assert actual decoded source, selected action and CSS.
 report=page.evaluate("""async catalog=>{
   const pet=document.querySelector('#preview game-pet'), states=['idle','happy','feeding','playing','sleeping','hungry','dirty','sick','tired','evolving'];
   let total=0; const failures=[];
   const check=async (name,style,state)=>{
     pet.setAttribute('avatar-pack',name);pet.setAttribute('avatar-style',style);pet.setAttribute('preview-mood',state);
     const fox=name==='fox'&&style==='cartoon';const mapped=state==='feeding'?'eat':state==='playing'&&fox?'play':state==='sleeping'&&fox?'breathing':state;
     const end=performance.now()+3500;
     while(performance.now()<end){
       const i=pet.shadowRoot.querySelector('img.smooth-atlas');
       if(i&&!i.hidden&&i.complete&&i.naturalWidth===(fox?1152:2304)&&i.src.includes('/animations-smooth/'+style+'/'+name+'-')&&(fox?(mapped==='idle'?i.classList.contains('fox-idle-atlas'):i.dataset.foxAction===mapped):i.dataset.homeMotion===mapped)){
         const anim=getComputedStyle(i).animationName;
         if(anim===(fox?'fox-smooth-'+mapped:'home-smooth-'+mapped))return true;
       }
       await new Promise(r=>setTimeout(r,12));
     }
     return false;
   };
   for(const [name,details] of Object.entries(catalog))for(const style of Object.keys(details.styles))for(const state of states){if(await check(name,style,state))total++;else failures.push([name,style,state]);}
   return {total,failures};
 }""",meta)
 print('Browser catalogue:',json.dumps(report),flush=True);assert report['total']==1880 and not report['failures'],report
 page.select_option('#pack','meerkat');page.select_option('#avatarStyle','cartoon');page.select_option('#preview-state','feeding');page.emulate_media(reduced_motion='reduce')
 page.wait_for_function("""()=>{const el=document.querySelector('#preview game-pet')?.shadowRoot?.querySelector('img.smooth-atlas');return el&&getComputedStyle(el).animationName==='none'}""")
 assert not errors,errors
 print('Before/after selector, reduced motion, 1880 actual loaded sequences; no page errors.')
 browser.close()
