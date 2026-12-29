/* Carbon fiber layup and repair, from one ply to a patch that holds. The models are in rig/gear/composites.js. The deeper pages, the follow-up questions and the sources are in extra/composites.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null,down=[];const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
const LAYERS=['vPerf','vBleed','vSolid','vBreath','vBag'],PLIES=['rp1','rp2','rp3','rp4'];
Rig.lesson({
 slug:'composites',title:'Carbon fiber layup and repair',watch:'Watch the bench.',
 view:look(.1,2,.1,0,44,11.2),
 reads:{angle:['Ply angle',()=>H.angle,0,'degrees',()=>H.angle===45?'good':'warn'],hg:['Vacuum',()=>H.hg,0,'in. Hg',()=>H.hg>=27?'good':'warn'],ratio:['Taper',()=>H.len/.04,0,'to 1',()=>Math.abs(H.len/.04-50)<1?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear.composites();c.rig.add(H.group);H.attach(c.rig);H.scene('strip')},
 done:'You laid up a part, cured it, found damage and planned the repair.',
 end:'<p>Direction. Film off. Both halves mirrored. A bag with no leak. A slow, steady cure. A tap to check. A long, flat taper for the patch.</p><p>Carbon fiber looks finished from outside, even when it is wrong inside. So the people who build it write everything down: every ply, every hour out of the freezer, every cure.</p>',
 stops:[
 {title:'Fibers have a direction',say:'<p>Three strips of carbon fiber. In each one all the fibers run the same way. Such a layer is a <b>ply</b>. A plastic called <b>resin</b> glues the fibers together.</p><p>The fibers carry the load. The resin alone is weak. The clamps will pull each strip from both ends.</p>',
  start:at('strip'),view:look(.1,1.9,.1,0,46,11.2),
  pick:{ask:'Tap the strip that holds the most.',want:'stripAlong',hint:'Follow the lines. In which strip do they run from clamp to clamp?',hints:{stripAcross:'The lines run side to side. What holds the two ends together there?',stripDiag:'These fibers run at an angle. Does one fiber reach from clamp to clamp?'},list:['stripAcross','stripAlong','stripDiag']},
  async play(c){await c.go(1800,t=>H.pull(t));await c.fly(look(-2.5,1.9,-.1,0,44,6.4));c.tell('Strip A: only resin between the fibers. It splits.');await c.wait(2700)},
  why:'<p><b>B</b> holds the most. Its fibers run along the pull. Strip A has the same fibers, turned by 90 degrees, and it splits like wood along the grain.</p><p>Metal is equally strong in every direction, or close to it. Carbon fiber is strong where you point it. So a wrong angle is a wrong part.</p>'},

 {title:'Turn the ply to its angle',say:'<p>The drawing has a <b>ply table</b>: one angle for each ply. The circle on the tool is the <b>warp clock</b>. It shows where 0 points and which side is plus.</p><p>The yellow arrow shows the fibers. Ply 2 comes next.</p>',
  scene:{read:['angle']},start:at('clock'),view:look(.1,2,-.2,0,50,11.2),
  slide:{ask:'Turn ply 2 to its angle.',label:'Angle',min:-90,max:90,step:5,from:0,digits:0,unit:'degrees',best:45,on:v=>H.turn(v),goal:v=>v===45?true:v===0?'':v===-45?'Right size, wrong side. Where is the plus on this clock?':'Read the yellow box in the table. Then find that mark on the clock.'},
  async play(c){await c.fly(look(.1,1.9,.1,0,64,7.4));c.tell('Ply 2 at +45. Check it against the clock, not from memory.');await c.wait(2600)},
  why:'<p>+45 and -45 look alike on a table. In the part they do different work, and a swap can make the part twist. Always read the clock on <b>this</b> drawing.</p><p>Fibers at 0 carry the pull along the part. Fibers at 45 both ways carry <b>shear</b>, a load that tries to push a square into a diamond. Fibers at 90 carry side loads.</p>'},

 {title:'Make the stack a mirror',say:'<p>A good stack is <b>symmetric</b>. Its upper half is the mirror of its lower half. The first four plies are down: 0, +45, -45, 90.</p><p>The red line on the card is the middle. Below it are your four plies. Build the other half, from the middle up.</p>',
  scene:{read:[]},start:()=>{H.scene('stack');down=[]},view:look(.1,2.2,-.3,0,26,11.6),
  order:{ask:'Tap the next four plies in order.',want:['pc90','pcM45','pcP45','pc0'],hint:'Think of a mirror on the red line. What is the first thing it shows?',hints:{pc0:'0 is the ply farthest from the middle. So when does it come?',pcP45:'Count down from the middle: 90, then what?',pcM45:'Which ply touches the red line from below? The mirror shows it first.',pc90:'90 has its place already. What lies under it on the card?'},on:n=>{down.push(n);H.fill(down.length)}},
  async play(c){H.fill(4);await c.fly(look(.1,2.8,-1.4,0,12,7.4));c.tell('0, +45, -45, 90. Then 90, -45, +45, 0.');await c.wait(2700);H.scene('warp');await c.fly(look(.1,2,.2,0,30,9.6));c.tell('Same plies, same cure. The right one has no mirror.');await c.wait(2800)},
  why:'<p>In the oven the part gets hot, and then it shrinks as it cools. Each ply shrinks differently along its fibers and across them. In a mirrored stack the two halves pull against each other evenly, and the part stays <b>flat</b>. Without the mirror it curls.</p>'},

 {title:'How long was it out?',say:'<p><b>Prepreg</b> is fiber with the resin already in it. The resin starts to cure as soon as it is warm. So it lives in a freezer, and the shop writes down every hour outside. That is the <b>out time</b>.</p><p>The limit for this training material is 240 hours. Your job takes 10 hours.</p>',
  start:at('roll'),view:look(.1,1.9,.3,0,40,11.4),
  pick:{ask:'Tap the roll you may use.',want:'rollB',hint:'Add your 10 hours. Then read each log line by line.',hints:{rollA:'236 plus 10 hours. Is that still under 240?',rollC:'The total looks fine. But look at Tuesday. When did it go back in?'},list:['rollA','rollB','rollC']},
  async play(c){await c.fly(look(.1,1.9,.9,0,44,5.6));c.tell('120 hours, and every line is filled in.');await c.wait(2500)},
  why:'<p><b>B</b> has 120 hours left. A would run out in the middle of your job. C is a riddle: it went out on Tuesday, and nobody wrote when it came back. Its real number can be anything.</p><p>A roll that is past its limit gets thrown out. It may still feel sticky and look right.</p>'},

 {title:'Let it warm up in the bag',say:'<p>The roll came out of the freezer an hour ago. It is still in its sealed bag. The bag is cold, and drops of water sit on it, like on a cold can in summer.</p>',
  start:at('bag'),view:look(.6,2,.0,-6,34,9),
  ask:{q:'What do you do now?',a:['Open the bag, so that it dries faster','Leave the bag closed until the material is as warm as the room','Warm it with a heat gun and start'],c:1,why:['Where would the water drops form if the bag were open?','','The outside of the roll gets hot first. What does heat do to the resin?']},
  async play(c){await c.go(2600,t=>H.bagTemp(38+34*t));c.tell('72 degrees, and the bag was never opened.');await c.wait(2200)},
  why:'<p>Water from the air settles on everything cold. If the bag is open, it settles on the <b>resin</b>. The water turns to steam in the oven and leaves holes.</p><p>Thawing can take up to 8 hours. You plan it the day before. The hours count as out time.</p>'},

 {title:'Count the films',say:'<p>Every ply comes with a <b>backing film</b>. It keeps the sticky side clean. You peel it off when the ply is laid down. Four plies are on the tool. Look into the tray at the front.</p>',
  start:at('film'),view:look(.2,1.9,.5,-4,42,10.6),
  pick:{ask:'Tap the ply that is not ready.',want:['lay3','leftFilm'],hint:'Four plies, but how many films are in the tray?',hints:{lay1:'You can see its fibers. What covers the one that is wrong?',lay2:'You can see its fibers. What covers the one that is wrong?',lay4:'Its fibers show. What is under it?'},list:['lay1','lay2','lay3','lay4']},
  async play(c){const f=H.film;await c.fly(look(-.4,2,.3,-14,34,6.6));c.tell('The film is still on ply 3, and ply 4 lies on it.');await c.wait(2500);c.tell('Ply 4 comes off. Then the film. Then ply 4 goes back.');H.lay4.visible=false;c.rig.shade();await c.go(1800,t=>{f.position.y=.2+t*1.3;f.position.x=-t*.6;f.rotation.z=t*.3});await c.wait(1300)},
  why:'<p>A film that stays inside keeps two plies apart <b>forever</b>. The part comes out of the oven looking perfect. Under load it peels open there.</p><p>So you count: four plies, four films. The person who lays up signs, and an inspector signs too, ply by ply.</p>'},

 {title:'Build the vacuum bag',say:'<p>In the oven, air pressure has to press the plies together. So you put them under a bag and pump the air out. Some layers let things pass. Others stop them.</p><p>First resin has to get out into a cloth, the <b>bleeder</b>. Over that, a solid film stops the resin. Then a thick fleece, the <b>breather</b>, lets the air flow to the pump.</p>',
  start:()=>{H.scene('vac');down=[]},view:look(.1,1.9,-.1,0,38,11.4),
  order:{ask:'Tap the layers from the part up.',want:LAYERS,hint:'What touches the sticky part? What has to follow it?',hints:{vBag:'The bag closes everything. What still belongs under it?',vBreath:'The breather must stay free of resin. What stops the resin below it?',vSolid:'Nothing passes through this one. Has the extra resin found its cloth yet?',vBleed:'This cloth would stick to the part. What goes between?',vPerf:'That one is in place already. Where does the resin go next?'},on:n=>{down.push(n);H.lay(down)}},
  async play(c){H.lay(LAYERS);await c.fly(look(.1,2.6,-1.1,-14,12,7.4));c.tell('Film with holes, bleeder, solid film, breather, bag.');await c.wait(3000)},
  why:'<p>The film with holes lets resin and air out, and it peels off the cured part. The bleeder soaks up the extra resin. The solid film protects the breather. The breather lets the pump reach <b>every</b> corner.</p><p>A clogged breather means no pressure in that corner, and the plies there stay loose. Your work order may use other layers. Follow it.</p>'},

 {title:'Find the leak',say:'<p>The pump pulled the bag down to 28 inches of mercury. That is a unit for vacuum. Then you closed the valve and waited 5 minutes. A good bag loses <b>no more than 1 inch</b>. Yours is at 23.</p>',
  scene:{read:['hg']},start:at('leak'),view:look(.2,2.1,.1,0,36,11.2),
  place:{ask:'Drag the roller to the leak.',tool:()=>H.roller,reach:.55,tag:[0,36],spots:()=>H.leakSpots(),names:{corner:'Front left corner',port:'Vacuum port',pleat:'Fold in the bag, front right',side:'Right side'},want:'pleat',hints:{corner:'The bag lies flat on the tape here. Look for a place where it does not.',port:'The port sits tight. Follow the yellow tape around.',side:'The bag lies flat on the tape here. Look for a place where it does not.'}},
  async play(c){H.roller.visible=false;await c.fly(look(1.4,2,.9,-8,24,4.6));c.tell('The bag has a fold here, and the fold is open.');await c.wait(2500);H.leak.visible=false;c.rig.shade();await c.go(1500,t=>H.vac(23+5*t));await c.fly(look(1.2,2.3,-.6,0,22,8));c.tell('Pressed shut. Pumped down again. Wait 5 minutes: it holds at 28.');await c.wait(2700)},
  why:'<p>5 inches lost is too much. Air that leaks in during the cure takes the pressure off the plies, and bubbles stay in the part.</p><p>You find the leak <b>before</b> the oven. After the cure there is no second try. Then you do the whole test again, from the start.</p>'},

 {title:'Heat it at the right speed',say:'<p>The oven must bring the part from 70°F to <b>250°F</b> in 60 minutes. The speed of heating is the <b>ramp</b>, in degrees per minute. The yellow line marks 60 minutes.</p>',
  scene:{read:[]},start:at('cure'),view:look(.3,2.7,0,0,10,10),
  slide:{ask:'Set the ramp.',label:'Ramp',min:1,max:10,step:.5,from:8,digits:1,unit:'°F a minute',best:3,on:v=>H.ramp(v),goal:v=>v===3?true:v>3?'It gets there too early. How many degrees is it from 70 to 250? How many minutes?':'It gets there too late. How many degrees is it from 70 to 250? How many minutes?'},
  async play(c){c.tell('Up at 3 degrees a minute. Hold at 250. Then down slowly.');await c.go(4600,t=>H.cure(Math.max(t,.01)));await c.wait(1500)},
  why:'<p>From 70 to 250 is 180 degrees. 180 divided by 60 is <b>3°F a minute</b>.</p><p>On the way up the resin gets thin and flows. Air and extra resin need that time to leave. Then it holds at 250 until the cure is done. Cooling is slow too, so that the part does not warp.</p>'},

 {title:'Tap and listen',say:'<p>This panel has thin carbon skins on a honeycomb core. A small hammer taps four spots. The green line draws each sound.</p><p>A good spot rings: <b>tall and quick</b>. Where a skin has come loose, you hear a dull thud: <b>low and slow</b>. Read the note on the bench too.</p>',
  start:at('tap'),view:look(.1,2.1,.1,0,26,11.4),
  pick:{ask:'Tap the spot where the skin is loose.',want:'tap2',hint:'Which line is lower and slower than the others?',hints:{tap1:'That is a clear, quick ring. Compare the other lines.',tap3:'That is the same ring as spot 1. Compare the other lines.',tap4:'This one sounds different, but quicker, not duller. What does the note say?',tap2Card:'Yes, that sound. Now tap the spot on the panel.'},list:['tap1','tap2','tap3','tap4']},
  async play(c){H.hammer.visible=true;const y=H.hammer.position.y;await c.fly(look(-.8,2,.3,-8,34,6));await c.go(1800,t=>{H.hammer.position.y=y+Math.abs(Math.sin(t*Math.PI*4))*.22});H.hammer.position.y=y;H.map.visible=true;c.rig.shade();c.tell('Tap outward until it rings again. Mark the edge.');await c.wait(2700)},
  why:'<p>Spot 2 is a <b>disbond</b>. The skin is no longer glued to the core. From outside you see nothing.</p><p>Spot 4 sounds different because there is a solid block under it. A change in the sound is a question. The drawing often has the answer. A tap test works for thin skins and for damage near the surface.</p>'},

 {title:'Sand a long, flat taper',say:'<p>The damage is cut out. A patch glued into a hole with straight walls would hold at the edge only. So you sand a long slope around the hole, called a <b>scarf</b>. The new plies lie on it.</p><p>The repair sheet gives a taper of <b>50 to 1</b>. For each inch of depth you go 50 inches out.</p>',
  scene:{read:['ratio']},start:at('scarf',{len:.4}),view:look(.2,2.1,.1,0,22,11),
  slide:{ask:'Set the length of the slope.',label:'Slope length',min:.4,max:3,step:.1,from:.4,digits:1,unit:'inches',best:2,on:v=>H.scarf(v),goal:v=>Math.abs(v-2)<.01?true:v<2?'Too steep. Take the depth on the card times 50.':'Longer than you need. You sand away good fibers. Take the depth times 50.'},
  async play(c){await c.fly(look(.6,1.8,.3,-10,24,7));c.tell('Two inches of slope for 0.040 inch of depth.');await c.wait(2700)},
  why:'<p>The repair sheet of this training part says 0.040 inch and 50 to 1. 0.040 times 50 is <b>2.0 inches</b>. The load passes from the old plies to the new ones through the glue. A long slope gives it a big area, so the stress in the glue stays low.</p><p>The ratio comes from the repair manual. It is not the same for every part.</p>'},

 {title:'Lay in the repair plies',say:'<p>The rings in the sanded skin are the edges of the old plies. Each new ply covers one of them and a little more. This training repair starts with the <b>smallest</b> ply. The angle of each new ply matches the old ply it replaces.</p>',
  scene:{read:[]},start:()=>{H.scene('ply');down=[]},view:look(.1,1.9,.1,0,44,11.2),
  order:{ask:'Tap the plies in the order they go in.',want:PLIES,hint:'Which one fits the bottom of the dish?',hints:{rp4:'That one covers the whole dish. What would be left empty under it?',rp3:'It is too big for the next ring. Read the sizes.',rp2:'It is too big for the bottom. Read the sizes.',rp1:'The smallest is in already. Which size is next?'},on:n=>{down.push(n);H.patch(down)}},
  async play(c){H.patch(PLIES);await c.fly(look(.1,1.8,-1,-10,40,6));c.tell('Each ply sits on its own ring.');await c.wait(2500)},
  why:'<p>3.5, 4.5, 5.5, 6.5 inches. Each new ply touches the old ply of the <b>same angle</b>. So the load finds fibers in the right direction again.</p><p>Then the patch gets its own vacuum bag, leak check and cure, often with a <b>heat blanket</b> in place of an oven.</p>'},

 {title:'Keep the dust out of you',say:'<p>Sanding carbon fiber makes a fine black dust. It itches, it gets into your lungs, and it <b>conducts electricity</b>. Three people have set up to sand.</p><p class="realWarn">Safety glasses, gloves, long sleeves, and the dust mask or respirator that your shop asks for.</p>',
  start:at('dust'),view:look(.1,2,-.1,0,34,11.4),
  pick:{ask:'Tap the setup you would use.',want:'dustGood',hint:'Where does the dust go in each one?',hints:{dustElectric:'Dust that conducts gets into an electric motor. What can happen inside?',dustBlow:'The air gun moves the dust. Where to?'},list:['dustGood','dustElectric','dustBlow']},
  async play(c){await c.fly(look(-2.6,2.2,-.3,-10,30,5.8));c.tell('Air drives it. The vacuum takes the dust where it starts.');await c.wait(2700)},
  why:'<p>Setup <b>A</b> runs on air and pulls the dust away <b>at the source</b>. In B the dust can short out the open motor. C blows the dust into the air that everybody breathes.</p><p>Splinters of cured carbon go through skin. Wash with soap and water, never with solvent.</p>'},

 {title:'Carbon and aluminum',say:'<p>Three aluminum brackets sat on carbon skins in wet air for a year. When two different materials that conduct touch each other and get wet, they work like a battery. The aluminum is the side that gets eaten. This is <b>galvanic corrosion</b>.</p>',
  start:at('galv'),view:look(.1,2.4,.1,0,20,11.2),
  pick:{ask:'Tap the joint that was built right.',want:'galvGood',hint:'Look for layers that keep the two materials apart.',hints:{galvBare:'What is that white powder? What touches what?',galvSteel:'A stronger bolt. But what lies between the bracket and the carbon?'},list:['galvBare','galvSteel','galvGood']},
  async play(c){await c.fly(look(-2.6,2.3,.6,-6,16,4.8));c.tell('A. Bare aluminum on carbon. White corrosion.');await c.wait(2600);await c.fly(look(3,2.4,.6,6,16,4.8));c.tell('C. Fiberglass, then sealant, then a primed bracket.');await c.wait(2600)},
  why:'<p>Glass fiber does not conduct. One ply of it between the parts breaks the battery. Sealant keeps the water out. In joint C the bolt is set in sealant too.</p><p>When you repair such a part, that thin glass ply is easy to sand away. If the drawing shows it, it goes <b>back in</b>.</p>'}
 ]});
})();
