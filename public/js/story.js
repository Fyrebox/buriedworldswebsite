// "In My Father's Footsteps" — the interactive journal on /story.
//
// Adapted from the storyboard player in output/footsteps/src/book.js. Pages,
// voice durations and asset URLs arrive as JSON from data/story.mjs, so the
// words exist once, server-side, and the transcript under the book is the
// same text a crawler reads. Everything here is presentation.
(function () {
'use strict'
const root=document.getElementById('journal'),payload=document.getElementById('story-data')
if(!root||!payload)return
const data=JSON.parse(payload.textContent)
const media=data.media,times=data.durations,endingFrom=data.endingFrom
// The player works on the storyboard's tuple shape; build it once from the data.
const pages=data.pages.map(p=>[p.chapter,p.beat,p.title,p.voice,p.text.join('\n'),p.caption,p.land,p.cut,p.items,p.cue||'',p.audio])
const $=k=>document.getElementById(k), q=(k,el=root)=>el.querySelector(k),all=(k,el=root)=>[...el.querySelectorAll(k)]
const stage=$('stage'),modal=$('modal'),small=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)')
const chapters=[...new Set(pages.map(p=>p[0]))]
const where=['The prospector’s hut','Victoria · Australia','California · USA','Occitania · France','Suffolk · England','Andalusia · Spain','The prospector’s hut']
const person={Son:'The son',Dad:'Dad’s journal',Entry:'The son’s journal',Thurlow:'A letter from Suffolk',Voice:'Dad',End:''}
const sfxNames={bird:'Kookaburra',creak:'The puddler creaks',snap:'The fence clicks into place',surf:'Waves on the shore',hawk:'Hawk above the diggings',wood:'Wooden thud',meadow:'Birds in the fields',chimes:'Seven chapel chimes'}
const things={
photo:['The photograph','Dad held the pan steady. I was afraid the little speck would wash away before Mum could see it.','Ballarat'],
book:['The field journal','The corners have gone soft. There’s still red dirt caught in the stitching.'],
detector:['The detector','He taught me to sweep slowly, turning back a little at the end of each pass.'],
hat:['Dad’s hat','Even with my eyes shut, I’d know the feel of that brim.'],
pan:['Gold pan','The trick was to let the water take the dirt away a little at a time. Dad could do it without losing a speck.'],
gold:['A nugget of gold','Mine was barely big enough to pick up. Dad wrapped it in a scrap of paper and wrote the date on it.'],
wheel:['Puddling machine','A timber arm dragged the harrow through wet clay. The first time it moved, the whole thing groaned.'],
mine:['The diggings','Six names on the claims board. I can picture Dad copying each one into his book.'],
bell:['Mule Bell','Dead Mule Shaft. A dent in the bell and a scrap of worn leather where the strap used to be.'],
locket:['Mourning Locket','Widow’s Luck. Someone took the trouble to keep a little lock of hair behind glass.'],
plate:['Sawmill Maker’s Plate','Sutter’s Folly. A maker’s mark stamped into brass, one corner bent.'],
rattle:['Rattle Charm','Rattlesnake Drift. A snake’s rattle set in silver. I’d have liked to ask the owner whether it worked.'],
quartz:['Gold in Quartz','Bonanza Hole. A thin trail of gold runs right through the milky stone.'],
scales:['Assayer’s Balance','Last Chance Diggings. A brass balance that folds away small enough to travel from claim to claim.'],
magnet:['Fishing magnet','I started at the trough, then worked my way through the wells. A little pull on the line, and something came up with it.'],
well:['The wells','Dad had drawn a circle around each well in his sketch of the city.'],
crown:['Lady Carcas’s Crown','Seven plaques slipped into place. For a moment the ruined chapel was full of light.'],
plaque:['Limoges plaque','A little cross on a blue field. Six others like it were scattered through the trough and wells.'],
hammer:['The lost hammer','J. Thurlow needed it to mend his goat fence. That was the whole reason I went into the field.'],
coin:['Gold solidus','A little earth still clung to the face of the coin. One more stroke of the brush and there he was.'],
spoon:['Silver spoon','Of all the things in that block of soil, this was the one I could imagine somebody using every day.'],
hoard:['The hoard','One signal. One block of soil. Nineteen pieces, including three silver spoons.'],
pot:['Amphora fragment','The broken edge curved inwards. I wondered how much of the vessel was still under the sand.'],
urn:['The amphora','The fourth fragment settled into place and the water began to draw back from the wreck.'],
coffer:['Merchant’s coffer','A crab led me across the wet sand. It waited every time I fell behind. At the end of the trail was this little bronze-bound chest.'],
seal:['Merchant’s trade seal','A mark to say whose goods these were. Now it sits beside Dad’s sketch of the coast.'],
cup:['Master Prospector','Five badges. I put the trophy down on the one clear patch of bench, right by his book.']
}
const pad=n=>String(n).padStart(2,'0'),icon=k=>'<svg aria-hidden="true"><use href="#fj-'+k+'"/></svg>'
const grain='<svg aria-hidden="true" class="dust"><rect width="100%" height="100%" filter="url(#fj-rough)"/></svg>'
const cast={
 journal:['family',0,'Dad writing in his field journal'],
 father:['family',1,'Dad watching the puddler'],
 friends:['family',2,'Dad and J. Thurlow standing together'],
 together:['family',3,'Dad looking into his son’s eyes'],
 miner:['destinations',0,'A miner and his mule'],
 monk:['destinations',1,'A monk holding a plaque by candlelight'],
 ship:['destinations',2,'A Roman merchant ship'],
 supper:['destinations',3,'Supper beside a lantern and a folded note']
}
let lines=''
for(let j=0;j<42;j++){
 const r=66+j*15
 let d=''
 for(let k=0;k<=200;k++){const a=2*Math.PI*k/200,b=r*(1+.095*Math.cos(4*a+j*.03)+.044*Math.sin(7*a)+.055*Math.sin(3*a));d+=(k?'L':'M')+(100+b*Math.cos(a)).toFixed(1)+' '+(100+b*.78*Math.sin(a)).toFixed(1)}
 lines+='<path d="'+d+'Z"/>'
}
$('field').innerHTML='<svg viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#e2c181" stroke-opacity=".25" stroke-width=".85">'+lines+'<g transform="translate(1400 900) rotate(180)">'+lines+'</g></g></svg>'
// Share the same cutouts between each spread, its inspection view and the thumbnail strip.
const sprites={}
for(const [sheet,keys] of Object.entries({
 equipment:['hat','book','detector','pan','gold','cup'],
 claims:['bell','locket','plate','rattle','quartz','scales'],
 relics:['magnet','well','crown','plaque','hammer','hoard'],
 shore:['spoon','coin','seal','pot','urn','coffer']
}))keys.forEach((key,n)=>sprites[key]=[sheet,n%3,Math.floor(n/3)])
function illustration(key,cls='',style=''){
 const title=things[key][0]
 const attr='class="'+cls+'" style="'+style+'" data-illustration="'+key+'"'
 if(!sprites[key])return '<img '+attr+' alt="'+title+'" src="'+media[key==='wheel'?'puddler':key]+'">'
 const [sheet,x,y]=sprites[key]
 const edge=sheet==='relics'?' filter="url(#fj-paper-edge)"':''
 // The inner viewport clips neighbouring cells even in a wide or tall outer frame.
 return '<svg '+attr+' role="img" aria-label="'+title+'" viewBox="0 0 100 100"><svg width="100" height="100" overflow="hidden"><g'+edge+'><image href="'+media[sheet]+'" width="300" height="200" x="'+(-x*100)+'" y="'+(-y*100)+'" preserveAspectRatio="none"/></g></svg></svg>'
}
function prop(key,width,left,top,turn=0,css=''){
 return illustration(key,'prop '+key,'width:'+width+'%;height:'+width*1.12+'%;left:'+left+'%;top:'+top+'%;rotate:'+turn+'deg;'+css)
}
function hero(id){
 if(id==null)return ''
 const [sheet,cell,description]=cast[id]
 return '<div class="art cut '+id+'" role="img" aria-label="'+description+'" style="background-image:url('+media[sheet]+');--x:'+((cell%2)*100)+'%;--y:'+Math.floor(cell/2)*100+'%"></div>'
}
function scene(i){
 const p=pages[i]
 let fx=''
 if(i===4)fx=prop('wheel',65,35,38,0,'height:59%')
 if(i===6)fx=p[8].map((k,j)=>prop(k,[26,26,27,27,28,28][j],[6,37,67,5,36,66][j],j<3?13:54,[-10,6,9,-14,5,0][j])).join('')
 if(i===7)fx='<div class="light"></div>'
 if(i===8)fx=Array.from({length:7},(_,j)=>prop('plaque',15,(j<4?12.5:22.5)+(j%4)*20,j<4?7:27)).join('')+prop('crown',45,27.5,46)
 if(i===10)fx='<svg class="fence" viewBox="0 0 480 124" aria-hidden="true"><path fill="#7f452a" d="M0 37L480 19V52L0 69Z M0 87L480 72V104L0 118Z"/><path fill="#ba6c39" d="M0 37L480 19V44L0 61Z M0 87L480 72V96L0 110Z"/><path fill="#e29c55" d="M0 37L480 19V24L0 42Z M0 87L480 72V77L0 92Z"/>'+[20,406].map(x=>'<g transform="translate('+x+' 0)"><path fill="#743f27" d="M0 124V8L20 0L40 7V124Z"/><path fill="#be7541" d="M0 124V8L25 14V124Z"/><path fill="#eaa65e" d="M0 8L20 0L40 7L25 14Z"/><g fill="#3b3130"><circle cx="13" cy="48" r="4"/><circle cx="13" cy="93" r="4"/></g></g>').join('')+'</svg>'
 if(i===11)fx='<div class="wave"></div>'+prop('pot',21,76,70,28)
 if(i===12)fx=prop('urn',53,-2,9,-13)+prop('coffer',54,44,32,5)
 if(i===13)fx=prop('cup',45,54,34)
 if(i===0||i===3||i===14)return '<div class="pic full-frame"><img class="land" alt="'+(i===14?'A speck of gold in the boy’s palm above the blue pan':'A father and son finding their first gold at Ballarat')+'" src="'+media[p[6]]+'">'+(i===3?'<span class="spark"></span>':'')+'</div>'
 return '<div class="pic"><img class="land" alt="'+p[5]+'" src="'+media[p[6]]+'">'+(i===11?'<div class="water"></div>':'')+(i===10?fx+hero(p[7]):hero(p[7])+fx)+'</div>'
}
function spread(i){
 let [chapter,beat,title,voice,script,cap,land,sprite,items]=pages[i],ch=chapters.indexOf(chapter)
 const left=i>=14?'Ballarat · Australia':i===0?'Ballarat · Family album':where[ch]
 const head=i===0?'In My Father’s<br><em>Footsteps</em>':title
 const author=person[voice]?'<div class="author">'+person[voice]+'</div>':''
 const sign=voice==='Thurlow'?'J. Thurlow':voice==='Dad'?'Dad':''
 const label=items.length===1?'Inspect '+({photo:'photograph',book:'journal',pot:'fragment',hammer:'hammer',gold:'nugget',pan:'gold pan',mine:'diggings'}[items[0]]||'find'):'Inspect '+items.length+' '+([1,3,4,7,13,14].includes(i)?'objects':'finds')
 return '<div class="leaf left p'+i+'"><div class="meta"><b>'+left+'</b><span>Fig. '+pad(i+1)+'</span></div><div class="print">'+scene(i)+'</div><div class="cap">'+cap+'<small>◆</small></div>'+grain+'</div><div class="leaf right p'+i+(['Dad','Thurlow','Entry'].includes(voice)?' hand':'')+'"><div class="byline">'+chapter+' &nbsp; / &nbsp; '+beat+'</div><div class="text"><h2 class="fj-t">'+head+'</h2>'+author+(i!==15?script.split('\n').map(t=>'<p>'+t+'</p>').join(''):'')+(sign?'<div class="signature">'+sign+'</div>':'')+'</div><div class="foot"><button type="button" class="inspect">'+icon('glass')+label+'</button><span>— &nbsp; '+pad(i+1)+' &nbsp; —</span></div>'+grain+'</div>'
}
// The ending is held back until the reader asks for it: the last pages are
// what a player reaches after all five destinations.
function gate(){
 return '<div class="leaf left gate"><div class="meta"><b>The prospector’s hut</b><span>Fig. '+pad(endingFrom+1)+'</span></div><div class="print"><div class="pic"><img class="land gate__land" alt="" src="'+media.bench+'"></div></div><div class="cap">The rest of the journal<small>◆</small></div>'+grain+'</div><div class="leaf right gate"><div class="byline">Homecoming</div><div class="text"><h2 class="fj-t">The ending</h2><p>The last pages are the end of the story, the ones players reach after finishing all five destinations.</p><p>Read them now, or save them for the headset.</p><div class="gate__actions"><button type="button" class="gate__read">Read the ending</button><button type="button" class="gate__back">Back to page '+pad(endingFrom)+'</button></div></div><div class="foot"><span></span><span>— &nbsp; '+pad(endingFrom+1)+' &nbsp; —</span></div>'+grain+'</div>'
}
let index=0,playing=false,elapsed=0,finished=false,animation=[],startedAt=0,frame,muted=false,reading=true,selected=0,transition,revealed=false,gated=false,began=false
const bed=new Audio(),effect=new Audio(),speech=new Audio(),audio=[bed,effect,speech]
audio.forEach(a=>a.preload='none')
bed.loop=true
const seconds=()=>Math.max(6,times[index]+2.1)
function track(name,params){if(typeof gtag==='function')gtag('event',name,params||{})}
function soundControls(){
 for(let [id,on,label,sym] of [['sfx',!muted,'Sound',muted?'off':'vol'],['voice',reading,'Narration','mic']]){
  const b=$(id);b.innerHTML=icon(sym)+'<span>'+label+' '+(on?'on':'off')+'</span>';b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',on)
 }
 bed.muted=effect.muted=muted;speech.muted=!reading||muted
 bed.volume=reading?.18:.43;effect.volume=reading?.23:.52;speech.volume=.94
}
function stop(){cancelAnimationFrame(frame);audio.forEach(a=>a.pause());playing=false}
function sync(){
 $('run').innerHTML=icon(playing?'pause':'play')+(playing?'Pause':finished?'Play again':elapsed?'Resume':index===0?'Play story':'Play from here')
 $('run').disabled=gated
 $('count').textContent=pad(index+1)+' / '+pages.length
 $('next').innerHTML=(index===pages.length-1?'Start over':'Next')+icon('back')
 $('next').disabled=gated
 $('replay').disabled=gated
 $('prev').disabled=index===0
 $('status').textContent=playing?(muted?'Sound off':(pages[index][9]?'♪  '+sfxNames[pages[index][9]]+'   ·   ':'')+(reading?'Narration':'Music and ambience')):finished?'End of the expedition':elapsed?'Paused':'Use the arrow keys to turn the pages'
}
function motion(){
 if(reduced.matches)return
 function move(sel,from,to,ms,delay=0,easing='ease-out',options={}){
  all(sel,stage).forEach((el,j)=>{
   const a=el.animate([from,to],{duration:ms,delay:delay+j*145,easing,fill:'both',...options});animation.push(a)
  })
 }
 move('.print',{translate:'-2% 2%',rotate:'-3.3deg'},{translate:'0 0',rotate:'-2.3deg'},950)
 move('.art',{opacity:.12,transform:'translateY(12%)'},{opacity:1,transform:'translateY(0)'},1150,160)
 move('.prop',{opacity:0,translate:'0 -14%',scale:'.88'},{opacity:1,translate:'0 0',scale:1},850,490)
 move('.signature',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'},1250,1250)
 move('.spark',{opacity:0,scale:'.3',rotate:'0deg'},{opacity:1,scale:'1.25',rotate:'90deg'},1250,1000,'ease-in-out',{direction:'alternate',iterations:6})
 move('.fence',{translate:'-25% 12%',rotate:'-7deg'},{translate:'0 0',rotate:'0deg'},770)
 if(index===11){
  move('.wave',{translate:'-9% -10%'},{translate:'8% 20%'},2500,0,'ease-in-out',{direction:'alternate',iterations:10})
  move('.art',{rotate:'-4deg'},{rotate:'5deg'},2400,120,'ease-in-out',{direction:'alternate',iterations:10})
 }
 if(index===7)move('.light',{opacity:.3},{opacity:.7},600,0,'ease-in-out',{direction:'alternate',iterations:32})
 if(index===8)move('.crown',{opacity:0,translate:'0 20%'},{opacity:1,translate:'0 0'},1250,2600)
 if(index===14)move('.land',{filter:'sepia(1)'},{filter:'sepia(0)'},3400)
 if(index===15)move('.pic',{filter:'brightness(1)'},{filter:'brightness(.02)'},1450,4500)
 if(index===4)move('.art',{opacity:.92},{opacity:.54},2700,3200)
 if(index===10)move('.art',{filter:'brightness(.84)'},{filter:'brightness(1.07)'},1000,1000,'ease-in-out',{iterations:13,direction:'alternate'})
}
function progress(){
 const v=elapsed/seconds();$('track').children[index].style.setProperty('--fill',100*Math.min(1,v)+'%')
 const t=Math.min(1,(seconds()-elapsed)/.85)
 bed.volume=(reading?.18:.43)*Math.max(0,t)
}
function tick(){
 elapsed=(performance.now()-startedAt)/1000;progress()
 if(elapsed>=seconds()){
  stop()
  if(index===pages.length-1){finished=true;sync();track('story_finish');return}
  show(index+1,true)
 }else frame=requestAnimationFrame(tick)
}
function start(){
 if(gated)return
 if(finished)return show(0,true)
 if(playing)return
 if(!began){began=true;track('story_play',{page:index+1})}
 if(!elapsed)motion();else animation.forEach(a=>{if(a.playState==='paused')a.play()})
 playing=true;startedAt=performance.now()-1000*elapsed
 audio.forEach(a=>{if(a.hasAttribute('src')&&!a.ended)a.play().catch(e=>{if(e.name!=='AbortError')$('status').textContent='Audio unavailable · text mode'})})
 sync();tick()
}
function pause(){
 if(!playing)return
 elapsed=(performance.now()-startedAt)/1000;stop();animation.forEach(a=>{if(a.playState==='running')a.pause()});sync()
}
function turn(old){
 if(transition)transition.cancel()
 if(reduced.matches||old===index)return
 const leaf=q(old<index?'.right':'.left',stage)
 leaf.style.transformOrigin=old<index?'left':'right'
 transition=leaf.animate([{transform:'perspective(1400px) rotateY('+(old<index?'-':'')+'13deg)',filter:'brightness(.74)'},{transform:'perspective(1400px) rotateY(0)',filter:'brightness(1)'}],{duration:380,easing:'ease-out'})
}
function chrome(){
 const chapter=chapters.indexOf(pages[index][0])
 all('.fj-nav button').forEach((b,k)=>b.setAttribute('aria-current',k===chapter))
 if(small.matches){
  const nav=q('.fj-nav'),tab=q('.fj-nav button[aria-current=true]');nav.scrollLeft=tab.offsetLeft-(nav.clientWidth-tab.offsetWidth)/2
 }
 all('#track button').forEach((b,k)=>{b.setAttribute('aria-current',k===index);b.style.setProperty('--fill',k<index?'100%':'0%')})
 const hash=index?'#page-'+(index+1):''
 if(location.hash!==hash&&(location.hash||hash))history.replaceState(null,'',location.pathname+location.search+hash)
}
function show(i,auto=false){
 const old=index;index=Math.max(0,Math.min(pages.length-1,i))
 stop();animation.forEach(a=>a.cancel());animation=[];elapsed=0;finished=false
 gated=index>=endingFrom&&!revealed
 if(gated){
  stage.innerHTML=gate()
  turn(old)
  q('.gate__read',stage).onclick=()=>{revealed=true;track('story_ending');show(index,true)}
  q('.gate__back',stage).onclick=()=>show(endingFrom-1)
  audio.forEach(a=>{a.removeAttribute('src');a.load()})
  chrome();soundControls();sync()
  return
 }
 stage.innerHTML=spread(index)
 turn(old)
 const p=pages[index]
 chrome()
 q('.inspect',stage).onclick=()=>inspect(0)
 q('.print',stage).onclick=e=>{const hit=p[8].findIndex(k=>e.target.classList.contains(k));inspect(Math.max(0,hit))}
 q('.print',stage).title='Inspect the photograph and objects'
 bed.src=media['bed'+p[0]]
 if(p[9])effect.src=media['cue'+p[9]];else {effect.removeAttribute('src');effect.load()}
 speech.src=p[10]
 soundControls();sync()
 if(auto)start()
}
function inspect(k){
 pause();selected=k
 const list=pages[index][8],key=list[k],[title,copy]=things[key]
 $('panel').innerHTML='<div class="kicker">'+(index===0||index>=14?'Ballarat':pages[index][0])+' &nbsp; / &nbsp; '+pad(k+1)+' of '+pad(list.length)+'</div><h2>'+title+'</h2><div class="exhibit">'+(key==='photo'?scene(index===15?15:0):illustration(key))+'</div><p>'+copy+'</p>'+(list.length>1?'<div class="mini">'+list.map((item,j)=>'<button type="button" title="'+things[item][0]+'" aria-current="'+(k===j)+'">'+illustration(item)+'</button>').join('')+'</div>':'')
 all('.mini button').forEach((b,j)=>b.onclick=()=>inspect(j))
 if(!modal.open)modal.showModal()
 else q('.mini [aria-current=true]')?.focus()
}
function contents(){
 pause()
 $('panel').innerHTML='<div class="kicker">Expedition journal</div><h2>In My Father’s Footsteps</h2>'+chapters.map(c=>'<div class="entry"><strong>'+c+'</strong><div>'+pages.map((p,j)=>p[0]===c?'<button type="button" data-n="'+j+'" aria-current="'+(j===index)+'">'+pad(j+1)+' &nbsp;'+(j>=endingFrom&&!revealed?'The ending':c==='Homecoming'&&j===15?'Dad’s voice':p[1])+'</button>':'').join('')+'</div></div>').join('')
 all('.entry button').forEach(b=>b.onclick=()=>{modal.close();show(Number(b.dataset.n))})
 modal.showModal()
}
$('index').innerHTML=icon('page')+'<span>Contents</span>';$('index').setAttribute('aria-label','Contents');$('index').onclick=contents
$('sfx').onclick=()=>{muted=!muted;soundControls();sync()}
$('voice').onclick=()=>{reading=!reading;if(reading)muted=false;soundControls();sync()}
$('prev').innerHTML=icon('back');$('replay').innerHTML=icon('loop')
$('run').onclick=()=>playing?pause():start()
$('next').onclick=()=>show((index+1)%pages.length,playing)
$('prev').onclick=()=>show(Math.max(0,index-1),playing)
$('replay').onclick=()=>show(index,true)
$('close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
chapters.forEach(c=>{let b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=()=>show(pages.findIndex(p=>p[0]===c),playing);q('.fj-nav').append(b)})
pages.forEach((p,i)=>{let b=document.createElement('button');b.type='button';b.title=pad(i+1)+' · '+p[0]+(i>=endingFrom?'':' — '+p[2]);b.setAttribute('aria-label',b.title);b.onclick=()=>show(i,playing);$('track').append(b)})
// Keys belong to the book only while the reader is in it, so the rest of the
// page keeps its own arrow keys and Space still scrolls.
root.addEventListener('pointerdown',e=>{if(!e.target.closest('button,a'))root.focus({preventScroll:true})})
root.addEventListener('keydown',e=>{
 const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(modal.open){if(d&&q('.mini')){let len=pages[index][8].length;inspect((selected+d+len)%len)}return}
 if(d){e.preventDefault();show(index+d,playing)}
 if(e.code==='Space'&&!e.repeat&&e.target===root){e.preventDefault();$('run').click()}
 if(e.key==='Home'){e.preventDefault();show(0)}
 if(e.key==='End'){e.preventDefault();show(pages.length-1)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
let from=null
stage.addEventListener('touchstart',e=>{from=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true})
stage.addEventListener('touchend',e=>{if(!from)return;let x=from[0]-e.changedTouches[0].clientX,y=from[1]-e.changedTouches[0].clientY;from=null;if(Math.abs(x)>65&&Math.abs(x)>2*Math.abs(y))show(index+Math.sign(x),playing)},{passive:true})
const linked=/^#page-(\d+)$/.exec(location.hash)
root.classList.add('is-ready')
show(linked?Number(linked[1])-1:0)
// A link to a particular page means the reader came for the book, not the intro.
if(linked)root.scrollIntoView({block:'start'})
})()
