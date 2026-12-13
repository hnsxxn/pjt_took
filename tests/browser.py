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
  x.set_default_timeout(15000);x.on('pageerror',lambda e:print('error',e))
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
  if not i:
   for action in ['나의 숲','숲 미리보기','다음 단계','내 숲으로','뒤로']:btn(x,action).click()
  x.reload();x.locator('svg').wait_for()
 a.get_by_label('메시지',exact=True).wait_for()
 btn(a,'나의 숲').click()
 a.get_by_text('씨앗 하나',exact=True).wait_for()
 btn(a,'뒤로').click()
 btn(d,'로그인').wait_for()
 creds(d,'test1');btn(d,'로그인').click()
 field=a.get_by_label('메시지',exact=True)
 for width in [320,375,430]:
  a.set_viewport_size({'width':width,'height':760})
  box=btn(a,'보내기').bounding_box()
  arrow=btn(a,'보내기').locator('svg').bounding_box()
  frame=field.locator('..').bounding_box()
  assert box['width']==box['height']==44
  for axis,length in [('x','width'),('y','height')]:
   assert abs((box[axis]+box[length]/2)-(arrow[axis]+arrow[length]/2))<.51
  assert abs(frame['y']+frame['height']/2-box['y']-22)<.51
  assert abs(frame['x']+frame['width']-box['x']-44-6)<.51
 field.fill('고치기 전');btn(a,'보내기').click()
 btn(a,'문장 수정').click()
 field.wait_for()
 assert field.input_value()=='고치기 전'
 a.wait_for_timeout(710)
 for i,x in enumerate([a,d]):
  x.get_by_label('메시지',exact=True).fill(['오늘','반가워'][i]);btn(x,'보내기').click()
 a.get_by_text('반가워').wait_for()
 assert '고치기 전' not in d.locator('body').inner_text()
 assert '광고 예시' not in a.locator('body').inner_text()
 btn(a,'대화 종료').click();btn(a,'꽃을 남기고 종료').click();a.get_by_label('메시지',exact=True).wait_for()
 btn(d,'나의 숲').click()
 d.get_by_text('첫 새싹',exact=True).wait_for()
 d.get_by_text('누군가 남긴 고마움이 꽃으로 피었어요.',exact=True).wait_for()
 assert '잎새' not in d.locator('body').inner_text()
 btn(d,'뒤로').click()
 btn(a,'설정').click();btn(a,'로그아웃').click();btn(a,'로그인').wait_for()
 a.reload();btn(a,'로그인').wait_for()
 a.goto('http://localhost:3127/?embedded&forest')
 a.get_by_text('광고 예시',exact=True).wait_for()
 for action in ['숲 미리보기','밤','봄','다음 단계','소리 켜기','소리 끄기']:btn(a,action).click()
 a.get_by_text('작은 숲',exact=True).wait_for()
 btn(a,'이 풍경 적용하기').click()
 assert '상자' not in a.locator('body').inner_text()
 btn(a,'숲 미리보기').click()
 assert btn(a,'밤').get_attribute('aria-pressed')=='true' or btn(a,'밤').get_attribute('aria-selected')=='true'
 print('PASS')
