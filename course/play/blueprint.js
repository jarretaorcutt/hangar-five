/* Read the print: an engineering drawing beside the part it describes. The models and the drawing are in rig/gear/blueprint.js. The deeper pages, the follow-up questions and the sources are in extra/blueprint.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
/** A spot on the big sheet, from inches of paper to the room. */
const u=7.6/17,paper=(X,Y,dist,yaw=0)=>look(2.15+(X-8.5)*u,4.45+(5.5-Y)*u,-1.5,yaw,9,dist);
const PX=-4.1,BASE=2.26,both=look(-.35,3.7,-.6,0,8,14.4);

Rig.lesson({
 slug:'blueprint',title:'Read the print',watch:'Watch the part and the print.',
 view:both,
 reads:{open:['Caliper',()=>H.open,3,'in.',''],limit:['Base width',()=>H.limit,3,'in.',()=>H.limit>=3.98-1e-6&&H.limit<=4.02+1e-6?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear.blueprint();c.rig.add(H.group);H.attach(c.rig);H.scene('board')},
 done:'You can read a print.',
 end:'<p>Title block and revision. Notes. Views. Then the sizes and how far off they may be.</p><p>Go in that order each time. The first look takes ten seconds, and it tells you if you hold <b>the right print</b>. Everything after that depends on it.</p>',
 stops:[
 {title:'Read the corner first',say:'<p>A <b>print</b> is the drawing that tells a shop how to make a part. This one describes the aluminum bracket beside it. Before you look at the shape, find out what you hold: the name, the part number, and which version it is.</p>',
  start:at('board',{turn:-24}),view:both,
  pick:{ask:'Tap the box that has the part’s name and number.',want:'bpTitle',hint:'Which corner has the name in big letters?',hints:{bpRevs:'That box lists the changes. Where does the part’s name stand?',bpNotes:'Those are rules in words. The name stands in a corner.',bpFront:'That shows the shape. Which part is it, though?',bpTol:'Close. That box is about how exact the sizes are.',bpMat:'Close. That box names the metal.'},list:['bpTitle','bpRevs','bpNotes','bpFront','bpTol']},
  async play(c){await c.fly(paper(12.6,9.4,4.6));c.tell('Sensor bracket, part H5-200, revision C.');await c.wait(3000)},
  why:'<p>This is the <b>title block</b>. It sits in the lower right corner. It gives the name, the drawing number, the revision and the sheet number. The boxes beside it give the metal, the scale and the tolerances.</p>'},

 {title:'Find the front',say:'<p>The big shape at the lower left of the print is the <b>front view</b>. It shows the part seen straight from the front, with nothing slanted. Now make the real part match it.</p>',
  start:at('board',{turn:90}),view:look(-1.7,3.7,-.4,0,7,10.6),
  turn:{ask:'Turn the bracket until you see it the way the front view shows it.',part:'bpPart',label:'Turned',axis:'y',turns:1,min:0,max:360,from:40,unit:'°',best:270,goal:v=>{const d=Math.abs(v-270);return d<=12?true:d<50?'Almost. The big hole has to look round.':Math.abs(v-90)<30?'That is the back. In the front view the cut corner is on the left.':'Look for the big round hole, with the base toward you.'}},
  async play(c){await c.fly(look(-1.7,3.6,-.4,0,3,9.6));c.tell('Big hole in the middle, wide base below, cut corner at the lower left.');await c.wait(3000)},
  why:'<p>Now part and view agree. Look at the thin upright line near the left end of the base. It is the edge of the <b>cut corner</b>. The right end has no line like it. Small things like that tell you which way a part faces.</p>'},

 {title:'Put the top view back',say:'<p>One view cannot show the whole part. American prints use <b>third-angle projection</b>: think of the part in a glass box, draw what you see on each side, then unfold the box. On this copy the top view has come off.</p>',
  start:at('board',{noTop:true,card:true}),view:look(-.3,3.8,-.6,0,8,14.2),
  place:{ask:'Drag the top view to its place.',tool:()=>H.card,reach:.8,spots:()=>H.spots(),names:{aboveFront:'Above the front view',belowFront:'Below the front view',aboveRight:'Above the right side view'},want:'aboveFront',hints:{belowFront:'Unfold the box. Does its lid go down or up?',aboveRight:'The top view is as wide as the front view. Which view does it have to line up with?'}},
  async play(c){H.card.visible=false;H.sheet.set({});H.zones.bpTop.visible=true;await c.fly(paper(4.6,5,6.6));c.tell('The holes line up from view to view. So does the cut corner.');await c.wait(3200)},
  why:'<p>The <b>top view goes above the front view</b>, and the right side view goes to the right. They line up, so you can follow an edge straight from one view to the next. The top view shows width and depth. The front view shows width and height.</p>'},

 {title:'Dashed lines',say:'<p>Each kind of line has a meaning. A thick line is an edge you can see. A line of long and short dashes marks a center. <b>Short dashes</b> are edges you cannot see from this side.</p>',
  start:at('board',{zones:['bpHidden','bpCutLine','bpBore','bpOutline','bpWidth']}),view:paper(3.6,6.9,4.4),
  pick:{ask:'Tap the lines that show something hidden under the base.',want:'bpHidden',hint:'Look for short dashes, low in the view.',hints:{bpCutLine:'Long and short dashes with arrows. That line has a letter. What could it be for?',bpBore:'That is a thick line. You can see that edge.',bpOutline:'Thick line, so you can see that edge. Which lines are broken?',bpWidth:'A thin line with arrows gives a size. Which lines belong to the shape?'},list:['bpHidden','bpCutLine','bpBore','bpOutline','bpWidth']},
  async play(c){await c.fly(look(PX,3.9,0,0,4,7.4));c.tell('Turn the part over.');await c.go(1500,t=>{H.part.position.y=1.5*t;H.part.rotation.x=-1.75*t;c.rig.shade()});c.tell('There it is: a pocket, cut into the bottom.');await c.wait(3000)},
  why:'<p>The dashes show a <b>pocket</b> in the bottom of the base. It makes the bracket lighter. From the front you would never know it is there. If you skip the dashed lines, you make the wrong part.</p>'},

 {title:'Cut it open',say:'<p>Dashed lines get hard to read when there are many. So the drafter pretends to cut the part open. The <b>cutting-plane line</b> A-A shows where. The arrows show which way you look afterward.</p>',
  start:at('cut',{plane:true}),view:look(-1.3,3.9,-.4,20,13,12.6),
  place:{ask:'Drag the purple plane to its place on line A-A.',tool:()=>H.plane,reach:.7,spots:()=>H.planeSpots(),names:{center:'Through the middle',holes:'Through the right pair of holes',left:'Through the left pair of holes'},want:'center',hints:{holes:'Find the purple line in the front view. What does it pass through?',left:'Find the purple line in the front view. Does it pass a small hole or the big one?'}},
  async play(c){await c.wait(500);H.plane.visible=false;c.tell('The right half goes away.');await c.go(1300,t=>{H.bpHalfR.position.x=2.6*t;c.rig.shade()});H.bpHalfR.visible=false;await c.fly(look(PX,3.5,-.1,58,10,6.6));c.tell('Now the pocket and the big hole show in one look.');await c.wait(2800);await c.fly(look(-1.2,3.9,-.6,30,8,13.4));await c.wait(900)},
  why:'<p>That is <b>section A-A</b> on the print. The slanted lines mark metal that was cut through. Where there are no slanted lines, there is a hole or open space. You see that the pocket goes about halfway through the base.</p>'},

 {title:'Never measure the paper',say:'<p>Somebody put a steel rule on the print to check the width of the base. The rule reads 3.88 inches. The number on the print says 4.00. The scale box says 1:1, which means full size.</p>',
  start:at('board',{rule:true,zones:['bpWidth']}),view:paper(4.1,8.6,3.7),
  ask:{q:'How wide do you make the base?',a:['3.88 inches, because the print is full size','4.00 inches, because the number counts','3.94 inches, halfway between the two'],c:1,why:['It was full size when it left the computer. What happens to paper in a copy machine?','','Nobody asked for that size. Which of the two did the designer write down?']},
  async play(c){await c.fly(paper(4,8.95,2.9));c.tell('The copy came out 3 percent small. The number did not change.');await c.wait(3000)},
  why:'<p><b>Never measure a print. Read the number.</b> Copies shrink, and paper stretches when the air is damp. The scale tells you how the picture was drawn. If a size is missing, ask for it. Do not measure it off the paper.</p>'},

 {title:'Set the caliper',say:'<p>The <b>base</b> is the flat plate at the bottom of the bracket. Its thickness is in the right side view. Zoom in, read it, and set the caliper before you touch the part.</p>',
  scene:{read:['open']},start:at('board',{cal:true,zones:['bpRight']}),view:look(-.7,3.6,-.2,0,8,12.6),
  slide:{ask:'Set the caliper to the thickness of the base.',label:'Opening',min:.1,max:.6,step:.005,from:.6,digits:3,unit:'in.',best:.375,on:v=>H.setCal(v),goal:v=>Math.abs(v-.375)<.0051?true:Math.abs(v-.5)<.011?'That is the upright. The base is the flat plate at the bottom.':Math.abs(v-.188)<.006?'That is the small hole, or the depth of the pocket. Which size runs along the edge of the base?':v>.375?'Too wide. Find the size at the lower left of the right side view.':'Too small. Find the size at the lower left of the right side view.'},
  async play(c){H.setCal(.375);await c.fly(look(-2.9,2.75,1.2,26,8,4.6));const p=H.cal.position;H.setCal(.42);await c.go(1100,t=>{p.z=2.6-1.36*t;c.rig.shade()});await c.go(500,t=>H.setCal(.42-.045*t));c.tell('0.375 inch. The part agrees with the print.');await c.wait(2800)},
  why:'<p>The base is <b>.375</b> inch thick. Shops write inch sizes without the zero in front and say “three seventy-five”. Check where the arrows point before you trust a number. The .500 and the .188 stand in the same view, and they belong to other places.</p>'},

 {title:'How far off may it be?',say:'<p>No machine hits a size exactly. So each size has a <b>tolerance</b>, the amount it may be off. The width of the base is written 4.00. It has no tolerance beside it, so zoom in on the tolerance block at the bottom of the print. There, the number of decimals decides.</p>',
  scene:{read:['limit']},start(c){H.scene('board',{band:true,zones:['bpTol']})},view:look(-1.9,3.3,0,0,9,13.4),
  slide:{ask:'Move the marker to the widest base that still passes.',label:'Width',min:3.92,max:4.08,step:.005,from:3.92,digits:3,unit:'in.',best:4.02,on:v=>H.band(v),goal:v=>Math.abs(v-4.02)<.0026?true:v<3.9601?'':Math.abs(v-4.005)<.0026?'That is the limit for three decimals. How many decimals does 4.00 have?':v>4.02?'Too wide. That base is scrap or rework. Read the line for two decimals.':'That one passes. Can a wider one pass too?'},
  async play(c){H.band(4.02,true);await c.fly(look(PX,2.7,1.75,0,10,5));c.tell('From 3.98 to 4.02 it passes.');await c.wait(3000)},
  why:'<p>4.00 has two decimals. The block says <b>.XX ±.02</b>, so 3.98 to 4.02 passes. Written as 4.000 it would be ±.005, four times tighter. The zeros on a print are not decoration. They are an order.</p>'},

 {title:'One note, four holes',say:'<p>A <b>leader</b> is a thin line from a note to the thing it describes. One leader on this print says 4X Ø.266 THRU. The sign Ø means diameter. This steel pin is .260 inch, a little smaller than the hole.</p>',
  scene:{read:[]},start:at('board',{pin:true,zones:['bpTop','bpRight']}),view:look(-1.1,3.7,-.2,0,24,11.4),
  place:{ask:'Drag the pin to a hole that this note describes.',tool:()=>H.pin,reach:.45,spots:()=>H.pinSpots(),names:{small:'Hole in the base',bore:'Big hole in the upright',side:'Small hole in the side'},want:'small',hints:{bore:'That hole has its own note: Ø1.000. How many holes like it are there?',side:'That one says Ø.188. Would a .260 pin go in?'},turn:(k,t)=>{t.rotation.z=k==='side'?-Math.PI/2:0;t.rotation.x=k==='bore'?Math.PI/2:0}},
  async play(c){const p=H.pin.position,d=H.DIM,S=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>H.holeAt(a*d.hx,b*d.hz));await c.fly(look(PX,2.9,0,0,42,7));for(let i=0;i<4;i++){const [x,y,z]=S[i],x0=p.x,z0=p.z;if(i)await c.go(420,t=>{p.x=x0+(x-x0)*t;p.z=z0+(z-z0)*t;c.rig.shade()});else{p.x=x;p.z=z}await c.go(380,t=>{p.y=y+1.1*(1-t);c.rig.shade()});c.tell(`Hole ${i+1} of 4.`);await c.wait(420);if(i<3)await c.go(300,t=>{p.y=y+1.1*t;c.rig.shade()})}c.tell('One note, four holes, all the way through.');await c.wait(2200)},
  why:'<p><b>4X</b> means four places. <b>Ø.266</b> is the diameter. <b>THRU</b> means the drill comes out on the other side. The leader touches only one of the holes, and the note counts for all four. Count them on the part before you call it done.</p>'},

 {title:'Notes are orders',say:'<p>The bracket comes off the mill. Its edges are sharp enough to cut skin, and little hooks of metal hang on them. Such a hook is called a <b>burr</b>.</p>',
  start:at('board',{zones:['bpNote1','bpNote2','bpNote3','bpNote4']}),view:paper(13.2,3.1,3.6),
  pick:{ask:'Tap the note that tells you what to do about the edges.',want:'bpNote2',hint:'Which note talks about edges?',hints:{bpNote1:'That tells you the unit. Read on.',bpNote3:'That is the coating. It comes after the edges are done. Why?',bpNote4:'That is how you mark the finished part. What comes before that?'},list:['bpNote1','bpNote2','bpNote3','bpNote4']},
  async play(c){await c.fly(look(PX-1.1,2.6,1,-22,24,3.4));c.tell('Every edge has a tiny slant. It is .020 inch at most.');await c.wait(3000)},
  why:'<p>“Break” means take the sharpness off with a file or a deburring tool, no more than <b>.020</b> inch. A note counts for the <b>whole part</b>, though no leader points anywhere. So read all of them before you start. Some of them, like the coating, change the work long before the end.</p>'},

 {title:'Follow the balloons',say:'<p>This is an <b>assembly drawing</b>. It shows how parts go together. Each number in a circle is a <b>balloon</b>. It points at a part, and the same number in the parts list tells you its name, its number and how many you need.</p>',
  start:at('assy'),view:look(0,4.1,-.4,0,14,13.6),
  order:{ask:'Tap the items on the tray from 1 to 5.',want:['bpKitD','bpKitB','bpKitE','bpKitA','bpKitC'],hint:'Find the next number in the parts list. Then look where its balloon points.',hints:{bpKitC:'The small pin is last on the list. Which number comes next?'}},
  async play(c){c.tell('Five items, eleven pieces. Nothing missing.');await c.fly(look(0,2.9,.4,0,24,12.4));await c.wait(2600)},
  why:'<p>One bracket, one bushing, four screws, four washers, one pin. That makes <b>11 pieces from 5 lines</b>. You count them before you start, and you count them again at the end. A washer left over may be missing from its place.</p>'},

 {title:'Which print is good?',say:'<p>Two folded prints stand on the bench. Both say sensor bracket, both say H5-200. The yellow card is the <b>work order</b>. It tells you what to make today.</p>',
  start:at('prints'),view:look(0,3.4,-.2,0,13,13.6),
  pick:{ask:'Tap the print you may work from.',want:'bpNew',hint:'Compare the revision letter with the work order.',hints:{bpOld:'Same name, same number. Now read the letter beside REV, and the last line of the order.',bpOrder:'That is the order. Which print fits it?'},list:['bpOld','bpNew','bpOrder']},
  async play(c){await c.fly(look(-2.9,4.4,-1.1,0,8,6.4));c.tell('Revision B. The big hole is still .875 here. Nobody wrote “old” on it.');await c.wait(3100);await c.fly(look(2.9,4.4,-1.1,0,8,6.4));c.tell('Revision C. The hole is 1.000 now.');await c.wait(2600)},
  why:'<p>The order says <b>revision C</b>, so only the right print will do. A change made the big hole larger. Six brackets from the old print would be six perfect parts that nobody can use. Take the old print out of the shop, so nobody else picks it up.</p>'},

 {title:'Find the good bracket',say:'<p>Three brackets, one print. Two of them are wrong. Check one thing at a time: the cut corner, the small holes, the big hole.</p>',
  start:at('three'),view:look(0,3.9,-.2,0,17,16),
  pick:{ask:'Tap the bracket that matches the print.',want:'bpB',hint:'Zoom in. Compare each bracket with the front view and the top view.',hints:{bpA:'Look at the cut corner. On which side does the front view show it?',bpC:'The corners are right. Now compare its big hole with the other two.'},list:['bpA','bpB','bpC']},
  async play(c){await c.fly(look(-4.4,2.8,1,0,34,6));c.tell('A. The cut corner is on the right. It was made as a mirror image.');await c.wait(3000);await c.fly(look(2.2,3,.9,0,12,8.6));c.tell('C has the smaller hole. Someone used revision B.');await c.wait(3000);await c.fly(look(0,2.9,.9,0,24,6.2));c.tell('B matches in every view.');await c.wait(1800)},
  why:'<p><b>B</b> is the good one. A is a mirror image: every size is right, and it still does not fit. C came from the old print. Both mistakes are easy to miss on one part alone. Put the part beside the print, turned the same way, and go through the views one by one.</p>'}
 ]});
})();
