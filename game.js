'use strict'
const $=id=>document.getElementById(id),D=scenario,forms=D.forms,keys=Object.keys(forms)
let g,c,B,view=[599.5,656,1312],actions=[],drag,tab='재건'
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)],cap=(x,m=100)=>Math.max(0,Math.min(m,Math.round(x))),sum=(a,k)=>a.reduce((s,x)=>s+x[k],0)
const btn=(label,fn,cl='',off=false)=>'<button class="'+cl+'" '+(off?'disabled':'')+' onclick="actions['+(actions.push(fn)-1)+']()">'+label+'</button>'
const grid=s=>'<div class=grid>'+s+'</div>',stat=(k,v)=>'<div class=stat>'+k+'<b>'+v+'</b></div>',stats=o=>grid(Object.entries(o).map(a=>stat(...a)).join(''))
const select=(id,a,f=x=>x.name)=>'<select id='+id+'>'+a.map((x,i)=>'<option value='+i+'>'+f(x)+'</option>').join('')+'</select>',val=id=>+$ (id).value
function modal(title,s,lock=false,wide=false){
 $('box').className=wide?'wide':''
 $('box').innerHTML=(lock?'':'<div style="float:right">'+btn('닫기 ×',close)+'</div>')+'<h2>'+title+'</h2>'+s
 $('box').oncancel=e=>{if(lock)e.preventDefault()}
 if(!$('box').open)$('box').showModal()
 $('box').scrollTop=0
}
function close(){$('box').close()}
const towns=f=>g.cities.filter(x=>x.f===f),army=f=>sum(towns(f),'troops'),alive=()=>g.states.filter(x=>towns(x.id).length)
const men=x=>g.people.filter(p=>p.city===x.id&&p.status==='재직'),lord=f=>g.people.find(p=>p.f===f&&p.rank==='군주'&&p.status==='재직')
const name=f=>g.states[f]?.name||'빈 거점',color=f=>'#'+(g.states[f]?.color||'495769'),flag=f=>'<span class=badge style="background:'+color(f)+'">'+name(f)+'</span>'
const portraitCell=p=>Math.max(0,Math.min(99,(parseInt(String(p?.id||'H001').replace('H',''),10)||1)-1));
const portrait=(p,cls='')=>{const n=portraitCell(p),x=n%10,y=Math.floor(n/10);return '<div role="img" aria-label="'+p.name+'" title="'+p.name+'" class="portrait '+cls+'" style="'+(cls==='lord-portrait'?'width:100%;height:100%;border:0;':'')+'background-image:url(\'portraits.svg\');background-position:'+((x/9)*100)+'% '+((y/9)*100)+'%"></div>'}
const near=x=>x.links.map(i=>g.cities[i]),home=()=>g.subject?(controls(base())?base():null):towns(g.me).find(x=>x.id===g.states[g.me].hq)||towns(g.me)[0],year=()=>g.year+Math.floor(g.t/12),month=()=>g.t%12+1
function log(s){g.log.unshift(year()+'.'+month()+'　'+s);g.log.length=Math.min(250,g.log.length)}
function fullMap(){return [599.5,656,Math.max(1312,1199*$('map').clientHeight/$('map').clientWidth)]}
function focusMap(){return [...artPoints[c.id],610]}
function camera(){
 let m=$('map'),[x,y,h]=view,w=h*m.clientWidth/m.clientHeight
 if(w>=1199)x=599.5;else x=Math.max(w/2,Math.min(1199-w/2,x))
 if(h>=1312)y=656;else y=Math.max(h/2,Math.min(1312-h/2,y))
 view=[x,y,h]
 m.setAttribute('viewBox',[x-w/2,y-h/2,w,h].join(' '))
}
function zoom(k){view[2]=Math.max(165,Math.min(2200,view[2]*k));camera();drawMarkers()}
$('map').onwheel=e=>{e.preventDefault();let r=e.currentTarget.getBoundingClientRect(),h=view[2];zoom(e.deltaY>0?1.18:.84);view[0]+=(e.clientX-r.x-r.width/2)*(h-view[2])/r.height;view[1]+=(e.clientY-r.y-r.height/2)*(h-view[2])/r.height;camera()}
$('map').onpointerdown=e=>{drag=[e.clientX,e.clientY,...view];e.currentTarget.setPointerCapture(e.pointerId);drag.site=e.target.dataset.i??e.target.closest('[data-i]')?.dataset.i}
$('map').onpointermove=e=>{if(drag){for(let i=0;i<2;i++)view[i]=drag[i+2]+(drag[i]-[e.clientX,e.clientY][i])*view[2]/$('map').clientHeight;camera()}}
$('map').onpointerup=e=>{if(drag&&drag.site!=null&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){c=g.cities[drag.site];render()}drag=null}
window.onresize=()=>{camera();drawMarkers()}
let showKey=false,showLands=true,territoryCache
// Illustration anchors by city ID. Simulation coordinates remain in geography.js.
const artPoints=[[596,343],[561,397],[518,311],[425,332],[714,487],[689,814],[713,763],[664,860],[967,1000],[1014,960],[897,990],[974,1116],[857,1103],[606,252],[443,190],[700,164],[347,331],[251,367],[416,519],[589,627],[592,686],[814,562],[962,481],[803,623],[967,788],[910,184],[1009,94],[613,886],[608,818],[636,1019],[843,932],[740,1103],[657,1123],[563,1140],[824,983],[957,928],[566,1093],[667,1067],[937,1231],[497,432],[297,211],[255,601],[650,551],[880,431],[791,226],[778,723],[1013,1041],[733,952],[515,740],[1030,872],[405,110],[522,121],[594,168],[909,123],[1014,215],[1100,266],[981,312],[893,324],[1004,381],[446,263],[260,295],[88,295],[163,343],[58,464],[152,415],[329,402],[256,453],[319,497],[412,472],[345,556],[180,654],[422,581],[567,505],[804,477],[922,547],[635,730],[942,725],[851,764],[884,818],[951,840],[522,867],[575,856],[548,927],[663,922],[737,894],[820,863],[884,902],[613,950],[671,975],[550,986],[587,1037],[516,1041],[490,1092],[505,1152],[627,1175],[708,1157],[734,1039],[880,1051],[951,1056],[910,1118],[497,665],[514,594],[180,490]]
const artCoast='M0 193L34 165 99 155 156 114 198 128 244 86 272 78 300 129 337 113 383 66 395 34 459 29 522 44 573 35 554 0H1034L1073 28 1072 106 1109 133 1170 150 1199 126 1199 169 1151 202 1183 249 1158 281 1114 287 1090 318 1057 310 1029 347 1026 387 966 409 955 467 935 529 911 549 860 572 808 577 774 601 767 625 808 651 858 672 886 710 951 730 966 772 1000 817 1029 867 1014 912 1021 964 1009 1017 992 1072 977 1129 923 1124 889 1148 864 1129 823 1145 805 1132 763 1147 744 1186 702 1168 660 1192 626 1183 595 1210 576 1177 550 1198 524 1160 481 1183 474 1144 501 1119 466 1100 502 1083 481 1044 506 1009 543 1007 516 970 535 949 497 909 511 885 454 869 510 849 560 834 587 787 570 764 504 766 483 732 437 743 412 712 450 674 494 647 470 620 415 627 383 624 418 584 381 545 354 565 301 583 256 613 192 658 146 666 192 609 238 584 283 540 271 495 236 490 182 517 168 506 138 554 85 600 63 565 37 572 0 530Z M851 1246Q932 1146 1003 1215Q988 1274 857 1270Z'
function mapBase(){
 return `<defs>
 <image id="world" href="world.png" width="1199" height="1312"/>
 <linearGradient id="seaX"><stop offset=".77" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
 <linearGradient id="seaY" x2="0" y2="1"><stop stop-color="black"/><stop offset=".22" stop-color="white"/><stop offset=".78" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
 <mask id="sea"><rect width="360" height="550" fill="url(#seaX)"/></mask>
 <mask id="fade"><rect width="360" height="550" fill="url(#seaY)"/></mask>
 <clipPath id="land"><path d="${artCoast}"/></clipPath></defs>
 <use href="#world"/>
 <g transform="translate(0 645)" mask="url(#fade)"><g mask="url(#sea)"><svg width="360" height="550" viewBox="1039 425 157 330" preserveAspectRatio="none"><use href="#world"/></svg></g></g>
 <svg y="1202" width="423" height="110" viewBox="0 672 352 89" preserveAspectRatio="none"><use href="#world"/></svg>
 <g id="lands" pointer-events="none" clip-path="url(#land)"></g><g id="network" pointer-events="none"></g><g id="markers"></g>`
}

