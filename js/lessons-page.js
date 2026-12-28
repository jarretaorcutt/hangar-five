// What this student has done, on the page with all lessons. It reads this browser only.
(function(){
'use strict';
let d={};try{d=JSON.parse(localStorage.getItem('hangar-five-play-1'))||{}}catch{}
const links=[...document.querySelectorAll('[data-lesson]')];let open=null,fresh=null,after=false;
for(const a of links){
 const s=d[a.dataset.lesson],small=a.querySelector('small');
 if(s&&s.done){a.classList.add('done');small.textContent=s.of?`Done. ${s.first} of ${s.of} right the first time.`:'Done.';after=true}
 else if(s&&s.step>0){a.classList.add('started');small.textContent=`You are at step ${s.step+1} of ${a.dataset.of}.`;open=open||a}
 else if(!fresh||(after&&!fresh.late)){fresh={a,late:after}}
}
const go=open||fresh?.a,box=document.getElementById('next');
if(go&&(open||after)){const l=document.createElement('a');l.className='btn go';l.href=go.href;l.textContent=(open?'Continue: ':'Next: ')+go.querySelector('b').textContent;box.append(l);box.hidden=false}
const R=window.Record;if(R)import('./review.js').then(({plan})=>{const n=plan(R.tries()).filter(x=>x.due<=Date.now()).length;if(!n)return;const l=document.createElement('a');l.className='btn';l.href='review.html';l.textContent=`Review ${n} ${n===1?'step':'steps'} you missed`;box.append(' ',l);box.hidden=false});
})();
