"""Private local demo end-to-end: API + Next dashboard + actual sprite widget."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page=browser.new_page(viewport={'width':430,'height':900})
    errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:3000')
    page.get_by_role('button',name='Créer mon compte de test').click()
    page.get_by_text('0 PetCoins',exact=False).wait_for()
    page.wait_for_function("()=>document.querySelector('game-pet')?.shadowRoot?.querySelector('img')?.naturalWidth>0")
    page.get_by_role('button',name='Missions',exact=True).click()
    page.get_by_role('button',name='Connexion du jour').click()
    page.get_by_text('10 PetCoins',exact=False).first.wait_for()
    page.get_by_role('button',name='Connexion du jour').click()
    page.wait_for_function("()=>document.querySelector('.status').textContent.includes('déjà récompensée')")
    page.get_by_role('button',name='Œufs',exact=True).click()
    page.get_by_role('button',name='Faire éclore').click()
    page.wait_for_function("()=>document.querySelector('.status').textContent.includes('compagnon')||document.querySelector('.status').textContent.includes('Doublon')")
    page.get_by_role('button',name='Boutique',exact=True).click()
    assert page.get_by_text('Aucun paiement ni œuf payant.',exact=False).is_visible()
    page.get_by_role('button',name='Collection',exact=True).click()
    assert page.locator('.animal').count()==47
    # Widget action sent to central API, not a local fake save.
    page.locator('game-pet').get_by_role('button',name='Nourrir',exact=True).click()
    page.wait_for_function("()=>document.querySelector('game-pet')?.shadowRoot?.querySelector('.note')?.textContent?.includes('synchronisée')")
    page.reload()
    page.wait_for_selector('game-pet')
    token=page.evaluate("sessionStorage.getItem('gamepet-session')")
    profile=page.request.get('http://127.0.0.1:4400/v1/profile',headers={'Authorization':'Bearer '+token}).json()
    assert profile['pet']['stats']['satiety']>95
    assert profile['streak']==1
    assert not errors,errors
    page.evaluate('window.scrollTo(0,0)')
    page.wait_for_timeout(300)
    page.screenshot(path='/workspace/scratch/ef2183405473/GamePet-hybride-mobile.png',full_page=False)
    browser.close()
    print('PASS: actual widget action, 47 cards, daily egg, reward, persisted profile, shop disabled, mobile.')