function drawMarkers(){
 if(!$('markers')||!c)return
 const center=artPoints[c.id]
 let links='<path d="M600 687l9-14h55l9 14-9 14h-55Z" fill="#0b1a28" stroke="#b09e7e"/><text x="636" y="691" text-anchor="middle" fill="#cbd4d6" font-size="10">◇</text>',labels=''
 for(const a of g.cities){
 const [x,y]=artPoints[a.id], selected=a===c,adj=c.links.includes(a.id)
 if(adj)links+='<path d="M'+center.join(' ')+'L'+x+' '+y+'" stroke="#061020" stroke-width="4"/><path d="M'+center.join(' ')+'L'+x+' '+y+'" stroke="#8affff" stroke-width="2.3" stroke-dasharray="5 4"/>'
 let w=[5,15].includes(a.id)?44:[11,13,16,19,21,36,38,41,47,63,83].includes(a.id)?39:Math.max(30,a.name.length*6+10)
 let h=w>37?15:12
 let edge=selected?'#ffdd77':adj?'#69ffff':a.f<0?'#afbccc':color(a.f)
 let value=layer==='자원'?fmt(a.gold)+' / '+fmt(a.food):layer==='세력'?name(a.f):layer==='지형'?{평:'평야',산:'산악',강:'하천',해:'해안'}[a.land]:''
 const ruler=g.states[a.f]?.hq===a.id?lord(a.f):null,pi=ruler?portraitCell(ruler):-1,px=pi%10,py=Math.floor(pi/10),avatar=ruler?'<circle cx="'+(-w-17)+'" cy="-2" r="14" fill="#071425" stroke="'+edge+'" stroke-width="2"/><svg x="'+(-w-30)+'" y="-15" width="26" height="26" viewBox="'+(px*64)+' '+(py*64)+' 64 64"><image href="portraits.svg" width="640" height="640"/></svg>':'';
 labels+='<g transform="translate('+x+' '+y+')" class="city" data-i="'+a.id+'"><title>'+a.name+' · '+name(a.f)+' · 병력 '+fmt(a.troops)+(ruler?' · 군주 '+ruler.name:'')+'</title>'+avatar+
 '<path d="M-'+w+' 0l8 -'+h+'H'+(w-8)+'l8 '+h+' -8 '+h+'H-'+(w-8)+'Z" fill="'+(selected?'#59330c':'#071425')+'" stroke="'+edge+'" stroke-width="'+(selected?3:1.6)+'"/>'+
 '<text text-anchor="middle" y="'+(w>37?5:4)+'" fill="'+(selected?'#ffecb3':'#ffffff')+'" font-size="'+(w>37?15:12)+'">'+a.name+'</text>'+
 '<rect x="-13" y="'+(h-1)+'" width="26" height="4" rx="2" stroke="'+(a.f===g.me?'white':'#081321')+'" fill="'+(a.f<0?'#667486':color(a.f))+'"/>'+
 '<rect x="-21" y="-33" width="42" height="37" fill="transparent"/>'+
 (value?'<rect x="-34" y="-29" width="68" height="13" rx="3" fill="#050f20" stroke="'+edge+'"/><text text-anchor="middle" y="-19" fill="#ffebac" font-size="9">'+value+'</text>':'')+'</g>'
 }
 $('network').innerHTML=links
 $('markers').innerHTML=labels
}
function draw(){
 if(!$('markers'))$('map').innerHTML=mapBase()
 paintLands();updateKey();camera();drawMarkers()
}

