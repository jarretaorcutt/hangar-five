/* What stands under a finished lesson: that this browser keeps it, and a loud word with a button when it does not. record.js fetches this file the first time it is needed.
   Record.after(box,{kind,ref})   draws it at the end of box      After.warn()   the loud word at the top of the page      After.save()   the student's file, as a download */
(function(){
'use strict';
const R=window.Record,home=new URL('..',document.currentScript.src).href;
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const button=(text,f)=>{const b=h('button','afterGo',text);b.type='button';b.onclick=f;return b};
function save(){const a=h('a'),url=URL.createObjectURL(new Blob([R.save()],{type:'text/plain;charset=utf-8'}));a.href=url;a.download=R.file();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
const why=()=>R.blocked?'This browser is not keeping your work. It is gone when you leave this page, so save it to a file first.':'This browser is full, so your new work is not being kept. Save it to a file first.';
function rescue(box){const p=h('p','',why()),b=button('Save my file now',()=>{save();p.textContent=`Saved as ${R.file()}. Look in your downloads.`;b.textContent='Save it again'});p.setAttribute('aria-live','polite');box.append(p);return b}
function warn(){if(document.querySelector('.afterNote'))return;const n=h('div','afterNote'),row=h('div');n.setAttribute('role','alert');document.body.append(n);const b=rescue(n);row.append(b,button('Close',()=>n.remove()));n.append(row)}
function put(box){
 const el=h('div','after');box.append(el);if(R.saving==='no'){const no=h('div','afterNo');el.append(no);no.append(rescue(no));return}
 const p=h('p','afterYes'),a=h('a','','Open your passport');a.href=home+'index.html#passport';p.append('Saved in this browser. ',a);el.append(p)}
window.After={put,warn,save};
})();
