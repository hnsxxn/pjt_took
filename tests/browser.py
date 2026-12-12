from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 c=b.new_context(viewport={'width':375,'height':760})
 a,d=c.new_page(),c.new_page()
 def btn(x,n):return x.get_by_role('button',name=n,exact=True)
 def creds(x,name):
  x.get_by_label('아이디').fill(name)
  x.get_by_label('비밀번호').fill('temporary-test-only')
 for i,x in enumerate([a,d]):
  x.set_default_timeout(9500);x.on('pageerror',lambda e:print('error',e))
  x.goto('http://localhost:3127/?embedded'+('&second' if i else ''))
  x.locator('svg').wait_for()
 for i,x in enumerate([a,d]):
  for j,n in enumerate(['다음','시작하기','회원가입']):
   btn(x,n).wait_for()
   if not i:assert x.locator('body').is_visible()
   btn(x,n).click()
  creds(x,'test'+str(i))
  if not i:x.get_by_text('자동 로그인').click()
  x.get_by_text('만 19세 이상이며',exact=False).click()
  btn(x,'가입하고 시작하기').click()
  x.get_by_label('메시지',exact=True).wait_for()
  x.reload();x.locator('svg').wait_for()
 a.get_by_label('메시지',exact=True).wait_for()
 btn(d,'로그인').wait_for()
 creds(d,'test1');btn(d,'로그인').click()
 for i,x in enumerate([a,d]):
  x.get_by_label('메시지',exact=True).fill(['오늘','반가워'][i]);btn(x,'보내기').click()
 a.get_by_text('반가워').wait_for();btn(a,'대화 종료').click();a.get_by_label('메시지',exact=True).wait_for()
 btn(a,'설정').click();btn(a,'로그아웃').click();btn(a,'로그인').wait_for()
 a.reload();btn(a,'로그인').wait_for();print('PASS')
