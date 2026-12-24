"""Browser integration check (run against a local Vite studio)."""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('url');parser.add_argument('--chromium',default=None);parser.add_argument('--category',action='append',default=[]);parser.add_argument('--pet',action='append',default=[])
args=parser.parse_args()
data=json.loads((Path(__file__).resolve().parents[1]/'artwork'/'illustrated-motion.json').read_text())['pets']
states=['idle','happy','feeding','playing','sleeping','hungry','dirty','sick','tired','evolving']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=args.chromium,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':430,'height':900})
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(args.url)
 count=0
 for pet,detail in data.items():
  if args.category and detail['category'] not in args.category:continue
  if args.pet and pet not in args.pet:continue
  page.select_option('#pack',pet)
  for style,record in detail['styles'].items():
   if record['status']=='pending-redraw' or (pet=='fox' and style=='cartoon'):continue
   page.select_option('#avatarStyle',style)
   assert 'Animation illustrée' in page.locator('#motion-info').text_content()
   for state in states:
    page.select_option('#preview-state',state)
    page.wait_for_function("""([pet,style,state])=>{
      const w=document.querySelector('#preview game-pet');const img=w?.shadowRoot?.querySelector('img.home-animation-atlas');
      return img&&!img.hidden&&img.complete&&img.naturalWidth===768&&img.naturalHeight===1280&&img.src.includes('/'+style+'/'+pet+'-')&&img.dataset.homeMotion===(state==='feeding'?'eat':state);
    }""",arg=[pet,style,state],timeout=8000)
    count+=1
   page.select_option('#preview-state','playing')
   img=page.locator('#preview game-pet').evaluate("e=>getComputedStyle(e.shadowRoot.querySelector('img.home-animation-atlas')).animationName")
   assert 'home-playing-frames'==img,(pet,style,img)
   page.wait_for_function("""()=>{const img=document.querySelector('#preview game-pet')?.shadowRoot?.querySelector('img.home-animation-atlas');return img && parseFloat(getComputedStyle(img).left)<0;}""",timeout=3000)
 assert not errors,errors
 print('Browser checks:',count,'; no page errors')
 b.close()
