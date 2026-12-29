/* The turbine engine, from the first breath of air to the borescope and the wash. The models are in rig/gear/turbine.js. The deeper pages, the follow-up questions and the sources are in extra/turbine.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const F=Rig.Turbine.FACTS,at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),WHOLE=look(.45,2.75,0,0,6,14.6),PANEL=look(2.45,2.5,3,8,8,8.8),SCOPE=look(2.25,3.75,.4,0,4,10.6);
/** Turns the spools for a while: milliseconds, fan speed, core speed. */
const run=(c,ms,a,b,on)=>{let last=0;return c.go(ms,t=>{const d=(t-last)*ms/1000;last=t;H.spin(d,a,b);on&&on(t)})};
Rig.lesson({
 slug:'turbine',title:'Turbine engine and borescope',watch:'Watch the engine.',
 view:WHOLE,
 reads:{p:['Pressure',()=>H.P,0,'psi',()=>''],t:['Temperature',()=>H.Tf,0,'°F',()=>H.Tf>1500?'high':''],by:['Around the core',()=>H.by,0,'lb/s',()=>''],br:['Bypass ratio',()=>H.br,1,'to 1',()=>H.br===F.ratio?'good':''],sec:['Since fuel on',()=>H.sec||0,1,'s',()=>''],egt:['EGT',()=>H.q.egt||59,0,'°F',()=>H.q.egt>=F.limit?'bad':H.q.egt>1400?'warn':''],min:['At idle',()=>H.min||0,0,'min',()=>H.min>=F.cool?'good':''],ang:['Core turned',()=>H.ang||0,0,'°',()=>'']},
 build(c){H=c.data.H=Rig.Gear.turbine();c.rig.add(H.group);H.attach(c.rig);H.scene('engine')},
 done:'You looked inside and made the call.',
 end:'<p>Air goes in, gets squeezed, gets hot, and turns the wheels that squeeze the next air. Heat and dirt work on the metal the whole time.</p><p>Your eyes on the screen during a start, and the camera inside after it, find trouble while it is still small.</p>',
 stops:[
 {title:'Follow the air',say:'<p>This <b>turbofan</b> has a window cut in its side. A big fan in front moves the air. Part of that air goes through the middle, called the <b>core</b>. There it is squeezed, heated and used.</p>',
  scene:{read:[]},start:at('engine'),view:WHOLE,
  order:{ask:'Tap the four parts in the order the core air meets them.',want:['fan','compressor','burner','hpTurbine'],hint:'The air comes in from the left. What does it meet next?',hints:{burner:'Fuel burns better in squeezed air. Which part squeezes it?',hpTurbine:'The turbine lives from hot gas. Where does the heat come from?',compressor:'Something bigger stands in front of it.'}},
  async play(c){H.flow.visible=true;H.fire.visible=true;c.tell('Blue is cool. Purple is squeezed. Orange is hot.');await run(c,4200,2.2,3)},
  why:'<p>Fan, compressor, burner, turbine. All four work at the same time. The first <b>turbine</b> is a windmill in hot gas, and it turns the compressor. The rear turbines turn the fan.</p>'},

 {title:'Where the squeeze ends',say:'<p>Each row of compressor blades adds a little pressure. This red probe rides along the core. The bars show pressure and temperature at that place. The numbers belong to this training engine.</p>',
  scene:{read:['p','t']},start:at('engine',{probe:true,s:0}),view:look(.6,3.2,0,0,6,11.4),
  slide:{ask:'Find the place with the highest pressure.',label:'Along the core',min:0,max:100,step:2,from:0,digits:0,unit:'%',best:40,on:v=>H.probeTo(v),goal:v=>v>=38&&v<=44?true:v<2?'':v<38?'The next row adds more. Keep going.':v<=62?'The pressure has started to fall a little. Where was it highest?':'The turbine is taking pressure away here. Go back toward the front.'},
  async play(c){H.probeTo(40);c.tell('Behind the last compressor row. Then the fire: hotter, but not more pressure.');await c.wait(1500);await c.go(2400,t=>H.probeTo(40+22*t));await c.wait(1500);c.tell('The turbine uses both up.');await c.go(2300,t=>H.probeTo(62+38*t));await c.go(1200,t=>H.probeTo(100-60*t))},
  why:'<p>The pressure is highest <b>at the end of the compressor</b>. Mechanics call that place station 3. In the burner the temperature jumps, but the pressure stays nearly the same. The burner is open at the back, so the gas gets faster and pressure does not build up.</p>'},

 {title:'The hardest place to live',say:'<p>The flame in the burner reaches about 3,500 °F. Cooler air wraps around it and mixes in before the gas leaves the burner. The gas is still very hot when it meets the next metal.</p>',
  scene:{read:[]},start:at('engine',{fire:true}),view:look(1.45,3.05,0,-8,6,7.6),
  pick:{ask:'Tap the metal that meets the hottest gas first behind the burner.',want:'nozzleVanes',hint:'What stands right behind the burner?',hints:{hpTurbine:'Close. Something stands still in front of this wheel and aims the gas at it.',compressor:'That is before the fire.',lpTurbine:'By then the gas has given up part of its heat. What did it meet earlier?',burner:'This is where the gas gets hot. What stands in the stream behind it?',exhaust:'That is the last part. Which one is the first after the burner?'},list:['compressor','nozzleVanes','hpTurbine','lpTurbine','exhaust']},
  async play(c){await c.fly(look(1.75,3.05,.2,-12,8,4.2));c.tell('Still vanes. Each one aims the gas at the wheel behind it.');await run(c,3000,1.2,1.6)},
  why:'<p>The <b>turbine inlet vanes</b> meet the highest temperature that touches metal in this engine. That is why every start and every takeoff has a temperature limit.</p>'},

 {title:'Most of the air goes around',say:'<p>Look at the two ways through. The core of this engine takes 20 pounds of air each second. The rest goes around it, straight from the fan to the back. That share is the <b>bypass ratio</b>: air around the core, divided by air through the core.</p>',
  scene:{read:['by','br']},start:at('engine',{flow:true,by:20}),view:look(.1,2.95,0,0,6,13.4),
  slide:{ask:'Set the air around the core so the ratio is 5 to 1.',label:'Air around the core',min:20,max:200,step:5,from:20,digits:0,unit:'lb/s',best:100,on:v=>H.bypassW(v),goal:v=>v>=95&&v<=105?true:v<25?'':v<95?`${v} divided by 20 is ${(v/20).toFixed(1)}. You need 5.`:`${v} divided by 20 is ${(v/20).toFixed(1)}. That is too much.`},
  async play(c){H.bypassW(100);H.fire.visible=true;c.tell('100 around. 20 through. Together 120 pounds each second.');await run(c,4000,2,2.8)},
  why:'<p>100 divided by 20 is <b>5 to 1</b>. In a turbofan the fan makes most of the push. Moving a lot of air a little faster burns less fuel and makes less noise than shooting a little air out very fast.</p>'},

 {title:'Look before you start',say:'<p>The engine sucks in whatever lies in front of it. The damage has a name: <b>FOD</b>, foreign object damage. Before every start you look into the inlet with a light.</p>',
  scene:{read:[]},start:at('engine',{bolt:true}),view:look(-1.9,2.15,.6,-26,14,8.2),
  pick:{ask:'Tap what must come out.',want:'looseBolt',hint:'Look at the floor of the inlet. What is not fastened?',hints:{fan:'The fan belongs here. What lies in front of it?',pitot:'This probe is bolted on, and it measures the air. What is lying loose?',fanCowl:'The cowl is the wall. Look at what lies on it.'},list:['fan','fanCowl','pitot','looseBolt']},
  async play(c){await c.fly(look(-2.6,1.9,.6,-24,18,4.4));c.tell('One loose bolt. At full speed it hits blades that you cannot see from here.');await c.wait(2400);H.bolt.visible=false;c.rig.shade();c.tell('Out. Now find out where it came from.');await c.wait(1900)},
  why:'<p>You pick it up, and you ask <b>which hole it is missing from</b>. Check your own pockets too, and count your tools. A flashlight or a pencil does damage like a bolt.</p><p class="realWarn">Never reach into an inlet until you know that nobody can turn the engine.</p>'},

 {title:'Start it',say:'<p>Three switches. The <b>starter</b> turns the core with air. The <b>ignition</b> makes sparks. The <b>fuel lever</b> lets fuel in. N2 on the screen is the speed of the core. <b>EGT</b> is exhaust gas temperature.</p>',
  scene:{read:[]},start:at('engine',{console:true}),view:PANEL,
  order:{ask:'Tap them in the order of a normal start.',want:['swStarter','swIgn','swFuel'],hint:'What must be there before the fuel arrives?',hints:{swFuel:'Fuel now would pool in the burner. What has to move, and what has to spark, before that?',swIgn:'Sparks in still air do nothing yet. What brings the air?'},on:n=>{if(n==='swStarter'){H.flip('starter',true);H.show({n1:3,n2:20,oil:16})}if(n==='swIgn')H.flip('ign',true);if(n==='swFuel')H.flip('fuel',true)}},
  async play(c){c.tell('Watch EGT. It is the first sign of fire.');for(const n of ['starter','ign','fuel'])H.flip(n,true);H.show({n1:3,n2:20,oil:16});await run(c,1600,.3,1);await run(c,4200,1.4,2.4,t=>H.show({n1:3+19*t,n2:20+40*t,egt:t<.55?59+1181*Rig.Kit.smooth(t/.55):1240-340*(t-.55)/.45,oil:16+28*t,fire:true,msg:t<1?'LIGHT OFF':'IDLE'}));H.flip('starter',false);H.flip('ign',false);await c.wait(1400)},
  why:'<p>Air first, spark second, fuel last. The start shows itself as a rise in EGT, usually within about 10 seconds. No rise? Fuel off. Then watch three things until idle: speed, oil pressure, EGT.</p>'},

 {title:'Too hot, too fast',say:'<p>This time EGT climbs and does not slow down. The start limit of this training engine is 1,600 °F, where the red begins. A start that goes over the limit is a <b>hot start</b>, and it can damage the turbine.</p>',
  scene:{read:['sec','egt']},start:()=>{H.scene('engine',{console:true,on:true});H.hot(0)},view:PANEL,
  slide:{ask:'Let the seconds run. Stop where you cut the fuel.',label:'Seconds since fuel on',min:0,max:16,step:.5,from:0,digits:1,unit:'s',best:11,on:v=>H.hot(v),goal:v=>v>=10&&v<=12.5?true:v<1?'':v<6?'Nothing is wrong yet. Watch how fast EGT climbs.':v<10?'It climbs fast, but it is still far from red. Keep watching.':'Too late. It went over the limit, and now the turbine must be inspected.'},
  async play(c){c.tell('Fuel off. The starter keeps turning and blows the heat out.');H.flip('fuel',false);H.flip('ign',false);const e=H.q.egt;await run(c,4200,.4,1,t=>H.show({egt:e-(e-420)*t,fire:t<.12,n2:33-9*t,msg:'FUEL OFF, MOTORING'}));await c.wait(900)},
  why:'<p>You do not wait for the red. You see that it <b>will</b> get there, and you cut the fuel. The starter keeps running with fuel and spark off, so air carries the heat and the fuel vapor out. Then you write it down with the highest number you saw.</p>'},

 {title:'Which one is stuck?',say:'<p>Three starts on three screens. One engine is fine. One is a hot start. One has lit, but it hangs far below idle and will not speed up. That is a <b>hung start</b>. Idle on this training engine is 60 % N2.</p>',
  scene:{read:[]},start:at('three'),view:look(.25,3.05,0,0,8,11),
  pick:{ask:'Tap the hung start.',want:'startB',hint:'Compare N2 with 60. Then look at the time on the screen.',hints:{startA:'N2 is at 60, and EGT is calm. That is a good idle.',startC:'EGT is in the red after 12 seconds. What do you call that one?'},list:['startA','startB','startC']},
  async play(c){await c.fly(look(.15,3.1,0,0,6,5.2));c.tell('60 seconds, and N2 is only 34. The fire burns, but the core is too slow.');await c.wait(3300)},
  why:'<p>Screen B: it burns, but N2 stopped at 34. A slow core moves little air, so there is little to cool the gas. <b>Fuel off.</b> Then look for the reason in the trouble chart of the engine manual.</p>'},

 {title:'Let it cool down',say:'<p>The engine ran at high power. The thin case around the turbine cools quickly. The heavy wheels inside stay hot and big. If you stop right away, the case can shrink onto the wheels.</p>',
  scene:{read:['min','egt']},start:()=>{H.scene('engine',{console:true});H.flip('fuel',true);H.idle(0)},view:PANEL,
  slide:{ask:'How long do you leave it at idle before you stop it?',label:'Minutes at idle',min:0,max:12,step:1,from:0,digits:0,unit:'min',best:5,on:v=>H.idle(v),goal:v=>v>=5&&v<=6?true:v<1?'':v<5?'The wheels are still much hotter than the case. Give it more time.':'It cooled some time ago. Now you only burn fuel.'},
  async play(c){H.flip('fuel',false);c.tell('Fuel off. It runs down freely.');await run(c,3800,1,1.4,t=>H.show({n1:22*(1-t),n2:60*(1-t),egt:900-500*t,oil:44*(1-t),fire:false,msg:'SHUT DOWN'}))},
  why:'<p>About <b>5 minutes</b> at idle after high power is the general guide. Your engine manual has the real number. If the rotor is stuck after a stop, do not force it with the starter. Wait until it has cooled and turns freely.</p>'},

 {title:'Send the camera in',say:'<p>After the hot start you want to see the first turbine without taking the engine apart. A <b>borescope</b> is a camera and a light on a thin cable. The case has plugged holes for it, called <b>ports</b>.</p>',
  scene:{read:[]},start:at('engine',{scope:'loose'}),view:look(1.35,2.95,.6,0,2,9.4),
  place:{ask:'Drag the borescope to the port that shows the first turbine.',tool:()=>H.scope,reach:.3,spots:()=>H.portAt,names:{comp:'Compressor port',burn:'Burner port',turb:'Turbine port'},want:'turb',hints:{comp:'Here you would see cool, silver blades. Which part got too hot?',burn:'This one looks at the wall of the burner. Which wheel stands behind it?'}},
  async play(c){H.scope.visible=false;H.mon.visible=true;H.scopeIn.visible=true;H.crank.visible=true;H.turnCore(0);c.tell('The light goes on. Brown blades with cooling holes: the first turbine.');await c.fly(SCOPE);await c.wait(2800)},
  why:'<p>The picture has to match the place. Silver blades would be the compressor. A wall with holes would be the burner. In this engine, brown blades with tiny holes in the front edge are the <b>first turbine</b>. Write the port down before you judge anything.</p>'},

 {title:'Turn the core',say:'<p>The camera stands still, so the blades must come to the camera. On this training engine a hand crank on the gearbox turns the core slowly. The wheel has 36 blades. One of them does not look like the others.</p>',
  scene:{read:['ang']},start:at('engine',{scope:'in',ang:0}),view:SCOPE,
  turn:{ask:'Turn the crank until the damaged blade is in the middle.',part:'crank',label:'Core',axis:'z',turns:4,min:0,max:350,step:5,from:0,digits:0,unit:'°',best:240,on:v=>H.turnCore(v),goal:v=>v>=232&&v<=248?true:v<8?'':v<232?'These look healthy. Keep turning and look at the rear edges.':'It went past. Turn back slowly.'},
  async play(c){H.turnCore(240);await c.fly(look(2.75,5.2,0,-4,2,4.6));c.tell('Blade 24. A crack runs in from the rear edge.');await c.wait(3200)},
  why:'<p>Blade 24 of 36. You note the number, the place and the length, and you save the picture. Then you turn the whole circle to the end, because <b>one crack does not mean only one crack</b>.</p><p>Tell everyone around the engine before you turn it. Fingers and blades share the same space.</p>'},

 {title:'What may stay?',say:'<p>Four blades on the bench. Three are finished. One has a small, round dent in the outer half of its front edge, with no crack.</p>',
  scene:{read:[]},start:at('blades'),view:look(.25,3.15,0,0,8,10.6),
  pick:{ask:'Tap the one that may stay, if the manual agrees.',want:'bladeA',hint:'Look for smooth and round, and for how far it is from the root.',hints:{bladeB:'Look at the rear edge. What does that dark line mean?',bladeC:'The front edge is wavy and thin. What does that tell you about heat?',bladeD:'A sharp V close to the root. Where does the blade carry the most load?'},list:['bladeA','bladeB','bladeC','bladeD']},
  async play(c){await c.fly(look(.05,3.1,0,8,6,4.8));c.tell('B is cracked. C got too hot.');await c.wait(2500);await c.fly(look(3.1,2.9,0,-8,6,4.8));c.tell('D has a sharp notch near the root. A crack can start there.');await c.wait(2200);await c.fly(look(-2.4,3.4,0,-8,6,4.8));c.tell('A. Smooth, shallow, far from the root.');await c.wait(2300)},
  why:'<p>A blade is like a weight swinging on a string. The root carries everything, so damage near the root counts most. A smooth dent in the outer half may often stay or be blended by hand. <b>No crack of any size stays in a compressor blade.</b> The manual has the limits.</p>'},

 {title:'Ask the oil',say:'<p>Oil washes through every bearing and comes back past a magnet, the <b>chip detector</b>. Steel sticks to it. These three plugs came out of the same engine today.</p>',
  scene:{read:[]},start:at('chips'),view:look(.45,2.15,.3,0,26,10.6),
  pick:{ask:'Tap the one that keeps this engine on the ground.',want:'plug3',hint:'Which magnet has caught something?',hints:{plug1:'The magnet is bare. What do you see on the others?',plug2:'That is only an oil film. Wipe it with a clean cloth. Does anything stick?'},list:['plug1','plug2','plug3']},
  async play(c){await c.fly(look(3.2,2,.3,-14,30,3.7));c.tell('Bright steel slivers, from the line of the rear bearing.');await c.wait(3200)},
  why:'<p>Slivers on the magnet mean that steel is coming off somewhere. The plug even tells you <b>where to look first</b>: it sits in the oil line of the rear bearing. Keep the metal in a clean bag and find the source. Do not clean the plug and hope.</p>'},

 {title:'Wash it',say:'<p>Dust, oil and salt stick to compressor blades. Then the engine speeds up slowly and runs hotter. A wash brings some of that back. The starter turns the core while cleaner and then clean water go in. Turning without a fire is called <b>motoring</b>.</p>',
  scene:{read:[]},start:()=>{H.scene('engine',{console:true,wash:true});H.flip('ign',true)},view:look(.5,2.5,1.2,0,8,14.6),
  order:{ask:'The engine is cool, and the fuel is off. Tap what you do, in order.',want:['swIgn','swStarter','washRig'],hint:'First make sure that it cannot light. What comes before water?',hints:{swStarter:'The ignition is still on. What if some fuel is left inside?',washRig:'Water has to reach every row. What must turn first?'},on:n=>{if(n==='swIgn')H.flip('ign',false);if(n==='swStarter'){H.flip('starter',true);H.show({n1:3,n2:20,oil:16,msg:'MOTORING'})}if(n==='washRig')H.spray.visible=true;Rig.current?.rig.shade()}},
  async play(c){H.flip('ign',false);H.flip('starter',true);H.spray.visible=true;H.show({n1:3,n2:20,oil:16,msg:'MOTORING'});c.tell('No spark, no fuel. Only air, water and a turning core.');await run(c,4600,.35,1.2)},
  why:'<p>Spark off, core turning, then the spray. After the cleaner comes a rinse with pure water. At the end the engine runs to dry out. The engine manual names the cleaner, the water, the time, and how long the starter may run.</p>'}
 ]});
})();