function districts(art=false){
 const cities=art?g.cities.map(a=>({...a,x:artPoints[a.id][0],y:artPoints[a.id][1]})):g.cities
 const key=cities.map(a=>[a.x,a.y,a.f,color(a.f)].join()).join('|')
 if(territoryCache?.key===key)return territoryCache.svg
 let fills='',edges='',labels=''
 const point=([x,y])=>[x.toFixed(1),y.toFixed(1)].join(',')
 for(let a of cities){
 let poly=[[0,0],[1199,0],[1199,1312],[0,1312]]
 for(let b of cities)if(a!==b){
 const side=([x,y])=>(x-(a.x+b.x)/2)*(b.x-a.x)+(y-(a.y+b.y)/2)*(b.y-a.y)
 let next=[]
 poly.forEach((p,i)=>{
 let q=poly[(i+1)%poly.length],u=side(p),v=side(q)
 if(u<=0)next.push(p)
 if((u<=0)!=(v<=0))next.push(p.map((x,j)=>x+(q[j]-x)*u/(u-v)))
 })
 poly=next
 }
 let outline=[]
 poly.forEach((p,i)=>{
 let q=poly[(i+1)%poly.length],dx=q[0]-p[0],dy=q[1]-p[1],n=Math.ceil(Math.hypot(dx,dy)/5)
 if(!n)return
 let segment=[point(p)]
 for(let j=1;j<n;j++){
 let x=p[0]+dx*j/n,y=p[1]+dy*j/n,k=Math.sin(Math.PI*j/n)*Math.min(1,n/7)
 segment.push(point([x+k*(3*Math.sin(y*.23)+2*Math.sin(x*.48)),y+k*(3*Math.cos(x*.16)+2*Math.sin(y*.57))]))
 }
 outline.push(...segment)
 let x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,d=(a.x-x)**2+(a.y-y)**2
 let neighbor=cities.find(b=>a!==b&&Math.abs((b.x-x)**2+(b.y-y)**2-d)<.01)
 if(neighbor&&neighbor.id>a.id&&neighbor.f!==a.f)edges+='M'+segment.join('L')+'L'+point(q)
 })
 fills+='<polygon fill="'+color(a.f)+'" points="'+outline.join(' ')+'"/>'
 }
 let svg=`<g><g opacity=".42">${fills}</g><g fill="none" stroke-linejoin="round" stroke-linecap="round">
 <path d="${edges}" vector-effect="non-scaling-stroke" stroke="#070d1c" stroke-width="4.5"/>
 <path d="${edges}" vector-effect="non-scaling-stroke" stroke="#fffef4" stroke-width="1.8"/></g></g>`
 territoryCache={key,svg}
 return svg
}
function updateKey(){
 $('legend').hidden=!showKey
 if(showKey)$('legend').innerHTML='<svg viewBox="14 768 248 404"><use href="#world"/></svg><div class=mapkey><b>지도 기호</b><p>색 띠　점령 도시<br>회색　미점령 도시<br>금색　선택 도시<br>청록　연결 도시<br>흰 선　세력 경계</p><p>자원 표시<br>자금 / 식량</p></div><div><b>세력별 영토</b> · 거점 수'+[...alive().map(f=>f.id),-1].filter(id=>towns(id).length).sort((a,b)=>towns(b).length-towns(a).length).map(id=>'<div class="keyRow"><i style="background:'+color(id)+'"></i>'+name(id)+'<b>'+towns(id).length+'</b></div>').join('')+'</div>'
}
function paintLands(){
 let layer=$('lands')
 if(!layer)return
 let markup=showLands?districts(true):''
 if(layer.lastMarkup!==markup){layer.innerHTML=markup;layer.lastMarkup=markup}
}

const glyphs={
hall:'M2 9h20L12 3z M4 11h16M5 12v7m5-7v7m4-7v7m5-7v7M2 21h20',
flag:'M4 22V3q4-2 8 0t9 0v11q-4 2-9 0t-8 0',
book:'M12 6Q8 2 2 4v15q6-2 10 2 4-4 10-2V4q-6-2-10 2v15',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.1',
gear:'M9 3h6l1 3 4 1 2 5-3 3v4l-5 3-3-2-4 1-4-4 1-4-2-4 4-3 3 1z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
sword:'M3 3l4 1 12 13-2 2L4 7z M14 20l6-6m-2 4 4 4M3 21l7-7m-6 0 6 6m4-11 6-6-1 5-3 3',
person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2z',
hands:'M2 9l5-5 5 2 5-2 5 5-3 4-6-5-5 4-2-2 5-4M2 9l3 6 6 5 4-1 4-5m-8 1 4 4m-1-6 4 4',
wheat:'M4 21L19 5m-5 5q-1-7 7-8-1 8-7 8zM10 14Q4 11 7 5q5 3 3 9M6 18Q1 17 2 11q5 2 4 7M12 13q4-3 9 0-5 5-9 0M8 18q4-3 9 0-5 5-9 0',
coins:'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0v12a9 3 0 0 0 18 0V6M3 10a9 3 0 0 0 18 0M3 14a9 3 0 0 0 18 0',
shield:'M12 2l9 4-1 8-8 8-8-8-1-8z M8 12l3 3 5-6',
heart:'M12 21L3 12C-2 5 7 0 12 7c5-7 14-2 9 5z',
castle:'M3 21V5h4v4h3V5h4v4h3V5h4v16h-7v-6h-4v6z',
box:'M2 7l10-5 10 5v11l-10 5-10-5z M2 7l10 5 10-5m-10 5v11M7 5l10 5',
link:'M9 15l6-6M8 12l-3 3a4 4 0 0 0 6 6l4-4M9 8l4-4a4 4 0 1 1 6 6l-3 3',
crown:'M2 6l5 5 5-8 5 8 5-5-3 12H5zM6 21h12',
bars:'M3 20v-7h4v7zM10 20V8h4v12zM17 20V3h4v17z',
hill:'M2 20l7-14 4 8 4-11 6 17zM6 12l3 2 2-3',
scroll:'M4 5h15v15H4a2 2 0 1 1 0-4h15M4 5v11m4-7h7m-7 4h5'
}
const ico=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+(glyphs[k]||glyphs.flag)+'"/></svg>'
let layer='',compact=false
const fmt=n=>n.toLocaleString('ko-KR')
function settings(){
 modal('설정',btn(compact?'기본 메뉴 크기':'작은 메뉴 크기',()=>{compact=!compact;close();render()})+btn('직접 방어 '+(g.defense?'켜짐':'꺼짐'),()=>{g.defense=!g.defense;settings()})+btn('새 판',()=>{if(confirm('저장하지 않은 진행을 종료할까요?')){close();start()}},'red'))
}
function render(){
 if(!c)c=g.cities[0]
 actions=[]
 $('date').innerHTML=year()+'년 '+month()+'월　│　'+['겨울','봄','여름','가을'][Math.floor(month()%12/3)]+'　'+flag(g.me)+' <small>명성 '+g.states[g.me].fame+' · '+D.modes[g.mode]+'</small>'
 $('tools').innerHTML=btn(ico('person')+'인재',()=>myStaff())+btn(ico('flag')+'세력도',ranking)+btn(ico('book')+'기록',files)+btn(ico('help')+'도움말',help)+btn(ico('gear')+'설정',settings)
 const overlay=(k,i)=>btn(ico(i)+k,()=>{layer=layer===k?'':k;render()},layer===k?'lit':'')
 $('zoom').innerHTML='<div>'+btn('＋',()=>zoom(.78))+btn('−',()=>zoom(1.28))+'</div>'+overlay('지형','hill')+overlay('자원','box')+overlay('세력','flag')+btn('전도',()=>{view=fullMap();camera();drawMarkers()})+btn('본국',()=>{c=home();view=focusMap();render()})
 $('foot').innerHTML=btn('범례',()=>{showKey=!showKey;render()},showKey?'lit':'')+btn('영토',()=>{showLands=!showLands;render()},showLands?'lit':'')+btn('열전',()=>profiles(g.people.slice()))+btn('월보',()=>modal('월별 보고',g.log.join('<hr>')))+'<span>'+(g.log[0]||'시작할 세력을 선택하세요.')+'</span>'+btn('다음 달 ▸',next,'chosen')
 panels();draw()
}
function help(){modal('생존과 재건','대재앙 이후 영웅의 기억이 현대의 생존자에게 깃들었습니다. 탄약과 공급망이 끊겨 부대는 근접전과 활, 진형을 활용합니다.<hr>재건 탭에서 도시를 복구하고 자원을 확보하세요. 자동 운영은 담당 인재가 매월 한 가지 명령을 수행합니다. 방침을 정할 때만 행동력이 필요합니다. 산업은 물자를 생산하고 매월 물자 20개로 방어시설을 복구합니다. 식량은 9월에 수확합니다. 자원 표시 순서는 자금 / 식량입니다.<hr>군사 → 출정으로 연결 도시를 공략합니다. 모든 거점을 통일하거나 경쟁 세력의 마지막 항복을 받아 승리하세요. 반란은 지방에서 영입과 모집을 마친 후 반란 → 독립 선포를 선택하고 전 도시를 확보해야 합니다.<hr>Space 다음 달 · S 기록 · R 월보 · 지도 휠 확대 / 드래그 이동<p>지도는 가상의 전쟁 무대입니다. 자연 지형 Natural Earth · 도시 좌표 GeoNames CC BY 4.0</p>')}
function ranking(){modal('세력별 병력',alive().sort((a,b)=>army(b.id)-army(a.id)).map(({id})=>stat(flag(id),(lord(id)?.name||'수장 미상')+'　'+towns(id).length+'성　'+army(id)+'명　'+(id===g.me?'본국':relation(id).score+' '+relation(id).type))).join(''))}
function profiles(a){
 let sorted=a.slice()
 modal('인물 열전',['lead','war','int','pol','cha','tech'].map((k,i)=>btn(['통솔','무력','지력','정치','매력','기술'][i],()=>profiles(sorted.sort((x,y)=>y[k]-x[k])))).join('')+sorted.map(p=>stat(btn(p.name,()=>profile(p)),(p.f<0?'무소속':name(p.f))+' · '+p.status+'　'+[p.lead,p.war,p.int,p.pol,p.cha,p.tech].join(' / '))).join(''),false,true)
}
function profile(p){
 modal(p.name,portrait(p,'portrait-large')+(p.f<0?'무소속':flag(p.f))+' '+g.cities[p.city].name+' · '+p.status+' · '+p.rank+'<p>'+p.era+'의 기억 · 빙의자 '+p.age+'세 · '+p.id+'</p><div style="clear:both"></div>'+stats({통솔력:p.lead,무력:p.war,지력:p.int,정치력:p.pol,매력:p.cha,기술력:p.tech,경험:p.xp,용명:p.glory,충성:p.loyal,야망:p.ambition,의리:p.duty,성격:p.temper,상성:p.affinity,특기:p.skill})+'<p>'+p.forms.join(' · ')+'</p><small>한국사 위인 100명 · 사용자 제공 게임 능력치</small>')
}

