/* Static and clean handling, from the wrist strap to the closed tote. The models are in rig/gear/static.js. The deeper pages, the follow-up questions and the sources are in extra/static.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
/** Carry something from where it is to another place. */
const carry=(c,o,to,ms)=>{const a=o.position.clone();return c.go(ms,t=>{const e=t*t*(3-2*t);o.position.lerpVectors(a,to,e);c.rig.shade()})};

Rig.lesson({
 slug:'static',title:'Static and clean handling',watch:'Watch the bench.',
 view:look(1.3,2.3,0,0,27,11),
 reads:{gap:['Tape to board',()=>H.gap,0,'in.',()=>H.gap>=12?'good':'warn'],rh:['Humidity',()=>H.rh,0,'%',()=>H.rh>=30&&H.rh<=70?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear['static']();c.rig.add(H.group);H.attach(c.rig);H.scene('area')},
 done:'You kept a board safe from start to finish.',
 end:'<p>Strap tested. Mat and strap on one ground. Plastic far away. Humidity right. Clean gloves, edges only. Then the shielding bag and the tote.</p><p>Nobody sees this work. Static damage does not smoke or spark where you can see it. So you do every step <b>every time</b>, also when nobody looks.</p>',
 stops:[
 {title:'Meet the protected area',say:'<p><b>Static</b> is electric charge that sits on people and things. When it jumps, it can ruin a chip. So boards are handled in an <b>ESD protected area</b>. ESD means electrostatic discharge, the jump. One thing on this bench does not belong here.</p>',
  start:at('area'),view:look(1.3,2.3,0,0,27,11),
  pick:{ask:'Tap the thing that has to leave.',want:'esdCup',hint:'Which one does not help to protect the board?',hints:{esdStrap:'That connects you to ground. What does not help the board at all?',esdGroundBar:'All ground cords meet there. What does not help the board?',esdMeter:'It shows how damp the air is, and that matters here. What does not?',esdIonizer:'It takes charge off plastic. What brings charge in?',esdSign:'It tells people where the area starts. What would you not want near a board?',esdAreaBoard:'That is what you protect. What could harm it?'},list:['esdCup','esdStrap','esdGroundBar','esdMeter','esdIonizer','esdSign','esdAreaBoard']},
  async play(c){await c.fly(look(1.8,2.1,.6,-8,24,5.6));c.tell('Plastic foam holds charge. And coffee on a board is coffee on a board.');await c.wait(3000)},
  why:'<p>No food and no drinks here. The cup is <b>plastic foam</b>, and plastic picks up charge each time you touch it. That charge cannot flow away.</p><p>The rule is short: if the job does not need it, it does not lie on this bench.</p>'},

 {title:'The spark you never feel',say:'<p>This chip is opened so you can see inside. The screen shows one transistor. Its glass layer is far thinner than a hair. You touched the chip without a strap, and you felt nothing.</p>',
  start:at('chip'),view:look(1.7,3,-.5,0,17,9.6),
  ask:{q:'What do you know about the chip now?',a:['It is fine, because you would have felt a spark','Nothing yet. It may be damaged','It is dead, because every touch kills a chip'],c:1,why:['People feel a spark from about 2,000 volts. Some chips are harmed by tens of volts. Which number is smaller?','','Your body does not always carry charge. Can you tell from the outside?']},
  async play(c){await c.fly(look(2.1,3.7,-1.8,0,8,6.2));c.tell('A small charge jumps. You feel nothing.');await c.wait(1900);H.micro({hit:true,n:'You felt nothing'});c.tell('The glass layer has a hole now.');await c.wait(2700)},
  why:'<p>People feel a spark from about <b>2,000 volts</b>. Some parts are harmed by tens of volts. So your fingers cannot warn you.</p><p>The worst case is a chip that still works. It passes the test and fails months later. People call these parts the <b>walking wounded</b>.</p>'},

 {title:'Put the strap on',say:'<p>A <b>wrist strap</b> lets charge flow off your body, slowly and safely, all the time you work. It has a metal band, a cord and a plug.</p>',
  start:at('strap'),view:look(1.7,2.3,.5,0,34,8.2),
  place:{ask:'Drag the strap to where it works.',tool:()=>H.cuff,spots:()=>H.spotsCuff,names:{skin:'On the bare wrist',sleeve:'Over the sleeve',mat:'On the mat, beside you'},want:'skin',turn:k=>H.cuffAt(k),hints:{sleeve:'Cloth is between the metal and you. How does the charge get off your skin?',mat:'Now the strap is grounded. Are you?'}},
  async play(c){const p=H.spotsCuff.skin;H.cuff.position.copy(p);H.cuffAt('skin');await c.fly(look(p.x-.1,p.y+.1,p.z,-14,36,4.6));c.tell('Metal on skin, all the way around. It must not slide.');await c.wait(2800)},
  why:'<p>The band has to touch <b>bare skin</b>, snug, all the time. Roll the sleeve back first. If you can push a finger under the band, close it a little more.</p><p>The cord snaps off when you walk away and forget it. That is made on purpose.</p>'},

 {title:'Which strap may go to work?',say:'<p>Each strap has a <b>resistor</b> in it, a part that slows the current down. It protects you if you touch a live wire. A good strap measures 0.8 to 1.2 megohms. One megohm is a million ohms.</p>',
  start:at('test'),view:look(1.75,1.95,.1,0,46,8.6),
  pick:{ask:'Read the three testers. Tap the strap you would wear.',want:'esdTestB',hint:'Which number lies between 0.8 and 1.2?',hints:{esdTestA:'0.02 is almost no resistance. What protects you if you touch a live wire?',esdTestC:'Open means that no current gets through. Can charge get to ground?'},list:['esdTestA','esdTestB','esdTestC']},
  async play(c){const [a,b,d]=H.testers;a.lights('bad');d.lights('bad');b.lights('ok');await c.fly(look(-.5,2,.3,-6,46,4.6));c.tell('A. 0.02. The resistor is shorted. It does not protect you.');await c.wait(2700);await c.fly(look(4,2,.3,6,46,4.6));c.tell('C. Open. The cord is broken inside. It does not protect the board.');await c.wait(2700);await c.fly(look(1.75,2,.3,0,46,5.4));c.tell('B. 1.02. Safe for you and safe for the board.');await c.wait(2000)},
  why:'<p>Strap B is close to <b>1 megohm</b>. That is low enough to drain charge and high enough to hold back a dangerous current.</p><p>You test the strap each time before you use it, while you wear it. A cord breaks inside, where nobody can see it.</p>'},

 {title:'It passed this morning',say:'<p>Your strap passed at 7:00. You worked on boards 11 and 12. At 1:00, after lunch, you test it again and the red light comes on.</p>',
  start:at('fail'),view:look(1.9,1.95,.1,0,42,9),
  ask:{q:'What do you do?',a:['Get a new cord, test again and go on. The boards look fine','Fix the strap, test again, and report boards 11 and 12','Go on until the shift ends, then report the strap'],c:1,why:['The new cord helps from now on. What about the boards you held since 7:00?','','You would work the whole afternoon without protection. What does the red light say?']},
  async play(c){H.one.lights('ok');H.one.face.set({v:'1.01',t:'NEW CORD, 1:06 PM'});c.tell('New cord. The strap passes.');await c.wait(1900);H.log({fail:true});for(const h of H.hold)h.visible=true;c.rig.shade();await c.fly(look(3.2,1.9,0,4,46,6.4));c.tell('Both boards go on hold, and the log says why.');await c.wait(2800)},
  why:'<p>Nobody knows when the cord broke. It may have been at 7:05. So every board since the last good test is <b>in doubt</b> until somebody decides what to do with it.</p><p>Say it at once. A board on hold is a small problem. A bad board in an aircraft is a big one.</p>'},

 {title:'One ground for all',say:'<p>You, the mat and your tools must all be at the same level of charge. Then nothing jumps between them. That is why their cords meet at one brass bar, the <b>common point ground</b>. A green wire takes it to the ground of the building.</p>',
  start:at('ground'),view:look(1.7,2.25,-.1,0,33,9),
  place:{ask:'Drag the strap plug to where it belongs.',tool:()=>H.plug,spots:()=>H.spotsPlug,names:{jack:'A free jack on the bar',snap:'On top of the mat snap',tray:'The steel tray'},want:'jack',hints:{snap:'Then your ground hangs on the cord of the mat. What happens to you when that cord comes loose?',tray:'The tray is metal. Does a wire lead from it to ground?'}},
  async play(c){H.plug.position.copy(H.spotsPlug.jack);H.plug.position.y-=.16;c.rig.shade();H.path({v:'1.02',l:'megohms, good'});await c.fly(look(1.1,2.5,-1,-6,26,6));c.tell('A path to ground, through the resistor in the strap.');await c.wait(2700)},
  why:'<p>Each cord gets <b>its own jack</b>. If you hang one cord on the next, that is a <b>daisy chain</b>, and it is not allowed. One loose plug would then cut off everybody behind it.</p>'},

 {title:'Keep plastic away',say:'<p>Ground takes charge off you and off metal. It cannot take charge off plastic. Charge sits still on plastic, and it reaches through the air. This roll of tape is not needed right now.</p>',
  scene:{read:['gap']},start:at('gap',{gap:3}),view:look(1.5,1.9,0,0,40,10.4),
  slide:{ask:'Set how far the tape has to stay from the board.',label:'Distance',min:2,max:18,step:1,from:3,digits:0,unit:'in.',best:13,on:v=>H.setGap(v),goal:v=>v>=12?true:v<6?'That is right beside the board. Its charge reaches that far with ease.':'Better, but still inside the limit. It is one foot.'},
  async play(c){H.line.visible=true;c.rig.shade();c.tell('Nothing plastic inside the red line, unless the job needs it.');await c.wait(2800)},
  why:c=>`<p>You left ${H.gap} inches. The NASA rule draws the line at <b>12 inches</b>. Tape, bags, cups, pens and packing foam stay behind it.</p><p>Paper does not belong there either. Keep the work order in a static-safe sleeve, away from the board.</p>`},

 {title:'Air that is too dry',say:'<p>It is winter, and the heater has dried the air. The meter shows 15 percent <b>relative humidity</b>. In damp air a thin film of water helps charge to leak away. In dry air it stays.</p>',
  scene:{read:['rh']},start:at('humid',{rh:15}),view:look(2,2.7,-.3,0,20,9.6),
  slide:{ask:'Turn the humidifier until the room is right for this work.',label:'Humidity',min:10,max:90,step:5,from:15,digits:0,unit:'%',best:45,on:v=>H.humid(v),goal:v=>v<30?'Still dry. A plastic bag picked up here can carry thousands of volts.':v>70?'Now it is too damp. What does water do to metal and to chips?':true},
  async play(c){await c.fly(look(2,2.9,-.8,-3,13,8.4));c.tell('In the range. Now write it in the log.');await c.wait(2500)},
  why:c=>`<p>At ${H.rh} percent you are inside the range of <b>30 to 70 percent</b>. Below 30, charge builds up fast. Above 70, water can harm metal and parts.</p><p>Humidity helps, but it does not replace the strap. Static still builds up in damp air, only less.</p>`},

 {title:'When plastic must stay',say:'<p>The amber tape on this board has to stay on during the work. It is plastic, so no ground wire can drain it. An <b>ionizer</b> can. It blows air that carries plus and minus charge, and the tape takes what it needs to become neutral.</p>',
  scene:{read:[]},start:at('ion'),view:look(1.8,2.2,-.1,8,38,10.4),
  place:{ask:'Drag the ionizer to where its air does the job.',tool:()=>H.fan,spots:()=>H.spotsFan,names:{clear:'A little away, open path',close:'Right against the board',blocked:'Behind the cabinet'},want:'clear',turn:k=>H.fanAt(k),hints:{blocked:'What stands between the fan and the board?',close:'The two kinds of charge need some way to mix evenly. Is there any room here?'}},
  async play(c){H.fan.position.copy(H.spotsFan.clear);H.fanAt('clear');H.air.visible=true;c.rig.shade();await c.fly(look(2.3,2.1,.4,10,30,8.8));c.tell('Open air, straight over the tape. Now give it time to work.');await c.wait(2800)},
  why:'<p>The air has to reach the plastic <b>with nothing in the way</b>, and from the distance its maker names. By the NASA rule it must bring 1,000 volts down to 100 in 20 seconds or less.</p><p>A bad ionizer can put charge on the board. So it gets tested too.</p>'},

 {title:'Damp chips crack',say:'<p>Some chips soak up water from the air, like bread. In the solder oven the water turns to steam and can crack the chip. So they come in a sealed bag with a <b>humidity card</b>. You have just opened three bags. On this card a blue spot means dry and a pink spot means damp.</p>',
  start:at('cards'),view:look(1.7,2.3,.1,0,31,8.8),
  pick:{ask:'Tap the card whose chips may be soldered now.',want:'esdCardC',hint:'Find the 10% spot on each card. Which one is still blue?',hints:{esdCardA:'The 60% spot is blue. Now look at the 10% spot.',esdCardB:'Pink from top to bottom. What did the air in that bag hold?'},list:['esdCardA','esdCardB','esdCardC']},
  async play(c){await c.fly(look(-.45,2.55,.8,-4,18,4));c.tell('A. The 10% spot is pink. These chips get baked before use.');await c.wait(2700);await c.fly(look(3.75,2.55,.8,4,18,4));c.tell('C. All blue. The bag stayed dry.');await c.wait(2300)},
  why:'<p>The <b>10% spot</b> has to be blue when you open the bag. If it is not, nobody knows how damp the chips are, and they are baked dry first.</p><p>From now on the clock runs. This label gives 168 hours, one week, until the chips must be soldered. Write the time on the bag.</p>'},

 {title:'Choose the gloves',say:'<p>Skin leaves salt and oil on metal. Solder does not stick well there, and later the metal can corrode. Gloves stop that. But a glove can also bring static and dirt.</p>',
  start:at('gloves'),view:look(1.6,2.1,.7,0,42,8.8),
  pick:{ask:'Read the cards. Tap the glove for this bench.',want:'esdGloveSafe',hint:'It has to be clean, and it has to let charge flow away.',hints:{esdGloveKnit:'Read the second line. Where do the loose threads end up?',esdGloveKitchen:'Vinyl is plastic. What does plastic do with charge?'},list:['esdGloveKnit','esdGloveKitchen','esdGloveSafe']},
  async play(c){await c.fly(look(3.8,2.1,.5,4,40,4.8));c.tell('No lint, and charge can flow through it.');await c.wait(2500)},
  why:'<p>Glove C sheds no threads, and it is <b>static dissipative</b>. That means charge flows through it slowly. You still wear the strap, with its metal on your skin.</p><p>A glove only keeps the board as clean as the glove is. After your phone or your face, take a new pair.</p>'},

 {title:'Where your fingers go',say:'<p>Now you pick the board up for the first time. Everything on it that is metal leads into a chip.</p>',
  start:at('hold'),view:look(1.4,2.2,.2,0,48,8),
  pick:{ask:'Tap the place where you hold it.',want:['esdEdgeL','esdEdgeR'],hint:'Where is there no metal and no part?',hints:{esdFingers:'Those slide into a connector. What would your fingers leave there?',esdChips:'Their metal legs lead straight inside. Where is there no metal?',esdPlug:'Each pin leads into the circuit. Where is there no metal?',esdParts:'They are soldered on by thin joints. What happens if you squeeze them?',esdBoardBody:'Copper lines run right under the green coat, and the board bends there. What is left?'},list:['esdEdgeL','esdEdgeR','esdFingers','esdChips','esdPlug','esdParts','esdBoardBody']},
  async play(c){await c.fly(look(1.2,2.5,.1,0,34,7.6));c.tell('Touch the mat first. Then take the board by two edges.');await c.go(1500,t=>H.grip(t));await c.wait(700);await c.go(1100,t=>H.grip(1+t));c.tell('Level, with both hands, low over the mat.');await c.wait(1900);await c.fly(look(2.9,3,.3,-16,32,5));c.tell('Thumb on top, fingers under the edge. Nothing on the parts.');await c.wait(2300)},
  why:'<p>Hold a board <b>by its edges</b>, with both hands. No fingers on contacts, legs or pins, even when the board has a clear coat on it.</p><p>Do not hand it to somebody else in the open. Pack it first, or lay it on the mat and let the other person pick it up.</p>'},

 {title:'Somebody touched the contacts',say:'<p>There is a fingerprint on the gold contacts. Isopropyl alcohol takes it off. It burns easily, so there is no iron and no flame near it. Two of the five tools must not be used here.</p>',
  start:at('clean'),view:look(1.6,2,.1,0,42,9.2),
  order:{ask:'Tap three things in the order you use them: wet, scrub, inspect.',want:['esdAlcohol','esdHairBrush','esdLoupe'],list:['esdAlcohol','esdHairBrush','esdLoupe','esdNylonBrush','esdHeatGun'],hint:'Read the three words again. Which one is next?',hints:{esdNylonBrush:'Its bristles are plastic. What happens when plastic rubs on a board?',esdHeatGun:'Hot dry air makes static, and alcohol burns. What is safer?',esdLoupe:'You look at the end. What has to happen before that?'}},
  async play(c){await c.fly(look(1.45,1.95,-.1,0,50,4.6));c.tell('Wet it. Scrub with natural bristles. Let the dirty alcohol run off the board.');await c.wait(2500);H.print.visible=false;c.rig.shade();c.tell('Rinse with fresh alcohol. Then look with the magnifier.');await c.wait(2600)},
  why:'<p><b>Alcohol, horsehair brush, magnifier.</b> Nylon makes static when it rubs. Natural bristles are safe.</p><p>Rinse with fresh alcohol before the first lot dries. If not, you only spread the dirt out. Wear safety glasses, and keep the bottle closed.</p>'},

 {title:'Pack it for the trip',say:'<p>The board goes to another building. Outside this area nobody wears a strap and nothing is grounded. A charged hand may touch the bag. The bag has to stop that charge.</p>',
  start:at('pack'),view:look(1.7,2,0,0,40,9.6),
  pick:{ask:'Tap the bag for the trip.',want:'esdShieldBag',hint:'What stops a field that comes from outside? Look for metal.',hints:{esdPinkBag:'Pink plastic makes little charge itself. Does it stop charge from outside?',esdClearBag:'That is ordinary plastic. What happens when the board slides in?'},list:['esdPinkBag','esdShieldBag','esdClearBag']},
  async play(c){const V=Rig.V,b=H.goes,g=H.bags.esdShieldBag;c.tell('The board goes in, and the open end is folded over.');await carry(c,b,V(-.15,.75,.6),700);await carry(c,b,V(1.6,.13,1.15),1100);await c.wait(700);c.tell('Then into a tote that conducts.');const s=[b.position.clone(),g.position.clone()],to=(x,y,z,ms)=>{const a=g.position.clone(),d=b.position.clone().sub(g.position),e=V(x,y,z);return c.go(ms,t=>{g.position.lerpVectors(a,e,t*t*(3-2*t));b.position.copy(g.position).add(d);c.rig.shade()})};await to(2.6,1.6,-.4,800);await to(3.35,1.5,-1.25,600);await to(3.35,.16,-1.25,700);const l=H.lid,p=l.position.clone();await c.go(900,t=>{l.position.lerpVectors(p,V(3.35,1.3,-1.25),t);l.rotation.x=1.25*(1-t);c.rig.shade()});await carry(c,l,V(3.35,.93,-1.25),400);await c.fly(look(3.1,2.1,-.9,-6,30,6));c.tell('Lid on. It stays on until the next protected bench.');await c.wait(2200)},
  why:'<p>The gray bag has a thin <b>metal layer</b> that keeps outside charge away from the board. Pink plastic has no metal, so it does not shield. It is only for use inside a protected area.</p><p>The tote and its lid conduct too. Paper travels outside the bag in its own static-safe sleeve.</p>'}
 ]});
})();
