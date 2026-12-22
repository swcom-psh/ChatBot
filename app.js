'use strict';
(() => {
const $=id=>document.getElementById(id)
function el(tag,cls='',text=''){
  const node=document.createElement(tag)
  if(cls)node.className=cls
  if(text)node.textContent=text
  return node
}
const shapes={
 panel:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
 down:'<path d="m6 9 6 6 6-6"/>',up:'<path stroke-width="2.1" d="M12 19V5m-6 6 6-6 6 6"/>',
 edit:'<path d="M12 4H7a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4v-5M17 4l3 3m-11 8 1-4 8-8a2.12 2.12 0 0 1 3 3l-8 8Z"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',more:'<path stroke-width="3" d="M5 12h.01M12 12h.01M19 12h.01"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 book:'<path d="M12 6C8 4 5 4 2 5v14c3-1 6-1 10 1 4-2 7-2 10-1V5c-3-1-6-1-10 1Zm0 0v14"/>',
 lesson:'<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M12 17v4M8 21h8"/>',
 sheet:'<path d="M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm8 0v5h5M9 12h6m-6 4h4"/>',
 lab:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',
 video:'<circle cx="12" cy="12" r="9.5"/><path fill="currentColor" stroke="none" d="M10 7.8v8.4l6.5-4.2Z"/>',
 group:'<circle cx="6" cy="7" r="3"/><circle cx="18" cy="7" r="3"/><circle cx="12" cy="17" r="3"/><path d="M9 7h6M7.5 10l3 4.5m3 0 3-4.5"/>',
 chart:'<path d="M3 3v17h18M7 14l4-5 4 3 6-8"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a3 3 0 0 0-3-2H6a3 3 0 0 0-3 3v6a3 3 0 0 0 2 3"/>',
 chat:'<path d="M3 19.5 4.5 16A9 9 0 1 1 9 20.5L3 21Z"/>',
 back:'<path d="m10 5-7 7 7 7M4 12h17"/>',
 gpt:Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+' 12 12)" stroke="#1d1d1d" stroke-width="1.6" d="M8.6 10.04V5.95a5.25 5.25 0 0 1 9.8-1.51M8.6 10.04l6.8-3.93"/>').join(''),
 claude:Array.from({length:12},(_,i)=>'<path transform="rotate('+(i*30+7)+' 12 12)" stroke="none" fill="#d67550" d="m11.6 12.7-1.1-11.4 2.3-.45.1 11.85Z"/>').join(''),
 gemini:'<path fill="#4285ed" stroke="none" d="M12 0C12.8 6.5 17.5 11.2 24 12c-6.5.8-11.2 5.5-12 12-.8-6.5-5.5-11.2-12-12C6.5 11.2 11.2 6.5 12 0"/>'
}
let serial=0
function icon(name){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg')
  Object.entries({'aria-hidden':'true',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round'}).forEach(([k,v])=>s.setAttribute(k,v))
  s.innerHTML=shapes[name]||shapes.book
  if(name==='gemini'){
    const id='gem'+serial++
    s.innerHTML='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0.9" y2="1"><stop stop-color="#ec6e57"/><stop offset=".48" stop-color="#577aec"/><stop offset="1" stop-color="#2386fe"/></linearGradient></defs>'+shapes.gemini.replace('#4285ed','url(#'+id+')')
  }
  return s
}
function btn(cls,txt,name,act){
  const b=el('button',cls)
  b.type='button'
  if(name)b.append(icon(name))
  if(txt)b.append(el('span','',txt))
  b.onclick=act
  return b
}
document.querySelectorAll('[data-icon]').forEach(n=>n.prepend(icon(n.dataset.icon)))
const api=window.CLASSROOM?.api||''
const schoolURL=window.CLASSROOM?.schoolUrl||''
const schoolRPC=!!window.CLASSROOM?.internal&&!!window.google?.script?.run
const schoolReady=/^https:\/\/script\.google\.com\/(?:a\/macros\/sdhs\.gwe\.hs\.kr|macros)\/s\/[A-Za-z0-9_-]+\/exec$/.test(schoolURL)
const sample=!api&&!schoolRPC&&!window.CLASS_DEMO&&new URLSearchParams(location.search).get('preview')==='1'
const demo=window.CLASS_DEMO||(sample?{data:{lessons:[]}}:null)
const examples=[['group','군집의 중심점은 어떻게 정해?'],['chart','평균 절대 오차가 뭐야?'],['book','은닉층의 역할은?']]
// Standalone examples only. No links, school data, network requests or persistent history.
function sampleAnswer(q,previous){
  const topics=[
    [/중심점|군집|kmeans|k평균/,'k-평균 군집에서는 같은 군집에 속한 점들의 좌표를 각각 평균 내요. 가로 좌표의 평균과 세로 좌표의 평균을 짝지으면 새 중심점이 돼요.','두 점 (2, 4)와 (6, 8)이 한 군집에 있어요. 가로 좌표의 평균은 (2 + 6) ÷ 2 = 4, 세로 좌표의 평균은 (4 + 8) ÷ 2 = 6이에요. 새 중심점은 (4, 6)이에요.'],
    [/절대오차|평균오차|mae/,'예측값과 실제 값이 얼마나 떨어져 있는지 각각 구한 뒤 평균을 내요. 차이의 절댓값을 사용하므로 크게 예측한 경우와 작게 예측한 경우가 서로 상쇄되지 않아요.','실제 값이 10, 20이고 예측값이 12, 16이라면 차이의 절댓값은 2와 4예요. 평균 절대 오차는 (2 + 4) ÷ 2 = 3이에요.'],
    [/은닉층|신경망|딥러닝/,'은닉층은 입력층과 출력층 사이에 있어요. 앞 층에서 받은 값에 가중치를 곱해 더하고 편향을 더한 뒤, 활성화 함수를 거쳐 다음 층으로 보내요.','손글씨 숫자를 구별할 때 입력층에는 각 픽셀의 밝기가 들어가요. 은닉층은 여러 픽셀의 값을 조합해 획이나 곡선 같은 특징을 표현할 수 있어요. 출력층은 그 특징을 이용해 숫자를 구분해요.']
  ]
  const input=q.toLowerCase().replace(/[\s?-]/g,'')
  const more=/예시|예를|예제로|계산해|구체적/.test(input)
  let topic=topics.findIndex(([pattern])=>pattern.test(input))
  if(topic<0&&more)topic=previous?.topic??-1
  const text=topic<0?'체험에서는 군집의 중심점, 평균 절대 오차, 은닉층에 관한 예시를 볼 수 있어요. + 버튼에서 질문을 골라 보세요.':topics[topic][more?2:1]
  return {text,topic,ref:null,engine:'체험용 예시'}
}
const small=window.matchMedia('(max-width:910px)'), prompts=$('prompt')
const key='school.demo.2',ns='school:'+location.pathname+':'
const names={gpt:'GPT',claude:'클로드',gemini:'제미나이'}
const modes=[...document.querySelectorAll('[data-key]')]
const uuid=()=>crypto.randomUUID()
const cleanTitle=q=>q.replace(/\s+/g,' ').slice(0,48)
let profile=null,mode='gpt',chats=[],active=null,filter=0,busy=false,timer,token='',retry=null
function toast(message){
  $('toast').textContent=message;$('toast').hidden=false
  clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3900)
}
function drawer(open){
  document.body.classList.toggle('drawer',open)
  $('shade').hidden=!open
  if(small.matches)$('sidebar').inert=!open
  document.querySelector('main').inert=open
  if(open)$('collapse').focus()
}
$('collapse').onclick=()=>small.matches?drawer(false):document.body.classList.add('closed')
$('expand').onclick=()=>{
  document.body.classList.remove('closed')
  if(small.matches)drawer(true)
}
small.onchange=()=>{drawer(false);$('sidebar').inert=small.matches;document.body.classList.remove('closed')}
$('shade').onclick=()=>drawer(false)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('modal').open)drawer(false)
  if(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)&&profile&&!busy){e.preventDefault();findChat()}
})
function popup(title){
  drawer(false)
  $('dialogTitle').textContent=title
  const d=$('details');d.replaceChildren()
  if(!$('modal').open)$('modal').showModal()
  return d
}
const close=()=>$('modal').close()
$('close').onclick=close
$('modal').onclose=()=>{if(!$('modal').open)$('details').replaceChildren()}
$('modal').onclick=e=>{if(e.target===$('modal')&&!e.target.contains(document.elementFromPoint(e.clientX,e.clientY)?.parentNode))close()}
function providerReady(){
  return schoolRPC&&!!profile?.providers?.[mode]
}
function info(){
  const d=popup('수업 채팅 안내')
  if(sample||(!demo&&!api&&!schoolReady&&!schoolRPC)){
    d.append(el('p','','학교 로그인 연결을 준비하고 있어요. 체험 화면에서는 세 가지 예시 질문과 답변을 확인할 수 있어요.'),
      el('p','','답변을 본 뒤 “예시를 보여줘”라고 입력해 보세요. 대화는 다른 곳으로 전송되지 않으며 새로고침하면 사라져요.'))
    return
  }
  d.append(el('p','','인공지능 기초 수업용 채팅입니다. 세 모드는 화면을 바꾸며, 이전 대화 내용은 그대로 유지돼요.'))
  if(profile?.providers?.claude||profile?.providers?.gemini){
    const providers=Object.keys(profile.providers).filter(k=>profile.providers[k]).map(k=>names[k]).join('·')
    d.append(el('p','',providers+' 모드에서는 수업 자료를 찾아 AI가 설명해요. GPT 모드에서는 수업 자료를 바로 읽을 수 있어요.'),
      el('p','','AI에는 선택한 수업 내용과 질문 유형만 보내요. 계정과 질문 원문, 대화 기록은 보내지 않아요. AI 설명이 자료와 다를 수 있으니 출처도 확인하세요.'))
  }else if(schoolReady&&!profile){
    d.append(el('p','','GPT 모드는 수업 자료 검색을 지원해요. 학교 계정으로 로그인하면 클로드와 제미나이에서 AI 설명을 들을 수 있어요.'),
      el('p','','AI에는 선택한 수업 내용과 질문 유형만 보내요. 학교 계정과 질문 원문, 대화 기록은 보내지 않아요.'))
  }else d.append(el('p','',profile?.claude?'클로드 모드에서는 Claude가 자료에서 설명을 고를 수 있어요.':'세 모드 모두 수업 자료에서 직접 답을 찾아요. 외부 AI에 질문을 보내지 않아요.'))
  d.append(el('p','','답변 아래에서 수업 차시와 관련 자료를 확인할 수 있어요. 영상 시간은 편집한 복습 영상 기준이에요.'))
  d.append(el('p','quiet',demo?'이 기기에만 미리보기 대화가 저장돼요. 실제 학생 정보는 입력하지 마세요.':'학교 계정, 질문, 답변, 참고 자료를 담당 교사가 수업 기록에서 확인할 수 있어요. 개인정보는 적지 마세요.'))
}
$('info').onclick=$('engine').onclick=info
$('account').onclick=()=>{
  const d=popup(demo?'미리보기 계정':'학교 계정')
  d.append(el('p','',profile.email),btn('row','수업 채팅 안내','info',info))
  if(sample)d.append(btn('row','체험 마치기','back',()=>location.replace(location.pathname)))
  else if(demo)d.append(btn('row','이 기기의 미리보기 기록 지우기','close',()=>{
    const c=popup('미리보기 기록을 지울까요?')
    c.append(el('p','','이 기기에 저장한 미리보기 대화만 지워져요.'),btn('row','기록 지우기','close',()=>{
      try{localStorage.removeItem(key)}catch(_){}
      chats=[];reset();close()
    }))
  }))
  else {
    if(schoolRPC)d.append(el('p','quiet','이 화면에서 채팅을 종료해도 Google 계정은 로그인 상태로 남아요. 공용 PC에서는 Google 계정에서도 로그아웃하세요.'))
    d.append(btn('row',schoolRPC?'채팅 종료':'로그아웃','back',logout))
  }
}
function sync(){
  $('send').disabled=busy||!prompts.value.trim()
  prompts.readOnly=busy
  for(const id of ['account','create','brand','fresh','find','catalog','scope','course','selected'])$(id).disabled=busy||!profile
  document.querySelectorAll('#history button,#suggestions button,[data-key]').forEach(x=>x.disabled=busy)
  $('composer').classList.toggle('stacked',!!filter||prompts.value.includes('\n')||prompts.value.length>48)
  prompts.style.height='auto'
  if(prompts.scrollHeight)prompts.style.height=prompts.scrollHeight+'px'
}
prompts.oninput=sync
prompts.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){
    e.preventDefault();if(!$('send').disabled)$('composer').requestSubmit()
  }
}
function theme(next){
  mode=next
  document.body.dataset.mode=mode
  modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===mode)))
  const brand=$('brand')
  brand.replaceChildren(mode==='gpt'?icon('gpt'):mode==='claude'?'Claude':'Gemini')
  $('create').firstChild.replaceWith(icon(mode==='claude'?'plus':'edit'))
  const hello=$('hello');hello.replaceChildren()
  if(mode==='claude')hello.append(icon('claude'))
  hello.append(({gpt:'무엇을 도와드릴까요?',claude:'어디부터 시작할까요?',gemini:'안녕하세요!'}[mode]))
  prompts.placeholder={gpt:'수업 내용에 대해 물어보세요',claude:'무엇을 복습하고 싶나요?',gemini:'인공지능 기초 수업에 관해 질문하세요'}[mode]
  const ai=providerReady()
  $('engine').replaceChildren(sample?'예시 대화':ai?(mode==='claude'?'Claude':'Gemini')+' · 수업 자료':profile?.claude&&mode==='claude'?'Claude · 자료 검색':'수업 자료 검색',icon('down'))
  if(sample)prompts.placeholder='예시 주제에 관해 물어보세요'
  sync()
}
modes.forEach(b=>{b.prepend(icon(b.dataset.key));b.onclick=()=>theme(b.dataset.key)})
function showHistory(){
  const list=$('history');list.replaceChildren()
  if(!chats.length)list.append(el('p','quiet','아직 대화가 없습니다.'))
  for(const t of chats){
    const item=btn('row'+(active?.id===t.id?' active':''),t.title,'',()=>openChat(t.id))
    item.title=t.title
    if(active?.id===t.id)item.setAttribute('aria-current','true')
    list.append(item)
  }
}
function findChat(){
  const d=popup('채팅 검색'),input=el('input'),list=el('div')
  input.placeholder='대화 제목 검색';input.setAttribute('aria-label','대화 제목 검색')
  d.append(input,list)
  input.oninput=()=>{
    list.replaceChildren()
    for(const c of chats.filter(x=>x.title.toLowerCase().includes(input.value.trim().toLowerCase())))list.append(btn('row',c.title,'chat',()=>openChat(c.id)))
    if(!list.children.length)list.append(el('p','quiet','일치하는 대화가 없습니다.'))
  }
  input.oninput();input.focus()
}
$('find').onclick=findChat
function choose(id){
  filter=id
  const lesson=profile.lessons.find(l=>l.id===id)
  $('selected').hidden=!lesson
  $('selected').replaceChildren(lesson?lesson.num+'차시':'',icon('close'))
  $('selected').title=lesson?lesson.name+' · 선택 해제':''
  $('course').firstChild.textContent=lesson?lesson.num+'차시':'인공지능 기초'
  $('suggestions').replaceChildren()
  if(!lesson)for(const [i,q] of examples)$('suggestions').append(btn('',q,i,()=>{prompts.value=q;sync();$('composer').requestSubmit()}))
  else $('suggestions').append(btn('',lesson.name,'book',catalog))
  sync()
}
function catalog(){
  if(!profile)return
  if(sample){
    const list=popup('예시 질문')
    for(const [i,q] of examples)list.append(btn('row',q,i,()=>{close();prompts.value=q;sync();prompts.focus()}))
    return
  }
  const d=popup('수업 자료'),input=el('input'),list=el('div')
  d.append(el('p','quiet','차시를 선택하면 해당 수업 자료 안에서 답을 찾아요.'))
  input.placeholder='차시 또는 수업 이름';input.setAttribute('aria-label',input.placeholder)
  d.append(input,list)
  input.oninput=()=>{
    list.replaceChildren()
    const choices=[{num:0,id:0,name:'전체 차시'},...profile.lessons.slice().sort((a,b)=>a.num-b.num)]
    for(const l of choices){
      const title=(l.num?l.num+'차시  ':'')+l.name
      if(!title.replaceAll(' ','').includes(input.value.trim().replaceAll(' ','')))continue
      list.append(btn('row'+(l.id===filter?' active':''),title,'book',()=>{choose(l.id);close();prompts.focus()}))
    }
    if(!list.children.length)list.append(el('p','quiet','일치하는 차시가 없습니다.'))
  }
  input.oninput()
}
$('course').onclick=$('scope').onclick=$('catalog').onclick=catalog
$('selected').onclick=()=>choose(0)
function roomLink(place,label,shape='book'){
  if(!/^https:\/\/classroom\.google\.com\/[a-zA-Z0-9_/?=&.%+-]*$/.test(place.url))return null
  const a=el('a','ref classroom-link')
  a.href=place.url;a.target='_blank';a.rel='noopener noreferrer'
  a.append(icon(shape),el('span','',label),el('span','ext','↗'))
  a.title=place.name+' · '+place.title
  return a
}
function classChoices(x){
  const d=popup('클래스룸에서 열기')
  d.append(el('strong','',x.title),el('p','quiet',x.where))
  for(const dest of x.destinations){
    const row=roomLink(dest,dest.name+' · '+dest.title,x.type)
    if(row)d.append(row)
  }
}
function sources(ref,picked){
  const d=popup('참고 자료')
  for(const x of ref.items){
    const line=el('div','entry')
    line.append(el('strong','',x.title),el('small','',x.where))
    if(picked===x)line.style.boxShadow='inset 0 0 0 1px var(--accent)'
    if(demo&&['book','lab','sheet'].includes(x.type)){
      const source=profile.lessons.find(l=>x.type==='sheet'?l.sheet===x.title:l.id===(x.lesson||ref.lesson))
      x.url=source?.links?.[x.type]
    }
    if(/^https:\/\/(docs\.google\.com\/document\/d\/|drive\.google\.com\/file\/d\/|colab\.research\.google\.com\/drive\/)/.test(x.url||'')&&!x.video){
      const link=el('a','','자료 열기 ↗')
      link.href=x.url;link.target='_blank';link.rel='noopener noreferrer'
      line.append(link)
    }
    d.append(line)
    if(schoolRPC&&x.destinations)for(const dest of x.destinations){
      const a=roomLink(dest,dest.name+' · '+dest.title,x.type)
      if(a)line.append(a)
    }
    if(x.video&&(demo?.movies[x.video.id]||x.url)){
      const action=btn('row',x.video.time+'부터 영상 보기','video',()=>movie(ref,x))
      d.append(action)
    }
  }
}
function movie(ref,x){
  const d=popup(x.title),local=demo?.movies[x.video.id]
  if(local){
    const player=el('video')
    player.controls=true;player.playsInline=true;player.autoplay=true
    player.src=local+'#t='+x.video.at
    player.addEventListener('loadedmetadata',()=>{player.currentTime=x.video.at},{once:true})
    player.onerror=()=>d.prepend(el('p','','같은 프로젝트 안의 수업 영상 폴더에서 원본 파일을 확인해 주세요.'))
    d.append(player)
  }else if(/^https:\/\/(drive\.google\.com|(?:www\.)?youtube\.com|youtu\.be)\//.test(x.url||'')){
    const link=el('a','','학교 계정으로 영상 열기 ↗')
    link.href=x.url;link.target='_blank';link.rel='noopener noreferrer'
    d.append(link)
  }else d.append(el('p','','재생 링크가 등록되지 않았어요. 복습 영상에서 아래 시간을 찾아보세요.'))
  d.append(el('p','',x.video.time+'부터 · '+ref.items[0].where),btn('row','자료 전체 보기','back',()=>sources(ref,x)))
}
function writeText(box,value){
  const parts=value.split(/~~~(?:python)?\s*\n?/)
  parts.forEach((s,i)=>{
    if(i%2){box.append(el('pre','',s.trimEnd()));return}
    for(const p of s.split(/\n\n+/))if(p.trim())box.append(el('p','',p.trim()))
  })
}
function turnView(t){
  const turn=el('article','turn'),reply=el('div','reply'),body=el('div','prose')
  turn.append(el('div','ask',t.question),reply)
  if(t.mode!=='gpt'){
    const symbol=el('div','symbol');symbol.append(icon(t.mode));reply.append(symbol)
  }
  reply.append(body)
  writeText(body,t.text)
  if(t.ref){
    const links=el('div','refs')
    links.setAttribute('aria-label','참고 자료')
    for(const x of t.ref.items){
      const label=x.type==='lesson'?x.title:x.type==='book'?'교과서 '+x.where:x.type==='video'?'복습 영상 '+x.video.time:x.where
      const places=schoolRPC?x.destinations:null
      const caption=places?.length&&!places.some(p=>p.matched)?label+' · 클래스룸':label
      const direct=places?.length===1&&roomLink(places[0],caption,x.type)
      const chip=direct||btn('ref',caption+(places?.length?' ↗':''),x.type,()=>places?.length?classChoices(x):x.type==='video'?movie(t.ref,x):sources(t.ref,x))
      chip.title=x.title+' · '+x.where+(direct?' · '+places[0].name+' · '+places[0].title:'')
      chip.dataset.type=x.type
      links.append(chip)
    }
    body.append(links)
    if(schoolRPC&&t.ref.items.some(i=>i.destinations)){
      const first=t.ref.items[0].destinations?.[0]
      const loc=first?.matched&&t.ref.items[0]?.destinations?.length===1?' · '+first.title:''
      body.append(btn('source-detail','자료 위치'+loc,'info',()=>sources(t.ref)))
    }
  }
  const meta=el('div','meta'),copy=btn('square','','copy',async()=>{
    try{
      await navigator.clipboard.writeText(t.text+(t.ref?'\n\n'+t.ref.items.map(x=>x.title+' · '+x.where).join('\n'):''))
      toast('답변과 출처를 복사했어요.')
    }catch(_){toast('복사 권한을 확인해 주세요.')}
  })
  copy.title='답변 복사';copy.setAttribute('aria-label','답변 복사')
  meta.append(copy,el('span','',names[t.mode]+' 모드 · '+t.engine));body.append(meta)
  return turn
}
function render(){
  $('room').classList.toggle('empty',!active)
  $('thread').replaceChildren(...(active?.turns||[]).map(turnView))
  showHistory();sync()
  requestAnimationFrame(()=>{$('scroll').scrollTop=$('scroll').scrollHeight})
}
function reset(){
  active=null;retry=null;drawer(false);prompts.value=''
  choose(0);render()
  if(!small.matches)prompts.focus()
}
$('create').onclick=$('fresh').onclick=$('brand').onclick=reset
async function openChat(id){
  if(busy)return
  close();drawer(false);busy=true;sync()
  try{
    active=demo?chats.find(c=>c.id===id):await request('read',{id})
    retry=null;prompts.value='';choose(profile.lessons.some(l=>l.id===active.filter)?active.filter:0);theme(active.mode);render()
  }catch(e){handle(e)}
  finally{busy=false;sync()}
}
const errors={
  AUTH:'Google 로그인을 완료하지 못했어요. 다시 시도해 주세요.',
  SESSION:'로그인 시간이 끝났어요. 학교 계정으로 다시 로그인해 주세요.',
  DOMAIN:'등록된 @sdhs.gwe.hs.kr 학교 계정으로 로그인해 주세요.',
  SETUP:'학교 로그인 서버 설정이 필요합니다. 담당 선생님에게 알려 주세요.',
  INPUT:'질문을 1,200자 이내로 입력해 주세요.',
  MISSING:'이 계정에서 열 수 없는 대화입니다.',
  PRIVATE:'전화번호, 이메일 등 개인정보를 빼고 다시 입력해 주세요.',
  BUSY:'저장 중이에요. 잠시 후 다시 전송해 주세요.',
  LIMIT:'질문이 너무 많아요. 1분 후 다시 시도해 주세요.',
  CHANGED:'다른 창에서 대화가 바뀌었어요. 목록에서 이 대화를 다시 열어 주세요.',
  SERVER:'학교 서버와 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'
}
function handle(e){
  if(e.message==='EXPIRED_REQUEST')return
  if(['SESSION','DOMAIN'].includes(e.message))lock()
  const msg=errors[e.message]||errors.SERVER
  if(!profile)$('loginNote').textContent=msg
  else toast(msg)
}
async function request(op,fields={}){
  if(schoolRPC){
    const session=token
    let timer
    try{
      const result=await new Promise((resolve,reject)=>{
        timer=setTimeout(()=>reject(Error('SERVER')),120000)
        window.google.script.run
          .withSuccessHandler(resolve)
          .withFailureHandler(()=>reject(Error('SERVER')))
          .classroom({op,token:session,...fields})
      })
      if(!result?.ok)throw Error(result?.error||'SERVER')
      return result.data
    }finally{
      clearTimeout(timer)
      if(op!=='logout'&&session!==token)throw Error('EXPIRED_REQUEST')
    }
  }
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(api))throw Error('SETUP')
  const res=await fetch(api,{method:'POST',redirect:'follow',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({op,token,...fields})})
  if(!res.ok)throw Error('SERVER')
  const data=await res.json()
  if(!data.ok)throw Error(data.error)
  return data.data
}
$('composer').onsubmit=async e=>{
  e.preventDefault()
  const q=prompts.value.trim()
  if(busy||!q||!profile)return
  if(/[\w.+-]+@[\w.-]+\.\w+|01[016789][ -]?\d{3,4}[ -]?\d{4}|\b\d{6}-?[1-4]\d{6}\b/.test(q)){toast(errors.PRIVATE);return}
  const id=active?.id||'',revision=active?.turns.length||0
  const signature=JSON.stringify([q,id,revision,mode,filter])
  if(!retry||retry.signature!==signature)retry={signature,requestId:uuid()}
  const requestId=retry.requestId
  busy=true;prompts.value='';sync()
  $('room').classList.remove('empty')
  const pending=el('article','turn')
  pending.append(el('div','ask',q),el('div','pending','수업 자료를 찾고 있어요…'))
  $('thread').append(pending);$('scroll').scrollTop=$('scroll').scrollHeight
  try{
    if(demo){
      const answer=sample?sampleAnswer(q,active?.turns.at(-1)):Search.lookup(demo.data,q,active?.turns||[],filter)
      active={id:id||uuid(),title:active?.title||cleanTitle(q),updated:Date.now(),mode,filter,turns:[...(active?.turns||[]),{...answer,question:q,mode,requestId}]}
    }else active=await request('ask',{question:q,id,revision,mode,filter,requestId})
    chats=[active,...chats.filter(c=>c.id!==active.id)]
    if(demo&&!sample)try{localStorage.setItem(key,JSON.stringify(chats))}catch(_){toast('이 브라우저에서 기록을 저장할 수 없어요.')}
    retry=null;render();$('history').scrollTop=0
    if(!small.matches)prompts.focus()
  }catch(err){
    if(profile&&err.message!=='EXPIRED_REQUEST'){prompts.value=q;render()}
    handle(err)
  }finally{busy=false;sync()}
}
function lock(){
  clearTimeout(idleTimer)
  busy=false
  drawer(false);close()
  profile=null;chats=[];active=null;retry=null;filter=0;token=''
  $('thread').replaceChildren();$('history').replaceChildren();$('suggestions').replaceChildren();prompts.value=''
  $('username').textContent='학교 계정';$('status').textContent='로그인 전';$('avatar').textContent='학'
  $('access').hidden=false;$('room').hidden=true
  document.body.classList.add('locked')
  $('loginNote').textContent=api||schoolReady||schoolRPC?'':'학교 로그인 서버 연결 전입니다.'
  if(schoolRPC){
    $('login').hidden=true
    const home=el('a','','로그인 화면으로 돌아가기')
    home.href='https://swcom-psh.github.io/ChatBot/'
    home.target='_top'
    $('loginNote').parentNode.querySelector('.privacy').replaceChildren(home,el('p','','공용 PC에서는 Google에서도 로그아웃하세요.'))
  }
  try{sessionStorage.removeItem(ns+'session')}catch(_){}
  sync()
}
async function logout(){
  const p=request('logout').catch(()=>null)
  lock()
  if(schoolRPC)$('loginNote').textContent='채팅을 종료했어요.'
  await p
}
function enter(p){
  profile=p;chats=p.chats
  $('access').hidden=true;$('room').hidden=false
  document.body.classList.remove('locked')
  $('username').textContent=demo?'미리보기':p.email.split('@')[0]
  $('status').textContent=demo?'이 기기에만 저장':'학교 계정'
  $('avatar').textContent=demo?'미':p.email[0].toUpperCase()
  $('foot').textContent=demo?'인공지능 기초 미리보기 · 대화는 이 기기에만 저장됩니다.':'질문과 답변은 담당 교사에게 기록됩니다. 개인정보를 입력하지 마세요.'
  theme(mode);reset()
}
const base64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
$('login').onclick=async()=>{
  if(schoolReady){
    const chooser=new URL('https://accounts.google.com/AccountChooser')
    chooser.searchParams.set('hd','sdhs.gwe.hs.kr')
    chooser.searchParams.set('continue',schoolURL+'?mode='+mode)
    location.assign(chooser.href)
    return
  }
  $('login').disabled=true
  try{
    const config=await request('info')
    if(location.origin+location.pathname!==config.redirectUri)throw Error('SETUP')
    const verifier=base64(crypto.getRandomValues(new Uint8Array(48)))
    const challenge=base64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))))
    const state=uuid()
    sessionStorage.setItem(ns+'flow',JSON.stringify({state,verifier,mode,at:Date.now()}))
    const query=new URLSearchParams({client_id:config.clientId,redirect_uri:config.redirectUri,scope:'openid email',response_type:'code',
      state,code_challenge:challenge,code_challenge_method:'S256',hd:'sdhs.gwe.hs.kr',prompt:'select_account'})
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+query)
  }catch(e){handle(e);$('login').disabled=false}
}
async function start(){
  drawer(false);theme('gpt')
  if(schoolRPC){
    token=window.CLASSROOM.session
    mode=Object.hasOwn(names,window.CLASSROOM.mode)?window.CLASSROOM.mode:'gpt'
    $('access').hidden=false
    document.body.classList.add('locked')
    $('login').hidden=true
    $('loginNote').classList.add('setup')
    $('loginNote').textContent='내 대화를 불러오고 있어요…'
    try{enter(await request('list'))}catch(e){lock();handle(e)}
    return
  }
  if(sample){
    enter({email:'예시 대화 체험',lessons:[],chats:[],claude:false})
    $('catalog').replaceChildren(icon('book'),'예시 질문')
    $('scope').title=$('course').title='예시 질문'
    $('scope').setAttribute('aria-label','예시 질문')
    $('username').textContent='체험 중';$('avatar').textContent='체'
    $('status').textContent='새로고침 시 초기화'
    $('foot').textContent='체험용 예시 3개 · 대화는 새로고침하면 사라집니다. 개인정보를 입력하지 마세요.'
    return
  }
  if(demo){
    let saved=[]
    try{saved=JSON.parse(localStorage.getItem(key)||'[]')}catch(_){}
    enter({email:'교사용 미리보기',lessons:demo.data.lessons,chats:Array.isArray(saved)?saved:[],claude:false})
    return
  }
  const query=new URLSearchParams(location.search)
  if(query.has('code')||query.has('error'))history.replaceState(null,'',location.pathname)
  if(schoolReady){
    lock()
    $('login').disabled=false
    $('trySample').hidden=false
    $('loginNote').classList.add('setup')
    $('loginNote').textContent='Google 계정 선택 화면에서 학교 계정을 선택하세요.'
    return
  }
  if(!api){
    lock()
    $('login').disabled=true
    $('trySample').hidden=false
    $('loginNote').classList.add('setup')
    $('loginNote').textContent='학교 로그인 준비 중'
    document.querySelector('.privacy').textContent='로그인 없이 예시 질문 세 개로 화면을 체험할 수 있어요. 대화는 저장되지 않아요.'
    return
  }
  const saved=sessionStorage.getItem(ns+'session')
  lock()
  try{
    $('login').disabled=true
    if(query.has('code')||query.has('error')){
      const flow=JSON.parse(sessionStorage.getItem(ns+'flow')||'null')
      sessionStorage.removeItem(ns+'flow')
      if(!flow||flow.state!==query.get('state')||!query.get('code')||Date.now()-flow.at>600000)throw Error('AUTH')
      $('loginNote').textContent='학교 계정을 확인하고 있어요…'
      token=(await request('login',{code:query.get('code'),verifier:flow.verifier})).token
      mode=flow.mode
    }else if(saved)token=saved
    if(token){
      const p=await request('list')
      sessionStorage.setItem(ns+'session',token)
      enter(p)
    }
  }catch(e){handle(e)}
  finally{$('login').disabled=false}
}
window.addEventListener('pageshow',e=>{if(e.persisted&&!demo)location.reload()})
// Clear private conversations from unattended shared classroom computers.
let idleTimer
function checkIdle(){
  if(demo||!profile)return
  clearTimeout(idleTimer)
  idleTimer=setTimeout(()=>{
    if(profile){logout();$('loginNote').textContent='15분 동안 사용하지 않아 채팅을 종료했어요.'}
  },900000)
}
for(const type of ['pointerdown','keydown','wheel','touchstart'])window.addEventListener(type,checkIdle,{passive:true})
window.addEventListener('resize',sync)
start().then(checkIdle).catch(handle)
})()
