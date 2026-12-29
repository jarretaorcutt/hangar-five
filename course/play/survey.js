/* Plan a survey and deliver the data: from the first look at the site to the package for the client. The models are in rig/gear/survey.js and rig/gear/drone-build.js. The deeper pages, the follow-up questions and the sources are in extra/survey.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),F=Rig.Survey.FACTS,look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),shade=()=>Rig.current?.rig.shade(),FT=1/80;

Rig.lesson({
 slug:'survey',title:'Plan a survey and deliver the data',watch:'Watch the site.',
 view:look(1.2,2.6,-.3,-14,28,14),
 reads:{ft:['Height above start',()=>H.ft,0,'ft',''],up:['Height above ground',()=>H.up,0,'ft',''],gsd:['One pixel',()=>H.gsd,2,'cm',()=>H.gsd<=F.gsd?'good':'bad'],
  gap:['Between photos',()=>H.gap,0,'ft',''],lap:['Overlap',()=>H.lap,0,'%',()=>H.lap>=F.lap?'good':'bad'],count:['Photos in one line',()=>H.count,0,'',''],
  shadow:['Shadow of a 10 foot pole',()=>H.long*10,0,'ft',()=>H.long<.7?'good':'bad'],flown:['Lines flown',()=>H.flown,0,'',''],left:['Battery after landing',()=>H.left,0,'%',()=>H.left>=F.keep?'good':'bad'],rmse:['RMSE',()=>H.rmse,2,'ft',()=>H.rmse<=F.limit?'good':'bad']},
 build(c){H=c.data.H=Rig.Gear.survey();c.rig.add(H.group);H.attach(c.rig);H.scene('site',{drone:false})},
 done:'You planned the flight, proved the map and delivered it.',
 end:'<p>You walked the site, set the height, the overlap and the lines. You followed the hill, placed the targets, and waited for the right sky. You brought the battery home with power left. Then you checked the photos, proved the map with points it had never seen, and protected the neighbors.</p><p>Anybody can take a picture from the air. A survey is a picture with a <b>known error</b>. That is what the client pays for.</p>',
 stops:[
 {title:'Walk the site first',say:'<p>A client wants a map of this site and the size of the gravel pile. Here is a model of it. The orange line is the edge of the job. The drone will fly at about 180 feet. Before you plan a single line, you look for what stands in its way.</p>',
  start:at('site',{drone:false}),view:look(1.3,2.6,-.5,-14,26,13.6),
  pick:{ask:'Tap the thing that the drone could hit at 180 feet.',want:'srvTower',hint:'What here is as tall as the flight is high?',hints:{srvHouse:'People live there, so keep it in mind. But how tall is a house?',srvTrees:'These trees reach about 50 feet. What reaches higher?',srvPile:'The pile is about 20 feet high. Look for something much taller.',srvTrailer:'That is one floor high. Look for something much taller.'},list:['srvTower','srvHouse','srvTrees','srvPile','srvTrailer']},
  async play(c){H.craft.visible=true;H.drone(4.2,-1.9,180,false);await c.fly(look(4.5,3.2,-2,-10,12,7.6));c.tell('The tower is 200 feet high. It stands above the flight.');await c.wait(2700)},
  why:'<p>The radio tower is <b>200 feet</b> high. The drone flies lower than its top. A thin tower is hard to see from far away, and a map picture from above hardly shows it.</p><p>So you go there. You look for towers, wires, roads and people. You write them on the plan and you keep the lines away from them.</p>'},

 {title:'How high do you fly?',say:'<p>The client needs small details. On this job one <b>pixel</b>, one dot of the photo, may cover 1.5 centimeters of ground or less. That size is the <b>ground sample distance</b>, or GSD. Higher means bigger pixels. Lower means many more photos.</p>',
  scene:{read:['ft','gsd']},start:at('site',{at:[-.6,.2,300]}),view:look(.4,3.3,0,-16,20,14.6),
  slide:{ask:'Set the highest flight that still gives 1.5 cm.',label:'Height',min:100,max:300,step:5,from:300,digits:0,unit:'ft',best:180,on:v=>H.drone(-.6,.2,v),goal:v=>H.gsd>F.gsd?'One pixel covers more than 1.5 cm. Which way makes it smaller?':v<170?'Sharp enough. But look how little ground one photo covers. How high can you go and still stay at 1.5?':true},
  async play(c){await c.fly(look(-.2,2.9,.2,-18,26,9.6));c.tell('One photo covers about 270 by 180 feet.');await c.wait(2600)},
  why:c=>`<p>At ${H.ft} feet one pixel covers <b>${H.gsd.toFixed(2)} cm</b>, a little over half an inch. Any higher and the details are lost. Any lower and you fly more lines for nothing.</p><p>The height depends on the camera. These numbers belong to this training camera. Texas asks for 1.5 cm on its road surveys. The rule for small drones ends at 400 feet above the ground.</p>`},

 {title:'Photos have to overlap',say:'<p>The software finds the same stone in several photos and works out where it is. So each photo has to show much of the one before it. That is <b>overlap</b>. Here are three photos in a row. This job asks for 75 percent or more.</p>',
  scene:{read:['gap','lap','count']},start:at('site',{row:160}),view:look(-.1,2.4,.1,-8,44,12.6),
  slide:{ask:'Set the distance between two photos.',label:'Distance',min:20,max:160,step:4,from:160,digits:0,unit:'ft',best:44,on:v=>H.row(v),goal:v=>H.lap<F.lap?'The colors share too little ground. What happens when the photos come closer together?':H.lap>86?'That works, but look at the number of photos. How far apart can they be and still share 75 percent?':true},
  async play(c){await c.fly(look(-1.1,2.2,.2,-10,50,8.6));c.tell('Three photos now show the same ground.');await c.wait(2600)},
  why:c=>`<p>With ${H.gap} feet between photos they share <b>${H.lap.toFixed(0)} percent</b>. Every stone shows up in four photos of this line, and in the lines beside it too.</p><p>North Dakota’s road department asks for at least 75 percent, forward and to the side. Over trees or water software finds fewer points, so crews often add more.</p>`},

 {title:'Pick the flight plan',say:'<p>The drone flies back and forth like a lawn mower. That is a <b>grid</b>. The map is weak where the photos end, so the flight has to go <b>past the edge</b> of the job. Compare the blue lines with the orange box.</p>',
  scene:{read:[]},start:at('plans'),view:look(.65,3.05,-.2,0,8,12.4),
  pick:{ask:'Tap the plan that covers the whole job.',want:'srvPlanB',hint:'Where do the blue lines end, and how far apart are they?',hints:{srvPlanA:'The lines are close enough. But what happens at the orange edge?',srvPlanC:'It goes past the edge. But how much do two neighbor lines share?'},list:['srvPlanA','srvPlanB','srvPlanC']},
  async play(c){H.scene('site',{lines:0,at:undefined});H.fly(0);c.tell('Six lines, 67 feet apart. Each one runs past the edge.');await c.fly(look(.6,3.2,.1,-14,34,13.6));await c.wait(900);for(let n=1;n<=6;n++){H.fly(n);await c.wait(420)}await c.wait(900)},
  why:'<p>Plan B goes about 50 feet past every edge, and its lines lie close enough for 75 percent overlap to the side. Plan A leaves the edge weak. Plan C leaves almost no overlap between its lines.</p><p>Each line runs the opposite way from the one beside it. Texas recommends that, because it helps to show errors that repeat.</p>'},

 {title:'Follow the ground',say:'<p>The drone holds 180 feet above the place where it <b>started</b>. But now it comes to the hill, and the ground rises 90 feet. Look at the yellow picture on the hilltop. It shrinks, and so does the overlap.</p>',
  scene:{read:['ft','up','gsd']},start:at('site',{at:[2.7,-.3,180],plumb:true}),view:look(1.6,3.4,-.2,-16,14,13.4),
  slide:{ask:'Raise this waypoint to 180 feet above the hilltop.',label:'Above start',min:180,max:360,step:10,from:180,digits:0,unit:'ft',best:270,on:v=>{H.drone(2.7,-.3,v);H.plumb(2.7,-.3,v,true)},goal:v=>H.up<179?'Look at the height above the ground. How much hill lies under the drone?':H.up>181?'Now it is too high above the hilltop. What happened to the pixel?':true},
  async play(c){c.tell('Up over the hill, and down again behind it.');const y=v=>180+Math.max(0,90*(.5+.5*Math.cos(Math.min(1,Math.abs(v-2.7)/1.75)*Math.PI)));await c.go(3600,t=>{const x=-.6+5.2*t;H.drone(x,-.3,y(x));H.plumb(x,-.3,y(x),true)});await c.go(1100,t=>{const x=4.6-1.9*t;H.drone(x,-.3,y(x));H.plumb(x,-.3,y(x),true)});await c.wait(900)},
  why:'<p>The hill is 90 feet high, so 180 plus 90 makes <b>270 feet above the start</b>. Now the pixel and the overlap are the same as on the flat ground. This is called <b>terrain following</b>.</p><p>The rule for height counts from the ground right below the drone. So 270 above the start is still 180 above the hill. Check the height data for new towers, trees and wires.</p>'},

 {title:'Place a control target',say:'<p>The GPS in a small drone is not exact enough for this map. So you lay targets on the ground and measure each one with a survey receiver. They tie the map to the earth. They are called <b>ground control points</b>. A target only helps when the drone can see it and the spot is flat.</p>',
  scene:{read:[]},start:at('site',{drone:false,panel:true}),view:look(1.1,2.2,.5,-4,38,13.6),
  place:{ask:'Drag the target to the best place.',tool:()=>H.panel,reach:.35,tag:[0,40],spots:()=>H.panelSpots(),names:{srvAtFlat:'Flat ground beside the road',srvAtSlope:'Side of the hill',srvAtTrees:'Under the trees'},want:'srvAtFlat',hints:{srvAtSlope:'When you are a few inches off on a slope, what happens to the height?',srvAtTrees:'Look at it from above. What does the drone see there?'}},
  async play(c){H.rover.visible=true;shade();await c.fly(look(.7,2.4,.95,-14,30,4.6));c.tell('Now measure its middle. Pole straight, tip on the center.');await c.wait(2800)},
  why:'<p><b>Flat, open, easy to see.</b> Under the trees no photo shows it, and the receiver gets a poor signal. On the slope a small step to the side changes the height.</p><p>Set the target before the flight, and do not move it. Each one should show up in at least three photos.</p>'},

 {title:'Spread them out',say:'<p>Think of a tarp in the wind. The targets are the weights that hold it down. Here are three ways to lay out five targets. The blue dots are <b>check points</b>. You measure them too, but you keep them out of the software. They test the map later.</p>',
  start:at('layout'),view:look(.7,1.8,.1,0,56,12.4),
  pick:{ask:'Tap the layout that holds the whole map.',want:'srvLayC',hint:'Where would the wind lift the tarp?',hints:{srvLayA:'This corner is held well. What about the other end of the job?',srvLayB:'The road is held well. What holds the hill and the far side?'},list:['srvLayA','srvLayB','srvLayC']},
  async play(c){await c.fly(look(3.6,1.8,.1,0,60,5.6));c.tell('Four corners and the middle.');await c.wait(2600)},
  why:'<p>Layout C holds <b>every corner and the middle</b>. North Dakota’s guide compares control points with weights on a tarp. It asks for at least four around an area like this one, not more than 600 feet apart.</p><p>The check points lie between them, away from the control. A point that helped to make the map cannot prove it.</p>'},

 {title:'Pick the hour',say:'<p>Shadows hide the ground, and they move while you fly. The software then sees a different picture in every line. Slide through the day and watch the shadows on the model.</p>',
  scene:{read:['shadow']},start:at('site',{drone:false,sun:7}),view:look(.4,3.3,-.6,-4,24,15),
  slide:{ask:'Set the best hour to start the flight.',label:'Time',min:7,max:18,step:1,from:7,digits:0,unit:':00',best:12,on:v=>H.time(v),goal:v=>H.long<.7?true:v<12?'Shadows still reach far across the ground. Which way do they change?':'They grow again. When were they shortest?'},
  async play(c){await c.fly(look(-1.2,2.2,.2,-10,30,8));c.tell('Short shadows. The pile shows all its sides.');await c.wait(2500)},
  why:'<p>Around <b>midday</b> the sun stands high and the shadows are short. Early and late, one side of the pile is black, and the software can measure nothing there.</p><p>This sun belongs to the training site. In winter it stays lower. Small moving clouds also cause trouble, because their shadows wander over the site.</p>'},

 {title:'Go or no go',say:'<p>It is midday, and you stand on the site. Your drone flies at 180 feet today. The FAA rule asks for 3 miles of visibility. It also says that a drone stays at least <b>500 feet below</b> any cloud. Read all four numbers.</p>',
  scene:{read:[]},start:at('weather'),view:look(.7,3.45,-.9,0,6,12.4),
  pick:{ask:'Tap the reading that stops this flight.',want:'srvCloud',hint:'Take each number and compare it with its limit. Which one needs a small sum?',hints:{srvWind:'12 is well under the 22 that this drone allows. What else could stop you?',srvSee:'The rule asks for 3 miles. Is 6 enough?',srvRain:'It stays dry. Look at another number.'},list:['srvWind','srvSee','srvCloud','srvRain']},
  async play(c){await c.fly(look(1.8,3.3,-.9,-6,5,5.2));c.tell('600 minus 180 leaves 420 feet. The rule wants 500.');await c.wait(2700)},
  why:'<p>The cloud base is at 600 feet and the drone at 180. That leaves <b>420 feet</b>. The rule asks for 500. So you wait until the clouds rise, or you come back another day.</p><p>One bad number is enough. You do not make up for it with three good ones.</p>'},

 {title:'Bring it home with power left',say:'<p>The clouds are gone. The job has six lines. On this training battery each line takes 14 percent, and the way home takes 5. The crew has a rule: <b>land with 30 percent</b> or more. Then a gust or a detour is no emergency.</p>',
  scene:{read:['flown','left']},start:at('site',{lines:0}),view:look(.6,3.3,.1,-14,32,14),
  slide:{ask:'Fly as many lines as this battery allows.',label:'Lines',min:0,max:6,step:1,from:0,digits:0,unit:'',best:4,on:v=>H.fly(v),goal:v=>H.left<F.keep?'Look at the battery after landing. Is that over 30?':leftAfter(v+1)>=F.keep?'You still have power for one more. How many can you fly?':true},
  async play(c){c.tell('Land. New battery. Then go on at line 5.');await c.go(1500,t=>{H.craft.position.y=2.25*(1-t)-.1;shade()});await c.wait(1100);await c.go(1200,t=>{H.craft.position.y=2.25*t-.1;shade()});H.fly(5);H.left=Rig.Survey.leftOf(1);shade();await c.wait(700);H.fly(6);H.left=Rig.Survey.leftOf(2);shade();await c.wait(1100)},
  why:'<p>Four lines and the way home take 61 percent. That leaves <b>39</b>. A fifth line would leave 25, and that breaks the crew’s rule.</p><p>The FAA rule says that you make sure of enough power <b>before</b> takeoff. The 30 percent is this crew’s own number. Plan the battery swap at the end of a line, never in the middle.</p>'},

 {title:'Look before you leave',say:'<p>The flight is done. The crew wants to pack up. But you are still on the site, and you will never be here again so cheaply. You open the photos and look at them at full size.</p>',
  scene:{read:[]},start:at('photos'),view:look(.45,1.8,.1,0,60,11.8),
  pick:{ask:'Tap the photo that has to be flown again.',want:'srvPicC',hint:'Look for an edge that should be sharp, like the road or a roof.',hints:{srvPicA:'The edges are sharp here. Compare the others.',srvPicB:'The edges are sharp here. Compare the others.',srvPicD:'The edges are sharp here. Compare the others.'},list:['srvPicA','srvPicB','srvPicC','srvPicD']},
  async play(c){await c.fly(look(-1.7,1.8,1.4,0,66,5.6));c.tell('Every edge is smeared to one side.');await c.wait(2600)},
  why:'<p>Photo 0143 has <b>motion blur</b>. The drone moved while the shutter was open. The software finds no sharp points in it, so it leaves a hole in the map.</p><p>Fly that line again now. It takes five minutes. Tomorrow it takes a day, with a different sun. Fly slower or use a faster shutter.</p>'},

 {title:'Read the error report',say:'<p>The map is finished. Now the check points speak. At each one the report compares the map with the height you measured. <b>RMSE</b> puts all the errors into one number. For hard ground this job allows 0.16 feet. The report does not pass.</p>',
  scene:{read:['rmse']},start:at('report'),view:look(.6,2.5,-.1,0,32,12.4),
  pick:{ask:'Tap the check point that you look into first.',want:'srvCp3',hint:'Which error is much larger than the others?',hints:{srvCp1:'0.05 is less than an inch. Which one stands out?',srvCp2:'The minus only means that the map is low here. How large is it?',srvCp4:'0.06 is close to the others. Which one stands out?'},list:['srvCp1','srvCp2','srvCp3','srvCp4']},
  async play(c){await c.fly(look(1.9,2,.9,0,46,6));c.tell('Point 3 was typed in wrong. You go back and measure it again.');await c.wait(2400);H.errors([.05,-.04,F.fixed,.06]);await c.fly(look(.6,2.5,-.1,0,32,12.4));c.tell('0.06 feet. Now it passes.');await c.wait(1600)},
  why:'<p>Three points agree within an inch, and one is off by <b>4 inches</b>. So the map is good and the point is suspect. The notebook shows it: two digits were swapped. You measure it again and run the report again.</p><p>You <b>never delete</b> a bad point to make the number pass. You find out why, and you write it in the report.</p>'},

 {title:'Protect the neighbors',say:'<p>Before the map goes out, you look at it with the eyes of somebody who lives there. The job is the pile, the road and the hill. Tap a frame to choose it.</p>',
  scene:{read:[]},start:at('map'),view:look(1,1.8,-.1,0,60,12.4),
  pick:{ask:'Tap the part that has to be cut out or blurred.',want:'srvZoneYard',hint:'What on this map has nothing to do with the job?',hints:{srvZonePile:'The client pays for the pile. What shows private life?',srvZoneRoad:'The road belongs to the job. What shows private life?',srvZoneHill:'The hill belongs to the job. What shows private life?'},list:['srvZoneYard','srvZonePile','srvZoneRoad','srvZoneHill']},
  async play(c){await c.fly(look(.7,1.8,-1.7,0,62,5));c.tell('People at their pool. The client does not need this.');await c.wait(2100);H.blur(true);H.zone[0].visible=false;c.tell('Now nobody can tell who was home.');await c.wait(1900)},
  why:'<p>The yard shows <b>people at home</b>. They did not agree to be on a map. You blur it or cut the map at the edge of the job. You tell neighbors before you fly, and you keep the raw photos locked away.</p><p>These are good habits from a guide that drone companies and privacy groups wrote together. State laws can ask for more, so look them up.</p>'},

 {title:'Name it and send it',say:'<p>The client opens your files a year from now. A file called <b>final2_new</b> tells nobody anything. This client’s rule for names is on the work order: <b>job, date, what it is, version</b>. Build the name.</p>',
  start:at('names'),view:look(.7,2.3,.1,0,38,12.6),
  order:{ask:'Tap the four parts in the order of the rule.',want:['srvTagJob','srvTagDate','srvTagWhat','srvTagVer'],hint:'Read the rule again. What comes next?',hints:{srvTagVer:'The version comes at the end, right before the client opens it.',srvTagWhat:'First whose job, then when. Which part is still missing?'},on:n=>{const l=['srvTagJob','srvTagDate','srvTagWhat','srvTagVer'],i=l.indexOf(n);H.name(['H5-204','H5-204_20261228','H5-204_20261228_ORTHO','H5-204_20261228_ORTHO_V1.TIF'][i])}},
  async play(c){H.name('H5-204_20261228_ORTHO_V1.TIF');H.pack.visible=true;shade();c.tell('One name that explains itself, and a list of what is inside.');await c.fly(look(.7,2,.9,0,44,11.6));await c.wait(2500)},
  why:'<p>Now files sort by job and by day, and nobody opens the wrong version. Use no spaces, because some systems trip over them.</p><p>The map is only one part of the package. The <b>error report</b>, the points, the flight report and a short readme go with it. Without them the client has a pretty picture. With them it is a survey.</p>'}
 ]});
function leftAfter(n){return 100-n*F.line-F.home}
})();
