// Each row defines a label, icon, base cost in funds, and operator skill.
const commandGroups={
 재건:[['도시 복구','gear',120,'tech'],['자원 확보','box',0,'pol'],['주민 관리','heart',80,'cha'],['자동 운영','scroll',0]],
 군사:[['병력 모집','person',160,'lead'],['부대 정비','sword',90,'lead'],['방어 구축','castle',100,'tech'],['출정','flag',0]],
 인재:[['인재 탐색','help',60,'int'],['인재 영입','person',80,'cha'],['인사 관리','book',0],['인원 이동','link',0]],
 외교:[['협상','hands',100],['교역','coins',0],['공작','scroll',100],['통합 제안','crown',100]]
}
const orderInfo=Object.fromEntries(Object.values(commandGroups).flat().map(([label,icon,cost,skill])=>[label,{icon,cost,skill}]))
const policies=['균형 발전','도시 재건 우선','자원 확보 우선','군사 강화 우선']
const fieldNames={infra:'기반시설',industry:'산업',farm:'농업',trade:'상업',order:'치안',heart:'민심',wall:'방어시설',train:'훈련도',morale:'사기',gold:'자금',food:'식량',goods:'물자',troops:'병력',reserve:'예비 병력',pop:'인구'}
const limits=['infra','industry','farm','trade','order','heart','wall','train','morale']
const infrastructure=x=>x.infra??x.industry
const recovery=x=>Math.round((infrastructure(x)+x.industry)/2)
const production=x=>Math.round((x.farm+x.trade+x.industry)/3)
const localStaff=x=>men(x).slice().sort((a,b)=>((b.pol+b.tech+b.lead)-(a.pol+a.tech+a.lead)))
function operator(x,skill){
 const staff=men(x)
 return staff.find(p=>p.id===x.manager&&x.auto)||staff.slice().sort((a,b)=>b[skill]-a[skill])[0]
}
function plan(x,k){
 const {cost,skill}=orderInfo[k],person=operator(x,skill)
 const v=person?.[skill]??45,n=Math.floor(v/10)
 let changes={},reason=''
 switch(k){
 case '도시 복구':changes={industry:4+n,infra:5+n,trade:2};break
 case '자원 확보':changes={farm:3+n,trade:2+n,gold:35+v,food:240+4*v,goods:4+n};break
 case '주민 관리':changes={order:5+n,heart:4+n};break
 case '병력 모집':{
  let needed=360+v*4,res=Math.min(needed,x.reserve),vol=Math.min(needed-res,Math.max(0,x.pop-2000))
  if(res+vol<100)reason='예비 병력과 지원 가능한 인구가 부족합니다'
  changes={troops:res+vol,reserve:-res,pop:-vol,heart:res?-3:0,train:-4};break
 }
 case '부대 정비':changes={train:5+n,morale:4+n};if(!x.troops)reason='주둔 병력이 없습니다';break
 case '방어 구축':changes={wall:5+n};break
 }
 for(let key in changes){
  const initial=key==='infra'?infrastructure(x):x[key]||0
  if(limits.includes(key))changes[key]=cap(initial+changes[key])-initial
  if(key==='goods')changes[key]=Math.min(Math.max(0,9999-initial),changes[key])
 }
 if(!reason&&!Object.values(changes).some(n=>n>0))reason='이미 최대치입니다'
 if(x.gold<cost)reason='자금 '+cost+' 필요'
 const detail=Object.entries(changes).filter(([,v])=>v).map(([k,v])=>fieldNames[k]+' '+(v>0?'+':'')+v).join(' · ')
 return {cost,person,changes,reason,detail}
}
function perform(x,k){
 const result=plan(x,k)
 if(result.reason)return null
 x.infra??=x.industry
 x.gold-=result.cost
 for(let [key,v] of Object.entries(result.changes))x[key]=(x[key]||0)+v
 gain(result.person)
 return k+' · '+result.detail
}
function runPolicy(x,policy){
 const frontier=near(x).some(y=>y.f!==x.f)
 const emergency=x.food<Math.max(400,x.troops*.15)||x.gold<90
 let tasks=[]
 if(emergency)tasks.push('자원 확보')
 if(Math.min(x.order,x.heart)<55)tasks.push('주민 관리')
 const military=[]
 if(x.train<65||x.morale<55)military.push('부대 정비')
 if(x.troops<(frontier?4800:2400)&&x.heart>=50)military.push('병력 모집')
 military.push('방어 구축','부대 정비')
 if(policy===policies[1])tasks.push('도시 복구','방어 구축')
 if(policy===policies[2])tasks.push('자원 확보')
 if(policy===policies[3])tasks.push(...military)
 if(frontier&&x.troops<2500)tasks.push('병력 모집')
 let needs=[['도시 복구',recovery(x)],['주민 관리',(x.heart+x.order)/2],['부대 정비',(x.train+x.morale)/2],['방어 구축',x.wall],['자원 확보',(x.farm+x.trade)/2]]
 tasks.push(...needs.sort((a,b)=>a[1]-b[1]).map(t=>t[0]),'자원 확보')
 for(let k of new Set(tasks)){
  let msg=perform(x,k)
  if(msg){x.lastAuto=msg;return true}
 }
 return false
}
function setupPolicy(){
 let staff=localStaff(c),manager=staff.find(p=>p.id===c.manager)
 if(manager)staff=[manager,...staff.filter(p=>p!==manager)]
 modal('자동 운영 · '+c.name,'<p>담당 인재　'+(staff.length?select('manager',staff,p=>p.name+' · 정치 '+p.pol+' / 기술 '+p.tech+' / 통솔 '+p.lead):'현지 운영팀')+'</p><p>매월 자원 상황에 맞춰 명령 한 가지를 실행합니다. 운영 비용은 해당 도시에서 지불하며 추가 행동력은 들지 않습니다.</p>'+policies.map(k=>btn(k,()=>{
  c.auto=true;c.policy=k;c.manager=staff[valIf('manager')]?.id||null;c.lastAuto=''
  done(c.name+' · '+k+' 설정')
 },c.auto&&(c.policy||policies[0])===k?'lit':'')).join('')+(c.auto?btn('운영 해제',()=>{c.auto=false;c.manager=null;done(c.name+' 자동 운영 해제')},'red'):''))
}
const candidates=x=>g.people.filter(p=>((p.status==='포로'||p.status==='재야')&&p.city===x.id)||(p.status==='재직'&&p.rank!=='군주'&&near(x).includes(g.cities[p.city])&&p.f!==x.f))
const destinations=x=>near(x).filter(y=>y.f===x.f)
const targets=x=>near(x).filter(y=>y.f!==x.f&&!relation(y.f,x.f).type)
function scan(x){
 let found=g.people.filter(p=>p.status==='은거'&&p.city===x.id)
 x.gold-=orderInfo['인재 탐색'].cost
 found.forEach(p=>p.status='재야')
 return found.length?found.map(p=>p.name).join(', ')+' 발견':'숨은 인재를 찾지 못했습니다'
}
function recruit(x,p){
 let diplomat=operator(x,'cha')||lord(x.f),cha=diplomat?.cha||55
 let chance=p.status==='재야'?65+Math.floor(cha/3):90-p.loyal+Math.floor(cha/4)-Math.abs((diplomat?.affinity||0)-p.affinity)*4
 x.gold-=80
 if(rand(100)>=chance)return p.name+' 영입 실패'
 Object.assign(p,{f:x.f,city:x.id,rank:'장수',status:'재직',loyal:65})
 return p.name+' 합류'
}
function staffDesk(){
 const roster=g.people.filter(p=>p.f===g.me&&p.status==='재직'&&(!g.subject||p.city===c.id)).sort((p,q)=>(q.city===c.id)-(p.city===c.id))
 modal('인사 관리','<p>각 인재의 소속 도시에서 비용을 지불합니다.</p>'+roster.map(p=>stat(btn(p.name,()=>profile(p)),g.cities[p.city].name+' · '+p.rank+' · 충성 '+p.loyal+'　'+btn('관리',()=>personnel(p)))).join(''))
}
function personnel(p){
 let x=g.cities[p.city],fixed=p.rank==='군주'||g.subject&&p.id===g.hero
 modal('인사 관리 · '+p.name,'<p>'+x.name+' · 자금 '+fmt(x.gold)+' · '+p.rank+' · 충성 '+p.loyal+'</p>'+['태수 임명','군사 임명','해임','포상','보물 하사'].map((k,i)=>{
 let cost=[80,80,0,80,350][i]
 return btn(k+' · '+cost,()=>{
 if(x.gold<cost)return warn('자금 부족')
 if(i>=3){p.loyal=cap(p.loyal+15);if(i===4)p.glory+=5}
 else{
 if(!i)men(x).filter(q=>q.rank==='태수').forEach(q=>q.rank='장수')
 p.rank=['태수','군사','장수'][i]
 }
 x.gold-=cost;done(p.name+' · '+k,p)
 },'',x.gold<cost||(i<3&&(fixed||g.subject||p.rank===['태수','군사','장수'][i]))||(i===3&&p.loyal===100))
 }).join('')+'<p>해임 시 직책을 내려놓고 일반 장수로 남습니다.</p>'+btn('목록',staffDesk))
}
function movement(){
 const staff=men(c),cities=destinations(c)
 modal('인원 이동',select('who',staff,p=>p.name+' · '+p.rank)+select('to',cities,x=>x.name+' · 식량 '+(x.land==='산'?100:50))+btn('이동',()=>{
 let p=staff[val('who')],x=cities[val('to')],cost=x.land==='산'?100:50
 if(c.food<cost)return warn('식량 부족')
 c.food-=cost;p.city=x.id;if(p.rank==='태수')p.rank='장수'
 done(p.name+' → '+x.name,p)
 }))
}
const tradeTerms=[['식량 매입','gold',100,'food',600],['식량 판매','food',600,'gold',75],['물자 매입','gold',90,'goods',15],['물자 판매','goods',15,'gold',65]]
function exchange(x,y,i){
 const [title,give,pay,get,qty]=tradeTerms[i]
 if((x[give]||0)<pay||(y[get]||0)<qty)return false
 x[give]-=pay;y[give]=(y[give]||0)+pay;y[get]-=qty;x[get]=(x[get]||0)+qty
 const r=relation(x.f,y.f);r.score=cap(r.score+3)
 return true
}
function trading(){
 let other=alive().filter(f=>f.id!==g.me),local=destinations(c)
 modal('교역 · '+c.name,other.map(f=>stat(btn(flag(f.id),()=>market(f.id)),'자금 '+fmt(sum(towns(f.id),'gold'))+' · 식량 '+fmt(sum(towns(f.id),'food')))).join('')+(local.length?'<h3>아군 수송</h3><p>자금 200 · 식량 500 · 병력 400</p>'+select('to',local)+btn('수송',()=>{
 if(!transfer(c,local[val('to')]))return warn('수송할 자원 또는 병력이 부족합니다')
 done('아군 수송 완료')
 },'',c.gold<200||c.food<500||c.troops<=400):''))
}
function transfer(x,y){
 if(x.gold<200||x.food<500||x.troops<=400)return false
 for(let [key,v] of Object.entries({gold:200,food:500,troops:400})){x[key]-=v;y[key]+=v}
 return true
}
function market(id){
 modal('교역 · '+name(id),tradeTerms.map(([title,give,pay,get,qty],i)=>{
 let y=towns(id).sort((a,b)=>(b[get]||0)-(a[get]||0))[0]
 return stat(btn(title,()=>{if(exchange(c,y,i))done(y.name+' · '+title);else warn('재고가 부족합니다')},'',(c[give]||0)<pay||(y[get]||0)<qty),fieldNames[give]+' −'+pay+' → '+fieldNames[get]+' +'+qty+' · 상대 재고 '+fmt(y[get]||0))
 }).join('')+btn('거래처 변경',trading))
}
function intelligence(){
 modal('정보 수집',alive().filter(f=>f.id!==g.me).map(f=>btn(flag(f.id),()=>{
 let x=towns(f.id).sort((a,b)=>b.troops-a.troops)[0],p=operator(c,'int')
 c.gold-=100
 let msg=f.name+' · 주력 '+x.name+' 병력 '+fmt(x.troops)+' · 방어 '+x.wall+' · 식량 '+fmt(x.food)+' · 지휘 '+(men(x)[0]?.name||'현지 부대')
 done(msg,p);modal('정보 보고',msg)
 })).join(''))
}
function order(k){
 if(blocked(k))return
 if(orderInfo[k].skill&&!k.startsWith('인재')){const msg=perform(c,k);if(msg)done(c.name+' · '+msg);return}
 switch(k){
 case '자동 운영':return setupPolicy()
 case '출정':return march()
 case '인재 탐색':return done(scan(c),operator(c,'int'))
 case '인재 영입':{
 let pool=candidates(c)
 return modal(k,'<p>시도할 때마다 자금 80을 씁니다.</p>'+pool.map(p=>stat(btn(p.name,()=>{let envoy=operator(c,'cha');done(recruit(c,p),envoy)}),p.status+' · '+g.cities[p.city].name+' · 충성 '+p.loyal)).join(''))
 }
 case '인사 관리':return staffDesk()
 case '인원 이동':return movement()
 case '협상':return modal(k,['동맹','불가침','휴전','파기','친선','조공','송환','원군','공동 공격'].map(t=>btn(t==='파기'?'동맹 파기':t,()=>diplomacy(t),'',c.gold<(['친선','조공'].includes(t)?200:100))).join(''))
 case '교역':return trading()
 case '공작':return modal(k,['회유','이간','유언비어'].map(t=>btn(t,()=>diplomacy(t))).join('')+btn('정보 수집',intelligence))
 case '통합 제안':return diplomacy('항복 권고')
 }
}
const descriptions={
 '자동 운영':'담당 인재와 방침 선택 · 매월 도시 자원으로 1회 실행',
 '병력 모집':'예비 병력을 먼저 동원하고 부족분은 생존 인구에서 모집',
 '출정':'인접한 비조약 도시 선택 · 병력 100명 이상 출정, 100명 잔류 · 병력 10명당 식량 1',
 '인재 탐색':'이 도시에 은거한 빙의자를 찾아 영입 후보에 추가',
 '인재 영입':'현지 재야·포로 또는 인접 세력 장수 영입 시도 · 실패해도 비용 소모',
 '인사 관리':'소속 인재의 직책과 충성도 관리 · 소속 도시 자금 0~350',
 '인원 이동':'인접 아군 도시로 이동 · 식량 50, 산악 100',
 '협상':'동맹·불가침·휴전·파기 등 · 친선 및 조공은 자금 200',
 '교역':'식량 600 또는 물자 15를 자금과 교환 · 아군 수송도 가능',
 '공작':'회유·이간·유언비어·정보 수집 · 다른 세력 필요',
 '통합 제안':'상대 병력의 3배 이상일 때 항복과 합병 제안'
}
function blocked(k){
 if(!controls(c))return '직접 통치하는 도시를 선택하세요'
 if(!g.ap)return '이번 달 행동력을 모두 사용했습니다'
 const info=orderInfo[k]
 if(g.subject&&(['인원 이동','출정'].includes(k)||commandGroups.외교.some(row=>row[0]===k)))return '독립 후 이용 가능'
 if(info.cost>c.gold)return '자금 '+info.cost+' 필요'
 if(info.skill&&!k.startsWith('인재'))return plan(c,k).reason
 if(k==='출정'){
 if(!targets(c).length)return '공격 가능한 인접 도시 없음'
 if(c.troops<200||c.food<10)return '병력 200 · 식량 10 필요'
 }
 if(k==='인재 영입'&&!candidates(c).length)return '영입 대상 없음'
 if(k==='인사 관리'&&!g.people.some(p=>p.status==='재직'&&p.f===g.me&&controls(g.cities[p.city])))return '소속 인재 없음'
 if(k==='인원 이동'){
 if(!men(c).length)return '주둔 인재 없음'
 if(!destinations(c).length)return '인접 아군 도시 없음'
 if(!destinations(c).some(y=>c.food>=(y.land==='산'?100:50)))return '이동 식량 부족'
 }
 if(commandGroups.외교.some(row=>row[0]===k)){
 let others=alive().filter(f=>f.id!==g.me)
 if(!others.length&&!(k==='교역'&&destinations(c).length))return '다른 세력 없음'
 if(k==='교역'&&!(destinations(c).length&&c.gold>=200&&c.food>=500&&c.troops>400)&&!tradeTerms.some(([,key,pay,get,qty])=>(c[key]||0)>=pay&&g.cities.some(y=>y.f>=0&&y.f!==c.f&&(y[get]||0)>=qty)))return '거래 가능한 재고 부족'
 if(k==='통합 제안'&&!others.some(f=>army(g.me)>=army(f.id)*3))return '상대 병력의 3배 필요'
 }
 return ''
}
function commandButton([k,icon,cost,skill]){
 const why=blocked(k),preview=skill&&!k.startsWith('인재')?plan(c,k):null
 const tip=[why,descriptions[k],preview?.detail,preview&&(preview.person?.name||'현지 운영팀')+' 담당',cost?'자금 '+cost:'', '실행 시 행동력 1'].filter(Boolean).join(' · ')
 return '<div class="hint" tabindex="'+(why?0:-1)+'" data-tip="'+tip+'">'+btn(ico(icon)+'<span>'+k+(why?'<small>'+why+'</small>':'')+'</span>',()=>order(k),k==='출정'?'red':'',!!why)+'</div>'
}
function cityDetails(){
 let team=men(c)
 modal(c.name+' 상세 정보',stats({농업:c.farm,상업:c.trade,산업:c.industry,기반시설:infrastructure(c),치안:c.order,민심:c.heart,방어시설:c.wall,예비병력:c.reserve,훈련도:c.train,사기:c.morale,월식량소비:Math.ceil(c.troops/50),태수:team.find(p=>p.rank==='태수')?.name||'—'})+'<p>복구율은 기반시설과 산업의 평균, 생산력은 농업·상업·산업의 평균입니다.</p>'+(c.auto?'<p>'+ (c.policy||policies[0])+' · '+(team.find(p=>p.id===c.manager)?.name||'현지 대행')+'<br>'+(c.lastAuto||'다음 달부터 운영')+'</p>':'')+'<h3>주둔 인재</h3>'+team.map(p=>btn(p.name,()=>profile(p))).join(''))
}
function panels(){
 const own=controls(c),team=men(c)
 const metrics=[['생존 인구',c.pop,'person'],['전투 병력',c.troops,'flag'],['보유 자금',c.gold,'coins'],['식량',c.food,'wheat'],['물자',c.goods||0,'box'],['소속 인재',team.length,'crown']]
 const gauges=[['복구율',recovery(c)],['생산력',production(c)],['안정도',c.order],['지지도',c.heart],['방어력',c.wall]]
 const trait={산:'방어 전투 우위',평:'식량 생산 +10%',해:'교역 수입 +10%',강:'식량 생산 +10%'}[c.land]
 const title=own?(c.auto?c.policy||policies[0]:g.subject?'지방 통치':'직접 운영'):''
 const node=$('panel')
 node.className='console'+(compact?' compact':'')
 node.innerHTML=`<div class="banner ${c.name==='서울'?'seoul':''}"><div class="crest">${lord(c.f)?portrait(lord(c.f),'lord-portrait'):ico('hall')}</div><div><h1>${c.name}<em>${g.states[c.f]?.hq===c.id?'본부':c.capital?'중심지':'거점'}</em></h1><div>${flag(c.f)}　${title}</div></div></div>
 <div class="inventory">${metrics.map(([label,n,i])=>'<div>'+ico(i)+label+'<b>'+fmt(n)+'</b></div>').join('')}</div>
 <div class="statusHead">도시 상태 ${btn('상세 정보',cityDetails,'inspect')}</div>
 <div class="gauges">${gauges.map(([label,n])=>'<div>'+label+'<meter value="'+n+'" max="100"></meter><b>'+n+'</b></div>').join('')}</div>
 <div class="special">${ico('hill')}<b>${c.trait}</b>${trait}</div>
 ${own?'<div class="ap">행동력 <b>'+g.ap+' / '+limit()+'</b>'+(g.subject?btn('반란',revolt,'red',!g.ap):'')+'</div><div class="categories">'+Object.keys(commandGroups).map((k,i)=>btn(ico(['gear','sword','person','hands'][i])+k,()=>{tab=k;render()},tab===k?'lit':'')).join('')+'</div><div class="orders">'+commandGroups[tab].map(commandButton).join('')+'</div>':'<div class="ap">직접 통치하는 도시를 선택하세요.</div>'+near(c).filter(x=>!g.subject&&x.f===g.me&&targets(x).includes(c)).map(x=>btn(x.name+'에서 출정',()=>{let y=c;c=x;render();march(y)},'red',!g.ap||x.food<10||x.troops<200)).join('')}
 <section class="routes"><h3>${ico('link')}연결 도시</h3><div>${near(c).map(x=>btn(x.name,()=>{c=x;view=focusMap();render()})).join('')}</div></section>`
}
function proposalChance(x,id,k){
 const chief=lord(x.f),r=relation(id,x.f)
 return cap(r.score+Math.floor((chief?.pol||60)/5)+(k==='이간'&&men(x).some(q=>q.skill==='이간')?20:0)+(lord(id)?.temper==='과감'?-10:5)+(men(x).some(p=>p.rank==='군사')?10:0))
}
function treaty(x,id,k){
 if(x.gold<100||x.f===id||!towns(id).length)return false
 let r=relation(id,x.f)
 if(k==='항복 권고'&&army(x.f)<army(id)*3)return false
 if(k==='파기'&&!r.type)return false
 x.gold-=100
 if(k==='파기'){r.type='';r.score=5;r.until=0;return true}
 if(rand(100)>=proposalChance(x,id,k))return false
 if(k==='항복 권고')absorb(id,x.f)
 else Object.assign(r,{type:k,until:g.t+(k==='동맹'?24:6)})
 return true
}
function subordinates(){
 const self=leader()
 return g.people.filter(p=>p!==self&&p.status==='재직'&&p.f===g.me&&controls(g.cities[p.city]))
}
function myStaff(sort='loyal',asc=true){
 const cols={name:'이름',city:'주둔지',rank:'직책',loyal:'충성도',lead:'통솔',war:'무력',int:'지력',pol:'정치',cha:'매력',tech:'기술'}
 const value=(p,key)=>key==='city'?g.cities[p.city].name:p[key]
 const list=subordinates().sort((a,b)=>{
  const x=value(a,sort),y=value(b,sort)
  return (asc?1:-1)*(typeof x==='number'?x-y:x.localeCompare(y,'ko'))
 })
 const back=()=>myStaff(sort,asc)
 const head=Object.entries(cols).map(([key,label])=>'<th>'+btn(label+(sort===key?(asc?' ▲':' ▼'):''),()=>myStaff(key,key===sort?!asc:['name','city','rank','loyal'].includes(key)))+'</th>').join('')
 const rows=list.map(p=>'<tr>'+Object.keys(cols).map(k=>{
  let cell=value(p,k)
  if(k==='name')cell=btn(cell,()=>{profile(p);$('box').insertAdjacentHTML('beforeend',btn('인재 목록',back))})
  if(k==='city')cell=btn(cell,()=>{c=g.cities[p.city];view=focusMap();close();render()})
  return '<td class="'+(k==='loyal'&&p.loyal<60?'disloyal':'')+'">'+cell+'</td>'
 }).join('')+'</tr>').join('')
 modal('인재　'+list.length+'명',list.length?'<p class="note">이름을 누르면 열전이 열리고, 주둔지를 누르면 해당 도시로 이동합니다.</p><table class="staff"><thead><tr>'+head+'</tr></thead><tbody>'+rows+'</tbody></table>':'<p>현재 소속 인재가 없습니다. 인재 탭에서 인재를 탐색하고 영입하세요.</p>',false,true)
}

