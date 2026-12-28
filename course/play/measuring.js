/* Measure to a thousandth: read a micrometer, trust it, and know when a number is wrong. The models are in rig/gear/measuring.js. The deeper pages, the follow-up questions and the sources are in extra/measuring.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const {FACTS:F,PART:P}=Rig.Measuring,at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),ease=t=>t*t*(3-2*t);
/** Move the spindle from one reading to another while the student watches. */
const turn=(c,a,b,ms)=>c.go(ms,t=>H.open(a+(b-a)*ease(t)));
const MIC=look(.6,4.15,0,0,10,14.5),SCALES=look(1.05,4.55,.2,0,8,5);

Rig.lesson({
 slug:'measuring',title:'Measure to a thousandth',watch:'Watch the scales.',
 view:MIC,
 reads:{mic:['Micrometer',()=>H.r,4,'in.',()=>''],squeeze:['Squeeze',()=>H.lb,1,'lb',()=>H.lb>=F.press[0]&&H.lb<=F.press[1]?'good':'warn'],temp:['Bar temperature',()=>H.temp,1,'°F',()=>''],grow:['Extra length',()=>H.grow,4,'in.',()=>H.grow<.00005?'good':'warn'],dev:['Bore gauge',()=>H.dev,4,'in.',()=>''],seen:['What you read',()=>H.seen,4,'in.',()=>'']},
 build(c){H=c.data.H=Rig.Gear.measuring();c.rig.add(H.group);H.attach(c.rig);H.scene('mic',{open:.45})},
 done:'You can read it, and you can trust it.',
 end:'<p>Clean faces. A check at zero and at a known size. The same light squeeze each time. Part and tool at the same temperature. More than one place.</p><p>A number is only as good as the way you got it. Write down <b>what the tool shows</b>, never what you hoped to see.</p>',
 stops:[
 {title:'Meet the micrometer',say:'<p>A <b>micrometer</b> measures the space between two hard faces. It does that with a very fine screw. One <b>thousandth</b> is 0.001 inch. Shops call it “a thou”.</p><p>One long tube stands still. Another tube turns around it and moves the screw.</p>',
  start:at('mic',{open:.45}),view:MIC,
  pick:{ask:'Tap the tube that turns.',want:'micThimble',hint:'Which part would you hold between finger and thumb?',hints:{micSleeve:'That one stands still. Its lines show how far the other tube has moved. Which tube is that?',micFrame:'That is the stiff body. What moves along the scale?',micAnvil:'That face never moves. What moves the other face?',micSpindle:'That face moves, but you do not hold it. What drives it?',micRatchet:'Close. That is the small knob at the end. What is it fixed to?',micLock:'That holds the spindle still. What makes it move?'},list:['micThimble','micSleeve','micFrame','micAnvil','micSpindle','micLock']},
  async play(c){c.tell('The thimble turns. The spindle moves.');await turn(c,.45,.4,2200);await c.fly(SCALES);c.tell('Two full turns moved it 0.050 inch.');await c.wait(2400)},
  why:'<p>That is the <b>thimble</b>. The tube inside it is the <b>sleeve</b>, also called the barrel. The screw has 40 threads in one inch. So one full turn moves the spindle one fortieth of an inch: <b>0.025 inch</b>.</p>'},

 {title:'Set a size',say:'<p>Read it in three parts.</p><p>1. The last <b>number</b> you can see on the sleeve. Each number is 0.100.<br>2. The <b>lines</b> you can see after it. Each is 0.025.<br>3. The thimble line that meets the long line. Each is 0.001.</p><p>The micrometer stands at 0.200 now.</p>',
  scene:{read:[]},start:at('mic',{open:.2}),view:look(.95,4.6,.2,0,7,4.4),
  slide:{ask:'Set it to 0.241 inch.',label:'Turn the thimble',min:0,max:75,step:1,from:0,digits:0,unit:'lines',best:41,on:v=>H.open(.2+v*.001),goal:v=>v===41?true:v<1?'':v<25?'You have not made a full turn yet. How many lines are in 0.041?':v===16?'':v<41?'Close. You passed 0.225. How many more lines to 0.241?':v>=50?'That is two full turns or more. How far does one turn go?':'A little too far. Which thimble line meets the long line now?'},
  async play(c){c.tell('0.200, and one more line is 0.225, and 16 on the thimble.');await c.wait(3400)},
  why:'<p>0.200 + 0.025 + 0.016 = <b>0.241 inch</b>. You turned one full turn, which is 25 lines, and then 16 more.</p><p>Say the three parts out loud and add them. People who read it all at once are the ones who miss a line.</p>'},

 {title:'Read what it shows',say:'<p>Now somebody else has set it. Look for the last number on the sleeve. Then count the lines after it. Then read the thimble.</p>',
  scene:{read:[]},start:at('mic',{open:.363}),view:look(1.2,4.6,.2,0,7,4.2),
  ask:{q:'What does the micrometer read?',a:['0.313 inch','0.338 inch','0.363 inch','0.388 inch'],c:2,why:['The thimble is right. How many short lines can you see after the 3?','The thimble is right. Count the lines after the 3 once more.','','You counted a line that is still under the thimble. Which lines can you really see?']},
  async play(c){await c.fly(look(1.05,4.6,.2,0,7,3));c.tell('A 3, two more lines, and 13 on the thimble.');await c.wait(3000)},
  why:'<p>0.300 + 0.050 + 0.013 = <b>0.363 inch</b>. All four answers have the same thimble number. They differ by one line on the sleeve, and that line is worth 0.025 inch.</p><p>This is the most common way to read a micrometer wrong. A quick look with a caliper catches it.</p>'},

 {title:'The fourth number',say:'<p>Here the micrometer is rolled toward you. Ten long lines run along the sleeve. This is the <b>vernier</b>. It splits one thousandth into ten parts.</p><p>The micrometer reads a little more than 0.286. Only one long line runs straight into a thimble line. The number on that line is your fourth decimal.</p>',
  scene:{read:[]},start:at('mic',{open:.2864,roll:88}),view:look(.92,4.6,.1,0,8,2.7),
  pick:{ask:'Zoom in. Tap the long line that meets a thimble line.',want:'vern4',hint:'Follow that line to the thimble. Does it run straight into a line there, or into a gap?',hints:{vern3:'Very close. Compare it with the line above it.',vern5:'Very close. Compare it with the line below it.'},list:['vern1','vern2','vern3','vern4','vern5','vern6','vern7']},
  async play(c){await c.fly(look(.62,4.6,.1,0,8,2.2));c.tell('Line 4 runs straight through. Its neighbors just miss.');await c.wait(3400)},
  why:'<p>Line 4 meets, so you add 0.0004. The size is <b>0.2864 inch</b>.</p><p>Ten vernier steps take exactly the room of nine thimble lines. So each step is a tenth of a line short, and only one line can meet at a time.</p>'},

 {title:'Look straight at it',say:'<p>This is a <b>dial indicator</b>. Its hand stands a little above the scale. Look from the side, and the hand seems to point at a different line. That is called <b>parallax</b>.</p>',
  scene:{read:['seen']},start:at('dial',{face:0}),view:look(.2,4.35,.1,0,6,8.6),
  slide:{ask:'Turn the dial until you look straight at it.',label:'Turn the dial',min:0,max:100,step:1,from:0,digits:0,unit:'%',best:64,on:v=>H.face(v),goal:v=>Math.abs(v-64)<=6?true:v<30?'You still see it from the side. Can you see the edge of its case?':v<58?'Better. Do you see the same width on the left and on the right?':'Now you see its other side. Turn it back a little.'},
  async play(c){await c.fly(look(.2,4.9,.1,0,4,5));c.tell('Straight on, the hand covers the line it points to.');await c.wait(2800)},
  why:'<p>The hand never moved. Only your eye did. From the side the reading was almost twice as large as it is.</p><p>The scales of a micrometer sit very close together, so the error is smaller there. The habit is the same: <b>eyes straight in front of the line</b> you read.</p>'},

 {title:'Clean it, then trust it',say:'<p>Closed all the way, this micrometer showed 0.0006 and not zero. Something is between the faces. Here the grit is drawn larger than life.</p><p>You have a strip of clean paper with no lint.</p>',
  scene:{read:[]},start:at('mic',{open:.16,dirt:true,paper:true}),view:look(-1.7,4,.5,-14,14,8.4),
  place:{ask:'Drag the paper to where it is needed.',tool:()=>H.paper,reach:.6,spots:()=>H.spots(),names:{between:'Between the two faces',sleeve:'On the sleeve lines',thimble:'On the thimble'},want:'between',hints:{sleeve:'Dirt there makes the lines hard to see. Would it hold the faces apart?',thimble:'That keeps your grip clean. What touches the part?'}},
  async play(c){const p=H.paper.position;await c.fly(look(-2.6,4.35,0,-14,16,5));c.tell('Close lightly on the paper. Pull it out.');await turn(c,.16,.012,1200);H.dirt.visible=false;await c.go(1100,t=>{p.z=.0+2.6*t;p.y+=.002});H.paper.visible=false;c.rig.shade();c.tell('Now close it with the ratchet.');await turn(c,.012,0,900);await c.fly(look(.35,4.5,.2,0,7,4.6));c.tell('0 on the sleeve, 0 on the thimble.');await c.wait(2600)},
  why:'<p>Now it reads <b>zero</b>. Do this at the start of each job. A micrometer that starts at 0.0006 makes every part 0.0006 too big on paper.</p><p>Still not zero after cleaning? Look for a burr on the faces. If they are smooth, the tool needs adjustment. Tag it, and do not do the sum in your head.</p>'},

 {title:'Check it at a known size',say:'<p>Zero is good. But zero is only one point. A worn or bent tool can be right at zero and wrong at half an inch. So you check it on something whose size you know better than the tool does.</p>',
  scene:{read:[]},start:at('mic',{open:.62,block:true}),view:MIC,
  ask:{q:'What do you put between the faces?',a:['The last part that passed inspection','A drill marked 1/2','A gauge block marked .500'],c:2,why:['That part passed on this same tool. If the tool is wrong, what does the part prove?','A drill is made to cut. Do you know its size to a ten-thousandth?','']},
  async play(c){await c.fly(look(-2,4.2,0,-10,12,6.4));await turn(c,.62,.5,1500);c.tell('Close on the block with the ratchet.');await c.wait(1000);await c.fly(look(1.5,4.6,.2,0,7,4.4));c.tell('5 on the sleeve, 0 on the thimble. 0.5000.');await c.wait(2800)},
  why:'<p>A <b>gauge block</b> is hard steel, ground and polished to a size. It is true to a few <b>millionths</b> of an inch, so it can judge a tool that reads ten-thousandths.</p><p>Hold it by the edges with your fingertips, and only for a moment. Your hand warms it, and it grows.</p>'},

 {title:'The same squeeze each time',say:'<p>Now measure the part, an aluminum pin. Squeeze too little and the faces do not sit flat on it. Squeeze too much and the frame bends open and the reading drops.</p><p>A common pressure for measuring is <b>half a pound to 2 pounds</b>.</p>',
  scene:{read:['mic']},start(c){H.scene('mic',{pin:true,open:.64});H.squeeze(0)},view:look(-.4,4.2,0,-6,12,11),
  slide:{ask:'Set the squeeze.',label:'Squeeze',min:0,max:8,step:.25,from:0,digits:2,unit:'lb',best:1.25,on:v=>H.squeeze(v),goal:v=>v>=.5&&v<=2?true:v<.25?'':v<.5?'The faces barely touch. What happens to the reading when you press a little more?':'Watch the reading. It keeps dropping, but does the pin get smaller?'},
  async play(c){H.squeeze(1.25);await c.fly(look(3.3,4.55,0,16,10,6.4));c.tell('Click, click. The ratchet slips at the right squeeze.');await c.wait(3000)},
  why:'<p>The pin is <b>0.6250</b>. The <b>ratchet stop</b> on the end slips at the same pressure for everyone. That takes your grip out of the reading.</p><p>Never use a micrometer like a clamp. Too much force can bend the frame for good, and then every reading after that is wrong. The numbers on this screen show the idea. Real tools bend by their own amount.</p>'},

 {title:'More than one place',say:'<p>A round part is not always round, and a straight part is not always straight. So one reading is not enough. This pin was measured in three places.</p><p>The drawing says 0.6250, plus or minus 0.0010.</p>',
  scene:{read:[]},start:at('pins'),view:look(.4,2.95,.2,0,14,10.6),
  pick:{ask:'Tap the place that is out of limits.',want:'pinC',hint:'What is the smallest size the drawing allows?',hints:{pinA:'0.6251 is over 0.6250. How far over may it be?',pinB:'0.6249 is under 0.6250. How far under may it be?'},list:['pinA','pinB','pinC']},
  async play(c){await c.fly(look(1.6,3,.1,8,14,6.6));c.tell('Smallest allowed: 0.6240. Place C: 0.6236.');await c.wait(3000)},
  why:'<p>0.6250 minus 0.0010 is 0.6240. Place C is <b>0.0004 too small</b>, so the whole pin is out. The average of the three, 0.6245, looks fine. An average hides a bad spot.</p><p>Write down all three numbers. Turn the pin a quarter turn and measure again, because it can also be oval.</p>'},

 {title:'Let it cool',say:'<p>This aluminum bar is 6 inches long at 68 °F. It came off the machine warm. Metal grows when it is warm, and aluminum grows about twice as much as steel.</p><p>Your tools show 0.0001 inch. So the extra length has to go down to 0.0000 before you measure.</p>',
  scene:{read:['temp','grow']},start:at('heat',{wait:0}),view:look(.9,3,0,-4,12,12.4),
  slide:{ask:'Wait until the bar is cool enough to measure.',label:'Minutes on the plate',min:0,max:60,step:1,from:0,digits:0,unit:'min',best:50,on:v=>H.wait(v),goal:v=>H.grow<.00005?true:v<1?'':H.grow>.0008?'It is still much too long. Read the extra length.':'Closer. Does the extra length read 0.0000 yet?'},
  async play(c){await c.fly(look(3.2,3.6,0,-8,8,6));c.tell('The dial is back at zero. The bar did not lose any metal.');await c.wait(3000)},
  why:c=>`<p>At 98 °F the bar was <b>${(P.bar*F.alu*(P.hot-F.cool)).toFixed(4)} inch</b> too long. If you had cut it to size while it was warm, it would be too short now.</p><p>Every drawing size counts at <b>68 °F</b>, unless the drawing says something else. Let the part and the tool lie side by side until they are equally warm. The time depends on the part. This bar’s time is a training number.</p>`},

 {title:'Four tools in one',say:'<p>A <b>dial caliper</b> is faster than a micrometer and fits almost everywhere. The beam shows inches and tenths. The dial shows thousandths.</p><p>It has big jaws, small jaws and one more way to measure. The block on the right is cut open, and its hole does not go through.</p>',
  scene:{read:[]},start:at('caliper',{cal:.25}),view:look(.6,3.5,0,0,8,13.4),
  pick:{ask:'Tap the piece that measures how deep the hole is.',want:'calRod',hint:'What could reach the bottom of that hole?',hints:{calOut:'Those jaws close on the outside of a part. What fits into a small hole?',calIn:'Those measure how wide a hole is. You need how deep it is.',calDial:'That shows the number. What touches the bottom?',calWheel:'You move the slide with that. What comes out of the end when you do?',calLock:'That holds the slide. What reaches into the hole?'},list:['calRod','calOut','calIn','calDial','calLock']},
  async play(c){await c.fly(look(3.7,3.4,.1,4,10,6));await c.go(700,t=>H.caliperAt(.25*(1-t)));c.tell('The end of the beam sits flat on the block. The rod slides in.');await c.go(1800,t=>H.caliperAt(.625*ease(t)));await c.wait(1300);await c.fly(look(-2.7,3.75,.1,0,5,5.2));c.tell('Six tenths on the beam and 25 on the dial. 0.625 inch.');await c.wait(3000)},
  why:'<p>The <b>depth rod</b> comes out as far as the jaws open. Press the end of the beam flat on the block, or the reading is too long.</p><p>A caliper shows 0.001, but it is not as sure as a micrometer. Its jaws are long, and they give when you push. Use it for sizes with room to spare.</p>'},

 {title:'Rock the bore gauge',say:'<p>A <b>bore gauge</b> compares a hole with a size you set it to. This one was set to zero in a ring of 1.0000 inch. Lean it, and it measures across a slant, which is longer.</p><p>One line on its dial is 0.0001 inch.</p>',
  scene:{read:['dev']},start:at('bore',{rock:10}),view:look(.5,4.9,0,0,5,16),
  slide:{ask:'Rock it to the true size of the bore.',label:'Rock the handle',min:0,max:100,step:1,from:10,digits:0,unit:'%',best:62,on:v=>H.rock(v),goal:v=>Math.abs(v-62)<=5?true:v<30?'It leans far over. Which way does the number go when you bring it up?':v<57?'The number still falls. Keep going until it turns around.':'The number is rising again. You went past the turning point.'},
  async play(c){c.tell('Down, and up again. The smallest number is the one.');await c.go(1100,t=>H.rock(62+22*Math.sin(t*2*Math.PI)));H.rock(62);await c.fly(look(.4,7.1,0,0,0,5.8));c.tell('Four lines past zero.');await c.wait(2700)},
  why:'<p>The <b>smallest reading</b> is the true one, because the straight way across is the shortest. The gauge shows 0.0004 over the ring, so the bore is <b>1.0004 inch</b>.</p><p>Turn the gauge a quarter turn and rock it again. Then do it deeper in the bore. That shows if the hole is oval or if it gets narrower.</p>'},

 {title:'Pick the tool for the job',say:'<p>A new pin comes in. The drawing says 0.6250, plus or minus 0.0005. From the smallest to the largest size that is <b>0.0010 inch</b>.</p><p>An old shop rule says: the tool should be ten times finer than that.</p>',
  scene:{read:[]},start:at('choose'),view:look(.2,1.75,0,0,48,11.6),
  pick:{ask:'Tap the tool that fits this job.',want:'pickMic',hint:'What is one tenth of 0.0010?',hints:{pickRule:'Its smallest line is 1/32, about 0.031 inch. The whole tolerance is 0.0010.',pickCal:'It shows steps of 0.001. That is as wide as the whole tolerance. What would be ten times finer?'},list:['pickRule','pickCal','pickMic']},
  async play(c){await c.fly(look(-1.2,1.9,-1.6,0,44,7));c.tell('It reads 0.0001. That is one tenth of 0.0010.');await c.wait(2800)},
  why:'<p>The <b>tolerance</b> is the room between the smallest and the largest size allowed. One tenth of 0.0010 is 0.0001, so you need the vernier micrometer.</p><p>Many shops accept four times finer today. Your quality manual says which rule counts. A caliper could pass a bad pin here, or reject a good one.</p>'},

 {title:'Is it allowed on the job?',say:'<p>Every tool that decides about a part gets <b>calibrated</b>. A lab compares it with a better standard, writes down what it found, and puts on a label with the next due date.</p><p>Read each label. Read the number on the frame too.</p>',
  scene:{read:[]},start:at('stickers'),view:look(.4,2.4,.2,0,14,11.4),
  pick:{ask:'Tap the micrometer you may use today.',want:'calC',hint:'Compare the due date with today. Then compare the two serial numbers.',hints:{calA:'Look at the due date. What is today?',calB:'The date is fine. Does the number on the label match the number on the frame?'},list:['calA','calB','calC']},
  async play(c){await c.fly(look(-2.5,2.3,.4,0,14,5.6));c.tell('A was due on 2 March. Today is 10 March.');await c.wait(2600);await c.fly(look(.8,2.3,.4,0,14,5.6));c.tell('B carries a label that belongs to another tool.');await c.wait(2800);await c.fly(look(4.1,2.3,.4,0,14,5.6));c.tell('C is in date, and the numbers match.');await c.wait(2400)},
  why:'<p><b>C</b> is the only one with proof. A and B may be perfect, but nobody can show it. Tag them and turn them in.</p><p>For flight parts this is federal law. The tools that accept a part must be calibrated, and the chain of proof must lead to a standard that the FAA accepts.</p>'}
 ]});
})();
