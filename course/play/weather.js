/* Weather and thin air: read the report, find the limits in the sky, and see what thin air, ice and storms do. The models are in rig/gear/weather.js. The deeper pages, the follow-up questions and the sources are in extra/weather.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),ease=t=>t*t*(3-2*t);

Rig.lesson({
 slug:'weather',title:'Weather and thin air',watch:'Watch the sky.',
 view:look(.3,2.9,-.4,0,8,9),
 reads:{agl:['Above the ground',()=>H.agl,0,'ft AGL',()=>H.agl>300?'warn':'good'],away:['Beside the cloud',()=>H.away,0,'ft',()=>H.away<2000?'warn':'good'],spread:['Air minus dew point',()=>H.spread,0,'°C',()=>H.spread<=2?'warn':'good'],da:['Density altitude',()=>H.da,0,'ft','']},
 build(c){H=c.data.H=Rig.Gear.weather();c.rig.add(H.group);H.attach(c.rig);H.scene('metar')},
 done:'You can read the sky before you fly in it.',
 end:'<p>Read the report. Read the forecast. Then look up. All three must say yes.</p><p>Weather changes while you work. Look again before each flight, and land when the sky stops matching the report.</p>',
 stops:[
 {title:'Read the report',say:'<p>A <b>METAR</b> is a weather report from an airport. It is written in short groups, always in the same order. The time ends in <b>Z</b>, which means world time, not your local time. <b>SM</b> means statute miles, the miles on a road sign.</p>',
  scene:{read:[]},start:at('metar'),view:look(1.35,3.1,-.6,0,6,8.8),
  pick:{ask:'Tap the group that tells how far you can see.',want:'wxrVis',hint:'You look for a distance. Which two letters stand for miles?',hints:{wxrStation:'That is the name of the airport.',wxrTime:'That is day 28 at 19:55 world time.',wxrWind:'KT means knots, a speed. What unit does a distance have?',wxrSky:'That group is about clouds.',wxrTemp:'Those are two temperatures.',wxrAlt:'That is air pressure.',wxrBoard:'Tap one of the pieces on the board.',wxrType:'That is the kind of report.'},list:['wxrStation','wxrTime','wxrWind','wxrVis','wxrSky','wxrTemp','wxrAlt']},
  async play(c){await c.fly(look(1.35,3,-.6,0,5,8.6));for(const [n,t] of [['wxrWind','Wind: from 240 degrees at 12 knots, gusts to 22.'],['wxrVis','Visibility: 10 statute miles.'],['wxrSky','Sky: broken clouds at 1,200 feet above the ground.'],['wxrTemp','Air 14 °C, dew point 9 °C.']]){c.rig.mark('good',[n]);c.tell(t);await c.wait(1900)}c.rig.mark('good',['wxrVis']);c.tell('10 miles. Part 107 asks for at least 3.')},
  why:'<p><b>10SM</b> is ten statute miles of <b>visibility</b>. For a drone under Part 107 you need at least <b>3 statute miles</b>, seen from the control station. That is the place where you stand with the controls.</p>'},

 {title:'Where the wind comes from',say:'<p>The report says <b>24012G22KT</b>. The first three digits are a direction, in degrees from true north. The wind comes <b>from</b> there. A <b>knot</b>, or KT, is a little faster than one mile an hour.</p><p>North is away from you.</p>',
  scene:{read:[]},start:at('sock'),view:look(1.2,2.2,-.1,0,42,8.2),
  turn:{ask:'Turn the blue arrow to where this wind comes from.',part:'wxrArrow',label:'From',axis:'y',back:true,turns:1,min:0,max:360,step:10,from:0,digits:0,unit:'°',best:240,on:v=>H.wind(v),goal:v=>v===240?true:v<10?'':v===60?'The wind would come from the northeast. Is 240 where it goes, or where it comes from?':v<240?'Follow the numbers around the rose. Have you reached 240?':'You went past it. Which mark says 240?'},
  async play(c){H.vane.rotation.y=-240*Math.PI/180;H.wind(240);await c.fly(look(1.2,2.5,-.1,-20,30,7.8));const a=H.sock.rotation.y;await c.go(3200,t=>{H.sock.rotation.y=a+Math.sin(t*16)*.12*(1-t)});c.tell('The open end faces the wind. The tail points away from it.');await c.wait(2200)},
  why:'<p>Wind from <b>240</b> comes from the southwest and blows to the northeast. 12 is the steady speed in knots. <b>G22</b> means gusts to 22. A <b>gust</b> is a short, strong push of wind.</p><p>Compare the gust, not the steady wind, with the limit in the drone maker’s manual.</p>'},

 {title:'How much cloud',say:'<p>The report splits the sky into eight parts and counts how many hold cloud. Three letters give the amount: <b>FEW</b>, <b>SCT</b> for scattered, <b>BKN</b> for broken, and <b>OVC</b> for overcast.</p>',
  scene:{read:[]},start:at('cover'),view:look(1.15,1.8,.1,0,48,8.2),
  order:{ask:'Tap them from the least cloud to the most.',want:['wxrFew','wxrSct','wxrBkn','wxrOvc'],hint:'Count the blue squares you can still see.',hints:{wxrOvc:'No blue is left here. Which one has more blue?',wxrBkn:'More than half is covered here. Which one has less?'}},
  async play(c){H.eighths.visible=true;c.rig.shade();c.tell('FEW: up to 2 eighths. SCT: 3 to 4. BKN: 5 to 7. OVC: all 8.');await c.fly(look(1.15,1.8,.1,-10,42,8));await c.wait(3200)},
  why:'<p>The number behind the letters is the height, in hundreds of feet above the ground. <b>BKN012</b> is broken cloud at 1,200 feet.</p><p>BKN and OVC matter most. They cover more than half of the sky.</p>'},

 {title:'Find the ceiling',say:'<p>There are three layers over this field. The <b>ceiling</b> is the lowest layer that is <b>broken</b> or <b>overcast</b>. FEW and SCT do not make a ceiling.</p>',
  scene:{read:[]},start:at('layers'),view:look(1.35,2.9,-.2,0,7,8.7),
  slide:{ask:'Set the yellow level at the ceiling.',label:'Height AGL',min:200,max:3000,step:100,from:200,digits:0,unit:'ft',best:1500,on:v=>H.mark(v),goal:v=>v===1500?true:v<300?'':v===800?'That is the lowest cloud. Is FEW a ceiling?':v===2600?'That layer is a ceiling too. Is there a lower one?':v<1500?'Read BKN015. What do you get when you add two zeros?':'Too high. Which layer is the lowest BKN or OVC?'},
  async play(c){H.mark(1500);await c.fly(look(1.35,2.9,-.2,-10,5,8.5));c.rig.mark('good',['wxrL2']);c.tell('BKN015: broken at 1,500 feet. That is the ceiling.');await c.wait(3000)},
  why:'<p>The ceiling is <b>1,500 feet</b> above the ground. The few clouds at 800 feet are no ceiling. But they are still clouds, and you must stay away from each one.</p>'},

 {title:'Stay under the clouds',say:'<p>Low, broken clouds hang at <b>800 feet</b> above this job site. Part 107 says: stay at least <b>500 feet below</b> a cloud. An airplane can come down out of it, and its pilot needs time to see you.</p>',
  scene:{read:['agl']},start:at('under'),view:look(1.15,2.9,-.2,0,6,8.2),
  slide:{ask:'Set the highest height you may fly here.',label:'Height AGL',min:20,max:420,step:10,from:20,digits:0,unit:'ft',best:300,on:v=>H.up(v),goal:v=>v===300?true:v<60?'':v<300?'You may go higher. How far is it to the cloud?':'You are too close to the cloud. How many feet are left of the 800 when you keep 500?'},
  async play(c){H.gap.visible=true;H.up(300);await c.fly(look(1.15,2.9,-.2,-12,4,8));c.tell('Cloud at 800. Minus 500. That leaves 300 feet.');await c.wait(3000)},
  why:'<p>800 − 500 = <b>300 feet</b>. Today the clouds set your limit, not the 400-foot rule. To use all 400 feet, you need clouds at 900 feet or higher.</p>'},

 {title:'Stay beside the clouds',say:'<p>Not every cloud is above you. On a hill or a tall structure, a cloud can stand <b>beside</b> the drone. Then the limit is wider: <b>2,000 feet</b> to the side.</p>',
  scene:{read:['away']},start:at('beside',{side:300}),view:look(1.4,2.6,-.2,0,9,10),
  slide:{ask:'Move the drone back until the distance is legal, and no farther.',label:'Distance',min:300,max:3000,step:100,from:300,digits:0,unit:'ft',best:2000,on:v=>H.side(v),goal:v=>v===2000?true:v<400?'':v===500?'500 feet is the distance below a cloud. What is it to the side?':v<2000?'Still too close. Read the ruler on the ground.':'This is legal, but farther than you need. Where is 2,000?'},
  async play(c){H.side(2000);await c.fly(look(1.4,2.6,-.2,-8,14,10));c.tell('2,000 feet to the side. Aircraft cross that gap in seconds.');await c.wait(3000)},
  why:'<p><b>2,000 feet to the side, 500 feet below.</b> A cloud hides aircraft. The side distance is wider because most aircraft fly level and fast.</p>'},

 {title:'Go or no go',say:'<p>Three days, three reports. Each day you want to fly at <b>350 feet</b> above the ground. The posts in the pictures show how far you can see. <b>HZ</b> means haze, dry dust in the air.</p>',
  scene:{read:[]},start:at('cards'),view:look(1.3,2.9,-.4,0,5,8.6),
  pick:{ask:'Tap the only day that is legal.',want:'wxrRepB',hint:'Check two things: 3 miles of visibility, and 500 feet between you and the clouds.',hints:{wxrRepA:'The clouds are high here. How far can you see?',wxrRepC:'You can see far here. How much room is left between 350 and the clouds?'},list:['wxrRepA','wxrRepB','wxrRepC']},
  async play(c){c.rig.mark('bad',['wxrRepA']);c.tell('Report A: 2 miles. The rule asks for 3.');await c.wait(2400);c.rig.mark('bad',['wxrRepC']);c.tell('Report C: overcast at 600. 600 − 500 = 100 feet at most.');await c.wait(2600);c.rig.mark('bad',[]);c.rig.mark('good',['wxrRepB']);await c.fly(look(1.3,2.9,-.4,0,4,8.1));c.tell('Report B: 6 miles, and 900 − 350 = 550 feet of room.');await c.wait(2400)},
  why:'<p>Report B passes both checks: <b>6 miles</b>, and <b>550 feet</b> between you and the broken clouds. A good number in one group does not repair a bad one in another.</p>'},

 {title:'Read a forecast',say:'<p>A <b>TAF</b> is a forecast for an airport. The main line comes first. <b>FM</b> starts a new forecast from that time on. <b>TEMPO</b> is a change that comes and goes. <b>TS</b> means thunderstorm and <b>RA</b> means rain.</p>',
  scene:{read:[]},start:at('taf'),view:look(1.35,3.2,-.6,0,6,9.1),
  pick:{ask:'Your job starts on day 28 at 21:00 Z. Tap the line that can stop it.',want:'wxrTafTempo',hint:'Four digits give a day and an hour: 2820 is day 28, 20:00 Z.',hints:{wxrTafHead:'This line says when the forecast is valid. Where is the bad weather?',wxrTafNow:'8 knots and 6 miles are fine. Does another line cover 21:00?',wxrTafFm:'This one starts on day 29 at 02:00. Is that before or after your job?',wxrTafBoard:'Tap one of the lines on the board.'},list:['wxrTafHead','wxrTafNow','wxrTafTempo','wxrTafFm']},
  async play(c){await c.fly(look(1.35,3.1,-.6,0,5,8.9));c.rig.mark('good',['wxrTafTempo']);for(const t of ['2820/2823: between 20:00 and 23:00 Z on day 28.','Gusts to 35 knots, 2 miles, thunderstorm with rain.','CB means cumulonimbus, the thunderstorm cloud.']){c.tell(t);await c.wait(2300)}},
  why:'<p>21:00 lies between 20:00 and 23:00. In those hours a <b>thunderstorm</b> can come over, with gusts to 35 knots and 2 miles of visibility. Move the job to the morning, or to after the <b>FM290200</b> line, when it clears.</p>'},

 {title:'Wind meets a building',say:'<p>You inspect a tall building. The wind comes from the left. Where the air hits a wall or passes a corner, it breaks up into <b>eddies</b>: small whirls that push up, down and sideways.</p>',
  scene:{read:[]},start:at('house',{carry:true}),view:look(1.1,2.95,-.1,0,8,8.6),
  place:{ask:'Drag the drone to the smoothest air.',tool:()=>H.carry,reach:.42,tag:[0,46],spots:()=>H.hSpots,names:{wind:'In front of the wall, on the wind side',lee:'Behind the building',edge:'Close above the roof edge'},want:'wind',hints:{lee:'The wind has passed the building here. What did the walls do to it?',edge:'The air shoots over the edge here. Is it smooth?'}},
  async play(c){H.flow.visible=true;c.rig.shade();await c.fly(look(1.1,3,-.1,-14,8,8.4));c.tell('Blue air is smooth. Red air is broken up by the building.');const y=H.carry.position.y;await c.go(3600,t=>{H.carry.position.y=y+Math.sin(t*9)*.015})},
  why:'<p>On the <b>wind side</b> the air is smoother. Behind the building it tumbles, and it can push a drone down or into the wall. The harder the wind blows, the rougher it gets.</p><p>Smooth is not safe by itself. On the wind side the wind pushes you <b>toward</b> the wall, so keep your distance.</p>'},

 {title:'Two kinds of air',say:'<p>Air that likes to stay where it is, is <b>stable</b>. Air that keeps on rising once it starts is <b>unstable</b>. Look at the clouds and at the smoke from the chimneys.</p>',
  scene:{read:[]},start:at('air'),view:look(1.15,2.9,-.2,0,7,8.9),
  pick:{ask:'Tap the air that will shake your drone.',want:'wxrUnstable',hint:'Which smoke goes up and down on its way?',hints:{wxrStable:'The smoke lies flat here. What does that say about up and down?',wxrCalm:'Look at the smoke beside this drone. Is it moving up and down?',wxrBumpy:'You are close. Tap the ground or the cloud of this air.'},list:['wxrStable','wxrUnstable']},
  async play(c){H.lift.visible=true;c.rig.shade();c.tell('Warm ground sends bubbles of air up. Other air sinks beside them.');const [a,b]=H.ride;await c.go(5200,t=>{const k=t*Math.PI*2;b.position.y=1.15+Math.sin(k*3)*.2+Math.sin(k*7)*.06;b.rotation.z=Math.sin(k*5)*.2;a.position.y=1.15+Math.sin(k)*.01});b.rotation.z=0;c.tell('Air A is smooth. But haze and low cloud stay in it.');await c.wait(2200)},
  why:'<p><b>Unstable air</b> moves up and down. It grows tall clouds, and a flight in it is bumpy. Bare ground, rock and pavement heat up fastest, so expect the bumps there on a sunny afternoon.</p><p><b>Stable air</b> is smooth. But haze stays in it, so check the visibility.</p>'},

 {title:'Before the fog',say:'<p>The <b>dew point</b> is the temperature at which the water in the air turns into drops. It is night in this valley. The sky is clear and there is almost no wind. The air cools and the dew point stays at <b>9 °C</b>.</p>',
  scene:{read:['spread']},start:at('fog'),view:look(1.15,2.4,-.3,0,14,8),
  slide:{ask:'Cool the air until the valley fills with fog.',label:'Air temperature',min:9,max:18,step:1,from:18,digits:0,unit:'°C',best:9,on:v=>H.cool(v),goal:v=>v===9?true:v>=17?'':v>11?'Still clear. What temperature does the air have to reach?':'Thin mist. How far is it to the dew point now?'},
  async play(c){H.cool(9);await c.fly(look(1.15,2.2,-.3,-10,9,7.8));c.tell('Air 9, dew point 9. The houses are gone.');await c.wait(3000)},
  why:'<p>Air and dew point met, and <b>fog</b> formed. Fog is a cloud on the ground.</p><p>In the report, subtract the two numbers. <b>14/09</b> leaves 5. When the difference gets down to about <b>2 °C</b> and the evening is clear and calm, plan for fog.</p>'},

 {title:'Thin air',say:'<p>A propeller makes push by throwing air down. High places and hot days have <b>thin air</b>. <b>Density altitude</b> says how thin: it is the height at which your drone would feel the same air on a standard day.</p><p>Your field is at <b>4,000 feet</b>. It is <b>100 °F</b>.</p>',
  scene:{read:['da']},start:at('thin'),view:look(1.85,3,-.2,0,8,8.3),
  slide:{ask:'Read the table and set the density altitude.',label:'Density altitude',min:4000,max:10000,step:250,from:4000,digits:0,unit:'ft',best:7500,on:v=>H.thin(v),goal:v=>v===7500?true:v<4250?'':v===7000?'Close. Is that the column for 90 degrees or for 100?':v===8000?'Close. Is that the column for 100 degrees or for 110?':v<7500?'Go down to the row for 4,000 feet. Then go right to 100°.':'That is too high. Which row and which column do you need?'},
  async play(c){const p=H.prop;await Promise.all([c.fly(look(1.8,2.9,-.1,-6,6,8.1)),c.go(3400,t=>{p.rotation.y=.35+t*26;H.thin(7500)})]);H.thin(7500);c.tell('The same propeller, with about 80 percent of the air it has at sea level.');await c.wait(2800)},
  why:'<p>The table gives <b>7,500 feet</b>. The field is at 4,000, but the drone works as if it were 3,500 feet higher.</p><p>With less air in each turn, the propellers must spin faster to hold the same weight. That takes more power, so the battery is empty sooner and less power is left for a gust. Carry less, or fly in the cool morning.</p>'},

 {title:'Ice on the blades',say:'<p>Ice needs two things at the same time: <b>water you can see</b>, such as cloud, rain or fog, and a temperature at <b>32 °F (0 °C)</b> or colder. Compare these three places.</p>',
  scene:{read:[]},start:at('ice'),view:look(1.2,2.6,-.1,0,12,8.4),
  pick:{ask:'Tap the place where the propellers collect ice.',want:'wxrCold',hint:'You need both: visible water and freezing cold.',hints:{wxrDry:'It is cold enough. Where is the water?',wxrWarm:'There is plenty of water. Is it cold enough?'},list:['wxrDry','wxrCold','wxrWarm']},
  async play(c){H.ice.visible=true;c.rig.shade();await c.fly(look(1.2,2.55,-.1,-14,20,4.6));c.tell('Rough ice grows on the front edge of each blade.');await c.wait(3200)},
  why:'<p>Ice spoils the shape of the blade. Lift goes down and drag goes up, long before the ice looks thick. You may not fly in a cloud, but <b>freezing fog</b> and <b>freezing rain</b> bring the same ice down to you.</p><p>If you see ice, land. Then ground the drone until it is clean and dry.</p>'},

 {title:'The life of a storm',say:'<p>A thunderstorm lives through three stages. First warm air rises and builds the cloud. This rising air is an <b>updraft</b>. Then rain falls and drags cold air down, a <b>downdraft</b>. At the end only sinking air is left.</p>',
  scene:{read:[]},start:at('storm'),view:look(1.15,3.2,-.3,0,5,9.8),
  order:{ask:'Tap the storms in the order of their lives.',want:['wxrDeveloping','wxrMature','wxrFading'],hint:'It grows first. When does the rain start? What is left at the end?',hints:{wxrFading:'This one has a thin base and light rain. Is that a start or an end?',wxrMature:'Rain falls out of this one. What comes before the rain?'}},
  async play(c){H.drafts.visible=true;H.names.visible=true;H.dStorm.visible=true;c.rig.shade();c.tell('Orange air goes up. Blue air comes down.');await c.wait(2600);await c.fly(look(1.2,2.8,-.1,-8,8,9.2));H.gust.visible=true;const d=H.dStorm,x=d.position.x,y=d.position.y;c.tell('The cold air hits the ground and rushes out. This is the gust front.');await c.go(3200,t=>{H.gust.scale.setScalar(.2+.8*ease(t));const k=Math.max(0,t-.45)/.55;d.position.set(x-k*.5,y-k*.35,.9);d.rotation.z=k*.7});await c.wait(1600)},
  why:'<p>The middle stage is the most dangerous: up and down drafts side by side, heavy rain, lightning and hail. The <b>gust front</b> can run up to <b>15 miles</b> ahead of the rain.</p><p>So do not wait for the first drop. When you see a storm grow or hear thunder, land, pack up and go inside.</p>'}
 ]});
})();
