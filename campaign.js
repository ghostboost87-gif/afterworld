function shuffle(a){
 const b=a.slice()
 for(let i=b.length-1;i>0;i--){let j=rand(i+1);[b[i],b[j]]=[b[j],b[i]]}
 return b
}
function peopleData(){
 return heroes.map(([id,name,era,lead,war,int,pol,cha,tech],i)=>{
 let skill=tech>=94?'치료':int>=96?['화계','혼란','복병'][i%3]:war>=92?['돌격','반격','강행'][i%3]:['격려','연사','수전','산악전','이간'][i%5]
 return {id,name,era,lead,war,int,pol,cha,tech,skill,city:-1,f:-1,rank:'장수',status:'재야',age:21+rand(20),life:68+rand(26),xp:0,glory:0,loyal:72+i%22,ambition:35+(i*17+lead)%62,duty:50+(cha+i)%48,temper:war>85?'과감':int>=85?'신중':'온건',affinity:i%9,forms:['어림','방원',keys[2+i%9]]}
 })
}
function buildMap(){
 return geography.map(a=>({...a,links:a.links.slice(),f:-1,pop:a.capital?54000:21000,gold:1000,food:3400,farm:42,trade:38,industry:35,infra:35,goods:0,order:74,heart:70,wall:38,troops:0,reserve:1250,train:54,morale:72}))
}
function divided(cities){
 // Grow three connected fronts, then move border cities without splitting a region.
 for(let attempt=0;attempt<120;attempt++){
 let seeds=shuffle(cities).slice(0,3),sets=seeds.map(x=>new Set([x.id])),free=new Set(cities.map(x=>x.id))
 seeds.forEach(x=>free.delete(x.id))
 const edge=s=>[...new Set([...s].flatMap(i=>cities[i].links))].filter(i=>!s.has(i))
 while(free.size){
 let changed=false
 for(let s of shuffle(sets)){
 let options=edge(s).filter(i=>free.has(i))
 if(!options.length)continue
 let score=i=>cities[i].links.filter(j=>s.has(j)).length
 let id=shuffle(options).sort((a,b)=>score(b)-score(a))[0]
 s.add(id);free.delete(id);changed=true
 }
 if(!changed)throw Error('고립된 도시')
 }
 for(let step=0;step<100;step++){
 sets.sort((a,b)=>a.size-b.size)
 if(sets[2].size-sets[0].size<=2)return sets.map(s=>[...s])
 let moved=false
 for(let s of sets){
 for(let id of shuffle(edge(s))){
 let t=sets.find(u=>u.has(id))
 if(t.size<=s.size+1)continue
 let seen=new Set([[...t].find(i=>i!==id)])
 for(let i of seen)for(let j of cities[i].links)if(j!==id&&t.has(j))seen.add(j)
 if(seen.size!==t.size-1)continue
 t.delete(id);s.add(id);moved=true;break
 }
 if(moved)break
 }
 if(!moved)break
 }
 }
 throw Error('삼국 배치 실패')
}
function generate(mode){
 let cities=buildMap(),people=peopleData(),n=[15,3,1][mode],palette=shuffle(D.colors.split(' '))
 if(mode===1)palette=shuffle([pick(['127aff','574bee','6351be']),pick(['dc263b','ec7214','dc2c89']),pick(['16b550','8bad12','0dbeab'])])
 let score=p=>p.lead*2+p.pol+p.cha
 let rulers=shuffle(people.slice().sort((a,b)=>score(b)-score(a)).slice(0,40)).slice(0,n)
 let others=shuffle(people.filter(p=>!rulers.includes(p)))
 let groups
 if(mode===0){
 let available=shuffle(cities.filter(a=>a.links.length>=3)),seeds=[]
 while(seeds.length<n){
 let next=available.find(x=>!seeds.some(b=>b.links.includes(x.id)))||available[0]
 seeds.push(next);available.splice(available.indexOf(next),1)
 }
 groups=seeds.map(x=>[x.id])
 }else groups=mode===1?divided(cities):[cities.map(x=>x.id)]
 let states=groups.map((group,id)=>{
 let order=shuffle(group),hq=order[0],r=rulers[id]
 for(let i of order){cities[i].f=id;cities[i].troops=1600}
 Object.assign(cities[hq],{troops:4600,gold:1800,food:6100})
 let squad=[r,...others.splice(0,[4,24,69][mode])]
 squad.forEach((p,j)=>Object.assign(p,{f:id,city:order[j%group.length],status:'재직',rank:j?'장수':'군주'}))
 return {id,name:r.name+' 연합',color:palette.pop(),fame:20,hq}
 })
 let places=shuffle(cities)
 others.forEach((p,i)=>{p.city=places[i].id;p.status=i%3?'재야':'은거'})
 let options=[]
 if(mode===2){
 options=shuffle(people.filter(p=>p.rank==='장수'&&p.status==='재직'&&cities[p.city].links.length>=3&&!cities[p.city].capital)).slice(0,6).map(p=>p.id)
 }
 return {version:3,mode,year:D.year,states,cities,people,options,t:0,me:0,diff:1,ap:4,log:[],wars:[],rel:{},defense:true,subject:mode===2,independent:false}
}
function base(){return g.cities[g.baseId]}
function controls(x){return !!x&&x.f===g.me&&(!g.subject||x===base())}
function leader(){return g.subject?g.people.find(p=>p.id===g.hero):lord(g.me)}
function begin(choice,diff){
 g.diff=diff
 if(g.subject){
 let p=g.people.find(q=>q.id===choice)
 g.hero=choice;g.baseId=p.city;p.rank='태수'
 let recruits=g.people.filter(q=>q.f===-1).slice(0,3)
 for(let q of recruits){q.city=p.city;q.status='재야'}
 }else g.me=choice
 c=home();g.ap=limit();tab='재건';layer='';view=focusMap()
 log(g.subject?c.name+' 통치권을 받았습니다. 인재를 모아 반란을 준비하십시오.':D.modes[g.mode]+' · '+name(g.me)+' 재건 시작')
 close();render()
}
function breakAway(x,p){
 let old=x.f,id=g.states.length
 let paint=pick(D.colors.split(' ').filter(k=>!alive().some(f=>f.color===k)))||rand(16777216).toString(16).padStart(6,'0')
 g.states.push({id,name:p.name+' 연합',color:paint,fame:20,hq:x.id})
 x.f=id;x.auto=false
 for(let q of men(x)){q.f=id;q.rank=q===p?'군주':'장수'}
 relation(id,old).score=0
 log(x.name+' · '+p.name+' 독립')
 return id
}
function revolt(){
 if(!g.subject||!controls(c)||!g.ap)return
 modal('독립 선언',c.name+'의 주둔 인원과 자원을 이끌고 '+name(g.me)+'에서 독립합니다. 이후 모든 외교와 출정이 가능합니다.<p>'+btn('독립 선포',()=>{
 let p=leader()
 g.me=breakAway(c,p);g.subject=false;g.independent=true;g.revoltMonth=g.t;g.surrender=null
 done(p.name+' 연합 창설',p)
 },'red')+'</p>')
}
let draftMode=0,level=1
function start(mode=draftMode,reroll=true){
 if(!Number.isInteger(mode))mode=draftMode
 if($('level')&&$('box').open)level=val('level')
 draftMode=mode
 if(reroll)g=generate(mode)
 c=g.cities[g.states[0].hq];view=fullMap();render()
 let options=mode===2?g.options.map(id=>g.people.find(p=>p.id===id)):g.states.map(f=>lord(f.id))
 let cards=options.map(p=>{
 let a=g.cities[p.city],id=mode===2?p.id:p.f
 let roster=mode===2?'통치 예정 · '+a.name:g.people.filter(q=>q.f===p.f&&q!==p).map(q=>q.name).join(' · ')
 return btn('<i style="background:'+color(p.f)+'"></i><span title="'+roster+'">'+p.name+'　'+a.name+'<small>'+(mode===2?'지방 장수':towns(p.f).length+'개 도시')+' · 통솔 '+p.lead+' · 정치 '+p.pol+' · 매력 '+p.cha+'</small></span>',()=>{level=val('level');begin(id,level)},'choice')
 }).join('')
 let preview='<svg class="preview" viewBox="0 0 1199 1312"><defs><clipPath id="previewLand"><path d="'+coast+'"/></clipPath></defs><g clip-path="url(#previewLand)"><path fill="#26445a" d="'+coast+'"/>'+districts().replaceAll('districtMask','previewMask')+'</g>'+g.cities.map(a=>'<circle cx="'+a.x+'" cy="'+a.y+'" fill="'+color(a.f)+'" r="'+(a.f<0?3:6)+'"/>').join('')+options.map(p=>{let a=g.cities[p.city];return '<circle cx="'+a.x+'" cy="'+a.y+'" class="hqDot" r="14" fill="'+color(a.f)+'" stroke="white" stroke-width="4"><title>'+a.name+' · '+p.name+'</title></circle>'}).join('')+'</svg>'
 modal('멸망 이후의 세계　<small>2030년 1월</small>','<p>대재앙 이후, 역사 속 영웅의 기억을 품은 생존자들이 무너진 도시를 다시 일으킵니다.</p>'+D.modes.map((m,i)=>btn(m,()=>start(i),i===mode?'lit':'')).join('')+btn('세력 재생성',()=>start(mode))+btn('기록 불러오기',()=>files(true))+'<select id="level">'+['쉬움','보통','어려움'].map((d,i)=>'<option '+(i===level?'selected':'')+'>'+d+'</option>').join('')+'</select><p>'+['15개 연합이 각자 한 도시에서 출발합니다. 군주를 선택하세요.','서로 연결된 세 권역의 군주 중 하나를 선택하세요.',name(0)+' 산하에서 시작합니다. 지방 장수를 선택하세요.'][mode]+'</p><div class="setup">'+preview+'<div class="choices">'+cards+'</div></div><small>가상 전쟁 무대이며 실제 국가의 영유권과 관계없습니다.</small>',true,true)
 if(typeof document.querySelectorAll==='function'){let dots=document.querySelectorAll('.hqDot');document.querySelectorAll('.choice').forEach((el,i)=>{el.onmouseenter=()=>dots[i].classList.add('pulse');el.onmouseleave=()=>dots[i].classList.remove('pulse')})}
}
