"""Exercise retained HTML routes and interactions in a clean browser profile."""
import os,sys,re,threading,http.server
from playwright.sync_api import sync_playwright
from pathlib import Path
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%server.server_port
def check(pw,name):
    opt={}
    if name=='chromium' and os.getenv('CHROME_BIN'):
        opt.update(executable_path=os.environ['CHROME_BIN'],args=['--no-sandbox'])
    browser=getattr(pw,name).launch(**opt)
    t=browser.new_page(viewport={'width':390,'height':844})
    t.set_default_timeout(4000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.goto(url)
    t.wait_for_function("document.querySelector('#ready')?.textContent.includes('Offline ready')",timeout=25000)
    for f in sorted(Path('.').glob('*.html')):
        if f.name=='index.html':continue
        t.goto(url+f.name)
        assert t.title() and t.locator('body').inner_text().strip(),f
        if f.name=='math.html':
            t.select_option('#operation',value='div')
            a,b=map(int,re.findall(r'\d+',t.locator('#equation').inner_text()))
            assert a%b==0 and b>1
            t.locator('#hintbtn').click()
            assert 'multiplied' in t.locator('#hint').inner_text()
            for k in str(a//b):t.locator('[data-key="'+k+'"]').click()
            t.locator('#check').click()
            assert 'Correct' in t.locator('#feedback').inner_text()
        if f.name=='geography.html':
            t.wait_for_function("document.querySelector('#flag').naturalWidth > 0")
        assert not errors,(f.name,errors)
    print(name,'22 original pages ok',flush=True)
    def visit(path):
        t.goto(url+'#'+path);t.wait_for_timeout(200)
        assert 'Unable to open this' not in t.locator('body').inner_text(),path
    def tap(a):
        t.locator('[data-do="'+a+'"]').first.click()
    visit('maze/0')
    # Solve with BFS using only the visible obstacles.
    cells=t.locator('.maze span').all_text_contents()
    size=int(len(cells)**.5)
    paths=[(0,[])];seen={0}
    for i,path in paths:
        if i==len(cells)-1:break
        for direction,step in enumerate([-size,1,size,-1]):
            n=i+step
            if not 0<=n<len(cells) or n in seen or cells[n]=='🪨' or abs(i%size-n%size)>1:continue
            seen.add(n);paths.append((n,path+[direction]))
    for d in path:t.locator('[data-dir="%d"]'%d).click()
    tap('run');t.get_by_text('You did it!',exact=True).wait_for()
    visit('shop/0');t.locator('[data-sen="100"]').click();t.locator('[data-sen="50"]').click()
    assert 'Exact amount!' in t.locator('body').inner_text()
    visit('blend/0/0');tap('continue')
    for n in range(3):t.locator('[data-id="%d"]'%n).click()
    tap('check');t.locator('.good').wait_for()
    visit('stretch/0');t.locator('[data-value="¼"]').click();t.locator('.good').wait_for()
    visit('quran/0');tap('nextayah');assert 'Ayat 2' in t.locator('body').inner_text()
    visit('guide/wudu');tap('nextstep');assert 'Basuh seluruh' in t.locator('body').inner_text()
    visit('pictures')
    for n in range(6):
        step_name=t.locator('section.ibadah h2').inner_text()
        t.get_by_role('img',name=step_name,exact=True).click()
        assert t.locator('.picture-tip').inner_text().startswith('Betul')
        tap('nextpicture')
    t.locator('.faith-cards').wait_for()
    visit('dictionary');t.locator('#query').fill('qianbi')
    assert t.locator('#results button').count()>=1
    visit('daily/0/0');tap('continue');tap('leave')
    t.locator('.hero').wait_for()
    tap('go:daily/0/0')
    t.locator('[data-do=hear]').wait_for()
    tap('hint');t.locator('.answer').first.click()
    visit('home')
    tap('lang');assert 'Mula' in t.locator('body').inner_text()
    tap('lang');assert '开始学习' in t.locator('body').inner_text()
    assert not errors,errors
    print(name,'maze, coins, blending, fractions, faith, search, resume, language switch ok',flush=True)
    browser.close()
with sync_playwright() as pw:
    for engine in sys.argv[1:] or ['chromium','webkit']:check(pw,engine)
