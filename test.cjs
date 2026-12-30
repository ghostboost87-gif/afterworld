const fs=require('fs'), vm=require('vm'),ok=require('node:assert/strict')
const el={clientWidth:1050,clientHeight:840,setAttribute(){},showModal(){},close(){},value:0}
let ctx=vm.createContext({document:{getElementById:()=>el},window:{},ok,console,localStorage:{setItem(){}},alert:()=>{throw Error("Invalid save")}})
vm.runInContext(['scenario','heroes','geography','campaign','orders','game'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')+`
render=()=>{};modal=()=>{}
for(let mode of [0,1,2]){
 for(let round=0;round<30;round++){
 g=generate(mode)
 ok.equal(g.year,2030)
 ok.equal(g.people.length,100)
 ok.equal(new Set(g.people.map(p=>p.name)).size,100)
 ok.equal(alive().length,[15,3,1][mode])
 ok.equal(towns(-1).length,mode?0:88)
 for(let f of alive()){
 ok(lord(f.id))
 let a=towns(f.id),visited=new Set([a[0]])
 for(let x of visited)for(let y of near(x))if(y.f===f.id)visited.add(y)
 ok.equal(a.length,visited.size)
 if(mode===1)ok(a.length>=33&&a.length<=36)
 }
 }
 begin(mode===2?g.options[0]:0,1)
 let copy=JSON.stringify(g)
 loadGame(copy);ok.equal(JSON.stringify(g),copy)
 check();ok(!g.end)
 if(mode===2){
 ok.equal(g.cities.filter(controls).length,1)
 g.me=breakAway(c,leader());g.subject=false;g.independent=true;g.revoltMonth=g.t
 ok.equal(alive().length,2);ok(lord(g.me));loadGame(JSON.stringify(g))
 }
 g.defense=false
 for(let i=0;i<120&&!g.end;i++){
 next()
 for(let x of g.cities)for(let k of ['food','gold','troops','industry'])ok(Number.isFinite(x[k])&&x[k]>=0)
 }
 for(let [id,name,era,...raw] of heroes){
 let p=g.people.find(p=>p.id===id)
 ok.equal(p.name,name);ok.deepEqual([p.lead,p.war,p.int,p.pol,p.cha,p.tech],raw)
}
console.log('PASS',D.modes[mode],g.t,g.wars.length)
}
g=generate(0);begin(0,1)
let y=near(c).find(x=>x.f<0),before=districts()
auto(c,y,2100);ok.equal(y.f,0);ok.notEqual(before,districts())
for(let i=1;i<15;i++)absorb(i,0)
check();ok(g.end)
g=generate(2);begin(g.options[0],1);check();ok(!g.end)
g.me=breakAway(c,leader());g.subject=false;g.independent=true
absorb(0,g.me);check();ok(g.end)
g=generate(1);begin(0,1);absorb(0,1);check();ok(g.end)
g=generate(1);begin(0,1)
let x=towns(0).find(z=>near(z).some(q=>q.f!==0)),target=near(x).find(z=>z.f!==0)
battle(x,target,1300)
let position=paths(B.u)[0];tile(position.x,position.y);ok(B.u.moved)
for(let i=0;i<65&&B;i++)finishUnit()
ok(!B);ok.equal(g.wars.length,1)
battle(target,x,100,true);endBattle(true);ok(!B)
console.log('PASS capture, territory, surrender, unification, defeat, direct battle, defense')

g=generate(0);begin(0,1)
delete c.infra;delete c.goods;c.auto=true;delete c.policy
loadGame(JSON.stringify(g));ok.equal(c.policy,policies[0]);ok.equal(infrastructure(c),35)
for(let [i,k] of policies.entries()){
 let x={...c,policy:k,food:5000,gold:2000,train:30,wall:55,industry:30,infra:25,trade:65,farm:55,order:80,heart:75}
 ok(runPolicy(x,k))
 if(i===1)ok(x.infra>25&&x.industry>30)
 if(i===2)ok(x.food>5000&&x.farm>55&&x.trade>65&&x.goods>0)
 if(i===3)ok(x.train>30&&x.morale>75)
 x.gold=0;x.food=0;ok(runPolicy(x,k));ok(x.food>0&&x.gold>0)
}
let partner=towns(1)[0];c.goods=partner.goods=100
for(let i=0;i<4;i++){
 let before=['gold','food','goods'].map(k=>partner[k]+c[k])
 ok(exchange(c,partner,i))
 ok.deepEqual(['gold','food','goods'].map(k=>partner[k]+c[k]),before)
}
c.gold=3000
for(let k of ['동맹','불가침','휴전']){
 relation(1).score=100;ok(treaty(c,1,k));ok.equal(relation(1).type,k)
 ok(treaty(c,1,'파기'));ok.equal(relation(1).type,'')
}
let original=c.gold
c.train=c.morale=100;ok.equal(perform(c,'부대 정비'),null);ok.equal(c.gold,original)
console.log('PASS legacy v3, policy priorities, trade, treaties, blocked orders')
`,ctx)
