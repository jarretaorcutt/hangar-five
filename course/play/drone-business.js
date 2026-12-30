/* Quote it, insure it, sign it: one drone job from the phone call to the paid invoice. The models are in rig/gear/drone-business.js. The deeper pages, the follow-up questions and the sources are in extra/drone-business.js.
   Every price is a training number. Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),B=Rig.Business,F=B.FACTS,look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),shade=()=>Rig.current?.rig.shade(),desk=look(.6,1.7,.05,0,58,13.2),site=look(-.1,2.4,.1,-6,26,14);

Rig.lesson({
 slug:'drone-business',title:'Quote it, insure it, sign it',watch:'Watch the desk.',
 view:desk,
 reads:{hours:['Hours counted',()=>H.hours,1,'h',()=>H.hours>=B.total?'good':'bad'],pay:['Pay for the work',()=>H.hours*F.wage,0,'$',''],
  life:['The drone lasts',()=>H.life,0,'h',()=>Math.abs(H.life-F.life)<=20?'good':'bad'],each:['One hour in the air',()=>H.each,2,'$',''],
  cost:['Cost',()=>B.cost,2,'$',''],price:['Price',()=>H.price,0,'$',''],left:['Left over',()=>H.left,2,'$',()=>H.left>=B.cost*F.profit?'good':'bad'],
  wind:['Wind',()=>H.wind,0,'mph',()=>H.wind<=F.limit?'good':'bad'],limit:['Agreed limit',()=>F.limit,0,'mph',''],
  share:['Into the tax jar',()=>H.share,0,'%',()=>Math.abs(H.share-F.aside)<=1?'good':'bad'],tax:['That is',()=>H.tax,2,'$','']},
 build(c){H=c.data.H=Rig.Gear['drone-business']();c.rig.add(H.group);H.attach(c.rig);H.scene('notes')},
 done:'You took one job from the phone call to the paid invoice, and nobody had to guess.',
 end:'<p>You asked before you priced. You counted the hours that nobody sees. You wrote down the pictures, the wind, the money and the extra roof. Then you sent a bill with a date on it.</p><p>Most trouble with a client starts with something that nobody wrote down. A good pilot flies well. A good business <b>writes well</b>, too.</p>',
 stops:[
 {title:'Answer the phone',say:'<p>A roofer calls. The words come fast. While you listen, you take notes. Three people on your team took notes of the same call. The list of what you will do and deliver is the <b>scope</b>.</p>',
  scene:{read:[]},start:at('notes'),view:desk,
  pick:{ask:'Tap the note that you can put a price on.',want:'bizNoteB',hint:'Which note says what, for whom, how many and when?',hints:{bizNoteA:'It has a place and a day. But what does the client get?',bizNoteC:'How many is "some"? When is "soon"?'},list:['bizNoteA','bizNoteB','bizNoteC']},
  async play(c){await c.fly(look(.5,1.7,.45,0,62,12));c.tell('Place, purpose, number, file, day, and who opens the gate.');await c.wait(2700)},
  why:'<p>Note B has the <b>place</b>, the <b>purpose</b>, the <b>number</b> of photos, the <b>file</b>, the <b>day</b>, and who opens the gate.</p><p>The purpose matters most. Photos for a repair bid need every corner of the roof. Photos for a web page need one good angle. Ask: "What will you do with them?"</p>'},

 {title:'Check before you price',say:'<p>Before you talk about money, look at the place. This model shows the warehouse, the road, the neighbor and the airport next door. A job that you may not fly has no price.</p>',
  scene:{read:[]},start:at('clear'),view:site,
  pick:{ask:'Tap the thing that needs a yes from air traffic control.',want:'bizAir',hint:'Who watches the sky near a tower?',hints:{bizTree:'Trees are a danger. You plan around them. Does somebody have to say yes?',bizHouse:'A neighbor wants to be told. Who decides about the air?',bizRoof:'That is the job itself. What is all around it?'},list:['bizAir','bizTree','bizHouse','bizRoof']},
  async play(c){await c.fly(look(.6,2.7,0,8,21,12.8));c.tell('The whole roof lies in the airspace of this airport.');await c.wait(2700)},
  why:'<p>In Class B, C, D and some Class E airspace, you need <b>permission before you fly</b>. The FAA rule is 107.41. If the yes does not come, there is no job.</p><p>Also look for people under the flight path, wires, trees and the weather. Do it before you name a price. It is hard to take a price back.</p>'},

 {title:'Whose roof is it?',say:'<p>Three people stand at the warehouse. The roofer called you and will pay you. The roofer wants to win the repair job. The truck driver waits for a load.</p>',
  scene:{read:[]},start:at('owner'),view:look(.05,2.1,.9,-4,22,10.4),
  pick:{ask:'Tap the person whose permission you still need.',want:'bizOwner',hint:'Who may let people onto this property?',hints:{bizCaller:'The roofer pays. But does the building belong to the roofer?',bizDriver:'The driver should know about the flight. Can the driver allow it?'},list:['bizCaller','bizOwner','bizDriver']},
  async play(c){await c.fly(look(1.6,2.3,1.35,-6,12,5.8));c.tell('The owner says yes, in writing.');await c.wait(2500)},
  why:'<p>The client is not always the <b>owner</b>. Get the owner’s yes in writing, with the date and the area. One short email does it.</p><p>The FAA decides about the air. State and local laws can say more about property and privacy. Tell the driver and the neighbor too. People who know what is going on do not call the police.</p>'},

 {title:'Count all the hours',say:'<p>The drone will be on site for one hour. A beginner writes down one hour. Look at the clear blocks. Each one is half an hour of work that nobody sees from the ground.</p>',
  scene:{read:['hours','pay']},start:at('hours',{h:1}),view:look(.75,2.6,.2,-5,17,11.8),
  slide:{ask:'Slide until every hour of this job is counted.',label:'Hours',min:1,max:8,step:.5,from:1,digits:1,unit:'h',best:8,on:v=>H.count(v),goal:v=>v>=B.total?true:v<5?'Some blocks are still clear. Who plans the flight, and who drives?':'Nearly. What happens to the photos after the landing?'},
  async play(c){await c.fly(look(.85,2.6,.2,-5,14,11));c.tell('One hour on site. Eight hours of work.');await c.wait(2600)},
  why:'<p>One hour on site needed <b>eight hours</b> of work. Most of it came after the landing: sorting, editing, checking and sending.</p><p>These hours belong to this training job. Write down your own for ten jobs. After that you know them, and your quotes stop being guesses.</p>'},

 {title:'What one hour in the air costs',say:'<p>A drone wears out. This one cost $3,000. If you know how many hours it lasts, you know what each hour takes out of it. The flight log says how long the last two lasted.</p>',
  scene:{read:['life','each']},start:at('cost',{life:1000}),view:look(.7,2.35,.2,-5,22,12),
  turn:{ask:'Turn the dial to the hours that the log supports.',part:'bizDial',label:'Hours it lasts',axis:'y',turns:.9,min:100,max:1000,step:20,from:1000,unit:'h',digits:0,best:400,tag:[-70,-50],on:v=>H.lasts(v),goal:v=>v>420?'No drone in this log flew that long. What does the log say?':v<380?'Both drones in the log lasted longer. Look again.':true},
  async play(c){await c.fly(look(1.35,2.5,.1,-5,16,10.4));c.tell('$7.50 for the drone, $3 for batteries, $2 for props and repairs.');await c.wait(2800)},
  why:'<p>$3,000 divided by 400 hours is <b>$7.50</b>. Add batteries and repairs, and each hour in the air costs $12.50. When this drone is worn out, the next one is already paid for.</p><p>A wish of 1,000 hours makes the cost look small. The log tells the truth. All these prices are training numbers.</p>'},

 {title:'A price that keeps you flying',say:'<p>The left tower is the <b>cost</b> of this job: the work, the travel, the drone, and a share of the yearly bills like insurance and software. The gold tower is your price. This team wants at least 20 percent on top of the cost.</p>',
  scene:{read:['cost','price','left']},start:at('price',{price:200}),view:look(.75,2.75,.1,-5,14,12),
  slide:{ask:'Set a fair price that leaves at least 20 percent.',label:'Price',min:150,max:600,step:10,from:200,digits:0,unit:'$',best:400,on:v=>H.ask(v),goal:v=>v<B.cost?'The gold tower is below the red line. Who pays for the rest?':v<B.cost*(1+F.profit)?'The cost is covered. What is left for a slow month or a broken camera?':v>480?'That is a lot over the cost. Can you explain it to this client?':true},
  async play(c){await c.fly(look(.9,2.7,.1,-5,12,11.2));c.tell('Above the red line the business lives.');await c.wait(2600)},
  why:'<p>The cost is $328.50. <b>Below that you pay to work.</b> With 20 percent on top it is about $394, so $400 is a round price.</p><p>What is left over is <b>profit</b>. It pays for slow months and new gear. Do not start with the price of the cheapest pilot in town. Start with your own cost.</p>'},

 {title:'A quote with nothing missing',say:'<p>A <b>quote</b> is your offer on paper. This one has the client, the price, the date and a day in reserve. One line is empty. On the desk lies a paper strip.</p>',
  scene:{read:[]},start:at('quote'),view:look(.5,1.7,.1,0,60,12),
  place:{ask:'Drag the strip to the line where it belongs.',tool:()=>H.strip,reach:.3,tag:[0,36],spots:()=>H.quoteSpots(),names:{bizLineGet:'You get',bizLinePrice:'Price',bizLineDate:'Date'},want:'bizLineGet',hints:{bizLinePrice:'This line is about money. Is the strip about money?',bizLineDate:'This line says when you fly. What does the strip promise?'}},
  async play(c){H.sign();await c.fly(look(.4,1.7,-.4,0,64,10.6));c.tell('Now the client knows what the $400 buys.');await c.wait(2700)},
  why:'<p>The line "You get" is the heart of a quote. It has the <b>number</b>, the <b>file type</b> and the <b>day</b>. Without it, the client may expect a video and a map for the same money.</p><p>Say also what a second trip costs and how long the offer is good. Then nobody is surprised.</p>'},

 {title:'Which policy pays for the car?',say:'<p>A propeller broke. The drone fell on a parked car. The car belongs to a visitor. Three insurance policies lie here. An insurance contract is called a <b>policy</b>.</p>',
  scene:{read:[]},start:at('crash'),view:look(.65,2.0,.35,-4,30,11.2),
  pick:{ask:'Tap the policy that is made for the damage to the car.',want:'bizLiab',hint:'Is it your thing that broke, or somebody else’s?',hints:{bizHull:'Hull is about your own aircraft. Whose windshield is that?',bizHome:'Home policies often leave out aircraft. Which one is about other people’s things?'},list:['bizLiab','bizHull','bizHome']},
  async play(c){H.pay.liab.visible=true;shade();await c.fly(look(.25,2.1,.3,-4,28,9.6));c.tell('Liability: the car of the visitor.');await c.wait(2100);H.pay.hull.visible=true;shade();c.tell('Hull: your own drone.');await c.wait(2100)},
  why:'<p><b>Liability</b> insurance is for harm to other people and their things. <b>Hull</b> insurance is for your own drone. They are two different covers, and you can have one without the other.</p><p>Many home and general business policies leave out aircraft, and a drone is an aircraft. Ask a licensed agent: "Does this policy cover my drone work?" Get the answer in writing.</p>'},

 {title:'Read the certificate',say:'<p>The owner wants proof of insurance. You send a <b>certificate of insurance</b>. It is one page that sums up a policy. The yellow note has the day of the job.</p>',
  scene:{read:[]},start:at('cert'),view:look(.65,1.7,.05,0,62,11.8),
  pick:{ask:'Tap the line that stops this job.',want:'bizCertDates',hint:'Compare each line with the yellow note.',hints:{bizCertLimit:'The owner asked for $1,000,000, and here it is. What about the day?',bizCertKind:'Drone liability is the right kind. Is it still good on the day of the job?',bizCertName:'That is the right team. Which line has a problem with January?',bizCertHolder:'The owner asked for it, so that fits. Now look for the day.',bizCertNote:'True, but that is so on every certificate. What does not fit this job?'},list:['bizCertName','bizCertKind','bizCertLimit','bizCertDates','bizCertHolder','bizCertNote']},
  async play(c){await c.fly(look(.65,1.7,-.05,0,66,11));c.tell('The policy ended on December 1. The job is on January 16.');await c.wait(2700)},
  why:'<p>The policy <b>ended more than six weeks before the job</b>. On January 16 there is no cover. Renew it first, then ask for a new certificate.</p><p>A certificate only tells about a policy. It cannot add anything to it. If the owner wants to be covered by your policy too, the insurance company must change the <b>policy</b>. Then the owner is an <b>additional insured</b>.</p>'},

 {title:'The wind did not sign',say:'<p>It is the week of the flight. Your agreement says: no flight over 20 miles an hour of wind, and the pilot decides. It names Monday as the reserve day. The client calls and wants Saturday.</p>',
  scene:{read:['wind','limit']},start:at('week',{day:0}),view:look(-.05,2.75,-.2,-3,17,13.4),
  slide:{ask:'Move through the days to one that you may fly.',label:'Day',min:1,max:4,step:1,from:1,digits:0,unit:'',best:4,on:v=>H.day(v-1),goal:v=>B.DAYS[Math.round(v)-1][1]<=F.limit?true:'Look at the windsock and at the agreed limit. Is this day below it?'},
  async play(c){const g=H.craft.group,{x,y,z}=g.position;await c.fly(look(.15,2.8,-.1,-3,16,12.4));await c.go(2200,t=>{g.position.x=x-3.1*t;g.position.y=y+1.05*t;g.position.z=z-1.6*t;H.craft.spin(t*60);shade()});c.tell('Monday: 9 miles an hour. Now you fly.');await c.wait(2000)},
  why:'<p>On Monday the wind is 9 miles an hour. The move costs nobody an argument, because the <b>weather line</b> was in the agreement before the storm came.</p><p>Write down three things: the limit, who decides, and the reserve day. No contract can make you fly when it is not safe. The 20 is a training number. Your drone’s manual has the real limit.</p>'},

 {title:'Who owns the pictures?',say:'<p>The flight went well. Forty photos are ready. The roofer wants to use them in a bid and on a website. The right to copy and use a picture is the <b>copyright</b>.</p>',
  scene:{read:[]},start:at('pics'),view:desk,
  pick:{ask:'Tap the line that belongs in the agreement.',want:'bizLineB',hint:'Which line says who owns them and what each side may do?',hints:{bizLineA:'Gets them to look at, to print, or to sell? What is missing?',bizLineC:'Later, when there is money in it? When is it easier to agree?'},list:['bizLineA','bizLineB','bizLineC']},
  async play(c){await c.fly(look(.5,1.7,.2,0,62,12));c.tell('One owner. A clear list of uses.');await c.wait(2600)},
  why:'<p>A pilot who works for themselves usually owns the photos they take, even when the client paid for the flight. The client gets a <b>license</b>, which is permission to use them.</p><p>Line B names the owner and the uses. If the client wants to own the copyright, that needs a <b>signed paper</b>. You may ask a higher price for it.</p>'},

 {title:'One more roof, please',say:'<p>You bring the photos. The roofer points across the street: "Can you do that roof too? It only takes ten minutes." New work outside the scope is a <b>change of scope</b>. Five cards lie on the desk.</p>',
  scene:{read:[]},start:at('change'),view:desk,
  order:{ask:'Tap the cards in the order that keeps you safe and paid.',want:['bizStepWrite','bizStepCheck','bizStepPrice','bizStepYes','bizStepFly'],hint:'What must you know before the next card makes sense?',hints:{bizStepFly:'Is it allowed? Is it paid? What comes before the flight?',bizStepYes:'Yes to what? Does the client know the price already?',bizStepPrice:'Do you know yet what is wanted, and if you may fly there?',bizStepCheck:'What exactly do you check? Write that down first.',bizStepWrite:'Start with what the client wants. Is it on paper yet?'},list:['bizStepPrice','bizStepYes','bizStepFly','bizStepCheck','bizStepWrite']},
  async play(c){await c.fly(look(.55,1.7,.05,0,60,12.6));c.tell('Write, check, price, yes. Then fly.');await c.wait(2600)},
  why:'<p>Write it down, <b>check</b> it, <b>price</b> it, get a written <b>yes</b>, and then fly. The other roof has another owner, and other people below it.</p><p>A text message can be enough: "Second roof, 20 photos, $150, by Thursday. OK?" The ten minutes in the air are the small part. You counted the rest before.</p>'},

 {title:'Send a bill that gets paid',say:'<p>The second roof got its own quote. This bill is for the first one. The photos are delivered, and the roofer has opened the files. A bill is called an <b>invoice</b>. Read it like the person who has to pay it.</p>',
  scene:{read:[]},start:at('invoice'),view:look(.65,1.7,.05,0,62,11.8),
  pick:{ask:'Tap the line that you still have to fill in.',want:'bizInvDue',hint:'What does the client need to know to pay on time?',hints:{bizInvSum:'The amount is clear. Until when should it be paid?',bizInvFor:'It says what was delivered and when. What about the payment?',bizInvRef:'Good, both can find the agreement. Which line is empty?',bizInvTo:'The right person gets it. Which line is empty?',bizInvHow:'Two ways to pay. But by which day?'},list:['bizInvTo','bizInvFor','bizInvRef','bizInvSum','bizInvDue','bizInvHow']},
  async play(c){await c.fly(look(.65,1.7,.05,0,66,11));c.tell('No date means "some day".');await c.wait(2500)},
  why:'<p>Without a <b>due date</b>, the bill can wait. Write a real day, like "February 20, 2027". Put the same rule in the agreement before the job.</p><p>Number each invoice, and name the agreement. Send it on the day you deliver. If you want a part of the money before you fly, put that in the agreement, too.</p>'},

 {title:'Money that is not yours',say:'<p>The $400 arrived. $88.50 of it paid for travel, bills and wear. What is left looks like your pay. But nobody has taken out any tax. This team asked a tax preparer. The note is on the desk.</p>',
  scene:{read:['share','tax']},start:at('jars',{p:0}),view:look(.75,2.4,.2,-5,20,11.8),
  slide:{ask:'Move the share to the tax jar that the note asks for.',label:'Share',min:0,max:60,step:5,from:0,digits:0,unit:'%',best:30,on:v=>H.aside(v),goal:v=>v<F.aside?'What will be in the jar when the tax bill comes? Read the note.':v>F.aside?'Safe, but you need money to work with. What did the note say?':true},
  async play(c){await c.fly(look(.95,2.4,.3,-5,17,11.2));c.tell('$93.45 waits for the tax bill.');await c.wait(2600)},
  why:'<p>When you work for yourself, <b>nobody takes the tax out for you</b>. You put it aside from each payment. Many people who work for themselves pay the IRS four times a year.</p><p>The 30 percent is a training number. Your own share depends on where you live and what you earn, so ask a tax preparer. Keep every invoice and receipt. They prove what you earned and what you spent.</p>'}
 ]});
})();
