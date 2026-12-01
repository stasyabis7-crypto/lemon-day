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
 return Object.assign(object,{addEventListener(name,fn){let set=events.get(name);if(!set)events.set(name,set=new Set());set.add(fn)},dispatch(name,event={}){for(const fn of events.get(name)??[])fn(event)}})
}
function fixture(initialWidth=390,initialHeight=700) {
 const dimensions={width:initialWidth,height:initialHeight}
 const properties=new Map()
 const root={dataset:{},get clientWidth(){return dimensions.width}}
 const hero={style:{setProperty:(name,value)=>properties.set(name,value),removeProperty:name=>properties.delete(name)},getBoundingClientRect(){return{width:dimensions.width<=767?dimensions.width:0,height:dimensions.width>767?0:hasPinnedHeight&&properties.has('--hero-height')?parseFloat(properties.get('--hero-height')):dimensions.height}}}
 const document=target({documentElement:root,querySelector:selector=>selector==='.mobile-hero'?hero:null})
 const window=target({innerHeight:initialHeight,requestAnimationFrame:fn=>fn(),screen:{orientation:target()},matchMedia:()=>({matches:dimensions.width<=767})})
 vm.runInNewContext(scripts.join('\n'),{document,window})
 return{hero,root,document,window,resize(width,height){dimensions.width=width;dimensions.height=height;window.innerHeight=height;window.dispatch('resize')}}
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
]) {
 try{test();console.log('PASS:',name)}catch(error){failures.push(name);console.log('FAIL:',name,'—',error.message)}
}
if(failures.length)process.exitCode=1
