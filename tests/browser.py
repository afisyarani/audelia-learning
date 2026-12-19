"""Run from the project root after serving it at the URL set in TEST_URL."""
import os,re,sys,json
import contextlib,threading,http.server,pathlib
from playwright.sync_api import sync_playwright
running=True
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        if not running:
            self.connection.close()
            return
        return super().do_GET()
    def translate_path(self,path):
        return super().translate_path(path.removeprefix('/audelia-learning'))
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/audelia-learning/'%server.server_port
def test(pw,engine):
    global running
    opt={}
    if engine=='chromium' and os.getenv('CHROME_BIN'):
        opt.update(executable_path=os.environ['CHROME_BIN'],args=['--no-sandbox'])
    b=getattr(pw,engine).launch(**opt)
    context=b.new_context(viewport={'width':390,'height':844},has_touch=True)
    t=context.new_page()
    t.set_default_timeout(5200)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    def route(path,anchor='h2'):
        t.goto(url+'#'+path)
        t.wait_for_timeout(120)
        t.locator(anchor).first.wait_for()
        assert 'Unable to open this' not in t.locator('body').inner_text(),(path,errors)
        assert t.evaluate('document.documentElement.scrollWidth<=window.innerWidth+1'), ('Overflow',path)
    def click(name):
        t.locator('[data-do="'+name+'"]').first.click()
    def adult():
        click('parents')
        a,b=map(int,re.findall(r'\d+',t.locator('#adult label').inner_text()))
        t.fill('#adult input',str(a*b));t.locator('#adult button').click()
        t.locator('article').wait_for()
    def showsection(name):
        t.get_by_text(name,exact=True).first.click()
    def lessons():
        def num(action):
            t.locator('[data-num="'+action+'"]').click()
        route('math','#numbers')
        # Only division, exact digit counts and deferred marking.
        for action in ['op/3','op/0','op/1','left/3','right/1','mode/quiz','count/5','start']:
            num(action)
        answer=None
        for i in range(5):
            question=t.locator('.num-sum').inner_text()
            a,b=map(int,re.findall(r'\d+',question))
            assert '÷' in question and 100<=a<=999 and 2<=b<=9 and a%b==0
            assert t.locator('[data-num=help],.num-solution').count()==0
            if not i:
                answer=a//b
                num('key/0')
                t.reload()
                t.locator('.num-sum').wait_for()
                assert t.locator('.num-sum').inner_text()==question
                assert t.locator('#num-entry').inner_text()=='0'
            else:
                for k in str(a//b):num('key/'+k)
            num('check')
        assert t.locator('.focus').inner_text()=='4 / 5'
        assert t.locator('.num-game details').count()==5
        num('retry')
        num('help')
        for k in str(answer):num('key/'+k)
        num('check')
        t.locator('.num-solution').wait_for()
        num('next')
        assert t.locator('.focus').inner_text()=='1 / 1'
        num('config');num('history')
        t.locator('.score-list').wait_for()
        assert '4/5' in t.locator('.score-list').inner_text()
        route('math','#numbers')
        num('paper')
        assert t.locator('.paper-grid p').count()==10
        num('config')
        num('mode/practice');num('input/pick')
        t.locator('.table-lab summary').click()
        t.select_option('#table-number',value='7')
        num('table/multiply')
        assert t.locator('.num-picks button').count()==4
        num('layout')
        assert '× 7' in t.locator('.num-sum').inner_text()
        t.locator('.num-picks button').first.click()
        num('check')
        t.locator('[data-num=next]').wait_for()
        route('guide/wudu','.step-art')
        t.select_option('#step-select',value='4')
        assert 'Nawaitu' in t.locator('.rumi').inner_text()
        t.locator('[data-read=rumi]').click()
        assert t.locator('.rumi').is_hidden()
        assert t.locator('.reading .arabic').is_visible()
        click('nextstep')
        route('guide/solat','.step-art')
        assert t.locator('[data-prayer]').count()==5
        assert 'Doa qunut' in t.locator('#step-select').text_content()
        for j in [1,2,3,4]:
            t.locator('[data-prayer="%d"]'%j).click()
            assert 'Doa qunut' not in t.locator('#step-select').text_content()
            assert 'Tahiyat awal' in t.locator('#step-select').text_content()
        t.select_option('#step-select',value='3')
        assert t.locator('.reading').count()==7
        assert t.locator('.rumi').first.inner_text().startswith('Bismill')
        route('guide/wudu','.step-art')
        assert t.locator('#step-select').input_value()=='5'
        route('quran/0','.reading')
        click('allayah')
        assert t.locator('.reading .meaning').count()==7
        t.locator('[data-read=arab]').click()
        assert t.locator('.reading .arabic').first.is_hidden()
        assert t.locator('.reading .rumi').first.is_visible()
        route('home','.hero')
        print(engine,'offline quiz, retry, history, tables, wuduk, five prayers and recall ok',flush=True)

    def lab():
        click('go:daily/2/0')
        t.locator('.study').wait_for()
        click('continue')
        t.wait_for_timeout(500)
        t.locator('[data-value="✏️"]').click()
        if t.locator('#response button[data-do=hint]').count():
            click('hear');t.wait_for_timeout(600);t.locator('[data-value="✏️"]').click()
        assert t.locator('.good').count(),t.locator('body').inner_text()
        click('continue');click('observe:0')
        click('continue');click('hint')
        t.locator('[data-value="scissors"]').click()
        click('continue');t.locator('[data-value="5"]').click();click('continue')
        click('continue');t.locator('[data-value="小鱼"]').click();click('continue')
        t.get_by_text('Well done!',exact=True).wait_for()
        click('go:home')
        t.get_by_text('1 / 4',exact=True).wait_for()
    try:
        t.goto(url)
        t.get_by_text('Start today',exact=True).wait_for()
        t.wait_for_function("document.querySelector('#ready')?.textContent.includes('Offline ready')",timeout=30000)
        t.evaluate("""localStorage.setItem('audelia-mandarin-learned','["你好"]')""")
        route('weeks')
        click('pick:2')
        t.get_by_text('Start today',exact=True).wait_for()
        lab()
        print(engine,'listen, observe, assisted quiz and maths ok',flush=True)
        assert t.evaluate('!!navigator.serviceWorker.controller')
        running=False
        if engine=='chromium':context.set_offline(True)
        t.reload()
        t.get_by_text('1 / 4',exact=True).wait_for()
        lessons()
        route('practice/2')
        click('hear');t.wait_for_timeout(550)
        t.locator('[data-value="✏️"]').click()
        t.locator('.good').wait_for()
        route('write/0','#hanzi svg')
        click('trace')
        route('flagquiz','.flag')
        assert t.locator('.flag').evaluate('e=>e.naturalWidth>0')
        route('home','.hero')
        adult()
        showsection('Backups & old progress')
        click('migrate');click('migrateConfirm')
        showsection('Backups & old progress')
        with t.expect_download() as f:click('backup')
        backup=f.value.path()
        state=json.load(open(backup))
        learner=state['profiles'][0]
        assert learner['old']['audelia-mandarin-learned']==['你好']
        assert any(e['hint'] for e in learner['events'])
        assert any(e['skill']=='Maths +' and e['ok'] for e in learner['events'])
        showsection('Profiles')
        t.fill('#newName','Sample');click('newprofile')
        t.get_by_text('0 / 4',exact=True).wait_for()
        click('profiles')
        t.locator('dialog button',has_text='Audelia').click()
        t.get_by_text('1 / 4',exact=True).wait_for()
        t.reload()
        t.get_by_text('1 / 4',exact=True).wait_for()
        print(engine,'offline replay, flag, tracing, profile switching, save import and backup ok',flush=True)
        running=True
        if engine=='chromium':context.set_offline(False)
        other=b.new_page()
        other.goto(url)
        other.get_by_text('Start today',exact=True).wait_for()
        original=t;t=other
        adult();showsection('Backups & old progress')
        t.locator('#import').set_input_files(backup)
        click('confirmImport')
        click('lock');click('profiles')
        assert t.locator('dialog button',has_text='Audelia').count()==2
        t.locator('dialog button',has_text='Audelia').last.click()
        t.get_by_text('1 / 4',exact=True).wait_for()
        other.close();t=original
        for width,height in [(360,780),(820,1180),(1180,820)]:
            t.set_viewport_size({'width':width,'height':height})
            for name in ('home','explore','play','garden','dictionary','help','practice','tones','book','read/0/23','read/1/0','read/2/8','math','flag','lab','faith','guide/solat','quran/1','blend/0','blend/1','maze/19','pairs','shop','habitat','sentence','dictate','family','weeks','write/9'):
                route(name)
        route('daily/2/1','#numbers')
        for action in ['count/5','mode/quiz','input/pick','start']:
            t.locator('[data-num="'+action+'"]').click()
        for _ in range(5):
            t.locator('.num-picks button').first.click()
            t.locator('[data-num=check]').click()
        t.locator('[data-num=end]').click()
        t.get_by_text('Well done!',exact=True).wait_for()
        route('home','.hero')
        t.get_by_text('2 / 4',exact=True).wait_for()
        print(engine,'restore, daily quiz credit and responsive routes ok',flush=True)
        assert not errors,errors[:7]
    except BaseException:
        print(engine,t.url,t.locator('body').inner_text()[:440],errors[:4],flush=True)
        raise
    finally:b.close()
with sync_playwright() as pw:
    for engine in (sys.argv[1:] or ['chromium','webkit']):test(pw,engine)