function limit(f=g.me){if(g.subject&&f===g.me)return 4;return Math.min(10,3+Math.floor(g.states[f].fame/20)+Math.floor(towns(f).length/5))}
function gain(p,n=12){if(!p)return
 let old=p.xp;p.xp+=n
 if(Math.floor(old/50)<Math.floor(p.xp/50)){
 p.glory++
 let next=keys.find(k=>!p.forms.includes(k));if(next)p.forms.push(next)
 }}
function done(msg,p){gain(p);log(msg);g.ap--;close();render();check()}
function warn(msg){modal('명령 불가',msg)}
function valIf(id){return $(id)?val(id):0}

function relation(a,b=g.me){return g.rel[[a,b].sort().join(':')]??={score:30,type:'',until:0}}
function diplomacy(k){
 let fs=alive().filter(f=>f.id!==g.me&&(k!=='항복 권고'||army(g.me)>=army(f.id)*3))
 modal('외교 · '+k,'<p>사절 비용 자금 100 · 친선과 조공은 자금 200</p>'+fs.map(({id})=>{
 let r=relation(id),chance=proposalChance(c,id,k)
 return stat(btn(flag(id),()=>{
 let cost=['조공','친선'].includes(k)?200:100
 if(c.gold<cost)return warn('자금 부족')
 if(['동맹','불가침','휴전','파기','항복 권고'].includes(k)){
 if(k==='파기'&&!r.type)return warn('파기할 조약이 없습니다.')
 return done(name(id)+' · '+k+(treaty(c,id,k)?' 성공':' 실패'))
 }
 let x=towns(id).sort((a,b)=>b.troops-a.troops)[0],p=men(x).find(p=>p.rank!=='군주')
 let success=rand(100)<chance
 if(['친선','조공'].includes(k)){r.score=cap(r.score+22);x.gold+=cost;success=true}
 else if(k==='송환'){let q=g.people.find(q=>q.f===id&&q.status==='포로'&&g.cities[q.city].f===g.me);if(!q)return warn('해당 포로가 없습니다.');q.city=x.id;q.status='재직';r.score=cap(r.score+30);success=true}

 else if(k==='원군'||k==='공동 공격'){
 if(r.type!=='동맹')return warn('동맹이 필요합니다.')
 let y=near(x).find(y=>y.f!==id&&y.f!==g.me&&near(c).includes(y)&&!relation(id,y.f).type)
 if(x.troops<1000||k==='공동 공격'&&!y)return warn('병력 또는 공통 공격 대상이 없습니다.')
 if(success){if(k==='원군'){x.troops-=600;c.troops+=600}else auto(x,y)}
 }else if(['이간','회유','유언비어'].includes(k)){
 p=p||towns(id).flatMap(men).find(p=>p.rank!=='군주');if(!p&&k!=='유언비어')return warn('상대 세력에 대상 인재가 없습니다.')
 if(success){if(k==='유언비어')x.order=cap(x.order-25);else p.loyal=cap(p.loyal-22)}
 r.score=cap(r.score-12)
 }
 c.gold-=cost;done(name(id)+' · '+k+(success?' 성공':' 실패'))
 }),r.score+' '+r.type+' '+Math.max(0,r.until-g.t)+'개월　기본 '+chance+'%')
 }).join(''))
}
function absorb(f,h){g.surrender=alive().length===2?h:null;for(let x of towns(f)){x.f=h;x.auto=false}for(let p of g.people)if(p.f===f&&p.status==='재직'){p.f=h;p.rank='장수'}log(name(f)+' 세력 통합')}
function occupy(x,y,n){
 let f=y.f,retreat=towns(f).find(a=>a!==y)
 for(let p of men(y)){
 if(retreat&&(p.rank==='군주'||rand(2)))p.city=retreat.id
 else{p.status='포로';p.rank='장수'}
 }
 y.f=x.f;y.troops=n;y.wall=Math.floor(y.wall/2);y.auto=false;y.heart=45
 if(f>=0&&!retreat)log(name(f)+' 멸망')
 g.states[x.f].fame+=4
}
function settle(x,y,n,left,def,win,p=men(x)[0]){
 let f=x.f,enemy=y.f
 if(win){occupy(x,y,left);if(p){p.glory+=5;if(p.rank!=='태수')p.city=y.id}}
 else{x.troops+=left;y.troops=def}
 gain(p,25)
 let msg=name(f)+' → '+y.name+' '+(win?'점령':'퇴각')+' · 출정 '+n+' / 생환 '+left
 g.wars.push({t:g.t,f,enemy,msg,win});log(msg)
 return msg
}
const force=(x,n,commander=men(x)[0])=>n*(.65+x.train/200+x.morale/250+(commander?.lead||55)/350)
function auto(x,y,n=Math.floor(x.troops*.68),commander=men(x)[0]){
 x.troops-=n;x.food=Math.max(0,x.food-Math.ceil(n/10))
 let a=force(x,n,commander)*(.88+rand(25)/100),b=force(y,y.troops)*(1+y.wall/220+(y.land==='산'?.2:0)),win=a>b
 return settle(x,y,n,cap(n*(1-.7*b/(a||1)),n),cap(y.troops*(1-.78*a/(b||1)),y.troops),win,commander)
}
function march(target){
 if(g.subject||!controls(c)||!g.ap)return
 let a=targets(c),staff=men(c)
 if(target)a=a.filter(x=>x===target)
 let max=Math.min(c.troops-100,c.food*10)
 if(!a.length||max<100)return warn('출정 가능한 이웃 또는 병력·식량이 부족합니다. 조약도 확인하십시오.')
 function go(manual){let y=a[val('to')],n=val('size'),commander=staff[valIf('commander')]
 if(manual&&y.troops)return battle(c,y,n,false,commander)
 let msg=auto(c,y,n,commander);g.ap--;close();render();check();if(!g.end)modal('전투 결과',msg)}
 modal('출정 · '+c.name,'지휘관　'+(staff.length?select('commander',staff,p=>p.name+' · 통솔 '+p.lead):'현지 지휘대')+'<p>대상 도시　'+select('to',a,x=>x.name+'　수비 '+x.troops)+'<p>병력 <input type=range id=size min=100 max='+max+' value='+max+' oninput="this.nextSibling.value=this.value"><output>'+max+'</output>　100명 잔류</p>'+btn('직접 지휘',()=>go(true),'red')+btn('자동 전투',()=>go(false)))
}
function economy(x){
 x.goods=Math.min(9999,(x.goods||0)+Math.floor(x.industry/5));if(x.goods>=20&&x.wall<100){x.goods-=20;x.wall=cap(x.wall+1)}
 let gov=men(x).find(p=>p.rank==='태수')
 x.gold+=Math.floor((x.trade*(x.land==='해'?1.1:1)+x.pop/1000+(gov?.pol||0)/5)*x.order/60+x.industry/5+infrastructure(x)/10)
 x.pop+=Math.floor(x.heart*1.2);x.reserve=Math.min(4000,x.reserve+Math.floor(x.pop/400))
 if(month()===9)x.food+=Math.floor(x.farm*85*(['평','강'].includes(x.land)?1.1:1))
 x.food=Math.max(0,x.food-Math.ceil(x.troops/50))
 if(!x.food){x.morale=cap(x.morale-12);x.troops=Math.floor(x.troops*.93)}
 if(x.auto&&x.f>=0)runPolicy(x,x.policy||policies[0])
 if(x.industry>=60&&!x.restored){x.restored=true;x.order=cap(x.order+10);x.goods+=120;log(x.name+' 생산망 복구 · 물자 +120, 치안 +10')}
 if(x.heart>80&&x.order>70&&month()===3){x.reserve+=250;log(x.name+' 주민 지원 · 예비 병력 +250')}
 if(rand(100)<3){
 let [title,key,n]=pick([['풍년','food',1300],['흉년','food',-900],['홍수','farm',-9],['가뭄','food',-700],['역병','pop',-950],['도적','gold',-240],['민란','order',-22]])
 x[key]=cap(x[key]+n,1e8);log(x.name+' '+title+' '+n)}
 if(x.order<25||x.heart<22){log(x.name+' 반란');men(x).forEach(p=>{p.status='재야';p.f=-1;p.rank='장수'});x.f=-1;x.auto=false;x.troops=0;x.heart=x.order=50}
}
function ai(f){
 let a=shuffle(towns(f)),l=lord(f),ap=limit(f)
 if(!a.length)return
 for(let x of a){
 if(ap>1&&x.gold>=80){
 let candidate=g.people.find(p=>p.city===x.id&&p.status==='은거')
 if(candidate){scan(x);ap--}
 else{
 let p=candidates(x).find(q=>q.city===x.id||q.loyal<40)
 if(p&&rand(100)<15+Math.floor((l?.cha||60)/4)){recruit(x,p);ap--}
 }
 }
 let rebel=men(x).find(q=>q.rank!=='군주'&&q.ambition>65&&(q.loyal<45||x.heart<35&&q.loyal<80))
 if(rebel&&a.length>1&&(x.order<65||x.heart<35)&&!men(x).includes(l)&&rand(3)===0){breakAway(x,rebel);return}
 for(let q of men(x))if(ap>1&&q.loyal<60&&x.gold>=80){q.loyal=cap(q.loyal+15);x.gold-=80;ap--}
 let border=targets(x).length
 if(ap>1&&x.food<500&&x.gold>=100){
 const friend=near(x).find(z=>z.f>=0&&z.f!==f&&z.f!==g.me&&z.food>1800&&relation(f,z.f).type==='동맹')
 if(friend&&exchange(x,friend,0))ap--
 }
 if(!x.auto&&ap>1){
 let policy=border&&(x.troops<4000||x.train<65)?policies[3]:policies[0]
 if(a.length>3){x.auto=true;x.manager=localStaff(x)[0]?.id||null;x.policy=policy;ap--}
 else if(runPolicy(x,policy))ap--
 }
 if(ap>1&&!border&&x.troops>1300){let y=destinations(x).find(y=>targets(y).length);if(y&&transfer(x,y))ap--}
 }
 let options=a.flatMap(x=>near(x).filter(y=>y.f!==f&&!relation(f,y.f).type&&x.troops>=200&&x.food>=Math.ceil(x.troops*.068)).map(y=>({x,y,ratio:force(x,x.troops)/(force(y,y.troops)+300)})))
 if(!options.length)return
 let {x,y,ratio}=g.diff?options.sort((a,b)=>b.ratio-a.ratio)[0]:pick(options)
 if(ratio<1&&y.f>=0&&y.f!==g.me&&x.gold>=100&&rand(8)===0){
 treaty(x,y.f,rand(2)?'동맹':'불가침')
 return
 }
 if(g.t>12&&y.f>=0&&y.f!==g.me&&towns(y.f).length===1&&army(f)>=army(y.f)*3&&x.gold>=100&&rand(25)===0){treaty(x,y.f,'항복 권고');return}
 if(ratio<1.1&&y.f>=0){
 let donor=near(x).find(z=>z.f>=0&&z.f!==f&&z.f!==g.me&&relation(z.f,f).type==='동맹')
 let ally=donor&&towns(donor.f).sort((a,b)=>b.troops-a.troops)[0]
 if(ally&&ally.troops>=1000&&x.gold>=100){x.gold-=100;if(rand(100)<proposalChance(x,ally.f,'원군')){ally.troops-=600;x.troops+=600}return}
 }
 if(y.f===g.me&&g.mode===2&&g.t-g.revoltMonth<=2&&ratio<3)return
 if(ratio>1.72&&rand(100)<[12,23,34][g.diff]+(l?.ambition||40)/6+(l?.temper==='과감'?6:0)+(l?.lead||50)/18){
 if(y.f===g.me&&y.troops&&g.defense&&!g.pending)g.pending=[x.id,y.id]
 else if(!g.pending||g.pending[1]!==y.id)auto(x,y)
 }
}
function succession(){
 for(let f of alive()){
 if(lord(f.id))continue
 let p=towns(f.id).flatMap(men).filter(q=>!g.subject||q.id!==g.hero).sort((a,b)=>b.cha-a.cha)[0]
 if(p){
 let rival=towns(f.id).flatMap(men).find(q=>q!==p&&q.ambition>60&&q.loyal<75)
 if(rival){let z=g.cities[rival.city];z.order=cap(z.order-28);rival.loyal=25;log(name(f.id)+' 왕위 분쟁 · '+rival.name)}
 p.rank='군주';log(name(f.id)+' · '+p.name+' 계승')}
 }}
