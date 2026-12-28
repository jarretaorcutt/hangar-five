/* Schematics and wire lists: from a symbol to the real part, and back. The models are in rig/gear/schematics.js. The deeper pages, the follow-up questions and the sources are in extra/schematics.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),F=Rig.Schematics,look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
const BOTH=look(-1.1,3.4,-.5,0,9,15.2),DRAW=look(-2.75,3.55,-.6,0,8,7.4),HARD=look(2.75,3.5,-.6,0,9,7.4);

Rig.lesson({
 slug:'schematics',title:'Schematics and wire lists',watch:'Watch the drawing.',
 view:BOTH,
 reads:{gap:['Between marks',()=>H.gap,0,'in.',()=>H.gap<=F.every?'good':'warn'],count:['Marks on this wire',()=>H.count,0,''],key:['Off the keyway',()=>Math.abs(H.angle()),0,'°',()=>Math.abs(H.angle())<=6?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear.schematics();c.rig.add(H.group);H.attach(c.rig);H.scene('draw hw')},
 done:'You can walk from a drawing to the hardware and back.',
 end:'<p>The schematic shows how a circuit works. The wire list shows where every wire goes. The hardware must agree with both.</p><p>Check three things before you start any job: <b>the drawing number, the revision, the zone</b>. When paper and hardware do not agree, stop and ask. Nobody loses a job for a good question.</p>',
 stops:[
 {title:'Two pictures of one circuit',say:'<p>On the left is a <b>schematic</b>: a drawing of a circuit with symbols and lines. On the right are the real parts. The schematic shows how the parts <b>connect</b>. It does not show their size or their place.</p>',
  start:at('draw hw',{zone:[3,2]}),view:BOTH,
  pick:{ask:'Zone C1 is marked yellow. Tap the real part that the symbol in it stands for.',want:'hwDS1',hint:'The symbol is a circle with a zigzag line, like a hot wire in glass.',hints:{hwM1:'That one has a letter M in its circle. Find it below.',hwS2:'A switch is drawn as an open arm.',hwCB3:'A breaker is drawn as an arc between two points.',hwCB4:'A breaker is drawn as an arc between two points.',hwConn:'A connector is drawn as an arrow going into an arrow.',symDS1:'That is the symbol. Where is the real part?'},list:['hwDS1','hwM1','hwS2','hwCB3','hwConn']},
  async play(c){await c.fly(DRAW);c.tell('A circle with a hot wire inside: a lamp. Its name is DS1.');await c.wait(2600);await c.fly(look(4.3,4.1,-.5,-6,9,3.6));c.tell('And here it is on the panel.');await c.wait(2200)},
  why:'<p>The zigzag line is the hot wire, and the circle is the glass. So it is the <b>lamp</b>.</p><p>On the panel the lamp sits at the top right. On the drawing it is placed where the lines are easy to follow. Never use a schematic to find <b>where</b> a part is. Other drawings do that.</p>'},

 {title:'Names from the drawing',say:'<p>Each part has a short name, the <b>reference designator</b>. Letters say what kind of part it is and a number says which one. CB is a circuit breaker. DS is a lamp. M is a motor. J and P are the two halves of a connector.</p>',
  start:at('draw hw',{tag:true}),view:BOTH,
  place:{ask:'Drag the tag S2 to its part.',tool:()=>H.tag,reach:.4,tag:[0,40],turn:(k,t)=>{t.rotation.x=k?-.16:-.5},spots:()=>H.tagSpot,names:{hwCB3:'The breaker with a 5',hwS2:'The toggle switch',hwDS1:'The lamp',hwM1:'The blower'},want:'hwS2',hints:{hwCB3:'That is CB3. What would S stand for?',hwDS1:'That is DS1. Find S2 on the drawing. What does its symbol do?',hwM1:'That is M1, a motor. Look at the open arm on the drawing.'}},
  async play(c){await c.fly(look(2.8,3.95,-.5,-2,9,4.4));c.tell('S for switch. S2 is the second switch of this system.');await c.wait(2700)},
  why:'<p><b>S2</b> is the switch. The name is the same on the drawing, on the parts list and in the repair record. So two people on two shifts talk about the same part.</p>'},

 {title:'Find it by zone',say:'<p>A big drawing is like a map. Numbers run along the edge, and letters run up the side. A <b>zone</b> is the box where a number and a letter meet. The numbers count from <b>right to left</b>.</p>',
  start:at('draw',{note:true}),view:look(-.95,3.4,-.5,0,8,13.4),
  pick:{ask:'The change note says zone B4. Tap the part in that zone.',want:'symCB4',hint:'Go up from 4 and across from B. Where do they meet?',hints:{symCB3:'The column is correct, but that is row C. Go one row down.',symM1:'The row is correct, but that is column 1. The numbers count from right to left.',symBus:'The bus runs through two zones. Which part has its name in B4?',symDS1:'That is zone C1. Read the letters on the side again.',symGnd:'That is on the other side of the drawing. Where is column 4?',symS2:'That is zone C3.',symJ1:'That one is in column 2.'},list:['symCB4','symCB3','symM1','symDS1','symGnd']},
  async play(c){H.draw({zone:[0,1]});await c.fly(look(-4,3.4,-.6,0,8,4.4));c.tell('Column 4, row B. Here is breaker CB4.');await c.wait(2700)},
  why:'<p>Column 4 and row B cross at <b>CB4</b>. This sheet has 12 zones. A drawing of a whole aircraft system can have many more, on many sheets. The note says B4, and you find the change in seconds.</p>'},

 {title:'Follow the current',say:'<p>Now read a whole circuit. Start at the <b>bus</b>, the heavy line at the left that feeds the breakers. Follow the line until you reach ground. <b>Ground</b> is the return path to the supply.</p>',
  start:at('draw hw',{lamp:false}),view:look(-2.4,3.5,-.6,0,8,9),
  order:{ask:'Tap the parts of the lamp circuit, from the bus to ground.',want:['symBus','symCB3','symS2','symJ1','symDS1','symGnd'],hint:'Put your finger on the line. What does it touch next?',hints:{symCB4:'That is the breaker of the blower. Which one stands in the lamp line?',symM1:'The motor belongs to the other line. Stay on the top line.',symGnd:'Ground is the end. What comes before it?'},on:n=>{const k={symBus:1,symCB3:2,symS2:4,symJ1:6,symDS1:8,symGnd:10}[n];if(k)H.draw({glow:{lamp:k}});H.lamp(n==='symGnd')}},
  async play(c){H.draw({glow:{lamp:10}});H.lamp(true);await c.fly(BOTH);c.tell('Bus, breaker, switch, connector, lamp, ground. The loop is closed.');await c.wait(3000)},
  why:'<p><b>Bus, CB3, S2, P1 and J1, DS1, GND1.</b> Every circuit reads like this: from the source, through protection and control, to the load and back.</p><p>Do this with a finger or a colored pencil on a copy. People who trace find faults. People who only look at the drawing miss them.</p>'},

 {title:'Read a wire number',say:'<p>Aircraft wires carry their name on the insulation. This number is <b>L12B20</b>. In the U.S. Navy system L is the kind of circuit, lighting. 12 is the wire number. 20 is the size, 20 AWG. The letter in the middle marks the <b>segment</b>, one piece of the wire’s path.</p>',
  start:at('wire'),view:look(.3,3,0,0,7,8.4),
  pick:{ask:'The wire goes through a connector. Tap the part of the number that is different on the other side.',want:'markSegment',hint:'On the drawing, look at the wires before and after P1 and J1. What changed?',hints:{markCircuit:'It is still the lighting circuit on the other side.',markNumber:'It is still wire 12.',markSize:'The size does not change at this connector. Which piece counts the pieces?'},list:['markCircuit','markNumber','markSegment','markSize']},
  async play(c){H.scene('wire',{labels:true});c.tell('Circuit, number, segment, size.');await c.fly(look(.3,3,0,0,7,7));await c.wait(2400);H.segB.visible=false;H.segC.visible=true;c.rig.shade();c.tell('After the connector it is segment C: L12C20.');await c.wait(2800)},
  why:'<p>Segments are lettered in order. The letter changes <b>each time</b> the wire passes through a terminal or a connector. So L12B20 and L12C20 carry the same current, and you know which side of the connector you are on.</p><p>Other makers use other systems. The drawing explains the one you work with.</p>'},

 {title:'The wire that goes to ground',say:'<p>In the same system, one more letter at the end tells you that a wire completes the circuit <b>to ground</b>. It is an N. You are at the panel and you want the ground wire of the lamp.</p>',
  start:at('hw'),view:HARD,
  pick:{ask:'Tap the wire that takes the lamp’s current to ground.',want:'wL12D',hint:'You need lighting, wire 12, and an N at the end.',hints:{wH7C:'An N at the end is right. Is H the lighting circuit?',wL12C:'That wire brings the current to the lamp. Which one takes it away?',wL12A:'That is the first piece, right after the breaker.',wL12B:'That one runs to the connector.',wH7B:'H is heating and ventilating. That is the blower.',wH7A:'H is heating and ventilating. That is the blower.',hwGnd:'That is the ground stud. Which wire comes there from the lamp?'},list:['wL12A','wL12B','wL12C','wL12D','wH7C']},
  async play(c){await c.fly(look(4,2.6,-.3,-8,9,4.6));c.tell('L12D20N, from the lamp to GND1.');await c.wait(2700)},
  why:'<p><b>L12D20N</b>: lighting, wire 12, segment D, size 20, to ground. You found one wire out of seven without touching any of them.</p><p>In an aircraft bundle many white wires run side by side. The number tells them apart.</p>'},

 {title:'Marks you can find',say:'<p>A number helps only if you can see it. FAA guidance: print it no more than <b>3 inches</b> from each end, and again along the wire, no more than <b>15 inches</b> apart. This wire is 48 inches long.</p>',
  scene:{read:['gap','count']},start:at('mark',{space:30}),view:look(.3,2.1,.1,0,34,10),
  slide:{ask:'Set the widest spacing that is allowed.',label:'Between marks',min:6,max:30,step:1,from:30,digits:0,unit:'in.',best:15,on:v=>H.space(v),goal:v=>v===15?true:v>15?(v>=30?'':'Too far apart. Somebody opens a small panel and sees no number at all.'):'That is allowed, but it is more marks than you need. How far apart may they be?'},
  async play(c){await c.fly(look(-2.2,2,.1,-4,30,5));c.tell('The first mark sits 3 inches from the end.');await c.wait(2600)},
  why:'<p>With <b>15 inches</b> between marks, you never have to search far for a number. This wire gets four. A wire that is only 3 to 7 inches long gets one mark near the middle.</p><p>Some insulation cannot be printed on. Then a <b>sleeve</b> with the number goes over the wire.</p>'},

 {title:'Find the pin',say:'<p>L12C20 brings current to the lamp. It starts at receptacle J1. The card shows that piece of the drawing: the line to DS1 goes through one <b>pin</b>, and the letter beside the arrows names it. This is the front of J1.</p>',
  scene:{read:[]},start:at('face'),view:look(-.5,3.5,0,0,7,10.4),
  place:{ask:'Drag the probe to the pin that feeds the lamp.',tool:()=>H.probe,reach:.35,tag:[0,46],turn:(k,t)=>{t.rotation.set(k?.22:.35,k?.2:.3,0)},spots:()=>({pinA:H.pin.pinA,pinB:H.pin.pinB,pinD:H.pin.pinD,pinE:H.pin.pinE}),names:{pinA:'Pin A',pinB:'Pin B',pinD:'Pin D',pinE:'Pin E'},want:'pinB',hints:{pinA:'Nothing on the drawing uses A. Follow the line of DS1 to the left. Which letter is there?',pinD:'D is on the lower line. That one feeds the blower. Which letter is on the line of DS1?',pinE:'E is not on this drawing. Follow the line of DS1 to the left.'}},
  async play(c){await c.fly(look(1.4,3.65,0,6,6,5));c.tell('Pin B. The letter is printed beside the pin.');await c.wait(2700)},
  why:'<p>The lamp gets its current through <b>pin B</b>. In a list you write it J1-B: the connector, then the pin.</p><p>J1 and P1 use the same letters for pins that meet. Seen from the front, the letters of the plug run the <b>other way around</b>, like in a mirror. Always read the letter on the part itself.</p>'},

 {title:'Mate P1 and J1',say:'<p><b>P</b> is the plug, the half on the loose cable. <b>J</b> is the receptacle, the half that is fixed. These two have a key and a <b>keyway</b>, a slot for the key. A yellow stripe marks each one. They fit in one position only.</p>',
  scene:{read:['key']},start:at('mate'),view:look(.5,3.3,0,-14,16,7.4),
  turn:{ask:'Turn the plug until the two stripes line up.',part:'mateP',label:'Turn',axis:'x',turns:.5,min:0,max:180,step:2,from:0,digits:0,unit:'°',best:60,on:()=>{},goal:()=>{const d=H.angle();return Math.abs(d)<=6?true:d<-54?'':d<0?'Not there yet. Turn it a little more.':'That is past the stripe. Turn it back.'}},
  async play(c){H.plug.rotation.x=H.key;const x0=H.plug.position.x;await c.go(1300,t=>{H.plug.position.x=x0+.98*t;c.rig.shade()});c.tell('Lined up, it slides in by hand. No force.');await c.fly(look(1.1,3.3,0,-20,14,6));await c.wait(2300)},
  why:'<p>The key makes sure that pin B meets socket B. If it does not go in, <b>stop and look</b>. Force bends pins, and a bent pin can touch its neighbor.</p><p>These keys belong to this training connector. Shops use many types. Replace a connector only with the same basic type and design.</p>'},

 {title:'Is this the right revision?',say:'<p>Drawings change. Each change gets a new letter, the <b>revision</b>. The work order on the right tells you which one to use. Compare it with the drawing on the left before you pick up a tool.</p>',
  scene:{read:[]},start:at('draw',{order:true}),view:look(-.8,3.5,-.5,0,8,13.6),
  pick:{ask:'Tap the place on the drawing that shows its revision.',want:['revBlk','titleBlk'],hint:'Look in the corners on the right side of the sheet.',hints:{workOrder:'That tells you what you need. What do you have?',sheet:'Look in the corners on the right side.',symCB4:'That is a part. Where does a drawing talk about itself?'},list:['revBlk','symGnd','symJ1','symBus']},
  async play(c){await c.fly(look(-1.6,4.7,-.5,-2,8,3.6));c.tell('This sheet is revision A. The work order asks for B.');await c.wait(3000);H.draw({rev:'B',zone:[0,1]});c.tell('Here is revision B. The change is in the block: CB4 was 10 amps.');await c.wait(2800);await c.fly(DRAW);c.tell('In zone B4 it now says 7\u00bd amps.');await c.wait(2700)},
  why:'<p>The <b>revision block</b> in the top right corner lists the changes. The title block repeats the letter. Your sheet was A and the job needs B, so the old sheet goes away.</p><p>One letter changed a breaker from 10 to 7½ amps. Work from an old drawing can look perfect and still be wrong.</p>'},

 {title:'List against drawing',say:'<p>A <b>wire list</b> has one row for each wire: its number and its two ends. It is fast to work from. But a person typed it. So check it once against the drawing, row by row.</p>',
  start:at('draw list',{rev:'B'}),view:look(-.6,3.5,-.5,0,8,15.8),
  pick:{ask:'One row does not agree with the drawing. Tap it.',want:'row3',hint:'Take each row, find the wire on the drawing, and read both ends.',hints:{row1:'L12A20 runs from CB3 to the switch. The drawing says the same.',row2:'L12B20 ends at pin B of P1. The drawing says the same.',row4:'L12D20N goes from the lamp to ground. That agrees.',row5:'H7A20 ends at pin D. That agrees.',row6:'H7B20 starts at pin D. That agrees.',row7:'H7C20N goes from the blower to ground. That agrees.',listCard:'Tap one row. Which one has a different pin?'},list:['row1','row2','row3','row4','row5','row6','row7']},
  async play(c){await c.fly(look(-1.4,4.2,-.5,2,8,5));c.tell('The drawing: L12C20 starts at J1, pin B.');await c.wait(2700);await c.fly(look(2.75,4.15,-.5,-4,8,5));c.tell('The list says pin C. Nothing is connected to C.');await c.wait(2700)},
  why:'<p>The list sends L12C20 to <b>J1-C</b>, and the drawing says <b>J1-B</b>. Row 2 gives it away as well: the wire comes in on P1-B, so it has to go on from J1-B.</p><p>Build from this list and the lamp stays dark. Do not correct it with a pen. Report it, so that every copy gets fixed.</p>'},

 {title:'Drawing against hardware',say:'<p>Now compare the real panel with drawing H5-210, revision B. Check names, ratings, wire numbers and where the wires go. One thing on the panel does not agree.</p>',
  start:at('draw hw',{rev:'B'}),view:look(-1.1,3.5,-.5,0,8,15),
  pick:{ask:'Tap the real part that does not agree with the drawing.',want:'hwCB4',hint:'Think of the last change. Which value is different now?',hints:{hwCB3:'5 on the button, 5 A on the drawing. That agrees.',hwS2:'The switch is in the lamp line, as drawn.',hwDS1:'The lamp agrees with the drawing.',hwM1:'The blower agrees with the drawing.',hwConn:'The wires go to the right halves. Look at the values.',hwGnd:'Both ground wires come here, as drawn.',symCB4:'That is what the drawing says. What does the real part say?'},list:['hwCB3','hwCB4','hwS2','hwConn','hwDS1','hwM1']},
  async play(c){await c.fly(look(1.75,4.05,-.4,-6,9,3.4));c.tell('The button says 10.');await c.wait(2300);await c.fly(look(-4.1,3.5,-.6,0,8,3.8));c.tell('Revision B says 7\u00bd.');await c.wait(2500)},
  why:'<p>The panel still has the <b>10 amp</b> breaker of revision A. The drawing asks for 7½. All wire here is 20 AWG, and FAA guidance pairs that size with 7½ amps.</p><p>Everything works, so nobody would notice. Until something shorts, and the wire gets hot before the breaker opens.</p>'},

 {title:'Paper and metal do not agree',say:'<p>You have found a <b>mismatch</b>: the drawing and the hardware say different things. The job is due in an hour, and a 7½ amp breaker is on the shelf.</p>',
  start:at('hw',{rev:'B'}),view:look(2.3,3.6,-.5,-4,9,7.4),
  ask:{q:'What do you do first?',a:['Swap the breaker and tell nobody, because it is right now','Stop, write down what you found, and tell the lead','Leave it. The panel works'],c:1,why:['The next person finds a panel that does not match its record. Who knows why it was changed?','','It works today. What does the breaker protect on the day of a short?']},
  async play(c){H.scene('draw hw',{rev:'B',zone:[0,1]});await c.fly(BOTH);c.tell('Drawing number, revision, zone, what it says, what you see.');await c.wait(3000)},
  why:'<p>Write five things: <b>drawing number, revision, zone, what the drawing says, what you found</b>. Then the lead can decide without a search.</p><p>Perhaps the panel was never updated. Perhaps the change does not apply to this one. You cannot know that from the bench. After the decision, the work gets done and signed.</p>'},

 {title:'Use the drawing to find a fault',say:'<p>The lamp and the blower both stop at the same moment. Both breakers are in. You measure 28 volts at the lamp and at the blower, on the side where the current comes in. Two separate loads are dead at once. Do not guess. Look at the drawing for what they <b>share</b>.</p>',
  start:at('draw hw',{rev:'B',lamp:false}),view:look(-2.2,3.5,-.6,0,8,9.4),
  pick:{ask:'Tap the one place that can stop both.',want:'symGnd',hint:'The 28 volts arrive at both loads. What comes after the loads?',hints:{symBus:'Both use the bus. But 28 volts arrive, so the bus is good.',symJ1:'Both go through it. But 28 volts come out on the other side.',symCB3:'That one feeds only the lamp.',symCB4:'That one feeds only the blower.',symDS1:'Two loads do not burn out in the same second. What do they share?',symM1:'Two loads do not burn out in the same second. What do they share?',symS2:'That one switches only the lamp.',hwGnd:'You are there already. Now tap it on the drawing.'},list:['symBus','symCB3','symCB4','symJ1','symDS1','symM1','symGnd']},
  async play(c){H.draw({glow:{lamp:10,blower:8}});c.tell('Both lines meet in one place: GND1.');await c.wait(2700);await c.fly(look(3.4,2.4,-.2,-6,10,4));c.tell('A loose nut on one stud. Tighten it, and both come back.');await c.wait(2600);H.lamp(true);await c.fly(HARD);await c.go(2600,t=>H.spin(t*t*40))},
  why:'<p>Both circuits end at <b>GND1</b>. When that joint opens, the current cannot return, although 28 volts still arrive.</p><p>One look at the drawing saved you from changing two good parts. The schematic tells you <b>what</b> to suspect. The wire list and the numbers tell you <b>where</b> to put your hands.</p>'}
 ]});
})();
