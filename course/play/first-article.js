/* First article inspection: prove the first part from the real run, one requirement at a time, and act on the one that fails. The models are in rig/gear/first-article.js. The deeper pages, the follow-up questions and the sources are in extra/first-article.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
const PRINT=look(.7,4.8,-.6,0,4,13.4),FORM=look(.7,4.7,-.5,0,4,13);

Rig.lesson({
 slug:'first-article',title:'First article inspection',watch:'Watch the desk.',
 view:PRINT,
 reads:{},
 build(c){H=c.data.H=Rig.Gear['first-article']();c.rig.add(H.group);H.attach(c.rig);H.scene('parts')},
 done:'Your first article is complete.',
 end:'<p>A real production part. A balloon on every requirement. The right tool, a real number, and paper that matches the metal. One bad result, written down, corrected and inspected again.</p><p>A first article asks one question: <b>can this shop, with this process, make what the drawing asks for?</b> The report is the answer, and anyone can check it.</p>',
 stops:[
 {title:'Which part counts?',say:'<p>A new bracket goes into production today. Before the shop makes 200 of them, one part gets a complete check against the drawing. That check is called a <b>first article inspection</b>, or FAI.</p><p>Three brackets lie on the bench.</p>',
  start:at('parts'),view:look(.6,2.2,0,0,24,11.8),
  pick:{ask:'Tap the one that you inspect.',want:'fromRun',hint:'Which one shows how the next 200 will come out?',hints:{fromHand:'Somebody made that by hand. Will the next 200 be made by hand?',fromWax:'That is plastic. What does it prove about the aluminum parts?'},list:['fromHand','fromRun','fromWax']},
  async play(c){await c.fly(look(.7,2.2,.2,0,28,6.2));c.tell('Real program, real fixture, real plate.');await c.wait(2700)},
  why:'<p>An FAI checks the <b>process</b> as much as the part. So the part has to come from the first production run, made the way all the others will be made.</p><p>It does not have to be the very first piece. It has to be a normal one, and nobody may touch it up for the occasion.</p>'},

 {title:'One balloon for each requirement',say:'<p>This is the drawing. A <b>balloon</b> is a circle with a number. Every requirement gets one: each size, and each note that asks for something. Then nothing gets forgotten.</p><p>Nine balloons are in place. Number 10 is still in your hand.</p>',
  start:at('print',{loose:true}),view:look(.9,4.4,-.4,0,5,14),
  place:{ask:'Drag balloon 10 to where it is missing.',tool:()=>H.loose,reach:.5,spots:()=>({note:H.noteSpot(),block:H.otherSpot(),side:H.viewSpot()}),names:{note:'Note 2, the finish',block:'The title block',side:'The side view'},want:'note',hints:{block:'That says what the drawing is. Does it ask you to check something on the part?',side:'The two sizes here have balloons 3 and 4. What else does this drawing ask for?'}},
  async play(c){H.loose.visible=false;H.balls[10].visible=true;c.rig.shade();await c.fly(look(2.9,3.4,-.5,0,3,6));c.tell('Note 2 asks for a finish. That is a requirement too.');await c.wait(2900)},
  why:'<p>Notes are easy to miss, because they have no arrows. But “anodize” is as much an order as “4.000”.</p><p>The numbers on the balloons are the line numbers of your report. So balloon 10 becomes <b>line 10</b>.</p>'},

 {title:'Pick the tool',say:'<p>Balloon 5 is the bore, the big hole in the middle. It may be 0.5000 to 0.5010 inch. A bearing gets pressed into it, so the limits are tight.</p>',
  start:at('tools'),view:look(.3,1.9,-.1,0,40,12.4),
  pick:{ask:'Tap the tool for balloon 5.',want:'toolBore',hint:'It must reach inside a half-inch hole and show ten-thousandths.',hints:{toolCaliper:'Its small jaws fit in. But it shows steps of 0.001, and the whole tolerance is 0.001.',toolMic:'It is fine enough. Can its faces go inside a hole?',toolRule:'Its lines are 1/32 inch apart. How wide is this tolerance?'},list:['toolCaliper','toolMic','toolBore','toolRule']},
  async play(c){await c.fly(look(2.4,2,-.9,0,42,7.2));c.tell('Set in a 0.5000 ring. In the bore it shows four lines more.');await c.wait(3000)},
  why:'<p>The <b>bore gauge</b> shows 0.0004 over the ring. So the bore is 0.5004, inside the limits.</p><p>Write down the serial number of each tool as well. If a tool fails its next calibration, the shop can find every part it judged.</p>'},

 {title:'Read it and write it',say:'<p>Balloon 2 is the width. The bracket sits between the jaws. Read the beam first: the last line you can see before the slide. Then add the dial.</p>',
  start:at('width',{wrote:1.98}),view:look(.9,3.5,.2,0,5,12.6),
  slide:{ask:'Write what the caliper shows.',label:'Your number',min:1.98,max:2.02,step:.001,from:1.98,digits:3,unit:'in.',best:1.998,on:v=>H.write(v),goal:v=>Math.abs(v-1.998)<1e-6?true:Math.abs(v-1.98)<1e-6?'':Math.abs(v-2)<1e-6?'That is what the drawing asks for. What does the dial show?':Math.abs(v-1.998)<.0025?'One or two lines off. Zoom in on the hand.':'Look at the dial. How many thousandths does the hand point to?'},
  async play(c){await c.fly(look(-.3,4.1,.2,0,3,5.6));c.tell('The slide stands just before the 2. The dial shows 98.');await c.wait(3200)},
  why:'<p>The beam shows 1.9 and the dial shows 0.098. Together that is <b>1.998 inch</b>. The drawing allows 1.990 to 2.010, so it passes.</p><p>You wrote what you saw. You did not round it to 2.000, and that matters.</p>'},

 {title:'A number, not a word',say:'<p>Now line 1, the length. The caliper showed 4.003. The drawing allows 3.990 to 4.010, so it is good. Three inspectors wrote it down in three ways.</p>',
  start:at('write'),view:look(.7,4.3,-.4,0,4,12.6),
  pick:{ask:'Tap the result that belongs in the report.',want:'lineNumber',hint:'Which one still helps somebody a year from now?',hints:{lineOk:'It is true. But how close to the limit was it?',lineCopy:'That is the wish of the drawing. What did the caliper show?'},list:['lineOk','lineNumber','lineCopy']},
  async play(c){await c.fly(look(.4,3.95,-.3,0,3,7));c.tell('4.003. Now anyone can see how much room is left.');await c.wait(2800)},
  why:'<p>When you measure, you record the <b>number</b>. A later reader sees if the shop is safely in the middle or close to the edge.</p><p>Some checks give no number, like holding a radius gauge against a corner. There you write PASS or FAIL.</p>'},

 {title:'Match the metal to its paper',say:'<p>Line 9 is the material. You cannot measure an alloy with a caliper. So you follow the paper. The mill printed the alloy and a <b>heat number</b> on the plate. A heat is one batch of melted metal.</p><p>One of these three certificates belongs to this plate.</p>',
  start:at('certs'),view:look(.5,2.75,0,0,18,11.8),
  pick:{ask:'Tap the certificate that matches the plate.',want:'certB',hint:'Compare the alloy, then the temper, then the heat number digit by digit.',hints:{certA:'Read the heat number out loud, one digit at a time. Then read the plate.',certC:'The heat number is right. Now compare what stands after 6061.'},list:['certA','certB','certC']},
  async play(c){await c.fly(look(-2.4,2.9,-.4,0,10,5.6));c.tell('A: 48231. The last two digits are swapped.');await c.wait(2700);await c.fly(look(3.5,2.9,-.4,0,10,5.6));c.tell('C: temper T4, and the drawing asks for T6.');await c.wait(2700);await c.fly(look(.5,2.6,.2,0,16,7.6));c.tell('B matches in all three.');await c.wait(2200)},
  why:'<p><b>6061</b> is the alloy. <b>T6</b> is the temper, which says how the plate was heat treated. The same alloy in another temper has a different strength.</p><p>A swapped digit looks harmless. But then the paper belongs to another plate, and nobody knows what is in this one.</p>'},

 {title:'What you cannot see afterward',say:'<p>Most lines on this drawing can be checked on the finished part. One cannot. You could look at it for an hour and still not know if the work was done right.</p><p>Such work is called a <b>special process</b>.</p>',
  start:at('print'),view:PRINT,
  pick:{ask:'Tap the balloon of the special process.',want:'bal10',hint:'Which one happens in a tank, with chemicals, time and current?',hints:{bal9:'The alloy is proved by the certificate and by lab tests. Which line is work that somebody does to the part?',bal5:'A gauge tells you the bore at any time. Which line has no gauge?',bal8:'You can hold a radius gauge on it. What can you not check that way?',bal1:'A caliper tells you that.',bal7:'You can measure that whenever you want.'},list:['bal1','bal5','bal7','bal8','bal9','bal10']},
  async play(c){await c.fly(look(2.9,3.4,-.5,0,3,6));c.tell('The color looks right either way. The proof is in how it was done.');await c.wait(3000)},
  why:'<p><b>Anodizing</b> makes the thin oxide skin on aluminum thicker. Heat treating and plating are special processes too. When they go wrong, the part can look perfect.</p><p>So the proof is made <b>before and during</b> the work: an approved shop, a written procedure, and a certificate for this lot. That goes into your report as Form 2.</p>'},

 {title:'Find the line that fails',say:'<p>Every line is filled in. Now go through the report once more. For each line, work out the smallest and the largest size allowed. Then look at the result.</p>',
  start:at('form'),view:FORM,
  pick:{ask:'Tap the line that is out of limits.',want:'row7',hint:'Which result lies outside its plus and minus?',hints:{row1:'4.010 is the largest allowed. Is 4.003 over it?',row2:'1.990 is the smallest allowed. Is 1.998 under it?',row3:'0.255 is the largest allowed. Is 0.2513 over it?',row4:'0.740 is the smallest allowed. Is 0.747 under it?',row5:'This bore may be up to 0.5010. Is 0.5004 over it?',row6:'The holes may be 0.254 to 0.260. Are both inside?'},list:['row1','row2','row3','row4','row5','row6','row7','row8']},
  async play(c){H.rows[7].set({bad:true});await c.fly(look(.9,3.8,-.5,0,3,7));c.tell('Largest allowed: 3.005. Found: 3.008.');await c.wait(3000)},
  why:'<p>The holes stand 3.008 apart, and 3.005 is the most allowed. That is <b>0.003 inch too far</b>.</p><p>Nine good lines do not make up for it. The bolts of the mating part sit at 3.000.</p>'},

 {title:'The pressure is on',say:'<p>The lead comes by. “Three thousandths, nobody will feel that. The truck leaves at four.”</p>',
  start:at('form',{bad:{bad:true}}),view:look(.9,4,-.5,0,3,8.6),
  ask:{q:'What do you do with line 7?',a:['Write 3.005 and mention it to the machinist','Measure again until one reading passes','Write 3.008, mark it as failed, and hold the part'],c:2,why:['The part still measures 3.008. What will the customer’s inspector find?','One more check is a good idea. But what do you do when it shows 3.008 again?','']},
  async play(c){H.rows[7].set({bad:true,more:'  FAIL',tool:'NCR-0117'});await c.fly(look(1.6,3.8,-.5,0,3,6));c.tell('The true number, and the number of the problem report.');await c.wait(3000)},
  why:'<p>The report says what is <b>true</b>. To lie on purpose in a record about an aircraft part is a federal crime, and it can kill.</p><p>A bad result in a first article is not a disgrace. Finding it now, on one part, is what the first article is for. In an hour there would have been 40 of them.</p>'},

 {title:'What happens next?',say:'<p>The part is out of limits, and the report says so. Four things have to happen now. The cards are mixed up.</p>',
  start:at('steps'),view:look(.8,4.4,-.3,0,4,13),
  order:{ask:'Tap them in the right order.',want:['doTag','doReport','doFix','doAgain'],hint:'What protects the good parts first? What has to be known before that?',hints:{doAgain:'What must be different on the next part before you measure it?',doFix:'Good, but where is the bad part right now? Who knows about it?',doReport:'Soon. But first, could somebody pick that part up and ship it?'}},
  async play(c){c.tell('Hold. Record. Correct. Prove.');await c.wait(2800)},
  why:'<p>The next bracket shows 3.001. You do not need all ten lines again. A <b>partial first article</b> covers what failed and what the correction could have changed. It names the first report as its base.</p><p>If the correction touches more, for example a new fixture, you check more.</p>'},

 {title:'Does this change count?',say:'<p>The bracket runs well for months. Then small things change in the shop. Most of them do not matter. One of these three can change how the part comes out, so the first article is due again.</p>',
  start:at('change'),view:look(.8,3.9,-.3,0,4,12.8),
  pick:{ask:'Tap the change that needs a new first article.',want:'chgPlace',hint:'Which one could move the holes on the part?',hints:{chgTool:'The program and the type of cutter stay the same. A check of the next piece covers that.',chgWords:'Nothing is done differently. What could change on the part?'},list:['chgTool','chgWords','chgPlace']},
  async play(c){await c.fly(look(3.2,3.9,-.3,0,4,7));c.tell('New floor, new level, new setup. Prove it again.');await c.wait(2800)},
  why:'<p>A machine that moves has to be leveled and set up again. A new <b>design, supplier, material, process, program, tooling or place</b> can bring the first article back, in full or in part.</p><p>For the two small changes, one shop’s table asks only for a check of the next piece. Your customer’s rules decide.</p>'},

 {title:'How long is too long?',say:'<p>Nobody has ordered this bracket for a while. The fixture gathers dust. People leave, tools wear, and habits get lost. So there is a limit for a break in production.</p><p>It is <b>two years</b>.</p>',
  start:at('shelf'),view:look(.8,2.9,0,-6,14,10.8),
  slide:{ask:'Set the gap at which the first article is due again.',label:'Months since the last run',min:0,max:36,step:1,from:0,digits:0,unit:'months',best:24,on:v=>H.months(v),goal:v=>v===24?true:v<1?'':v===12?'That is one year. How long is the limit?':v<24?'Not yet. How many months are in two years?':'It was due before that. How many months are in two years?'},
  async play(c){await c.fly(look(2.9,3.1,0,-4,8,6.4));c.tell('24 months. The old report does not cover the new run.');await c.wait(2800)},
  why:'<p>After <b>24 months</b> without a run, you update every line that the break could have changed. The time counts from the last production step of the old run to the real start of the new one.</p>'},

 {title:'Put your name to it',say:'<p>All ten lines are recorded. You measured the part, and your stamp is QA 17. A <b>stamp</b> means the same as your signature: I did this, and it is true.</p>',
  start:at('sign',{stamp:true}),view:look(-.1,1.9,.3,0,46,12.6),
  place:{ask:'Drag your stamp to where it belongs.',tool:()=>H.stamp,reach:.7,spots:()=>({measured:H.boxAt(0),reviewed:H.boxAt(1),customer:H.boxAt(2)}),names:{measured:'Measured by',reviewed:'Reviewed by',customer:'Customer'},want:'measured',hints:{reviewed:'You measured it. Can you be the second pair of eyes for your own work?',customer:'That box belongs to the people who buy the part. What did you do?'}},
  async play(c){H.stamps([['17','#27409a']]);const p=H.stamp.position,y=p.y;await c.go(500,t=>{p.y=y+t*1.1;p.z+=.03});H.stamp.visible=false;c.rig.shade();await c.wait(900);H.stamps([['17','#27409a'],['04','#2d6b3a']]);c.tell('A second person reads the whole report. Then QA 04 stamps it.');await c.wait(3000)},
  why:'<p>The one who measures and the one who reviews are <b>two different people</b>. A fresh eye finds the swapped digit you stopped seeing.</p><p>Never lend your stamp, and never stamp for somebody else. If the stamp is on it, you were there.</p>'}
 ]});
})();