function next(){
 g.t++
 for(let r of Object.values(g.rel))if(r.until<=g.t)r.type=''
 for(let x of g.cities)if(x.f>=0)economy(x)
 for(let p of g.people){
 if(p.status==='사망')continue
 if(month()===1&&++p.age>=p.life){p.status='사망';log(p.name+'의 빙의자 사망');continue}
 if(g.subject&&p.id===g.hero)continue
 if(p.status==='재직'&&p.rank!=='군주'&&month()===1){
 let chief=lord(p.f),city=g.cities[p.city]
 if(chief&&Math.abs(chief.affinity-p.affinity)<2){p.loyal=cap(p.loyal+5);if(p.f===g.me)log(p.name+' · 군주와 신뢰 상승')}
 if(city.heart<40||city.food===0){p.loyal=cap(p.loyal-20);log(city.name+' 생활고 · '+p.name+' 충성 하락')}
 }
 if(p.loyal<34&&p.rank!=='군주'&&p.status==='재직'&&rand(100)>p.duty){p.status='재야';p.f=-1;log(p.name+' 이탈')}
 }
 if(g.subject){
 if(!home()||leader()?.status!=='재직')return check()
 for(let x of shuffle(towns(g.me).filter(x=>x!==base()&&!x.auto)).slice(0,10))runPolicy(x,policies[0])
 }
 succession()
 for(let f of alive())if(f.id!==g.me)ai(f.id)
 if(!controls(c)&&home()){c=home();view=focusMap()}
 if(g.pending){
 let [x,y]=g.pending.map(i=>g.cities[i]);delete g.pending
 if(x.f>=0&&x.f!==g.me&&y.f===g.me&&x.troops>100&&y.troops){
 return modal(y.name+' 방어전',name(x.f)+'의 '+x.name+'에서 '+Math.floor(x.troops*.68)+'명이 진격합니다.<p>'+btn('직접 방어',()=>battle(x,y,Math.floor(x.troops*.68),true),'red')+btn('자동 방어',()=>{auto(x,y);endMonth()})+'</p>',true)
 }}
 endMonth()
}
function endMonth(){
 if(c.f!==g.me&&home())c=home()
 g.ap=limit();render();check();if(!g.end&&!save(0))log('자동 저장 실패 · 기록에서 내보내기를 이용하세요.')
 let holdings=g.subject?[base()]:towns(g.me)
 if(!g.end)modal(year()+'년 '+month()+'월 · 월보','자금 '+sum(holdings,'gold')+'　식량 '+sum(holdings,'food')+'　병력 '+sum(holdings,'troops')+'<hr>'+ (g.log.filter(s=>s.startsWith(year()+'.'+month()+'　')).join('<br>')||'특별한 사건 없이 한 달이 지났습니다.')+'<p>'+btn('계속',close,'green')+'</p>')
}
function check(){
 let defeat=!home()||(g.subject&&leader()?.status!=='재직')
 if(!defeat&&g.subject)return
 if(defeat||g.cities.every(x=>x.f===g.me)||(g.mode!==2&&g.surrender===g.me&&alive().length===1)){
 g.end=defeat?'통치권을 잃었습니다':'통일과 문명 재건'
 modal(g.end,flag(g.me)+' '+(lord(g.me)?.name||'수장 미상')+' · '+g.t+'개월<br>'+towns(g.me).map(x=>x.name).join(' · ')+'<p>공신 '+towns(g.me).flatMap(men).sort((a,b)=>b.glory-a.glory).map(p=>p.name+'('+p.glory+')').join(' ')+'</p>'+btn('새 게임',start)+'<hr>'+g.wars.filter(w=>[w.f,w.enemy].includes(g.me)).map(w=>w.msg).join('<br>'),true)
 }}


