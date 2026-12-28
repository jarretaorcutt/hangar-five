/* Geometric tolerances: zones you can see. The models are in rig/gear/tolerances.js. The deeper pages, the follow-up questions and the sources are in extra/tolerances.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),near=(a,b)=>Math.abs(a-b)<1e-6;

Rig.lesson({
 slug:'tolerances',title:'Geometric tolerances',watch:'Watch the zone.',
 view:look(0,4.5,-1,0,8,12.6),
 reads:{gap:['Space between planes',()=>H.gap,4,'in.',()=>H.gap<=.005+1e-9?'good':'warn'],lean:['Lean at the top',()=>H.lean,3,'in.',()=>H.lean<=.01+1e-9?'good':'bad'],off:['Axis off by',()=>H.off,3,'in.',''],zone:['Zone, diameter',()=>H.zone,3,'in.',''],size:['Hole',()=>H.size,3,'in.',''],dial:['Dial now',()=>H.dial*1000,1,'thousandths',''],tir:['Highest so far',()=>H.tir*1000,1,'thousandths','']},
 build(c){H=c.data.H=Rig.Gear.tolerances();c.rig.add(H.group);H.attach(c.rig);H.scene('frame')},
 done:'You can read a feature control frame.',
 end:'<p>Read the frame from left to right. What kind? How large is the zone, and is it round? Does a circled M stand behind it? Which datums, in which order?</p><p>Then picture the <b>zone</b>. A surface or an axis is inside it, or it is not. That is all a geometric tolerance asks.</p>',
 stops:[
 {title:'A sentence in boxes',say:'<p>Plus and minus tell you how far a size may be off. They do not say if a face is flat or if a hole is in the right place. For that, a print uses a row of boxes, the <b>feature control frame</b>. Each frame describes a <b>zone</b>, and the real surface or axis has to stay inside it.</p>',
  start:at('frame'),view:look(0,4.5,-1,0,8,12.6),
  pick:{ask:'Tap the box that says how large the zone is.',want:'gdTol',hint:'Which box has a number?',hints:{gdSym:'That sign says what kind of tolerance this is. Where is its size?',gdA:'A letter names a surface of the part. Which box has a number?',gdB:'A letter names a surface of the part. Which box has a number?',gdC:'A letter names a surface of the part. Which box has a number?'},list:['gdSym','gdTol','gdA','gdB','gdC']},
  async play(c){await c.fly(look(.1,5.7,-1,0,6,9.2));for(const [n,t] of [[['gdSym'],'Position:'],[['gdTol'],'inside a round zone of .014, at the smallest hole,'],[['gdA','gdB','gdC'],'measured from A, then B, then C.']]){for(const k of n)H.boxes[k].position.z=.32;c.rig.shade();c.tell(t);await c.wait(2300);for(const k of n)H.boxes[k].position.z=.05;c.rig.shade()}},
  why:'<p>Read it like a sentence, from left to right. <b>Position. Round zone, .014 inch. A, B, C.</b> The circled M belongs to the number. You will meet it soon. The boxed sizes 2.000 and 1.500 are <b>basic</b>: they give the perfect place, and the frame says how far off is allowed.</p>'},

 {title:'Three, two, one',say:'<p>A <b>datum</b> is a perfect plane, line or point that you measure from. Here three faces of the plate give three datums. In the shop, stops take their place. The order in the frame tells you which face touches first.</p>',
  start:at('datum',{seat:0}),view:look(.9,3.3,0,-14,27,12.6),
  order:{ask:'Tap the stops in the order the frame gives.',want:['gdPads','gdPinsB','gdPinC'],hint:'Read the last three boxes on the sign from left to right.',hints:{gdPinC:'C is the last letter in the frame. Which letter comes first?',gdPinsB:'B is the second letter. Which one stands before it?'}},
  async play(c){H.seat(0);for(const [i,t] of [[0,'A first: down on three points.'],[1,'Then B: against two points.'],[2,'Then C: one point, and it sits still.']]){c.tell(t);await c.go(1000,x=>H.seat(i,Math.min(x,.9999)));H.seat(i+1);await c.wait(900)}await c.fly(look(-.1,3,-.2,-28,36,10.4));await c.wait(2600)},
  why:'<p>The first datum touches at <b>three</b> points, the second at <b>two</b>, the third at <b>one</b>. After that the plate cannot move, and it comes back to the same place every time. Swap the order and the plate sits differently. Then the same hole gives you a different number.</p>'},

 {title:'The last stop',say:'<p>The plate rests on three blue pads and touches two green pins. It cannot tip and it cannot turn. It can still do one thing: slide along the green pins.</p>',
  start:at('datum',{seat:2,loose:true}),view:look(0,2.9,.1,-20,30,11.8),
  place:{ask:'Drag the orange stop to its place.',tool:()=>H.loose,reach:.5,spots:()=>H.stops(),names:{end:'At the short end',back:'Between the green pins',front:'At the front'},want:'end',hints:{back:'Two points already fix that side. Which way can the plate still slide?',front:'Then the plate is squeezed between front and back. Can it still slide to the left?'}},
  async play(c){c.tell('Push the plate to the stop.');await c.go(1100,t=>H.seat(2,Math.min(t,.9999)));H.seat(3);c.tell('Now it has one place, and only one.');await c.wait(2700)},
  why:'<p>Three and two and one make <b>six points</b>, and that is enough. A third pin at the back would not help. No real edge is perfect, so the plate would touch only two of the three anyway. Keep the stops clean. One chip under the plate moves every number you measure.</p>'},

 {title:'How flat is flat?',say:'<p>No surface is truly flat. <b>Flatness</b> asks one question: do two flat planes exist, this close together, with the whole surface between them? The frame allows .005 inch.</p>',
  scene:{read:['gap']},start:at('flat',{gap:.01}),view:look(0,3.9,.4,-12,9,11),
  slide:{ask:'Close the planes as far as you can with the whole surface still between them.',label:'Space',min:.001,max:.01,step:.0005,from:.01,digits:4,unit:'in.',best:.004,on:v=>H.flat(v),goal:v=>near(v,.004)?true:v<.004?'Red. A piece of the surface sticks out. Open the planes a little.':v<=.005?'That would pass. Can you get closer without touching?':'There is still room above and below. Go closer.'},
  async play(c){await c.fly(look(.5,3.7,.6,-18,5,8.6));c.tell('High spot at the top plane, low spot at the bottom plane.');await c.wait(3000)},
  why:'<p>The surface is flat within <b>.004</b>. The frame allows .005, so it passes. Look at the frame: it has <b>no datum letter</b>. Flatness compares a surface only with itself. That is why the two planes may tilt with the block.</p>'},

 {title:'Square to what?',say:'<p>This wall has to stand square to the base. The sign is an upside-down T, and it means <b>perpendicularity</b>. The base is datum A. The two blue planes stand exactly square to A, .010 inch apart. The right face of the wall has to stay between them.</p>',
  scene:{read:['lean']},start:at('perp',{lean:0}),view:look(.6,3.2,.3,-10,9,9.8),
  slide:{ask:'Lean the wall as far as the zone allows.',label:'Lean at the top',min:0,max:.018,step:.001,from:0,digits:3,unit:'in.',best:.01,on:v=>H.wall(v),goal:v=>near(v,.01)?true:v<.0005?'':v<.01?'Still inside. How far away is the second plane?':'Red. The top of the face went through the plane.'},
  async play(c){await c.fly(look(.3,4.2,.7,-8,8,6));c.tell('The top of the face touches the second plane. That is the limit.');await c.wait(2900)},
  why:'<p>At <b>.010</b> the face has used up its zone. This frame has a letter, because square always means square <b>to something</b>. Here the planes may not tilt along with the wall. They stay square to datum A. The number is a distance in inches and not an angle.</p>'},

 {title:'A zone for a hole',say:'<p>Now the hole in the cover plate. The red rod is its <b>axis</b>, the middle line. The dashed lines cross at the true place. Around that place stands the zone: a cylinder, <b>.014 inch in diameter</b>, all the way through the plate.</p>',
  scene:{read:['off','zone']},start:at('pos'),view:look(-.6,2.9,.3,-8,34,10.2),
  slide:{ask:'Move the axis as far from the center as the zone allows.',label:'Off center',min:0,max:.018,step:.001,from:0,digits:3,unit:'in.',best:.007,on:v=>H.pos({off:v}),goal:v=>near(v,.007)?true:v<.0005?'':v<.007?'Still inside. Go on to the edge.':near(v,.014)?'.014 is the whole width of the zone. How far is it from the center to the edge?':'Red. The axis has left the zone.'},
  async play(c){await c.fly(look(-.8,3.9,.4,-4,58,5.6));c.tell('Zone .014 across. From the center to the edge, .007.');await c.wait(3000)},
  why:'<p>The number is a <b>diameter</b>, so the axis may be off by half of it: .007 inch, in any direction. When you measure a hole, you work the other way. Find how far off the axis is, <b>double it</b>, and compare that with the number in the frame.</p>'},

 {title:'Why round beats square',say:'<p>The old way was plus and minus: .005 left or right, .005 up or down. That makes a <b>square</b> zone, the orange one. In its corners the axis is farther off than .005, and it still passes. So the part works there too.</p>',
  scene:{read:['zone']},start:at('pos',{pos:{dia:.01,square:true,axis:false,judge:false}}),view:look(-.8,3.4,.4,-6,56,7),
  slide:{ask:'Open the round zone until it reaches the corners of the square.',label:'Diameter',min:.008,max:.02,step:.0005,from:.01,digits:4,unit:'in.',best:.014,on:v=>H.pos({dia:v,square:true,axis:false,judge:false}),goal:v=>near(v,.014)?true:v<.0105?'It touches the flat sides. The corners stand outside.':v<.014?'Closer. Look at the four posts in the corners.':'Now it is larger than it needs to be. Go back until it meets the posts.'},
  async play(c){H.pos({off:.0065,ang:0,dia:.014,square:true});await c.fly(look(-.8,3.9,.4,0,70,5));c.tell('This hole is .0065 to the right. The square rejects it. The circle takes it.');await c.wait(3600)},
  why:'<p>From the center to a corner it is .00707 inch. So the circle through the corners is .01414 across, and a print rounds it to <b>.014</b>. The full circle has <b>57 percent more room</b> than the square. A bolt does not care in which direction a hole is off. Good parts that the square would scrap now pass.</p>'},

 {title:'The most metal',say:'<p>The circled M means <b>maximum material condition</b>, or MMC. It is the size at which the part has the most metal in it. The hole may be .260 to .270. Here are three plates, each inside that range.</p>',
  scene:{read:[]},start:at('mmc'),view:look(0,4,.2,0,12,13),
  pick:{ask:'Tap the plate whose hole is at MMC.',want:'gdLoHole',hint:'Which plate would weigh the most?',hints:{gdHiHole:'The largest hole takes the most metal away. Which one leaves the most?',gdMidHole:'That is the size in the middle. MMC is at one end of the range.'},list:['gdLoHole','gdMidHole','gdHiHole']},
  async play(c){await c.fly(look(0,3.9,.3,0,8,9));c.tell('Smallest hole, most metal left. This is the tightest fit for a bolt.');await c.wait(3000)},
  why:'<p>For a hole, MMC is the <b>smallest</b> size: .260. For a pin or a bolt it is the <b>largest</b> size. Both times it is the worst case for putting parts together. The .014 in the frame counts for a hole at MMC. A larger hole gets more, as you will see next.</p>'},

 {title:'The bonus',say:'<p>This hole is .010 off its true place. The zone is .014, so the axis stands outside. But a larger hole gives the bolt more room. With the circled M, each thousandth of extra hole size makes the zone a thousandth larger. That is the <b>bonus tolerance</b>.</p>',
  scene:{read:['size','off','zone']},start:at('pos',{pos:{off:.01}}),view:look(-.8,3.1,.3,-6,42,9),
  slide:{ask:'Open the hole until the axis is inside the zone, and no further.',label:'Hole size',min:.26,max:.27,step:.0005,from:.26,digits:4,unit:'in.',best:.266,on:v=>H.pos({off:.01,size:v,dia:H.MATH.zone(v)}),goal:v=>near(v,.266)?true:v<.2605?'':v<.266?'The zone grows, but the axis is still outside. It needs a zone of twice .010.':'It passes. Can a smaller hole pass too?'},
  async play(c){await c.fly(look(-.8,3.9,.4,-4,60,5.6));c.tell('.266 is .006 over the smallest size. Zone: .014 plus .006 is .020.');await c.wait(3400)},
  why:'<p>The axis is off by .010, so it needs a zone of <b>.020</b>. The hole is .006 larger than MMC, and .014 + .006 = .020. It passes. Nobody loosened the rule. The bolt still fits. The hole must stay in its size range, though: over .270 it fails, however large the bonus.</p>'},

 {title:'Pick the gauge pin',say:'<p>A shop with many plates does not want to do that arithmetic each time. It builds a <b>gauge</b>: stops for A, B and C, and one pin exactly at the true place. If the plate sits on its stops and the pin goes in, the position is good.</p>',
  scene:{read:[]},start:at('gauge',{seat:3}),view:look(1,2.9,.2,-12,27,12.6),
  pick:{ask:'Tap the pin that belongs in this gauge.',want:'gdPin246',hint:'Take the smallest hole, .260, and subtract the zone, .014.',hints:{gdPin260:'That pin fills the smallest hole completely. Then the hole may not be off at all. What did the frame allow?',gdPin253:'That takes away half the zone. The number in the frame is a diameter, and so is the pin.'},list:['gdPin253','gdPin246','gdPin260']},
  async play(c){const p=H.gauge.position;await c.fly(look(-.8,2.8,.1,-14,30,8.4));await c.go(900,t=>{p.y=.3+2.3*t;c.rig.shade()});await c.go(900,t=>{p.x=4.55+(-.5-4.55)*t;p.z=1-t;c.rig.shade()});await c.go(800,t=>{p.y=2.6-1.95*t;c.rig.shade()});c.tell('The .246 pin goes in. The position is good.');await c.wait(2800)},
  why:'<p>.260 minus .014 is <b>.246</b>. This worst case has a name, the <b>virtual condition</b>. A larger hole leaves the pin more room, so the gauge gives the bonus by itself. It does not tell you the size of the hole. You check that on its own.</p>'},

 {title:'One full turn',say:'<p>This shaft has a round collar in the middle. Its two ends lie in V-blocks and are datum A. The arrow in the frame means <b>circular runout</b>: turn the part once and watch how much the dial moves. The limit is .008 inch, or 8 thousandths.</p>',
  scene:{read:['dial','tir']},start:at('run'),view:look(.4,3.7,.2,-6,8,11.4),
  turn:{ask:'Turn the shaft one full turn and watch the needle.',part:'gdShaft',label:'Turned',axis:'x',turns:1,min:0,max:360,from:0,unit:'°',best:360,on:v=>H.spin(v),goal:v=>v>=352?true:v<30?'':v<170?'The needle is still climbing. Go on.':'You have seen the high spot. Finish the turn, so nothing is left unmeasured.'},
  async play(c){H.spin(360);await c.fly(look(0,4.4,.2,-6,4,6));await c.go(3200,t=>{H.shaft.rotation.x=2*Math.PI*t;H.spin(360*t)});c.tell('Lowest 0, highest 6. The runout is 6 thousandths.');await c.wait(2400)},
  why:'<p>Highest minus lowest reading is <b>.006</b>. The limit is .008, so the collar passes. That difference is called the total indicator reading, or TIR. The collar is perfectly round. Its center is off by only .003, and the dial shows <b>twice</b> that, once on each side.</p>'},

 {title:'Stay in the band',say:'<p>A wing rib or a duct has curved edges, and plus and minus do not help much there. <b>Profile of a surface</b> puts a band around the true curve. This frame says .020. Half of it lies outside the true curve and half inside.</p>',
  scene:{read:[]},start:at('prof'),view:look(0,4,.2,0,9,13.8),
  pick:{ask:'Tap the edge that stays in its band.',want:'gdEdge3',hint:'Follow each edge from left to right. Does the metal ever leave the blue band?',hints:{gdEdge1:'Look at the left half of that edge. What does the metal do there?',gdEdge2:'Look near the right end. Where is the metal, and where is the band?'},list:['gdEdge1','gdEdge2','gdEdge3']},
  async play(c){await c.fly(look(-3.6,3.7,.4,0,6,4.8));c.tell('Edge 1 bulges out through the band.');await c.wait(2600);await c.fly(look(.4,3.4,.4,0,6,4.8));c.tell('Edge 2 dips under it.');await c.wait(2600);await c.fly(look(3.5,3.6,.4,0,6,5));c.tell('Edge 3 is wavy, and every point is inside.');await c.wait(2200)},
  why:'<p>Edge 3 is not smooth, but <b>every point</b> stays within .010 of the true curve. That is all this frame asks. The other two leave the band in one short place, and one place is enough to fail. If you check only a few points, you can miss it.</p>'},

 {title:'Pass or fail?',say:'<p>Now you decide. The cover plate comes to your bench with this report. The hole measures .268. Its axis is .009 from the true place. The size range is .260 to .270, and the frame reads: position, Ø.014 with a circled M, A, B, C.</p>',
  scene:{read:['size','off']},start(c){H.scene('pos',{pos:{off:.009,size:.268,dia:.014,ang:2.3,judge:false},sign:{size:'INSPECTION REPORT, H5-220',cells:H.FRAME.pos,t:['Hole .268     Axis off by .009'],px:58}})},view:look(-.2,3,.1,-6,26,11.4),
  ask:{q:'What do you write?',a:['Fail. Twice .009 is .018, and the frame says .014','Pass. The zone is .022 for this hole, and it needs .018','Pass. .009 is less than .014'],c:1,why:['You doubled it, and that is right. What does the circled M add for a .268 hole?','','The frame gives a diameter, and .009 is a distance from the center. What do you do first?']},
  async play(c){await c.fly(look(-.9,3.8,.4,-4,56,6));H.pos({off:.009,size:.268,dia:.014,ang:2.3});c.tell('With .014 alone the axis is outside.');await c.wait(2500);await c.go(1300,t=>H.pos({off:.009,size:.268,dia:.014+.008*t,ang:2.3}));c.tell('The hole is .008 over MMC. The zone grows to .022, and the axis is in.');await c.wait(3200)},
  why:'<p>Three small sums. Off by .009, so it needs <b>.018</b>. The bonus is .268 − .260 = <b>.008</b>. The zone is .014 + .008 = <b>.022</b>. And .018 is less than .022. Write down all three numbers and not only “pass”. Then the next person can follow you.</p>'}
 ]});
})();
