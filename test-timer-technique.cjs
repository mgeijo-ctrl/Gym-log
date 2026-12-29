// Run with Node and jsdom: node test-timer-technique.cjs
const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('node:assert/strict')
const page=fs.readFileSync('index.html','utf8')
let sounds=[],clock=Date.now(),resumes=0
const dom=new JSDOM(page,{url:'https://example.org/Gym-log/',runScripts:'dangerously',beforeParse(w){
 w.scrollTo=()=>{};w.confirm=()=>true;w.Date.now=()=>clock
 w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')}
 w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');this.dispatchEvent(new w.Event('close'))}
 w.AudioContext=class {
   constructor(){this.state='suspended';this.currentTime=10;this.destination={}}
   resume(){resumes++;this.state='running';return Promise.resolve()}
   createOscillator(){const sound={};return {frequency:{setValueAtTime(v){sound.freq=v}},connect(){},disconnect(){},start(t){sound.start=t;sounds.push(sound)},stop(t){sound.stop=t}}}
   createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}}
 }
}})
const w=dom.window,doc=w.document
const get=s=>{const x=doc.querySelector(s);assert(x,'Missing '+s);return x}
const click=s=>get(s).click()
const text=s=>get(s).textContent
;(async()=>{
 assert.equal(w.eval('allEx.length'),66)
 assert(w.eval('allEx.every(n=>technique[n]?.length===5&&technique[n].every(s=>typeof s==="string"&&s.length>0))'))
 assert.equal(w.eval('Object.keys(technique).length'),66)
 get('.goal-preview').open=true
 click('.goal-preview [data-tech="Press de banca plano"]')
 assert(get('#tech-dialog').open);assert.match(text('#tech-title'),/Press de banca plano/)
 assert.match(text('#tech-content'),/Posición inicial/);assert.match(text('#tech-content'),/Movimiento/);assert.match(text('#tech-content'),/Regreso/)
 assert.match(text('#tech-content'),/Evitá este error/)
 click('[data-action="close-tech"]');assert(!get('#tech-dialog').open)
 click('[data-action="start"]')
 assert.equal(doc.querySelectorAll('.card[id^="exercise-"] [data-tech]').length,7)
 click('#exercise-0 [data-tech]');assert.equal(text('#tech-title'),'Press de banca plano')
 click('[data-action="close-tech"]')
 click('[data-swap-open="0"]');click('[data-swap="0,1"]')
 click('#exercise-0 [data-tech]')
 assert.equal(text('#tech-title'),'Press de pecho en máquina')
 assert.match(text('#tech-content'),/Ajustá el asiento/)
 click('[data-action="close-tech"]')
 assert(!get('#tech-dialog').open)
 // All exercise cards open the respective five-part technique without mutating the diary.
 const before=w.localStorage.getItem('gym-log-28-v1')
 for(const n of w.eval('allEx')){
   w.openTechnique(n)
   assert.equal(text('#tech-title'),n);assert.equal(doc.querySelectorAll('#tech-content li').length,3)
   w.closeTechnique()
 }
 assert.equal(w.localStorage.getItem('gym-log-28-v1'),before)
 // A beep is emitted at expiry only, and not when the timer is stopped or restarted.
 click('[data-rest="60"]')
 assert.equal(resumes,1);assert.equal(text('#timer'),'01:00');assert.equal(sounds.length,0)
 clock+=59000;w.tickRest();assert.equal(sounds.length,0);assert.equal(text('#timer'),'00:01')
 clock+=1000;w.tickRest();assert.equal(sounds.length,1);assert.equal(text('#timer'),'00:00');assert.match(text('#toast'),/Descanso terminado/)
 assert.equal(sounds[0].freq,880);assert(Math.abs(sounds[0].stop-sounds[0].start-.19)<.001)
 w.tickRest();assert.equal(sounds.length,1)
 click('[data-rest="90"]');click('[data-action="stop"]');clock+=91000;w.tickRest();assert.equal(sounds.length,1)
 click('[data-rest="60"]');clock+=30000;click('[data-rest="120"]');clock+=30000;w.tickRest();assert.equal(sounds.length,1)
 clock+=90000;w.tickRest();assert.equal(sounds.length,2)
 click('[data-tab="settings"]');click('[data-action="test-beep"]');await Promise.resolve();await Promise.resolve();assert.equal(sounds.length,3)
 console.log('66 exercise guides, replacements, timer completion beep, cancellation, restart, and audio check: OK')
 w.close()
})().catch(e=>{console.error(e);w.close();process.exit(1)})
