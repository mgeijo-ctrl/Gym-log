// Run with Node and jsdom: node test-objectives.cjs
const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('node:assert/strict')
const source=fs.readFileSync('index.html','utf8')
const dateAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const key='gym-log-28-v1',original='Press de banca plano',alternative='Press de pecho en máquina'
const set=(kg,reps,done=true)=>({kg:String(kg),reps:String(reps),done})
const session=(id,date,ex)=>({id,date,day:0,week:2,note:'',ex})
const exercise=(name,sets,effort)=>({name,target:'8–10',sets,...(effort?{effort}:{})})
const record={
 sessions:[
  session(1,dateAgo(3),[exercise(original,[set(40,8),set(40,9),set(40,8)])]),
  session(2,dateAgo(2),[exercise(alternative,[set(25,10),set(25,10),set(25,10)],'comfortable')]),
  session(3,dateAgo(1),[exercise('Jalón al pecho',[set(25,12),set(25,12),set(25,12)],'comfortable'),exercise('Sentadilla',[set(50,10),set(50,10),set(50,10)]),exercise('Press militar',[set(30,9),set(30,8),set(30,8)],'hard'),exercise('Curl martillo',[set(5,12),set(5,12),set(5,12)],'comfortable'),exercise('Remo en máquina',[set(40,12),set(40,12),set(40,12,false)],'comfortable')]),
  session(4,dateAgo(20),[exercise('Remo en polea',[set(40,12),set(40,12),set(40,12)],'comfortable')])
 ],
 draft:null,weights:[],start:dateAgo(30)
}
let accepted=true
const dom=new JSDOM(source,{url:'https://example.org/Gym-log/',runScripts:'dangerously',beforeParse(w){w.localStorage.setItem(key,JSON.stringify(record));w.scrollTo=()=>{};w.confirm=()=>accepted}})
const w=dom.window,doc=w.document
const read=()=>JSON.parse(w.localStorage.getItem(key))
const get=s=>{const x=doc.querySelector(s);assert(x,'Missing '+s);return x}
const click=s=>get(s).click()
const change=(s,value,type='change')=>{const x=get(s);x.value=String(value);x.dispatchEvent(new w.Event(type,{bubbles:true}))}
const goal=(name,target,n=3,week=2)=>w.recommendation(name,target,n,week,dateAgo(0))
const arr=g=>JSON.parse(JSON.stringify(g.sets))
assert.deepEqual(arr(goal(original,'8–10')),[{kg:40,reps:9},{kg:40,reps:10},{kg:40,reps:9}])
assert.deepEqual(arr(goal('Jalón al pecho','10–12')),Array(3).fill({kg:27.5,reps:10}))
assert.deepEqual(arr(goal('Jalón al pecho','10–12',2,1)),Array(2).fill({kg:25,reps:10}))
assert.deepEqual(arr(goal('Sentadilla','8–10')),Array(3).fill({kg:50,reps:10}))
assert.match(goal('Sentadilla','8–10').reason,/52,5/)
assert.equal(goal('Press militar','8–10').sets[0].reps,9)
assert.equal(goal('Curl martillo','10–12').sets[0].kg,5)
assert.equal(goal('Remo en máquina','10–12').sets[0].kg,40)
assert.equal(goal('Remo en polea','10–12').sets[0].kg,40)
assert.deepEqual(arr(goal('Press inclinado con barra','10–12')),Array(3).fill({kg:null,reps:10}))
assert.equal(w.previous(original,dateAgo(4)),undefined)
assert(w.validBackup(record))
assert(w.eval('baseEx.every(name=>alternatives[name]?.length>=3)'))
assert.equal(read().sessions.length,record.sessions.length)
change('#week',2);click('[data-day="0"]');click('[data-action="start"]')
assert.match(get('#exercise-0 .goal').textContent,/40 kg/)
click('[data-goal="0"]')
let d=read().draft
assert.equal(d.ex[0].sets[0].kg,'40')
assert.equal(d.ex[0].sets[0].reps,'9')
assert(!d.ex[0].sets[0].done)
click('[data-check="0,0"]')
click('[data-swap-open="0"]')
assert(get('[data-swap="0,1"]').disabled)
click('[data-check="0,0"]')
assert(!get('[data-swap="0,1"]').disabled)
accepted=false;click('[data-swap="0,1"]')
assert.equal(read().draft.ex[0].name,original)
accepted=true;click('[data-swap="0,1"]')
d=read().draft
assert.equal(d.ex[0].name,alternative)
assert.equal(d.ex[0].originalName,original)
assert.equal(d.ex[0].sets[0].kg,'')
assert.match(get('#exercise-0 .goal').textContent,/27,5 kg/)
change('[data-step="0"]','1.25')
assert.equal(read().steps[alternative],1.25)
assert.match(get('#exercise-0 .goal').textContent,/26,25 kg/)
click('[data-goal="0"]')
change('input[data-i="0"][data-j="0"][data-field="kg"]',26,'input')
click('[data-goal="0"]')
assert.equal(read().draft.ex[0].sets[0].kg,'26') // Do not overwrite typed or completed sets.
click('[data-check="0,0"]')
change('[data-effort="0"]','comfortable')
click('[data-action="finish"]')
const saved=read()
assert.equal(saved.sessions.length,record.sessions.length+1)
assert.deepEqual(saved.sessions.slice(0,-1),record.sessions)
assert.equal(saved.sessions.at(-1).ex[0].name,alternative)
assert.equal(saved.sessions.at(-1).ex[0].effort,'comfortable')
assert(w.validBackup(saved))
assert.match(get('#view').textContent,/En lugar de: Press de banca plano/)
click('[data-tab="today"]')
change('#week',2);click('[data-day="1"]');click('[data-action="start"]')
click('[data-swap-open="0"]')
assert(get('[data-swap="0,3"]').disabled) // Prensa de piernas already appears in Pierna A.
click('[data-swap="0,1"]')
assert.equal(read().draft.ex[0].name,'Sentadilla hack')
assert.match(get('#exercise-0 .goal').textContent,/Peso a elegir/)
click('[data-goal="0"]')
assert.equal(read().draft.ex[0].sets[0].kg,'')
assert.equal(read().draft.ex[0].sets[0].reps,'8')
click('[data-swap-open="0"]');click('[data-swap="0,0"]')
assert.equal(read().draft.ex[0].name,'Sentadilla')
click('[data-action="discard"]')
click('[data-tab="progress"]')
assert([...get('#exercise-select').options].some(o=>o.value===alternative))
console.log('Goals, substitutions, history, backward compatibility and non-destructive edits: OK')
w.close()
