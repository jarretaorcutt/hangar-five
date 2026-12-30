/* Catch it before it goes bad: statistical process control on a running lathe. The models and the readings are in rig/gear/spc.js. The deeper pages, the follow-up questions and the sources are in extra/spc.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),near=(a,b)=>Math.abs(a-b)<1e-6,dec=(v,d)=>(+v).toFixed(d).replace(/^0/,'');
const WALL=look(1.1,7.55,-4.6,0,10,12),CELL=look(2.3,4.4,-1.4,-6,8,17.6),TRAY=look(.85,2.9,.1,0,20,12);

Rig.lesson({
 slug:'spc',title:'Catch it before it goes bad',watch:'Watch the chart.',
 view:CELL,
 reads:{},
 build(c){H=c.data.H=Rig.Gear.spc();c.rig.add(H.group);H.attach(c.rig);H.scene('gage')},
 done:'You can run a control chart.',
 end:'<p>Five parts in a row. Their average, their range, two dots on a chart. Leave the machine alone while the dots show only chance. Stop when a rule gives a signal. Then hold the parts, find the cause and prove that it is gone.</p><p>Today no bad spacer was made. The chart spoke <b>before</b> the parts went bad. That is the whole idea of statistical process control, or <b>SPC</b>.</p>',
 stops:[
 {title:'No two are the same',say:'<p>A lathe makes steel <b>spacers</b>. The drawing asks for a length of .500 inch, plus or minus .010.</p><p>These five came one after the other. All are good, but not equal. The <b>range</b> is the longest minus the shortest.</p>',
  start:at('gage',{all:false}),view:TRAY,
  pick:{ask:'Tap the longest spacer. The range starts there.',want:'spcP3',hint:'Read the five numbers on the tray. Which one is the biggest?',hints:{spcP1:'.502 is long. Is any of the others longer still?',spcP2:'.499 is the shortest. You need it too, but which one is at the other end?',spcP4:'.500 is what the drawing asks for. Is any spacer longer than that?',spcGage:'The gage reads .501. Is any spacer on the tray longer?'},list:['spcP1','spcP2','spcP3','spcP4','spcGage']},
  async play(c){H.card('.503 − .499 =','.004');await c.fly(look(-.7,2.8,-.2,0,20,9.4));c.tell('Longest .503. Shortest .499. Range .004.');await c.wait(2800)},
  why:'<p><b>Every</b> process varies. Many small things push the size up and down. This is called <b>common cause</b> variation. It is always there.</p><p>A broken tool is different. That is a <b>special cause</b>. The chart helps you tell the two apart.</p>'},

 {title:'Pick five the right way',say:'<p>You cannot plot every part. So you take a small group every 30 minutes, called a <b>subgroup</b>. Here it has five parts.</p><p>The group has to show what the machine does <b>right now</b>.</p>',
  start:at('sample'),view:look(-.1,2.4,.3,0,22,14.6),
  pick:{ask:'Tap the five that make a good subgroup.',want:'spcRow',hint:'Which five were all made under the same conditions?',hints:{spcHours:'Between 7:00 and 11:00 the machine may have changed. Would you still see when?',spcNice:'You picked them by looks. What happens to the odd ones that you left out?'},list:['spcHours','spcRow','spcNice']},
  async play(c){await c.fly(look(.4,2.2,.6,0,24,7));c.tell('Made within three minutes, and nobody chose them.');await c.wait(2700)},
  why:'<p>Five parts <b>in a row</b> differ only by common causes. So their range shows the normal spread of the machine.</p><p>Thirty minutes later you take five more. If something changed in between, the new group stands apart from the old one, and the chart shows it.</p>'},

 {title:'One dot for five parts',say:'<p>Back to the first five. Now work out the <b>average</b>. Add the five lengths and divide by 5.</p><p>A shortcut: count only the thousandths above or below .500. They are +2, −1, +3, 0 and +1.</p>',
  start:at('gage',{t:'Average'}),view:look(1,5.1,-2.4,0,10,15.6),
  slide:{ask:'Set the average. The yellow ring shows where it lands.',label:'Average',min:.498,max:.504,step:.0002,from:.498,digits:4,unit:'in.',best:.501,show:v=>dec(v,4)+' in.',on:v=>{H.card('Average',dec(v,4));H.show({mode:'chart',n:0,ucl:H.UCL,pend:(v-.5)*1000})},goal:v=>near(v,.501)?true:near(v,.498)?'':near(v,.5)?'That is what the drawing asks for. What do the five parts say?':near(v,.505)?'That is the sum of the thousandths. How many parts are there?':'Add 2, minus 1, 3, 0 and 1. Then divide by 5.'},
  async play(c){H.card('Average','.5010');H.run(1);await c.fly(WALL);c.tell('7:00. Average .5010 on top, range .004 below.');await c.wait(2900)},
  why:'<p>+2 − 1 + 3 + 0 + 1 makes 5. Divided by 5 that is 1 thousandth, so the average is <b>.5010</b>.</p><p>Each check gives two dots. The upper chart, called <b>X-bar</b>, shows where the process stands. The lower one, the <b>R chart</b>, shows how much it spreads.</p>'},

 {title:'Where the limits come from',say:'<p>How far may the average wander by pure chance? The machine tells you. The shop measured 25 subgroups while it ran well. Their overall average was .5000 and their <b>average range</b> was .0050.</p><p>For groups of five there is a fixed number, <b>A2 = .577</b>. The upper limit is the average plus A2 times the average range.</p>',
  start:at('gage',{wall:1,n:3,ucl:.5}),view:WALL,
  slide:{ask:'Set the upper control limit.',label:'Upper limit',min:.5,max:.506,step:.0001,from:.5005,digits:4,unit:'in.',best:.5029,show:v=>dec(v,4)+' in.',on:v=>H.show({mode:'chart',n:3,ucl:(v-.5)*1000}),goal:v=>near(v,.5029)?true:near(v,.5005)?'':near(v,.505)?'That is the average plus the whole range. What does A2 do with the range?':Math.abs(v-.5029)<.00025?'Very close. Work out .577 × .0050 once more and round to four digits.':'First multiply .577 by .0050. Then add it to .5000.'},
  async play(c){H.show({mode:'chart',n:3,ucl:H.UCL});c.tell('.577 × .0050 = .0029. The lower limit is just as far down.');await c.wait(3200)},
  why:'<p>.5000 + .0029 = <b>.5029</b>, and .5000 − .0029 = .4971. While only common causes are at work, nearly every average stays between these lines.</p><p>The R chart has its own number, D4 = 2.115. So its upper limit is 2.115 × .0050 = <b>.0106</b>. D3 is 0 for groups of five, so the lower limit is zero.</p>'},

 {title:'Two kinds of limits',say:'<p>One spacer measures .506. The upper control limit on the chart is .5029. The drawing says .500 plus or minus .010.</p><p>A customer wants to know: is this <b>one spacer</b> good?</p>',
  start:at('judge',{n:5}),view:look(-.2,3,0,0,10,14),
  pick:{ask:'Tap what decides if this one spacer is good.',want:'spcDrawing',hint:'Who said what the part has to be: the customer or the machine?',hints:{spcChart:'Those lines are for averages of five. Where did they come from?'},list:['spcDrawing','spcChart']},
  async play(c){await c.fly(look(-1.6,2.9,0,0,8,8));c.tell('.490 to .510 is allowed. .506 is good.');await c.wait(2800)},
  why:'<p><b>Tolerance limits</b> come from the drawing. They judge one part. <b>Control limits</b> come from the process itself. They judge if the process has changed.</p><p>So never draw the tolerance on an X-bar chart. An average hides the parts behind it, and a dot could look safe while single parts are bad.</p>'},

 {title:'Hands off',say:'<p>It is 9:00. The fifth average is .5016. It is inside the limits, and no rule is broken. A coworker reaches for the offset key. “It is running long. I will move it back a little.”</p>',
  start:at('gage',{wall:1,n:5,hot:[4]}),view:WALL,
  ask:{q:'What is the best answer?',a:['Good idea, move it back by .0016','Leave it alone and take the next check on time','Move it back by half, to be careful'],c:1,why:['Did the machine change, or is this chance? What does the chart say?','','Half of a wrong move is still a move. Is there a signal?']},
  async play(c){for(let i=1;i<=15;i++){H.show({mode:'over',a:i,b:0});await c.wait(90)}c.tell('Left alone: a spread of .006.');await c.wait(1700);for(let i=1;i<=15;i++){H.show({mode:'over',a:15,b:i});await c.wait(90)}c.tell('The same luck, but adjusted after every part: a spread of .009.');await c.wait(3200)},
  why:'<p>Both rows had the same luck. In the lower row someone moved the machine back by the last miss after every part. The spread grew from .006 to <b>.009</b>.</p><p>That is <b>overadjusting</b>. You chase chance, and each move adds a new error. A steady process gets worse when you touch it without a signal.</p>'},

 {title:'Read the signals',say:'<p>This plant uses three rules. The process has changed when you see one of these:</p><ul><li><b>one point</b> outside a control limit</li><li><b>eight points</b> in a row on one side of the center</li><li><b>six points</b> in a row that all go up or all go down</li></ul>',
  start:at('signs'),view:look(.2,4.2,0,0,3,13),
  pick:{ask:'Three charts give a signal. Tap the quiet one.',want:'spcSignD',hint:'Go through the three rules, one chart at a time.',hints:{spcSignA:'Look at the red lines. Do all points stay between them?',spcSignB:'All points are inside. Now count the ones above the green line.',spcSignC:'All points are inside. Start at the lowest one. How many go up in a row?'},list:['spcSignA','spcSignB','spcSignC','spcSignD']},
  async play(c){H.signs.D.set({on:true});await c.fly(look(2.6,3.2,0,0,3,8));c.tell('Up and down with no pattern. Only common causes.');await c.wait(2800)},
  why:'<p>A has a <b>point outside</b>. B has a <b>run</b> of nine above the center. C has a <b>trend</b>, seven points that climb. B and C never cross a limit, and they still tell you that something changed.</p><p>Each plant writes down which rules it uses. More rules find a change sooner, but they also give more false alarms.</p>'},

 {title:'Run the line',say:'<p>Now it is your shift. Each step on the slider is 30 minutes: five spacers, one average, one range. Watch both charts.</p><p>The rules: one point outside, eight on one side, six in a row up or down.</p>',
  start:()=>{H.scene('cell');H.run(6)},view:CELL,
  slide:{ask:'Move on, check by check. Stop at the first signal.',label:'Checks done',min:6,max:16,step:1,from:6,digits:0,unit:'checks',best:12,on:v=>H.run(v),goal:v=>v===12?true:v===6?'':v<12?(v>8?'Count the points that go up in a row. Start at the lowest one. Are there six yet?':'No rule is broken yet. What does the next check show?'):'There was a signal before this one. Go back and count the points that go up.'},
  async play(c){H.run(12,[6,7,8,9,10,11]);H.lamp(1);await c.fly(look(5.2,6.2,-2.9,0,3,11));c.tell('12:30. Six in a row go up. Every one is inside the limits.');await c.wait(3200)},
  why:'<p>From 10:00 to 12:30 the average climbed from .4986 to .5026. It never touched the limit at .5029. Pure chance hardly ever puts six points in a row like that. So this is a <b>special cause</b>.</p><p>The longest spacer in this check is .505. The drawing allows .510. You are <b>early</b>, and that is what the chart is for.</p>'},

 {title:'Stop the machine',say:'<p>The <b>control plan</b> says what to check and how often. The <b>reaction plan</b> says what to do at a signal. For this lathe it says: stop the machine, hold the parts, call the lead.</p><p>Nobody is in danger. The lathe is cutting a part at this moment.</p>',
  start:()=>{H.scene('cell');H.run(12,[6,7,8,9,10,11]);H.lamp(1)},view:look(-1.3,3.5,1.1,0,2,6.6),
  pick:{ask:'Tap the button that you press.',want:'spcStop',hint:'What does the reaction plan say first?',hints:{spcEstop:'That one is for danger to people. It can stop a tool in the middle of a cut. Is anyone in danger?',spcOffset:'That moves the length. Do you know yet why the parts get longer?'},list:['spcStop','spcEstop','spcOffset']},
  async play(c){await c.go(260,t=>H.stopKey.position.z=.19-.05*Math.sin(Math.PI*t));H.panel.set({stop:true});H.lamp(0);await c.wait(700);await c.fly(look(.2,4.4,0,-8,6,13));c.tell('The lathe finishes its part and stands still. The lamp is red.');await c.wait(2700)},
  why:'<p><b>Cycle stop</b> lets the lathe finish the part and then stop. The <b>emergency stop</b> is for people in danger, and then you never wait.</p><p>An offset now would only hide the climb. The cause would still be there. Find it first, then correct.</p>'},

 {title:'Hold the parts',say:'<p>The machine is quiet. But where are the parts that it made while something was changing? They lie in the boxes.</p><p>The check at 12:00 gave no signal. The check at 12:30 did. The reaction plan says: hold everything made <b>since the last good check</b>.</p>',
  start:at('boxes'),view:look(.9,2.8,0,0,20,12.6),
  place:{ask:'Drag the hold tag to the right box.',tool:()=>H.hold,reach:.9,spots:()=>H.spots(),names:{one:'Box 11:00 to 11:30',two:'Box 11:30 to 12:00',three:'Box 12:00 to 12:30'},want:'three',hints:{one:'The check at 11:30 came after this box. Did it give a signal?',two:'The check at 12:00 came after this box. Did it give a signal?'}},
  async play(c){H.hold.rotation.set(0,0,0);H.hold.scale.setScalar(.75);H.hold.position.set(4.6,2.98,1.52);await c.fly(look(2.9,2.4,.6,0,18,7.6));c.tell('60 spacers on hold. Now measure every one.');await c.wait(2900)},
  why:'<p>This is called <b>containment</b>. The tag comes first, so nobody ships the box by mistake. Then all 60 get measured and sorted. Here every one is good, and the longest is .508.</p><p>If the sort had found a bad one, you would go back one more box, and one more, until a whole box is clean.</p>'},

 {title:'Find what changed',say:'<p>Something pushed the length up, slowly, for two and a half hours. You look at three things that set the length of a spacer.</p>',
  start:at('cause'),view:look(-.1,2.2,0,0,24,14.6),
  pick:{ask:'Tap the one that fits a slow climb.',want:'spcInsert',hint:'Which of the three changes a little with every part?',hints:{spcBar:'Read the tag. When did the lot change? And would a new lot climb slowly, or jump?',spcSetup:'Read the sheet. When was the last setup? Would a new setup climb slowly, or jump?'},list:['spcBar','spcInsert','spcSetup']},
  async play(c){await c.fly(look(.4,2.1,.9,-14,30,4.6));c.tell('The tip has worn back. Each spacer stays a little longer.');await c.wait(3000)},
  why:'<p>The <b>insert</b> is the small cutting tip. It faces the end of the spacer. As it wears back it takes off less, and the part gets longer. That is why the chart showed a slow <b>trend</b>.</p><p>A new lot of material or a new setup most often shows as a <b>jump</b>. The shape on the chart tells you where to look first.</p>'},

 {title:'Ask why again',say:'<p>You could change the insert and go home. Soon it would be worn again. A small tool from <b>lean</b> work helps here, the <b>five whys</b>. You ask “why?” of each answer, until you reach something that you can fix for good.</p>',
  start:at('whys'),view:look(.8,4.4,-.3,0,3,13.4),
  order:{ask:'Tap the answers in order. Each one answers “why?” for the one before.',want:['spcWhyWorn','spcWhyCount','spcWhySeen','spcWhyDesk'],hint:'Read the last answer aloud and ask “why?”. Which card answers that?',hints:{spcWhyDesk:'That answers why nobody saw something. What was it?',spcWhySeen:'Which count? Something has to come before this.',spcWhyCount:'What did the count do to the insert? Start with what you found on the bench.',spcWhyWorn:'That is where you start. What comes after it?'}},
  async play(c){c.tell('The fix: count the parts on the lathe’s own screen, with a stop at 1,000.');await c.wait(3200)},
  why:'<p>A new insert repairs today. A counter <b>on the machine</b> that stops it at 1,000 parts repairs next month too. It may take three whys or six. Stop when the fix would keep the problem from coming back.</p><p>Then start up again, take five parts and plot them. A dot near the center shows that the fix worked.</p>'},

 {title:'Wide enough and centered',say:'<p>The process is steady again. Now a new question: does it <b>fit</b> the drawing? The blue bars show the single spacers. The red walls are .490 and .510.</p><p><b>Cp</b> compares the width between the walls with the width of the process. <b>Cpk</b> also looks at how close the process stands to the nearest wall.</p>',
  start:()=>{H.scene('gage',{wall:1});H.show({mode:'cap',m:4});H.card('Average','.504')},view:WALL,
  slide:{ask:'Move the average until Cpk is as high as it can be.',label:'Average',min:.494,max:.506,step:.001,from:.504,digits:3,unit:'in.',best:.5,show:v=>dec(v,3)+' in.',on:v=>H.show({mode:'cap',m:Math.round((v-.5)*1000)}),goal:v=>near(v,.5)?true:near(v,.504)?'':'Is there more room on one side than on the other? Watch Cpk while you move.'},
  async play(c){for(const m of [0,1,2,3,4,3,2,1,0]){H.show({mode:'cap',m});await c.wait(150)}c.tell('Cp stays at 1.55. Only Cpk moves.');await c.wait(3000)},
  why:'<p>Cp is <b>1.55</b> wherever the process stands, because its width never changed. Cpk was .93 at .504 and is 1.55 in the center. Centered, the two are equal.</p><p>Low Cp: the process is too wide, and moving it does not help. Good Cp with low Cpk: move it to the middle. Work these numbers out only when the control chart is steady.</p>'},

 {title:'A sample is a risk',say:'<p>Other plants check finished <b>lots</b> with a sampling plan. A lot is one batch of parts. One plan says: measure 52 parts of the lot. Pass the lot if 3 or fewer are bad.</p><p>Say 100 lots come in, and in every one of them 4 parts out of 100 are bad.</p>',
  start:()=>{H.scene('gage',{wall:1});H.show({mode:'lots',n:0})},view:WALL,
  ask:{q:'How many of these 100 lots pass?',a:['None, the plan finds them all','About 15','About 85'],c:2,why:['The plan allows 3 bad ones among the 52. How many would you expect in 52 parts?','4 percent of 52 is about 2. Is that more than the plan allows?','']},
  async play(c){for(let i=5;i<=100;i+=5){H.show({mode:'lots',n:i});await c.wait(110)}c.tell('About 85 of 100 pass. Each of them has bad parts inside.');await c.wait(3000)},
  why:'<p>In 52 parts you expect about 2 bad ones, and the plan allows 3. So most of these lots pass. The plan is not broken. It was chosen with a <b>known risk</b>.</p><p>Passed does not mean that every part is good. A sample at the end can only sort lots. The chart at the machine keeps the bad parts from being made.</p>'}
 ]});
})();