const distance=(u,v)=>Math.abs(u.x-v.x)+Math.abs(u.y-v.y),cell=(x,y)=>B.land[y*10+x],units=side=>B.units.filter(u=>u.side===side&&u.n>0),total=side=>sum(units(side),'n')
function battle(x,y,n,defending=false,commander=men(x)[0]){
 x.troops-=n;x.food-=Math.ceil(n/10)
 B={x,y,n,commander,defending,day:1,units:[],food:[Math.ceil(n/10),Math.min(y.food,Math.ceil(y.troops/10))],msg:'푸른 부대를 고른 뒤 이동할 칸 또는 적을 누르십시오.',land:Array.from({length:70},(_,i)=>i%10===8&&i===38?'성':i%10===5&&i!==35?'강':rand(4)?'평':y.land==='평'?'산':y.land)}
 for(let side of [0,1]){
 let city=side?y:x,ps=side||!commander?men(city):[commander,...men(city).filter(p=>p!==commander)],num=side?y.troops:n,count=Math.min(3,Math.ceil(num/900))
 for(let i=0;i<count;i++){
 let p=ps[i],list=p?[...new Set(p.forms)]:['어림','안행','봉시','수진']
 B.units.push({side,p,n:Math.floor(num/count)+(i<num%count?1:0),x:side?8:1,y:[3,1,5][i],m:city.morale,train:city.train,list,form:list[i%list.length],label:p?.name||'제'+(i+1)+'군'})
 }}
 if(defending){B.food.reverse();for(let u of B.units)u.side=1-u.side}
 B.u=units(0)[0];B.mode='공격';board()
}
function board(){
 let u=B.u
 let reach=u.moved?[]:paths(u)
 let tiles=B.land.map((t,i)=>{
 let x=i%10,y=Math.floor(i/10),v=B.units.find(v=>v.n&&v.x===x&&v.y===y)
 let bg=v?v.side?'#8a3527':'#265976':({평:'#e1cf98',강:'#91b6bc',산:'#96a071',海:'#83aeb6',해:'#83aeb6',성:'#ba956a'})[t]
 return '<button class="tile '+(!v&&reach.some(p=>p.x===x&&p.y===y)?'reach ':'')+(v?.done?'spent ':'')+(u===v?'active':'')+'" style="background:'+bg+';color:'+(v?'white':'#514832')+'" onclick="tile('+x+','+y+')">'+(v?v.label+' '+t+'<br>'+v.n+' · '+v.form:t)+'</button>'
 }).join('')
 modal(B.y.name+' 공방전　'+B.day+'/20일　아군 '+total(0)+' · 적 '+total(1),'<div class=board>'+tiles+'</div><b>'+u.label+' · '+u.form+' · 사기 '+u.m+' · 식량 '+B.food[0]+' · '+(u.p?.skill||'일반병')+'　'+B.mode+'</b><br>'+B.msg+'<br>'+['공격','궁시','돌격','일제','화계','혼란','일기토',...(['연사','복병'].includes(u.p?.skill)?[u.p.skill]:[])].map(k=>btn(k,()=>{B.mode=k;board()},B.mode===k?'red':'')).join('')+'<br>'+u.list.map(k=>btn(k,()=>{u.form=k;board()},u.form===k?'dark':'')).join('')+btn('대기',()=>finishUnit())+btn('격려',()=>{u.m=cap(u.m+25);finishUnit()})+(u.p?.skill==='치료'?btn('치료',()=>{u.n+=Math.min(100,(B.defending?B.y.troops:B.n)-total(0));finishUnit()}):'')+btn('퇴각',()=>endBattle(false),'red')+'<div class=note>빈칸 이동 후 공격 · 이동력 '+forms[u.form][2]+' · 궁시 거리 '+forms[u.form][3]+' · 공격 '+forms[u.form][0]+' · 방어 '+forms[u.form][1]+' · 산과 강은 이동 2 · 계략 사거리 2</div>',true,true)
}
function strike(u,v,k){
 let [atk,,,range,charge,fit]=forms[u.form],terrain=cell(v.x,v.y),power=u.p?.war||62
 let def=forms[v.form][1]+(terrain==='성'?B.y.wall/9:terrain==='산'?4:0)
 let mult=(.8+(u.p?.lead||60)/300)*({궁시:.77,돌격:1+charge*.11,일제:1+.28*units(u.side).filter(w=>w!==u&&distance(w,v)<2).length,화계:1.25,연사:1.55,복병:1.45,일기토:power>(v.p?.war||60)?1.85:.4})[k]||1
 if(u.p?.skill===k)mult*=1.24
 if(fit===terrain||u.p?.skill==='산악전'&&terrain==='산'||u.p?.skill==='수전'&&['강','해'].includes(terrain))mult*=1.3
 if((!!u.side!==B.defending)?u.x<v.x:u.x>v.x)mult*=1.28
 if(['화계','혼란'].includes(k)&&rand(100)>(u.p?.int||48))mult=.15
 else if(k==='혼란'){v.stun=true;mult=.25}
 let lost=Math.min(v.n,Math.ceil((u.n*.23+55)*atk/def*mult*(power+u.m+u.train)/185))
 v.n-=lost;v.m=cap(v.m-9)
 if(distance(u,v)===1&&v.n)u.n=Math.max(0,u.n-Math.ceil(v.n*(v.p?.skill==='반격'?.21:.08)))
 B.msg=u.label+' '+k+' → '+v.label+' 피해 '+lost
}
function paths(u){
 let m=forms[u.form][2]+(u.p?.skill==='강행'?1:0),q=[{x:u.x,y:u.y,m}],seen={}
 for(let p of q)for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
 let x=p.x+dx,y=p.y+dy,t=cell(x,y),r=p.m-(['강','산','해'].includes(t)&&forms[u.form][5]!==t?2:1)
 if(x<0||x>9||y<0||y>6||r<0||B.units.some(v=>v.n&&v.x===x&&v.y===y)||seen[x+','+y]?.m>=r)continue
 q.push(seen[x+','+y]={x,y,m:r})
 }
 return Object.values(seen)
}
function tile(x,y){
 let u=B.u,v=B.units.find(w=>w.n&&w.x===x&&w.y===y),k=B.mode
 if(v&&!v.side){if(!v.done){B.u=v;B.mode='공격'}else B.msg='행동을 마쳤습니다.'}
 else if(!v){
 if(!u.moved&&paths(u).some(w=>w.x===x&&w.y===y)){Object.assign(u,{x,y,moved:true});B.msg='공격 대상을 선택하거나 대기하십시오.'}
 else B.msg='이동할 수 없습니다.'
 }else{
 let range=['궁시','연사'].includes(k)?forms[u.form][3]:['화계','혼란'].includes(k)?2:1
 if(distance(u,v)>range)B.msg='사거리 밖입니다.'
 else{strike(u,v,k);return finishUnit()}
 }
 board()
}
function finishUnit(){
 B.u.done=true
 if(!total(1)||!total(0))return endBattle(!!total(0))
 let free=units(0).find(u=>!u.done)
 if(!free){
 for(let u of units(1)){
 if(!total(0))return endBattle(false)
 if(u.stun){u.stun=false;continue}
 let v=units(0).sort((a,b)=>distance(u,a)-distance(u,b))[0],r=forms[u.form][3]
 if(distance(u,v)>r){let p=paths(u).sort((a,b)=>distance(a,v)-distance(b,v))[0];if(p&&distance(p,v)<distance(u,v)){u.x=p.x;u.y=p.y}}
 if(distance(u,v)<=r)strike(u,v,distance(u,v)>1?'궁시':'공격')
 }
 if(!total(0))return endBattle(false)
 if(++B.day>20)return endBattle(B.defending)
 if(total(1)<total(0)*.12)return endBattle(true)
 for(let side of [0,1]){
 B.food[side]=Math.max(0,B.food[side]-Math.ceil(total(side)/160))
 for(let u of units(side)){u.done=u.moved=false;if(!B.food[side])u.m=cap(u.m-14)}
 }
 free=units(0)[0]
 }
 B.u=free;B.mode='공격';board()
}
function endBattle(win){
 B.y.food=Math.max(0,B.y.food-Math.ceil(B.y.troops*B.day/160))
 if(B.defending){settle(B.x,B.y,B.n,total(1),total(0),!win,B.commander);B=null;close();return endMonth()}
 let msg=settle(B.x,B.y,B.n,total(0),total(1),win,B.commander)
 B=null;g.ap--;close();render();check();if(!g.end)modal('전투 결과',msg)
}
const slot=i=>'afterworld.v3.'+i
function save(i){try{localStorage.setItem(slot(i),JSON.stringify(g));return true}catch{return false}}
function loadGame(s){
 let old=g,oldC=c,oldActions=actions.slice()
 try{
 let d=JSON.parse(s)
 if(!Number.isInteger(d.mode)||!Number.isInteger(d.ap)||d.ap<0||d.ap>10||d.version!==3||!D.modes[d.mode]||d.year!==2030||!Number.isInteger(d.t)||!Number.isInteger(d.me)||d.cities.length!==geography.length||!d.states.every((f,i)=>f.id===i&&/^[a-f0-9]{6}$/i.test(f.color))||!d.cities.every(x=>Number.isFinite(x.x)&&Number.isFinite(x.y)&&(x.f===-1||d.states[x.f])&&x.links.every(Number.isInteger))||d.people.length!==heroes.length||new Set(d.people.map(p=>p.id)).size!==heroes.length||!d.people.every(p=>heroes.some(h=>h[0]===p.id)&&p.forms.length&&['lead','war','int','pol','cha','tech'].every(k=>Number.isInteger(p[k])&&p[k]>=1&&p[k]<=100)))throw Error()
 if(d.subject&&(!d.cities[d.baseId]||d.cities[d.baseId].f!==d.me||!d.people.some(p=>p.id===d.hero&&p.city===d.baseId)))throw Error()
 function safe(o){if(typeof o==='string'&&/[<>&"']/.test(o))throw Error();if(o&&typeof o==='object')Object.values(o).forEach(safe)}
 safe(d)
 if(!d.states[d.me]||!d.cities.some(x=>x.f===d.me)||!d.cities.every((x,i)=>x.id===i&&x.links.every(j=>d.cities[j])&&[x.troops,x.food,x.gold,x.industry,x.pop,x.reserve,x.trade,x.wall,x.farm,x.train,x.heart,x.morale,x.order].every(v=>Number.isFinite(v)&&v>=0))||!d.people.every(p=>d.cities[p.city]&&Number.isInteger(p.age)&&Number.isInteger(p.life)&&p.forms.every(k=>Object.hasOwn(forms,k)))||!Array.isArray(d.log)||!d.rel||!d.wars)throw Error()
 for(let x of d.cities){
 if(x.infra!=null&&(!Number.isFinite(x.infra)||x.infra<0||x.infra>100))throw Error()
 if(x.goods!=null&&(!Number.isFinite(x.goods)||x.goods<0))throw Error()
 if(x.auto&&!policies.includes(x.policy))x.policy=policies[0]
 }
 g=d;draftMode=g.mode;tab='재건';c=home();view=focusMap();close();render();check()
 }catch{g=old;c=oldC;actions=oldActions;alert('2030년 시나리오의 버전 3 저장 파일이 필요합니다. 이전 버전의 기록은 유지됩니다.')}
}
function files(initial=false){
 let s=''
 for(let i=0;i<5;i++){
 let data=localStorage.getItem(slot(i)),d;try{d=data&&JSON.parse(data);if(d&&d.version!==3)throw Error()}catch{data=null;d=null}
 s+=stat(i?'기록 '+i:'자동', (d?D.modes[d.mode]+' · '+d.states[d.me].name+' '+(d.year+Math.floor(d.t/12))+'.'+(d.t%12+1):'비어 있음')+(i&&!initial?btn('저장',()=>{if(!data||confirm('덮어쓸까요?')){if(!save(i))alert('저장 실패');files()}}):'')+btn('불러오기',()=>loadGame(data),'',!data))
 }
 modal('기록 관리',s+'<p>가져오기 <input type=file id=file accept=".json"></p>'+(initial?btn('돌아가기',start):btn('내보내기',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(g,null,2)]));a.download='멸망 이후의 세계-'+year()+'-'+month()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)})+btn('도시·세력·인물 편집',()=>{modal('현재 게임 JSON 편집','<textarea id=edit></textarea>'+btn('적용',()=>loadGame($('edit').value)));$('edit').value=JSON.stringify(g,null,2)})),initial)
 $('file').onchange=async e=>{if(e.target.files[0])loadGame(await e.target.files[0].text())}
}
document.onkeydown=e=>{if($('box').open||e.ctrlKey||e.altKey)return
 if(e.code==='Space'){e.preventDefault();next()}
 if(e.code==='KeyS')files()
 if(e.code==='KeyR')modal('월보',g.log.join('<hr>'))}
start(0)



