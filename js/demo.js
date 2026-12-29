/* The five-minute demo: one step from a lesson in each bay, in one run. It takes the real steps out of course/play/, so the demo is always the same as the lessons.
   It stands after rig/play.js and before the lesson files: it catches the lessons as they arrive, and starts when the last one is here.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
'use strict';
const TAKE=[['drone-build','One turns the wrong way','Drones','<p>This drone needs two motors that turn one way and two that turn the other way. The arrows over the motors show how each one <b>really</b> turns. The screen shows how it <b>should</b> turn. CW is clockwise and CCW is counterclockwise, both seen from above.</p>'],['soldering','Feed the solder','Electrical bench'],['rivets','Where the bucking bar goes','Assembly and structures'],['measuring','Set a size','Quality'],['hydraulics','Swing it slowly','Aircraft']];
const Rig=window.Rig,play=Rig.lesson,got={},benches={};
/** One bench at a time stands on the stage. A bench is built when its step comes, and put away as it was. */
function stand(c,slug){
 const w=c.rig.world;
 for(const k in benches)if(k!==slug&&benches[k].on){const b=benches[k];b.on=false;b.things.forEach(o=>w.remove(o))}
 let b=benches[slug];
 if(!b){const before=new Set(w.children),d={...c,data:{}};got[slug].build(d);b=benches[slug]={data:d.data,on:true,things:w.children.filter(o=>!before.has(o))}}
 else if(!b.on){b.on=true;b.things.forEach(o=>w.add(o))}
 for(const k in c.data)delete c.data[k];Object.assign(c.data,b.data);
}
function run(){
 const X=window.Extra,reads={},deeper={},stops=TAKE.map(([slug,title,bay,say])=>{
  const L=got[slug],s=L.stops.find(x=>x.title===title);if(!s)throw new Error(`demo: ${slug} has no step "${title}"`);
  // Two lessons may both have a reading called temp, so each gets the name of its lesson in front. A reading is empty until its bench stands.
  const own=l=>[].concat(l||[]).map(k=>L.reads?.[k]?(reads[slug+' '+k]=L.reads[k].map(x=>typeof x==='function'?(...a)=>benches[slug]?.on?x(...a):undefined:x),slug+' '+k):k),scene={...s.scene,read:own(s.scene?.read)};
  if(X?.[slug]?.stops?.[title])deeper[title]=X[slug].stops[title];
  return{...s,...(say&&{say}),scene,...(s.blank&&{blank:own(s.blank)}),start(c){stand(c,slug);s.start?.(c)},why:c=>`${typeof s.why==='function'?s.why(c):s.why}<p class="small">${bay}. The whole lesson: <a href="lessons/${slug}.html">${L.title}</a>.</p>`}});
 if(X)X.demo={stops:deeper};
 play({slug:'demo',title:'The five-minute demo',view:stops[0].view,reads,stops,next:false,
  build(c){stand(c,TAKE[0][0])},
  done:'Five jobs, one step each.',
  end:`<p>Each step came out of a full lesson: ${TAKE.map(([s])=>`<a href="lessons/${s}.html">${got[s].title}</a>`).join(', ')}.</p><p><a class="btn go" href="lessons.html">See all lessons</a> <a class="btn" href="schools.html">For schools</a></p>`});
}
Rig.lesson=L=>{got[L.slug]=L;if(TAKE.every(([s])=>got[s])){Rig.lesson=play;run()}};
})();
