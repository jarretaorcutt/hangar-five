/* Charts and airspace: from the paper chart to the shapes in the air above it. The models are in rig/gear/charts.js. The deeper pages, the follow-up questions and the sources are in extra/charts.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),ease=t=>t*t*(3-2*t);

Rig.lesson({
 slug:'charts',title:'Charts and airspace',watch:'Watch the chart.',
 view:look(.2,1.7,.1,0,50,9.6),
 reads:{msl:['Above sea level',()=>H.msl,0,'ft MSL',''],agl:['Above the ground',()=>H.agl,0,'ft AGL',()=>H.agl>400?'warn':'good']},
 build(c){H=c.data.H=Rig.Gear.charts();c.rig.add(H.group);H.attach(c.rig);H.scene('map')},
 done:'You can read the air above a chart.',
 end:'<p>Find the place. Read the airspace. Check where it starts. Then ask for approval if it starts at the ground.</p><p>Real jobs use the <b>current</b> chart, never an old one and never this one. Rules and frequencies change, and the chart changes with them.</p>',
 stops:[
 {title:'Meet the chart',say:'<p>This is a practice <b>sectional chart</b>. Pilots use one to see land, towers, airports and airspace. Colors carry meaning. An airport with a <b>control tower</b> is printed in blue. All others are magenta, a purple red.</p>',
  scene:{read:[]},start:at('map'),view:look(.65,1.7,.1,0,60,11.6),
  pick:{ask:'Tap the airport that has a tower and a dashed blue ring.',want:'chrDry',hint:'Look for a ring made of blue dashes.',hints:{chrRed:'It has a tower. What does its ring look like?',chrSage:'What color is this one? What does that say about a tower?',chrPin:'Is there a ring of dashes here?',chrLand:'Look for a round symbol in the middle of a ring.'},list:['chrDry','chrRed','chrSage','chrPin']},
  async play(c){c.tell('Now watch the land rise out of the paper.');for(const x of H.up)x.visible=true;await Promise.all([c.fly(look(.5,1.8,.1,-14,30,9)),c.go(2600,t=>H.rise(ease(t)))]);await c.wait(1400)},
  why:'<p>Dry Creek is blue, so it has a tower. The dashed blue ring marks <b>Class D</b> airspace. The brown tints and the thin lines show how high the land is. Darker means higher.</p>'},

 {title:'Find the job',say:'<p>A customer sends you a place: <b>39°36′ north, 118°44′ west</b>. <b>Latitude</b> tells how far north. <b>Longitude</b> tells how far west. A degree has 60 minutes. On the black lines each small tick is one minute.</p><p>North is up. West is left.</p>',
  start:at('map',{pin:true}),view:look(1.3,1.7,.2,0,62,9.2),
  place:{ask:'Drag the red pin to the job.',tool:()=>H.pin,reach:.3,tag:[0,44],spots:()=>({right:H.place(36,44),south:H.place(24,44),east:H.place(36,24),both:H.place(24,24)}),names:{south:'39°24′ N, 118°44′ W',right:'39°36′ N, 118°44′ W',east:'39°36′ N, 118°24′ W',both:'39°24′ N, 118°24′ W'},want:'right',hints:{south:'The black line across the chart is 39°30′. Is 36 more or less than 30? Which way is north?',east:'The line on the right is 118°30′. Longitude grows to the west. On which side is 44?',both:'Start at the crossing of the two black lines. Go up 6 ticks. Which way for the other 14?'}},
  async play(c){await c.fly(look(.9,1.7,-.4,0,52,5.6));c.tell('6 ticks up from 39°30′. 14 ticks left from 118°30′.');await c.wait(2800)},
  why:'<p>Latitude grows to the north, so 39°36′ is 6 ticks above the line. Longitude here grows to the <b>west</b>, so 118°44′ is 14 ticks to the left. The pin stands outside the dashed ring of Dry Creek. That will matter later.</p>'},

 {title:'Two ways to say how high',say:'<p>Charts measure from the sea: feet above <b>mean sea level</b>, or <b>MSL</b>. Drone rules measure from the land below you: feet <b>above ground level</b>, or <b>AGL</b>. The ground here is 850 feet MSL.</p>',
  scene:{read:[]},start:at('alt'),view:look(.75,3.4,0,-6,9,9.4),
  slide:{ask:'Fly the drone to 300 feet above the ground.',label:'Height MSL',min:900,max:1500,step:10,from:900,digits:0,unit:'ft',best:1150,on:v=>H.fly(v),goal:v=>v===1150?true:v<910?'':v<1150?'Look at the orange card. How many more feet up to 300?':'Look at the orange card. Are you above 300 now?'},
  async play(c){await c.fly(look(.95,4,0,-10,8,7.4));c.tell('850 + 300 = 1,150. The same drone, two numbers.');await c.wait(3000)},
  why:'<p>Ground height plus height above the ground gives height above the sea: 850 + 300 = <b>1,150 feet MSL</b>. When you compare your flight with the chart, change your AGL height to MSL first.</p>'},

 {title:'Read an obstacle',scene:{read:[]},say:'<p>The chart shows this radio tower as 4799 with (549) below it. The top number is MSL. The number in parentheses is AGL. You may fly above 400 feet AGL close to a structure: within 400 feet of it, and up to 400 feet above its top.</p>',
  start:at('tower',{climb:349}),view:look(.4,3.4,-.2,-10,8,10.2),
  slide:{ask:'Set the highest legal height for this inspection.',label:'Height AGL',min:349,max:1309,step:20,from:349,digits:0,unit:'ft',best:949,on:v=>H.climb(v),goal:v=>v===949?true:v<360?'':v<401?'That is the limit in open country. What does the tower allow?':v<545?'You are beside the tower. Where is its top?':v<945?'You are above the top. How many feet more does the rule allow?':v<=1010?'A little too high. Add 400 to the number in parentheses.':'What did you add? Use the number in parentheses, not the MSL number.'},
  async play(c){H.climb(949);H.space.visible=true;await c.fly(look(.4,3.5,-.2,-24,14,10.2));c.tell('The green space: 400 feet around, 400 feet above.');await c.wait(2800)},
  why:'<p>549 + 400 = <b>949 feet AGL</b>, as long as you stay within 400 feet of the tower. Leave that space and the 400-foot limit is back. The airspace rules still apply on top. Watch the <b>guy wires</b> too. These thin steel ropes are hard to see.</p>'},

 {title:'The big blue number',say:'<p>Black lines divide the chart into blocks. Each block has one big number, the <b>maximum elevation figure</b>. It is worked out from the highest thing in the block. Here that is a tower on the peak: 7,349 feet MSL.</p><p>For a tower like this, the chart maker adds 100 feet for error, then rounds up to the next hundred.</p>',
  start:at('map',{rise:1,level:9500}),view:look(3.3,2.2,-.5,-22,15,6.6),
  slide:{ask:'Set the level of this block.',label:'Level MSL',min:6000,max:9500,step:100,from:9500,digits:0,unit:'ft',best:7500,on:v=>H.level(v),goal:v=>v===7500?true:v>=9400?'':v<7300?'The tower sticks out through the level. Can that be right?':v===7300?'The tower is 7,349 feet. Is it below this level?':v===7400?'Add the 100 feet for error first. What do you get?':'Higher than needed. Work it out: 7,349 plus 100, then round up.'},
  async play(c){await c.fly(look(3.6,2.2,-.6,-30,24,5.4));c.tell('7,349 + 100 = 7,449. Rounded up: 7,500. The chart prints a big 7 and a small 5.');await c.wait(3200)},
  why:'<p>The chart leaves off the last two zeros, so 7,500 becomes <b>7</b> and a small <b>5</b>. Land and known obstacles in the block stay under it. It is MSL. It is a warning for crewed aircraft, not a height that a drone may fly.</p>'},

 {title:'Read an airport',say:'<p>Every airport has a short block of data beside it. When the tower is closed, or where there is none, pilots talk to each other on one shared frequency, the <b>common traffic advisory frequency</b>, or <b>CTAF</b>. A drone pilot can listen to hear who is coming.</p>',
  start:at('data'),view:look(.55,3.1,-.4,0,5,9.4),
  pick:{ask:'Tap the CTAF.',want:'chrCtaf',hint:'It is a radio frequency. Which mark could point to it?',hints:{chrCt:'CT means control tower. Who talks there?',chrC:'This mark points at the frequency. Where does that stand?',chrStar:'The star says that the tower is open part of the day. What do pilots use when it is closed?',chrElev:'A frequency has a decimal point. What could 4210 feet be?',chrLong:'This is a length in hundreds of feet. What has a decimal point?',chrLight:'L is for lights. What has a decimal point?',chrName:'That is the name.',chrBoard:'Tap one of the pieces on the board.'},list:['chrCt','chrStar','chrCtaf','chrElev','chrLight','chrLong']},
  async play(c){for(const [x,y,t] of [[1.35+1.4,3.45,'123.05 stands in front of the circled C.'],[1.35-.9,2.75,'4210: the field is 4,210 feet above the sea.'],[1.35+.9,2.75,'L: lights from sunset to sunrise. 72: the longest runway is about 7,200 feet.']]){await c.fly(look(x,y,-.3,0,5,4.6));c.tell(t);await c.wait(2700)}await c.fly(look(.55,3.1,-.4,0,5,9.4))},
  why:'<p>The <b>circled C</b> follows the CTAF, 123.05. The tower uses 120.4. The star says that the tower is open only part of the day. Listening helps you. It does not replace approval for the airspace.</p>'},

 {title:'Build Class D',say:'<p>Back to Dry Creek. The dashed ring shows where Class D is. The number in the dashed box shows how high it goes: <b>67</b>. The chart leaves off the last two zeros. The height is MSL.</p>',
  start(c){H.scene('map',{rise:1,vol:['chrVolD']});c.data.top=4210;H.grow('chrVolD',.02)},view:look(1.9,2.0,-1.0,-16,24,5.4),
  slide:{ask:'Raise the airspace to its ceiling.',label:'Ceiling MSL',min:4300,max:8000,step:100,from:4300,digits:0,unit:'ft',best:6700,on:v=>H.grow('chrVolD',(v-4000)/2700),goal:v=>v===6700?true:v<4400?'':v<6700?'Read the number in the dashed box. Add two zeros. Are you there yet?':'Past the ceiling. What does the box say?'},
  async play(c){await c.fly(look(2.2,2.1,-1.1,-40,16,4.8));c.tell('From the ground up to 6,700 feet. A can of air around the airport.');await c.wait(3000)},
  why:'<p>67 means <b>6,700 feet MSL</b>. The field is at 4,210 feet, so the ceiling is about 2,500 feet above it. Class D starts at the <b>ground</b>. Every drone flight inside the ring needs approval first, even at 50 feet.</p>'},

 {title:'Class C has a shelf',say:'<p>This is Red Butte, cut in half. Its Class C has two parts. The inner ring reads 83 over <b>SFC</b>: from the surface to 8,300 feet. The outer ring reads 83 over 56: it starts at 5,600 feet MSL. The ground is at 4,300.</p>',
  start:at('cakeC',{carry:true}),view:look(.55,2.6,-.3,0,13,8.6),
  place:{ask:'Drag the drone to where it needs no approval.',tool:()=>H.carry,reach:.42,tag:[0,46],spots:()=>H.cSpots,names:{core:'Inner ring, 300 feet above the ground',under:'Outer ring, 300 feet above the ground',shelf:'Outer ring, at 7,100 feet MSL'},want:'under',hints:{core:'Read the lower number of the inner ring. Where does it start?',shelf:'7,100 is between 5,600 and 8,300. Are you inside the pink part?'}},
  async play(c){await c.fly(look(1.05,2.55,-.4,-12,6,7.6));c.tell('4,300 + 300 = 4,600 feet. The shelf starts at 5,600, far above the drone.');await c.wait(3200)},
  why:'<p>At 300 feet AGL you are at 4,600 feet MSL. The shelf starts at 5,600, so you are <b>under</b> it, in uncontrolled air. In the inner ring the same height needs approval, because SFC means the airspace starts at the ground.</p>'},

 {title:'Class B, the big one',say:'<p>Class B surrounds the busiest airports. It looks like a cake turned upside down: narrow at the ground, wide on top. The chart draws it with solid blue lines. Each layer has its own top number and floor number.</p>',
  start:at('cakeB'),view:look(.5,2.7,-.4,0,13,8.8),
  order:{ask:'Tap the layers from the lowest floor to the highest.',want:['chrB1','chrB2','chrB3'],hint:'Read the number under the line on each layer.',hints:{chrB3:'This one starts at 6,000 feet. Is there a lower floor?',chrB2:'This one starts at 4,000 feet. What does SFC mean?'}},
  async play(c){for(const x of H.tier)x.visible=false;for(const [i,t] of [[0,'SFC: from the ground to 10,000 feet.'],[1,'40: from 4,000 feet up.'],[2,'60: from 6,000 feet up.']]){H.tier[i].visible=true;c.rig.shade();c.tell(t);await c.wait(1900)}await c.fly(look(.6,2.5,-.4,-24,9,8.2));await c.wait(700)},
  why:'<p>SFC, then 4,000, then 6,000 feet MSL. All three layers here end at 10,000. A drone that stays low meets only the middle one. There it needs approval at <b>any</b> height.</p>'},

 {title:'Class E at the ground',say:'<p>Most <b>Class E</b> starts high up. But at some airports without a tower it starts at the ground, to protect aircraft that land in bad weather. A <b>dashed magenta</b> ring marks it.</p>',
  start:at('map',{rise:1}),view:look(1.35,1.75,.5,0,46,7.4),
  pick:{ask:'Tap the airport where Class E starts at the ground.',want:'chrSage',hint:'Soft magenta shading is not the same as magenta dashes.',hints:{chrPin:'That band is soft. Are there dashes?',chrDry:'Those dashes are blue. Which class is that?',chrRed:'Those rings are solid. Which class is that?',chrLand:'Tap the round symbol of an airport.'},list:['chrSage','chrPin','chrDry','chrRed']},
  async play(c){H.vol.chrVolE.visible=true;await Promise.all([c.fly(look(3.6,2.1,1.1,-22,20,5.8)),c.go(1800,t=>H.grow('chrVolE',ease(t)))]);c.tell('Magenta dashes: controlled air right down to the ground.');await c.wait(2800)},
  why:'<p>Sage Valley has no tower, and you still need approval inside its dashed ring. Part 107 asks for it in Class B, C and D and in the <b>surface area of Class E at an airport</b>. Here Class E goes on up, beyond the top of this model.</p>'},

 {title:'Where Class G ends',say:'<p>This is Pinyon, cut in half. <b>Class G</b> is uncontrolled air. It lies near the ground, and Class E lies on top of it. Inside the soft magenta band Class E starts at <b>700 feet</b> above the ground. Outside it starts at 1,200 feet.</p>',
  start:at('ringE'),view:look(.6,2.9,-.3,0,11,8.6),
  slide:{ask:'Set the floor of Class E inside the band.',label:'Height AGL',min:200,max:1500,step:50,from:200,digits:0,unit:'ft',best:700,on:v=>H.floor(v),goal:v=>v===700?true:v<250?'':v===400?'That is the usual drone limit. Where does Class E start?':v<700?'Class G goes higher than that. Read the number for inside the band.':v===1200?'That is the floor outside the band. What is it inside?':'Too high. Read the number for inside the band.'},
  async play(c){for(const x of [...H.e,H.tagE,H.g,H.tagG,H.dLow])x.visible=true;c.rig.shade();await c.fly(look(.6,2.7,-.3,-16,9,8.4));c.tell('The drone at 400 feet stays in Class G, with 300 feet to spare.');await c.wait(3000)},
  why:'<p>At or below 400 feet you stay in Class G here, so you need <b>no approval</b>. You still give way to every aircraft. Planes that land at Pinyon come down through your height, so keep out of their path.</p>'},

 {title:'Keep out, or keep watch',say:'<p><b>Special use airspace</b> has a border like a comb. On this chart R-9999 is a <b>restricted area</b>. Things like artillery fire can happen there. COYOTE MOA is a <b>military operations area</b>, where military pilots train.</p>',
  start:at('map',{rise:1,vol:['chrVolR','chrVolM']}),view:look(2.9,2.1,-1.2,-8,30,7.6),
  ask:{q:'A customer has a job inside R-9999. What do you need?',a:['Nothing, if you stay below 400 feet','Permission from the agency that uses or controls the area','A radio call on the CTAF, then you can go'],c:1,why:['R-9999 starts at the ground here. Does 400 feet keep you out of it?','','The CTAF is for pilots near an airport. Who decides about this area?']},
  async play(c){await c.fly(look(4.1,2.2,-1.6,-20,20,5.2));c.tell('R-9999: from the ground up. No entry without permission.');await c.wait(2400);await c.fly(look(-1.2,2.2,-1.7,10,18,5.4));c.tell('The MOA starts high above the ground on this chart. Its real limits stand in the chart legend.');await c.wait(2600);await c.fly(look(4.1,2.2,-1.6,-20,20,5.6))},
  why:'<p>Part 107 keeps drones out of <b>prohibited</b> and <b>restricted</b> areas unless the using or controlling agency gives permission. You may fly in a MOA without that, but fast, low aircraft may be there. Read its limits and hours in the chart legend.</p>'},

 {title:'Ask with LAANC',say:'<p>For approval near many airports you use <b>LAANC</b>, an FAA system in phone and web apps. The FAA lays a grid over the airspace. Each number is a height in feet above the ground. Your roof stands in a square marked <b>200</b>.</p>',
  start:at('grid',{cells:true}),view:look(.95,2.1,-.1,0,40,9),
  slide:{ask:'Ask for the most that this square allows.',label:'Height AGL',min:0,max:400,step:10,from:0,digits:0,unit:'ft',best:200,on:v=>H.request(v,v>200?{t:'ABOVE THE GRID',s:'A person has to review this',c:'#c0642a'}:v?{t:'INSIDE THE GRID',s:'Ready to send',c:'#2f6f8f'}:{}),goal:v=>v===200?true:v<10?'':v<200?'The square allows more. What number is on it?':'The white plate is above the block of your square. What number is on that square?'},
  async play(c){H.request(200,{t:'APPROVED',s:'Practice only. Up to 200 ft',c:'#2e8b57'});await c.fly(look(1.9,2.2,.4,-14,24,6.8));c.tell('200 feet: at the top of the block, not above it.');await c.wait(2800)},
  why:'<p>The number is the most that can be approved there <b>without a closer review</b>. A higher request goes to a person and takes longer. A square with 0 never gets an instant yes. The number alone is no approval. <b>Wait for the answer</b> before you fly.</p>'},

 {title:'Three jobs, one call',say:'<p>Three customers want pictures this week. You will fly at <b>300 feet above the ground</b> at each place. The ground is near 4,200 feet MSL everywhere. Red Butte reads 83 over 56 in its outer ring.</p>',
  start:at('map',{jobs:true}),view:look(.75,1.75,.55,0,33,7.6),
  pick:{ask:'Tap the job that needs airspace approval.',want:'jobB',hint:'Which one stands in airspace that starts at the ground?',hints:{jobA:'It stands between the two rings. Where does that part start?',jobC:'The band there is soft. Where does Class E start inside it?',chrSage:'You are close. Tap the red marker.',chrLand:'Tap one of the three red markers.'},list:['jobA','jobB','jobC']},
  async play(c){for(const x of H.up)x.visible=true;for(const n of ['chrVolC','chrVolE','chrVolD'])H.vol[n].visible=true;await Promise.all([c.fly(look(.7,1.95,.6,-10,24,8)),c.go(2200,t=>{const q=ease(t);H.rise(q);for(const n of ['chrVolC','chrVolE','chrVolD'])H.grow(n,q)})]);c.tell('A is under the shelf. C is under Class E. B stands inside it.');await c.wait(3000);await c.fly(look(3.3,2.0,1.1,-18,20,6))},
  why:'<p><b>B</b> stands inside the magenta dashes, where Class E starts at the ground. A is under the shelf of Class C, at 4,500 feet with the shelf at 5,600. C is in Class G, under the 700-foot floor.</p><p>For all three jobs you still check <b>notices and flight restrictions</b> before each flight. A chart cannot show what changed this morning.</p>'}
 ]});
})();
