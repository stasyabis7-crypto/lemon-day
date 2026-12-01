import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const html=readFileSync(fileURLToPath(new URL('../dist/index.html', import.meta.url)), 'utf8')
const scripts=[...html.matchAll(/<script(?![^>]*type="module")[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1])
const css=html.match(/<style id="first-screen-styles">([\s\S]*?)<\/style>/)?.[1]??''
// Model a mobile browser reporting a different CSS viewport height on scroll.
// Only the inline HTML script runs here; the external React bundle is delayed.
const hasPinnedHeight=/height:var\(--hero-height,100svh\)/.test(css)
function target(object={}) {
 const events=new Map()
 return Object.assign(object,{addEventListener(name,fn){let set=events.get(name);if(!set)events.set(name,set=new Set());set.add(fn)},removeEventListener(name,fn){events.get(name)?.delete(fn)},dispatch(name,event={}){for(const fn of events.get(name)??[])fn(event)}})
}
function fixture(initialWidth=390,initialHeight=700,reducedMotion=false) {
 const dimensions={width:initialWidth,height:initialHeight}
 const properties=new Map()
 const root={dataset:{},style:{setProperty:(name,value)=>properties.set(name,value)},scrollHeight:7000,get clientWidth(){return dimensions.width}}
 const hero={style:{setProperty:(name,value)=>properties.set(name,value),removeProperty:name=>properties.delete(name)},getBoundingClientRect(){return{width:dimensions.width<=767?dimensions.width:0,height:dimensions.width>767?0:hasPinnedHeight&&properties.has('--hero-height')?parseFloat(properties.get('--hero-height')):dimensions.height}}}
 const button=target(),frames=new Map(),positions=[]
 let frameId=0
 const destination={getBoundingClientRect:()=>({top:700-window.scrollY})}
 const document=target({documentElement:root,getElementById:id=>id==='choose'?destination:null,querySelector:selector=>selector==='.mobile-hero'?hero:selector==='.mobile-hero-cta'?button:null})
 const window=target({innerHeight:initialHeight,scrollY:0,location:{hash:''},history:{pushState(_state,_title,hash){window.location.hash=hash}},getComputedStyle:element=>element===root?{scrollPaddingTop:'0px'}:{scrollMarginTop:'16px'},scrollTo({top,behavior}){assert.equal(behavior,'instant');window.scrollY=top;positions.push(top)},requestAnimationFrame(fn){frames.set(++frameId,fn);return frameId},cancelAnimationFrame:id=>frames.delete(id),screen:{orientation:target()},matchMedia:query=>({matches:query.includes('prefers-reduced-motion')?reducedMotion:dimensions.width<=767})})
 vm.runInNewContext(scripts.join('\n'),{document,window})
 return{hero,root,document,window,frames,positions,click(options={}){let prevented=false;button.dispatch('click',{button:0,preventDefault(){prevented=true},...options});return prevented},frame(now){const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn(now))},resize(width,height){dimensions.width=width;dimensions.height=height;window.innerHeight=height;window.dispatch('resize')}}
}
const failures=[]
for(const [name,test] of [
 ['Hero stays fixed during toolbar/keyboard changes before external JavaScript loads',()=>{
  const page=fixture();const height=page.hero.getBoundingClientRect().height
  for(const next of [780,812,500,330,700]){page.resize(390,next);assert.equal(page.hero.getBoundingClientRect().height,height)}
  page.resize(430,780);assert.equal(page.hero.getBoundingClientRect().height,780)
  page.resize(430,844);assert.equal(page.hero.getBoundingClientRect().height,780)
  page.resize(700,390);assert.equal(page.hero.getBoundingClientRect().height,390)
 }],
 ['Desktop-to-mobile changes recalculate the composition',()=>{
  const page=fixture(1200,900);assert.equal(page.hero.getBoundingClientRect().height,0)
  page.resize(390,700);assert.equal(page.hero.getBoundingClientRect().height,700)
  page.resize(390,812);assert.equal(page.hero.getBoundingClientRect().height,700)
 }],
 ['Touch and mouse hide focus rings; keyboard navigation restores them',()=>{
  const page=fixture();assert.equal(page.root.dataset.input,'pointer')
  page.document.dispatch('keydown',{key:'Tab'});assert.equal(page.root.dataset.input,'keyboard')
  page.document.dispatch('pointerdown',{pointerType:'touch'});assert.equal(page.root.dataset.input,'pointer')
  page.document.dispatch('keydown',{key:'ArrowRight'});assert.equal(page.root.dataset.input,'keyboard')
  page.document.dispatch('pointerdown',{pointerType:'mouse'});assert.equal(page.root.dataset.input,'pointer')
  const rules=[...css.matchAll(/([^{}]+)\{[^{}]*outline:3px[^{}]*\}/g)]
  for(const [_, selector] of rules) if(/focus-(visible|within)/.test(selector)) assert(selector.replaceAll('"','').includes('[data-input=pointer]'),'Focus ring is not gated by input method')
  assert(/\.postcard-personal textarea:focus\{[^}]*outline:3px solid #ff42d0/.test(css),'Personal note must keep its pink outline on touch')
 }],
 ['Hero button scrolls with a soft start and stop, arriving at the anchor margin',()=>{
  const page=fixture()
  assert(page.click())
  assert.equal(page.window.location.hash,'#choose')
  for(let frame=0;frame<=69;frame++)page.frame(frame*1150/69)
  assert.equal(page.positions[0],0)
  assert.equal(page.positions.at(-1),684)
  assert(page.positions[1]-page.positions[0]<1,'First frame must not jump')
  assert(page.positions.at(-1)-page.positions.at(-2)<1,'Last frame must settle softly')
  for(let index=1;index<page.positions.length;index++){
   assert(page.positions[index]>=page.positions[index-1],'Scroll must not bounce backwards')
   assert(page.positions[index]-page.positions[index-1]<684*.04,'Scroll must travel continuously')
  }
  assert.equal(page.frames.size,0)
 }],
 ['Touch, wheel, keys and back navigation interrupt the hero scroll',()=>{
  for(const event of ['touchstart','wheel','pointerdown','keydown','popstate']){
   const page=fixture();page.click();page.frame(0);page.frame(300)
   const stoppedAt=page.window.scrollY
   page.window.dispatch(event);page.frame(900)
   assert.equal(page.window.scrollY,stoppedAt)
   assert.equal(page.frames.size,0)
  }
 }],
 ['Reduced motion jumps directly; modified clicks retain native link behavior',()=>{
  const reduced=fixture(390,700,true);reduced.click()
  assert.equal(reduced.window.scrollY,684)
  assert.equal(reduced.frames.size,0)
  const modified=fixture();assert.equal(modified.click({metaKey:true}),false)
  assert.equal(modified.frames.size,0)
  assert.equal(modified.window.location.hash,'')
 }],
]) {
 try{test();console.log('PASS:',name)}catch(error){failures.push(name);console.log('FAIL:',name,'—',error.message)}
}
if(failures.length)process.exitCode=1
