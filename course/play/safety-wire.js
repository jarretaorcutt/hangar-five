/* Safety wire and cotter pins: the last lock on a joint. The models are in rig/gear/safety-wire.js. The deeper pages, the follow-up questions and the sources are in extra/safety-wire.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),D=Math.PI/180;

Rig.lesson({
 slug:'safety-wire',title:'Safety wire and cotter pins',watch:'Watch the wire.',
 view:look(.4,2.4,0,0,46,9.6),
 reads:{gap:['Gap under the head',()=>H.gap,3,'in.',()=>H.gap>.002?'warn':'good'],tpi:['Twists in one inch',()=>H.tpi,0,'',()=>H.tpi>=6&&H.tpi<=12?'good':''],tail:['Pigtail',()=>H.tailIn,3,'in.',()=>H.tailIn>=.25&&H.tailIn<=.5?'good':'warn'],torque:['Torque',()=>H.torque,0,'in-lb',()=>H.torque>=50&&H.torque<=70?'good':'warn'],thr:['Threads showing, each end',()=>H.threads,0,'',()=>H.threads<=3?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear['safety-wire']();c.rig.add(H.group);H.attach(c.rig);H.scene('pair')},
 done:'Nothing turns loose here.',
 end:'<p>First the torque. Then new wire that pulls every bolt <b>tight</b>. Even twists, a short pigtail, bent away from hands. A new cotter pin that fits its hole.</p><p>Wire and pins do not make a joint tight. They keep a good joint from <b>coming apart</b>. The next person can check your work with a flashlight, in ten seconds, without a wrench. That is why it has to look right as well.</p>',
 stops:[
 {title:'How a bolt gets loose',say:'<p>Two bolts hold this cover. Nothing locks them. The engine shook, and a little at a time one bolt turned. Seen from above, a normal bolt gets loose <b>counterclockwise</b>, against the clock. This one made one full turn.</p>',
  scene:{read:['gap']},start(){H.scene('pair');H.loosen(1)},view:look(.3,2.4,.2,0,17,10.4),
  pick:{ask:'Tap the bolt that is loose.',want:'swA',hint:'Look under the heads, from the side.',hints:{swB:'This head sits flat on its washer. Does the other one?'},list:['swA','swB']},
  async play(c){c.tell('One turn, and the bolt holds nothing.');await c.fly(look(-1.3,2.5,0,0,14,5));await c.wait(1900);await c.fly(look(.1,2.5,0,0,42,9));H.scene('pair',{full:true,bent:true});c.tell('Now the same two bolts with safety wire.');await c.wait(1300);await c.go(500,t=>{H.bolt.swA.rotation.y=3*D*t});c.tell('Bolt A wants to turn, and the wire holds it back.');await c.wait(2700)},
  why:'<p>One turn lifts the head only <b>0.036</b> inch, but the joint is loose. <b>Safety wire</b> ties the two heads together. When one tries to turn loose, it has to pull the other one tighter.</p>'},

 {title:'Which way does it pull?',say:'<p>Two pairs, and both look neat. The red arrow shows the way in which a bolt gets loose. Put your finger on the wire where it leaves a head. Pull in your mind. Which way does the head turn?</p>',
  scene:{read:[]},start:at('dirs'),view:look(.3,1.9,.1,0,58,13.6),
  pick:{ask:'Tap the pair that is wired the right way.',want:'drR',hint:'If the wire pulls to the right on the far side of a head, which way does the head turn?',hints:{drL:'Look at the left bolt of pair 1. The wire leaves on the near side and pulls to the right. Is that clockwise or counterclockwise?'},list:['drL','drR']},
  async play(c){const T=async(n,deg)=>{const d=H.dir[n];await c.go(900,t=>{for(const h of d.heads)h.rotation.y=deg*D*t})};await c.fly(look(2.9,1.9,.1,0,56,6.4));c.tell('Pair 2. The bolts want to turn loose, and the wire goes tight at once.');await T('drR',3);await c.wait(2100);await c.fly(look(-2.4,1.9,.1,0,56,6.4));c.tell('Pair 1. The wire helps them turn. It only gets slack.');H.dir.drL.wire.visible=false;H.dir.drL.slack.visible=true;c.rig.shade();await T('drL',38);await c.wait(2900)},
  why:'<p>Good wire makes the shape of an <b>S</b>. It leaves the first bolt on the far side and meets the second bolt on the near side. So it pulls both of them clockwise.</p><p>Wire the wrong way round holds nothing. And everybody who walks past thinks that the job is safe. For left-hand threads the whole picture is a mirror image.</p>'},

 {title:'Pick the wire',say:'<p>Four spools are on the bench. The number is the thickness of the wire in inches. An old piece from this cover lies there too. Read the job card.</p>',
  start:at('wires'),view:look(.4,2.2,.2,0,48,11.2),
  pick:{ask:'Tap the wire for this job.',want:'wrS32',hint:'What are the bolts made of, and how big is the hole?',hints:{wrS20:'The right metal. But the hole is 0.070 inch wide. Is this wire thick enough for it?',wrCu:'Copper breaks easily, and that is its job on a fire handle. Should it break here?',wrAl:'It looks like steel until you lift it. Which metal does a steel bolt need here?',wrOld:'It has been bent and twisted once. What happens to a wire that you bend again and again?',wrCard:'That is the card. Which spool matches it?'},list:['wrS32','wrS20','wrCu','wrAl','wrOld']},
  async play(c){await c.fly(look(-2.9,2.6,-1,0,44,4.8));c.tell('Stainless steel, 0.032 inch, fresh from the spool.');await c.wait(2700)},
  why:'<p>For a hole wider than 0.045 inch the FAA text asks for wire of at least <b>0.032</b>. And it is <b>new</b> wire, every time.</p><p>Thin copper has its own job. It seals handles that somebody must be able to break in an emergency: a fire bottle, an exit. Never put steel wire there. A person could not open it.</p>'},

 {title:'The hole points the wrong way',say:'<p>Both bolts are at the right <b>torque</b>, the twist that the manual asks for. But the holes of bolt B do not point at bolt A. The wire would have to go around a corner.</p>',
  start:at('pair',{holes:33}),view:look(.6,2.4,0,0,40,10),
  ask:{q:'What do you do with bolt B?',a:['Turn it back a little, until the holes fit','Pull it tighter, past the limit, until the holes fit','Stay inside the torque range, and try another washer or bolt'],c:2,why:['Then it is below its torque. Can the wire bring that back?','What happens to a bolt that gets more than its limit?','']},
  async play(c){await c.fly(look(2.5,2.5,0,0,46,5));await c.go(1500,t=>{H.bolt.swB.rotation.y=33*D*(1-t)});c.tell('Another washer, the same torque, and now the holes line up.');await c.wait(2900)},
  why:'<p>First the torque, then the wire. A washer of another thickness makes the head stop at another angle. Or you try another bolt.</p><p>If the holes fit anywhere <b>between the lowest and the highest torque</b>, you may turn there. Outside of that range nobody may turn a bolt for the sake of a wire.</p>'},

 {title:'Where the wire comes out',say:'<p>Fold a new piece of wire. One end goes straight through the head of A. The other end goes around the head. Both meet again and run over to bolt B.</p><p>You choose the place where they leave bolt A.</p>',
  start:at('pair',{loose:true}),view:look(.3,2.3,.6,0,54,10.6),
  place:{ask:'Drag the wire end to the right place on bolt A.',tool:()=>H.loose,reach:.5,spots:()=>H.spots,names:{far:'Far side of A, toward B',near:'Near side of A, toward B',top:'Over the top of A'},want:'far',hints:{near:'From there the wire pulls A counterclockwise. Is that tight or loose?',top:'Over the top the loop can slip off. Where does it stay down around the head?'}},
  async play(c){H.loose.visible=false;H.stage({twist:0});await c.fly(look(-.6,2.5,0,0,56,6));c.tell('One end through the head, one end around it. They meet on the far side.');await c.wait(3000)},
  why:'<p>Now a pull to the right turns A <b>clockwise</b>. That is the first half of the S.</p><p>The loop stays low, around the side of the head. If it can climb over the top, it gets slack, and slack wire holds nothing.</p>'},

 {title:'Before you cut',say:'<p>Soon you cut the first piece of wire. A cut end is short, hard and sharp, and it flies faster than you can blink. It also flies to the side, toward the person next to you.</p>',
  start:at('tray'),view:look(.3,2.1,.1,0,38,12.6),
  pick:{ask:'Tap what goes on your face before the first cut.',want:'eyShield',hint:'From how many directions can a piece of wire come?',hints:{eyPlain:'They cover the front. What about a piece that comes from the side?',eySun:'Dark glass does not stop a wire from the side. What is missing on the frame?',tlCut:'Those make the pieces fly. What stops the pieces?'},list:['eyShield','eyPlain','eySun']},
  async play(c){await c.fly(look(-1.9,2.1,.5,0,36,5.6));H.chip.visible=true;c.tell('Snip.');await c.go(700,t=>{H.chip.position.set(-3.4+t*.7,.2+t*.55+Math.sin(t*3)*.35,1.5-t*1.55);H.chip.rotation.set(t*9,t*5,t*7);c.rig.shade()});await c.go(600,t=>{H.chip.position.set(-2.7+t*1.1,.75+.35*Math.sin(3)-t*.65,-.05+t*.9);c.rig.shade()});c.tell('It hit the lens and not the eye.');await c.wait(2600)},
  why:'<p>Safety glasses with <b>side shields</b> stop it from both directions. If you need lenses to see, the safety glasses go over them, or they have your lenses in them.</p><p>Hold the end that you cut with your other hand, or put a cloth over it. Then it does not fly at all, and it does not fall into the engine.</p>'},

 {title:'How many twists?',say:'<p>Now you twist the two ends together, up to bolt B. In this lesson one <b>twist</b> is one crossing that you can count from above. One maker asks for 6 to 12 in each inch with this wire.</p>',
  scene:{read:['tpi']},start:at('pair',{twist:0}),view:look(.3,2.5,0,0,60,8.6),
  slide:{ask:'Twist until the wire is right.',label:'Twists in one inch',min:0,max:16,step:2,from:0,digits:0,unit:'',best:8,on:v=>H.setTwist(v),goal:v=>v>=6&&v<=12?true:v<1?'':v<6?'The strands are still long and open. They can move and rub. More or fewer?':'Too many. The metal gets hard and brittle. How far back?'},
  async play(c){H.setTwist(8);await c.fly(look(.3,2.6,-.1,0,62,4));c.tell('Eight, tight and even. Both strands carry the same.');await c.wait(3000)},
  why:'<p>With <b>too few</b> twists the strands rub on each other and the wire is slack. With <b>too many</b> the metal gets hard, and it breaks when the engine shakes.</p><p>Pull the wire straight while you twist. It should be tight like a string, but it must not be stretched.</p>'},

 {title:'The pigtail',say:'<p>The wire went through bolt B and around it, and the two ends are twisted once more. This end is called the <b>pigtail</b>. Now it is an inch long. The rule says 1/4 to 1/2 inch, so 0.250 to 0.500.</p>',
  scene:{read:['tail']},start:at('pair',{full:true,tail:8}),view:look(.8,2.5,-.6,0,56,10.4),
  slide:{ask:'Set where you cut the pigtail.',label:'Length',min:.125,max:1,step:.125,from:1,digits:3,unit:'in.',best:.375,on:v=>H.setTail(v),goal:v=>v>=.25&&v<=.5?true:v>.99?'':v>.5?'A sleeve could still catch on it. Shorter?':'Only one crossing is left. What stops it from opening?'},
  async play(c){await c.fly(look(2.7,2.6,-.4,0,46,4.6));await c.wait(700);H.stage({full:true,bent:true});c.tell('Then bend it back and down against the head.');await c.wait(3000)},
  why:'<p>A short pigtail does not open and does not catch. Bend it <b>back or under</b>, toward the part. The sharp end then points away from the next hand that reaches in here.</p><p>Cut it with cutters. Never twist it off with the pliers, because that damages the wire that you leave behind. Then pick up the cut piece and count it.</p>'},

 {title:'How many on one wire?',say:'<p>A long rail with bolts that stand <b>4 inches</b> apart. You could run one wire through all of them. But if it breaks, every bolt on it can lose its lock. For bolts this far apart there is a limit.</p>',
  scene:{read:[]},start:at('row',{row:5}),view:look(.3,2,0,0,54,15),
  slide:{ask:'Set the most bolts that one wire may join here.',label:'Bolts on one wire',min:2,max:5,step:1,from:5,digits:0,unit:'bolts',best:3,on:v=>H.setRow(Math.round(v)),goal:v=>v===3?true:v===2?'Two is allowed. Is it the most?':v===4?'One too many for this distance. How many are left?':''},
  async play(c){await c.fly(look(-1.9,2.1,0,0,54,8));c.tell('Three in a series. Bolts 4 and 5 get their own wire.');await c.wait(3000)},
  why:'<p><b>Three</b> is the most for bolts that stand 4 to 6 inches apart and are wired with double twist. The S goes on from bolt to bolt, and each one is pulled tight.</p><p>When bolts stand close together, the limit is another one: as many as a wire of <b>24 inches</b> can reach.</p>'},

 {title:'Pass one, reject three',say:'<p>Four students each wired a pair. You are the inspector. Look at three things: the way it pulls, the loop around the head, and the end of the wire.</p>',
  start:at('samples'),view:look(.4,1.9,0,0,62,14),
  pick:{ask:'Turn, zoom in, and tap the pair you would pass.',want:'smD',hint:'Check the loops first. Then the S. Then the pigtail.',hints:{smA:'Look at the loops. Do they stay down around the heads?',smB:'Follow the wire to its end. Would you like to reach in there with your bare hand?',smC:'It is neat. But which way does it pull the left bolt?'},list:['smA','smB','smC','smD']},
  async play(c){await c.fly(look(3.1,1.9,1.6,0,54,5.6));c.tell('D. Low loops, a clean S, a short end bent back.');await c.wait(2600);await c.fly(look(-1.9,1.9,1.6,0,54,5.6));c.tell('C is just as neat, and it pulls both bolts loose.');await c.wait(2800)},
  why:'<p>A: the loop climbed over the head and the wire is slack. B: a long, straight pigtail that cuts the next hand. C: the <b>wrong way round</b>, and the hardest one to see.</p><p>So do not judge by neat. Ask at each bolt: if it turns loose, does the wire get tighter? And look for nicks and kinks. A wire like that comes off.</p>'},

 {title:'A slot meets a hole',say:'<p>This nut sits on a joint that moves, so it gets a <b>cotter pin</b>, a split pin that goes through nut and bolt. A nut with slots is called a castle nut. The red line on the bolt shows where the hole runs.</p><p>The range here is 50 to 70 inch-pounds.</p>',
  scene:{read:['torque']},start:at('castle'),view:look(.4,2.7,.5,0,52,10),
  turn:{ask:'Tighten the nut until a slot lines up with the hole.',part:'csNut',label:'Turn',axis:'y',back:true,turns:.18,min:0,max:1,step:.05,from:0,digits:2,unit:'',best:.6,on:v=>H.setNut(v),goal:v=>v>.54&&v<.66?true:v<=.02?'':v<.25?'Not even 50 yet. Keep going.':v<=.54?'You are in the range. Look down on the red line. Is there a slot at its end?':v<.76?'You passed the slot. On a real joint you would take the nut off and start again. Here, go back.':'Over 70. What does the range say?'},
  async play(c){H.nut.rotation.y=-.6*H.TURN*2*Math.PI;H.setNut(.6);H.free.visible=false;H.pin.visible=true;c.rig.shade();await c.fly(look(.4,3.3,.1,-24,30,6));c.tell('The slot fits at 64. That is inside the range, and the pin goes in.');await c.wait(3000)},
  why:'<p>You start at the <b>low end</b> of the range and turn on until a slot fits. So you always go tighter, never back.</p><p>If no slot fits before the highest torque, stop. Take the nut off and change the washer or the nut. More force is never the answer.</p>'},

 {title:'Bend it right',say:'<p>A cotter pin has an eye and two legs, the <b>prongs</b>. There are two good ways to bend them. One way: one prong goes up over the end of the bolt and one goes down on the nut. The other way: both go around the nut.</p>',
  scene:{read:[]},start:at('pins'),view:look(.35,2.5,.1,0,40,13.4),
  pick:{ask:'Tap the pin that you would take out again.',want:'pnB',hint:'Which one could catch a sleeve or a cable?',hints:{pnA:'One prong ends on top of the bolt. One lies flat on the nut and stops above the washer. Is anything loose?',pnC:'Both prongs lie flat around the nut. Does anything stick out?'},list:['pnA','pnB','pnC']},
  async play(c){await c.fly(look(.55,2.8,-.1,14,26,5));c.tell('Too long on top, and the lower prong stands on the washer.');await c.wait(2900);await c.fly(look(4,2.8,-.1,14,30,5));c.tell('This way is good where a prong on top would catch something.');await c.wait(2600)},
  why:'<p>The top prong must not reach past the <b>bolt</b>. The lower prong lies flat on the nut and must not touch the <b>washer</b>. If they are too long, cut them.</p><p>Bend them in a soft curve, with light taps. A sharp corner breaks. And a cotter pin is used once. When it comes out, it goes into the trash.</p>'},

 {title:'The cable in between',say:'<p>A <b>turnbuckle</b> sets how tight a control cable is. When you turn the barrel, both ends move in or out together. If only a few threads are inside, they can tear out. So the rule counts the threads that you can still <b>see</b>.</p>',
  scene:{read:['thr']},start:at('buckle',{threads:9}),view:look(.4,2.6,.2,0,34,13),
  slide:{ask:'Turn the barrel until it is safe.',label:'Threads showing at each end',min:0,max:9,step:1,from:9,digits:0,unit:'',best:2,on:v=>H.setThreads(v),goal:v=>v<=3?true:v>8.5?'':v>5?'Still far too many outside. What holds the cable then?':'Nearly. The limit is three.'},
  async play(c){H.setThreads(2);c.tell('Two show. The slots in barrel and terminal line up.');await c.wait(1600);H.clipL.visible=H.clipR.visible=true;c.rig.shade();await c.fly(look(1.6,3.1,.2,6,26,6.4));c.tell('A lock clip goes into each end and hooks into the hole in the middle.');await c.wait(3000)},
  why:'<p>No more than <b>three threads</b> may show at each end. Then the barrel gets its lock, because a cable moves all day and would turn it open.</p><p>Newer turnbuckles use <b>lock clips</b>. Pull on the hook to test it. Older ones are wrapped with wire. A clip that came out is not used again.</p>'},

 {title:'The whole job',say:'<p>A new cover, two bolts, one wire. Everything is on the bench: safety glasses, torque wrench, a spool of new wire, twister pliers and cutters. In this shop the glasses go on before anything else.</p>',
  scene:{read:[]},start:at('tray',{job:true}),view:look(.3,2.1,-.1,0,54,12.4),
  order:{ask:'Tap them in the order you use them.',want:['eyShield','tlTorque','tlSpool','tlTwister','tlCut'],hint:'What must be finished before that?',hints:{tlSpool:'The wire locks what is already tight. What comes first?',tlTwister:'What do you twist?',tlCut:'The pigtail has to be twisted before you shorten it.',tlTorque:'What protects you, before you touch a tool?'},on:()=>{}},
  async play(c){H.scene('pair',{full:true,bent:true});await c.fly(look(.4,2.5,0,0,52,8.4));c.tell('Tight, wired, and safe to touch.');await c.wait(3000)},
  why:'<p>Protect yourself. Tighten to the number. Then new wire, even twists, and a clean cut.</p><p>At the end you count: the cut pieces, the old wire and the old pins. Each of them is hard, sharp metal, and each one has to be in your hand and not in the aircraft.</p>'}
 ]});
})();
