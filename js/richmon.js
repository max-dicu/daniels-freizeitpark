'use strict';
// Die echten Monster aus Richards Einkaufszentrum (automatisch aus dem Richards-Code übernommen) – RICHMON.build(art)
(function () {
const scene = new THREE.Group(); const cols = [];
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lam = (o) => new THREE.MeshLambertMaterial(o), basic = (o) => new THREE.MeshBasicMaterial(o), geoBox = new THREE.BoxGeometry(1, 1, 1);
// ================= TEXTURES =================
function ctex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t;}
function speck(g,w,h,n,col){for(let i=0;i<n;i++){g.fillStyle=col.replace('A',(Math.random()*0.25).toFixed(2));g.fillRect(Math.random()*w|0,Math.random()*h|0,1+(Math.random()*2|0),1);}}
function blot(g,x,y,r,col){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
function ell(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
const T={};
T.floor=ctex(64,64,g=>{g.fillStyle='#878470';g.fillRect(0,0,64,64);g.fillStyle='#6a6754';g.fillRect(0,0,32,32);g.fillRect(32,32,32,32);speck(g,64,64,700,'rgba(0,0,0,A)');for(let i=0;i<4;i++)blot(g,Math.random()*64,Math.random()*64,6+Math.random()*12,'rgba(45,30,10,.35)');g.fillStyle='#34322a';g.fillRect(0,0,64,1);g.fillRect(0,32,64,1);g.fillRect(0,0,1,64);g.fillRect(32,0,1,64);},30,22);
T.wall=ctex(64,64,g=>{g.fillStyle='#5f5f44';g.fillRect(0,0,64,64);for(let i=0;i<22;i++){g.fillStyle=`rgba(20,18,5,${Math.random()*0.3})`;g.fillRect(Math.random()*64|0,Math.random()*30|0,1+(Math.random()*2|0),20+Math.random()*44);}speck(g,64,64,400,'rgba(0,0,0,A)');g.fillStyle='rgba(30,20,5,.5)';g.fillRect(0,54,64,10);g.fillStyle='#3a3a2a';g.fillRect(0,50,64,2);});
T.ceil=ctex(64,64,g=>{g.fillStyle='#4e4e44';g.fillRect(0,0,64,64);speck(g,64,64,300,'rgba(0,0,0,A)');blot(g,20,40,18,'rgba(70,45,10,.6)');blot(g,50,14,10,'rgba(60,40,10,.5)');g.fillStyle='#2a2a24';g.fillRect(0,0,64,2);g.fillRect(0,0,2,64);g.fillRect(31,0,1,64);g.fillRect(0,31,64,1);},15,11);
T.metal=ctex(32,32,g=>{g.fillStyle='#6a6c6c';g.fillRect(0,0,32,32);speck(g,32,32,200,'rgba(0,0,0,A)');blot(g,8,24,8,'rgba(90,40,10,.5)');});
T.wood=ctex(32,32,g=>{g.fillStyle='#6a4a28';g.fillRect(0,0,32,32);g.fillStyle='#3a2810';for(let y=0;y<32;y+=8)g.fillRect(0,y,32,1);speck(g,32,32,150,'rgba(0,0,0,A)');});
T.label=ctex(16,16,g=>{g.fillStyle='#ddd';g.fillRect(0,0,16,16);g.fillStyle='#888';g.fillRect(0,5,16,5);g.fillStyle='#fff';g.fillRect(3,6,7,2);g.fillStyle='#555';g.fillRect(0,14,16,2);});
T.blood=ctex(64,64,g=>{for(let i=0;i<9;i++){g.fillStyle=`rgba(${60+Math.random()*40|0},0,0,${0.6+Math.random()*0.35})`;ell(g,32+rnd(-14,14),32+rnd(-14,14),rnd(5,14),rnd(4,11));}for(let i=0;i<30;i++){g.fillStyle='rgba(70,0,0,.8)';ell(g,rnd(4,60),rnd(4,60),rnd(.5,2),rnd(.5,2));}});
T.xmark=ctex(64,64,g=>{g.strokeStyle='#b00';g.lineWidth=8;g.beginPath();g.moveTo(10,10);g.lineTo(54,54);g.moveTo(54,10);g.lineTo(10,54);g.stroke();g.fillStyle='#e22';g.font='bold 11px Arial';g.textAlign='center';g.fillText('STEH HIER',32,62);});
function textTex(text,o={}){const w=o.w||256,h=o.h||64;return ctex(w,h,g=>{if(!o.clear){g.fillStyle=o.bg||'#15150f';g.fillRect(0,0,w,h);}if(o.border){g.strokeStyle=o.border;g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);}g.fillStyle=o.fg||'#ddd';g.font=o.font||'bold 34px Arial';g.textAlign='center';g.textBaseline='middle';
  if(o.scrawl){let x=w/2-g.measureText(text).width/2;for(const ch of text){g.save();g.translate(x,h/2+rnd(-4,4));g.rotate(rnd(-.25,.25));g.textAlign='left';g.fillText(ch,0,0);g.restore();x+=g.measureText(ch).width*rnd(.9,1.15);}g.fillStyle=o.fg;for(let i=0;i<14;i++)g.fillRect(rnd(10,w-10),h/2+10,2,rnd(4,24));}
  else{const lines=text.split('\n');lines.forEach((l,i)=>g.fillText(l,w/2,h/2+(i-(lines.length-1)/2)*(parseInt(g.font.match(/\d+/)[0])*1.05)));}
  if(!o.clear)speck(g,w,h,o.grime||250,'rgba(0,0,0,A)');});}
// Detaillierte, verstörende Gesichter (Koordinaten 64x64, gezeichnet in 128er Texturen)
function shadeFace(g,a){const gr=g.createRadialGradient(32,30,6,32,34,44);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(40,20,10,${a})`);g.fillStyle=gr;g.fillRect(0,0,64,64);}
function socket(g,x,y,r){const gr=g.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(15,0,0,.85)');gr.addColorStop(1,'rgba(40,10,5,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
function veins(g,x,y,r){g.strokeStyle='rgba(150,0,0,.75)';g.lineWidth=.5;for(let k=0;k<7;k++){const a=rnd(0,6.28);g.beginPath();g.moveTo(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.7);g.lineTo(x+Math.cos(a+rnd(-.3,.3))*r*1.2,y+Math.sin(a)*r*1.3);g.stroke();}}
function drips(g,n,x0,x1,y0,len,col){g.fillStyle=col||'rgba(90,0,0,.85)';for(let i=0;i<n;i++){const x=rnd(x0,x1),l=rnd(len*.3,len);g.fillRect(x,y0,1.4,l);ell(g,x+.7,y0+l,1.1,1.4);}}
function stitchLine(g,x0,y0,x1,y1,n){g.strokeStyle='#120606';g.lineWidth=.8;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,y=y0+(y1-y0)*k/n;g.beginPath();g.moveTo(x-1.4,y-2.2);g.lineTo(x+1.4,y+2.2);g.moveTo(x+1.4,y-2.2);g.lineTo(x-1.4,y+2.2);g.stroke();}}
const FACE2={
  leiter(g){g.fillStyle='#cfc6ae';g.fillRect(0,0,64,64);shadeFace(g,.6);
    g.strokeStyle='rgba(70,50,35,.55)';g.lineWidth=.6;for(let i=0;i<5;i++){g.beginPath();g.moveTo(14,5+i*2.4);g.quadraticCurveTo(32,2+i*2.4,50,5+i*2.4);g.stroke();}
    for(const x of[20,44]){socket(g,x,24,14);g.fillStyle='#000';ell(g,x,24,6,8.5);g.fillStyle='#fff';g.fillRect(x+(x<32?1:-2),24,1.4,1.4);veins(g,x,24,9);drips(g,1,x-1,x+1,31,16);}
    g.fillStyle='#1a0808';ell(g,29,37,1.1,3);ell(g,35,37,1.1,3);
    g.fillStyle='#3a0606';g.beginPath();g.moveTo(2,48);g.quadraticCurveTo(32,58,62,48);g.lineTo(62,64);g.lineTo(2,64);g.closePath();g.fill();
    for(let i=0;i<32;i++){const u=i/31,x=3+u*58,y=48+Math.sin(u*Math.PI)*9;g.fillStyle=i%5===0?'#c8bc80':'#ece4c4';g.beginPath();g.moveTo(x-.9,y);g.lineTo(x+.9,y);g.lineTo(x,y+3.4+(i%3));g.fill();}
    for(const s of[-1,1])stitchLine(g,32+s*27,47,32+s*31,38,3);drips(g,4,8,56,58,6);},
  leiterJaw(g){g.fillStyle='#cfc6ae';g.fillRect(0,0,64,64);g.fillStyle='#3a0505';g.fillRect(0,0,64,26);
    for(let i=0;i<24;i++){const x=2+i*2.6;g.fillStyle=i%4?'#ece4c4':'#b8ac70';g.beginPath();g.moveTo(x,26);g.lineTo(x+2.2,26);g.lineTo(x+1.1,13-(i%3)*2);g.fill();}
    drips(g,6,4,60,26,26);shadeFace(g,.5);},
  jaw(g){g.fillStyle='#8a7a6a';g.fillRect(0,0,64,64);g.fillStyle='#2a0404';g.fillRect(0,0,64,22);for(let i=0;i<14;i++){g.fillStyle='#d8d0b0';g.fillRect(4+i*4.2,22-rnd(4,8),3,rnd(4,8));}drips(g,3,8,56,22,20);shadeFace(g,.5);},
  dollJaw(g){g.fillStyle='#e0dacc';g.fillRect(0,0,64,64);g.strokeStyle='#222';g.lineWidth=.8;g.beginPath();g.moveTo(10,0);g.lineTo(18,30);g.lineTo(14,64);g.stroke();g.fillStyle='#1a0000';g.fillRect(0,0,64,10);},
  skinJaw(g){g.fillStyle='#7a1a14';g.fillRect(0,0,64,64);for(let i=0;i<30;i++){g.strokeStyle=`rgba(${150+rnd(0,60)|0},40,30,.6)`;g.beginPath();g.moveTo(rnd(0,64),0);g.lineTo(rnd(0,64),64);g.stroke();}for(let i=0;i<16;i++){g.fillStyle='#e8e0c4';g.fillRect(2+i*3.9,0,3,rnd(8,14));}},
  sewn(g){g.fillStyle='#b9ad9c';g.fillRect(0,0,64,64);shadeFace(g,.55);
    for(const x of[20,44]){socket(g,x,26,11);g.fillStyle='#6a5048';ell(g,x,26,7,3.5);stitchLine(g,x-8,26,x+8,26,5);g.fillStyle='rgba(120,0,0,.9)';for(let k=0;k<4;k++)ell(g,x-6+k*4,28.5,.8,1.1);drips(g,2,x-5,x+5,28,12);}
    g.fillStyle='#2a1a14';ell(g,32,38,1.5,2.5);stitchLine(g,16,48,48,48,9);drips(g,4,18,46,50,12);},
  melted(g){g.fillStyle='#a8907a';g.fillRect(0,0,64,64);for(let i=0;i<9;i++){g.fillStyle=`rgba(${110+rnd(0,40)|0},70,55,.6)`;const x=rnd(0,64);g.beginPath();g.moveTo(x-5,rnd(10,40));g.quadraticCurveTo(x,rnd(50,70),x+4,64);g.lineTo(x-6,64);g.fill();}
    for(const [x,y] of[[19,24],[45,30]]){g.fillStyle='#000';ell(g,x,y,4,9);g.fillRect(x-1.5,y,3,rnd(18,26));g.fillStyle='#ddd';ell(g,x,y-3,1.2,1.2);}
    g.fillStyle='#1a0404';g.save();g.translate(30,50);g.rotate(.35);ell(g,0,0,10,6);g.restore();g.fillStyle='rgba(200,200,170,.5)';g.fillRect(27,54,1.5,10);g.fillRect(33,52,1.2,12);shadeFace(g,.5);},
  skinless(g){g.fillStyle='#7a1a14';g.fillRect(0,0,64,64);for(let i=0;i<60;i++){g.strokeStyle=`rgba(${160+rnd(0,70)|0},${40+rnd(0,30)|0},30,.55)`;g.lineWidth=rnd(.4,1.2);const x=rnd(0,64);g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+rnd(-8,8),32,x+rnd(-4,4),64);g.stroke();}
    for(const x of[19,45]){g.fillStyle='#efe8d8';ell(g,x,25,8,8);veins(g,x,25,8);g.fillStyle='#000';ell(g,x+rnd(-1,1),25,1.6,1.6);}
    g.fillStyle='#200';g.beginPath();g.moveTo(32,31);g.lineTo(28,40);g.lineTo(36,40);g.fill();
    g.fillStyle='#200';g.fillRect(8,46,48,14);for(let i=0;i<14;i++){g.fillStyle='#e8e0c4';g.fillRect(9+i*3.4,46,2.6,5);g.fillRect(9+i*3.4,55,2.6,5);}},
  doll(g){g.fillStyle='#e8e0d4';g.fillRect(0,0,64,64);
    for(const x of[20,44]){g.fillStyle='#000';ell(g,x,27,7,8.5);g.fillStyle='rgba(255,255,255,.85)';ell(g,x-2,24,1.8,1.6);g.fillStyle='rgba(220,90,100,.35)';ell(g,x,40,6,3.5);}
    g.fillStyle='#a01020';ell(g,32,48,3.5,2);g.strokeStyle='#1a1a1a';g.lineWidth=.9;g.beginPath();g.moveTo(40,0);g.lineTo(37,10);g.lineTo(43,17);g.lineTo(41,20);g.moveTo(37,10);g.lineTo(30,14);g.moveTo(20,64);g.lineTo(24,50);g.lineTo(21,44);g.stroke();
    g.fillStyle='#050000';g.beginPath();g.moveTo(52,2);g.lineTo(63,1);g.lineTo(63,14);g.lineTo(56,11);g.closePath();g.fill();drips(g,2,18,46,35,10,'rgba(20,20,20,.7)');},
  leiterScare(g){FACE2.leiter(g);g.fillStyle='#050000';g.beginPath();g.ellipse(32,58,22,14,0,0,7);g.fill();for(let i=0;i<20;i++){const a=i/20*Math.PI*2;g.fillStyle='#ece4c4';g.save();g.translate(32+Math.cos(a)*20,58+Math.sin(a)*12);g.rotate(a+Math.PI/2);g.beginPath();g.moveTo(-1.2,0);g.lineTo(1.2,0);g.lineTo(0,5);g.fill();g.restore();}}
};
function drawFace(g,type){if(FACE2[type]){FACE2[type](g);return;}
  if(type==='grin'){g.fillStyle='#d6cfbd';g.fillRect(0,0,64,64);g.fillStyle='rgba(60,40,30,.3)';ell(g,32,60,30,10);
    g.fillStyle='#050000';ell(g,20,22,7,10);ell(g,44,22,7,10);g.fillStyle='#fff';g.fillRect(20,24,2,2);g.fillRect(44,24,2,2);
    g.fillStyle='#3a0000';g.fillRect(18,30,2,12);g.fillRect(45,30,2,8);
    for(let i=0;i<26;i++){const x=5+i*2.1,y=40+Math.sin(i/25*Math.PI)*10;g.fillStyle='#160000';g.fillRect(x,y-3,2.2,8);g.fillStyle='#e9e3c4';g.fillRect(x+.2,y-3,1.6,3);g.fillRect(x+.2,y+2.5,1.6,2.5);}
    g.fillStyle='#5a0000';for(let i=0;i<5;i++)g.fillRect(10+i*10,47+Math.sin(i)*3,1.5,6+i%3*5);}
  else if(type==='eyes'){g.fillStyle='#8f6a58';g.fillRect(0,0,64,64);for(let i=0;i<12;i++){const x=rnd(8,56),y=rnd(8,56),r=rnd(3,7);g.fillStyle='#600';ell(g,x,y,r+1.5,r*.7+1.5);g.fillStyle='#eee';ell(g,x,y,r,r*.7);g.fillStyle='#000';ell(g,x+rnd(-1,1),y,r*.35,r*.35);}}
  else if(type==='bag'){g.fillStyle='#9a7b50';g.fillRect(0,0,64,64);g.fillStyle='rgba(0,0,0,.2)';for(let i=0;i<6;i++)g.fillRect(rnd(0,64),0,1,64);g.fillStyle='#000';ell(g,22,26,5,4);ell(g,42,24,4,5);g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(16,44);g.lineTo(26,48);g.lineTo(36,43);g.lineTo(48,47);g.stroke();g.fillStyle='rgba(90,0,0,.8)';ell(g,40,50,6,4);g.fillRect(39,50,2,14);}
  else if(type==='mouth'){g.fillStyle='#857c6c';g.fillRect(0,0,64,64);g.fillStyle='#120000';ell(g,32,34,11,27);for(let i=0;i<18;i++){const a=i/18*Math.PI*2;g.fillStyle='#ddd6b8';g.fillRect(32+Math.cos(a)*9.5-1,34+Math.sin(a)*24-1.5,2.5,3);}g.fillStyle='#000';ell(g,14,14,3,2);ell(g,50,14,3,2);}
  else if(type==='child'){g.fillStyle='#8c8c84';g.fillRect(0,0,64,64);g.fillStyle='#000';ell(g,21,28,8,11);ell(g,43,28,8,11);g.fillStyle='#1a0000';g.fillRect(20,38,2,18);g.fillRect(43,38,2,14);g.fillRect(30,50,4,2);}
  else{g.fillStyle=type==='blank'?'#e6e2d6':'#d8d2c4';g.fillRect(0,0,64,64);g.fillStyle='rgba(0,0,0,.16)';ell(g,20,26,7,4);ell(g,44,26,7,4);ell(g,32,40,3,6);if(type==='blank'){g.fillStyle='#000';ell(g,32,48,2,3);}}
}
Object.assign(FACE2,{
  carolina(g){g.fillStyle='#e8d2c4';g.fillRect(0,0,64,64);shadeFace(g,.5);
    socket(g,20,25,10);g.fillStyle='#f4efe4';ell(g,20,25,6,5);veins(g,20,25,7);g.fillStyle='#1a0000';ell(g,21,25,1.3,1.3);
    g.fillStyle='#2a0606';g.fillRect(31,30,3,30);for(let i=0;i<9;i++){g.fillStyle='#ece4c4';g.fillRect(29.5,31+i*3.2,2,1.6);g.fillRect(33.5,32+i*3.2,2,1.6);}
    drips(g,3,28,36,58,6);
    for(let i=0;i<26;i++){const x=rnd(-2,66);if(x>14&&x<26&&Math.random()<.7)continue;g.fillStyle=`rgba(${8+rnd(0,10)|0},${8+rnd(0,8)|0},12,${.85+rnd(0,.15)})`;g.beginPath();g.moveTo(x-2,0);g.quadraticCurveTo(x+rnd(-4,4),32,x+rnd(-3,3),64);g.lineTo(x+rnd(1,3),64);g.quadraticCurveTo(x+rnd(-3,3),32,x+2,0);g.fill();}},
  carolinaJaw(g){g.fillStyle='#e8d2c4';g.fillRect(0,0,64,64);g.fillStyle='#4a0610';g.fillRect(0,0,64,34);for(let r=0;r<3;r++)for(let i=0;i<20;i++){const x=1+i*3.2+r*1.2,y=2+r*10;g.fillStyle=r===1?'#d8d0b0':'#f0ead6';g.beginPath();g.moveTo(x,y+8);g.lineTo(x+2.6,y+8);g.lineTo(x+1.3,y);g.fill();}drips(g,8,2,62,34,26,'rgba(200,200,170,.5)');},
  carolinaScare(g){g.fillStyle='#e8d2c4';g.fillRect(0,0,64,64);g.fillStyle='#0a0000';g.beginPath();g.ellipse(32,40,13,26,0,0,7);g.fill();
    for(let r=0;r<3;r++)for(let i=0;i<22;i++){const a=i/22*Math.PI*2,rx=12-r*3.5,ry=24-r*7;g.fillStyle=r?'#d8d0b0':'#f0ead6';g.save();g.translate(32+Math.cos(a)*rx,40+Math.sin(a)*ry);g.rotate(a+Math.PI/2);g.beginPath();g.moveTo(-1.1,0);g.lineTo(1.1,0);g.lineTo(0,4);g.fill();g.restore();}
    g.fillStyle='#f4efe4';ell(g,32,10,6,5);g.fillStyle='#000';ell(g,32,10,1.2,1.2);veins(g,32,10,7);
    for(let i=0;i<20;i++){const x=i<10?rnd(-4,16):rnd(48,68);g.fillStyle='rgba(8,8,12,.95)';g.fillRect(x,0,rnd(2,5),64);}},
  nina(g){g.fillStyle='#e8c0a0';g.fillRect(0,0,64,64);shadeFace(g,.45);
    g.strokeStyle='rgba(120,70,50,.6)';g.lineWidth=.6;for(let i=0;i<7;i++){g.beginPath();g.moveTo(10,10+i*2.2);g.quadraticCurveTo(32,7+i*2.2,54,10+i*2.2);g.stroke();}
    for(const s of[-1,1]){g.beginPath();g.moveTo(32+s*24,30);g.quadraticCurveTo(32+s*27,44,32+s*20,56);g.stroke();}
    g.fillStyle='#d8d8dc';g.fillRect(0,0,64,7);for(let i=0;i<10;i++){ell(g,i*7,6,5,4);}
    for(const x of[20,44]){g.fillStyle='#000';ell(g,x,26,7.5,7.5);g.fillStyle='#fff';g.fillRect(x-.5,26,1.2,1.2);g.strokeStyle='#b08a3a';g.lineWidth=1.6;g.beginPath();g.arc(x,26,8.5,0,7);g.stroke();}
    g.strokeStyle='#b08a3a';g.beginPath();g.moveTo(28,26);g.lineTo(36,26);g.stroke();
    g.fillStyle='#c89a80';ell(g,32,37,3.5,3);
    g.fillStyle='#3a0606';g.beginPath();g.moveTo(8,46);g.quadraticCurveTo(32,60,56,46);g.quadraticCurveTo(32,54,8,46);g.fill();
    for(let i=0;i<9;i++){if(i%3===1)continue;const x=13+i*4.6;g.fillStyle='#e8d890';g.fillRect(x,48+Math.sin(i/8*Math.PI)*4,2.6,4);}
    g.strokeStyle='rgba(180,20,40,.8)';g.lineWidth=1.4;g.beginPath();g.moveTo(6,45);g.quadraticCurveTo(32,62,58,45);g.stroke();drips(g,2,10,54,52,8);},
  pusha(g){g.fillStyle='#404147';g.fillRect(0,0,64,64);for(let i=0;i<220;i++){g.strokeStyle=`rgba(${70+rnd(0,40)|0},${70+rnd(0,40)|0},${78+rnd(0,40)|0},.6)`;g.lineWidth=.6;const x=rnd(0,64),y=rnd(0,64);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-2,2),y+rnd(2,5));g.stroke();}
    for(const x of[19,45]){g.fillStyle='#8a2a2a';ell(g,x,24,8,5.5);g.fillStyle='#f2ede2';ell(g,x,24,7,4.6);g.fillStyle='#5a3a1a';ell(g,x,24,3,3);g.fillStyle='#000';ell(g,x,24,1.4,1.4);g.fillStyle='#fff';g.fillRect(x-1.5,22.5,1,1);veins(g,x,24,6);
      g.fillStyle='#5d5e66';g.beginPath();g.moveTo(x-9,17);g.lineTo(x+9,15+(x<32?3:-3));g.lineTo(x+9,18);g.lineTo(x-9,20);g.fill();}
    g.fillStyle='#2a0a0a';g.fillRect(14,48,36,6);for(let i=0;i<11;i++){g.fillStyle='#ece4c4';g.fillRect(15+i*3.2,48,2.6,2.6);}g.fillStyle='#b06a6a';g.fillRect(14,47,36,1.2);g.fillRect(14,54,36,1.2);},
  masik(g){g.fillStyle='#0c0c0e';g.fillRect(0,0,64,64);g.fillStyle='#e8e8e4';ell(g,32,58,10,6);
    const E=[[18,22,6],[46,22,6],[26,12,3],[38,12,3],[12,34,3],[52,34,3]];for(const[x,y,r] of E){g.fillStyle='#c8e040';ell(g,x,y,r,r*.8);g.fillStyle='#000';ell(g,x,y,r*.18,r*.75);}
    g.fillStyle='#ff9aa8';ell(g,32,38,2.5,1.8);g.fillStyle='#3a0606';g.beginPath();g.moveTo(10,45);g.quadraticCurveTo(32,54,54,45);g.quadraticCurveTo(32,50,10,45);g.fill();for(let i=0;i<14;i++){g.fillStyle='#ece4c4';g.fillRect(12+i*3,46+Math.sin(i/13*Math.PI)*3,2,2.5);}},
  walross(g){g.fillStyle='#6a5048';g.fillRect(0,0,64,64);g.strokeStyle='rgba(30,20,15,.5)';g.lineWidth=.7;for(let i=0;i<16;i++){g.beginPath();g.moveTo(rnd(0,64),rnd(0,64));g.quadraticCurveTo(rnd(0,64),rnd(0,64),rnd(0,64),rnd(0,64));g.stroke();}
    for(const x of[27,37]){g.fillStyle='#f2ede2';ell(g,x,22,3,2.2);g.fillStyle='#2a1a0a';ell(g,x,22,1.2,1.2);}
    g.fillStyle='#8a6a5e';ell(g,32,38,14,9);g.fillStyle='#1a0a06';ell(g,28,33,1.5,2);ell(g,36,33,1.5,2);for(let i=0;i<20;i++){g.fillStyle='#2a1a14';g.fillRect(rnd(20,44),rnd(36,46),.8,.8);}
    g.fillStyle='#2a0404';g.fillRect(24,46,16,2.5);shadeFace(g,.5);}
});
const faceT={};['carolina','carolinaJaw','nina','pusha','masik','walross','grin','eyes','bag','mouth','child','blank','mannequin','leiter','leiterJaw','jaw','dollJaw','skinJaw','sewn','melted','skinless','doll'].forEach(k=>faceT[k]=ctex(128,128,g=>{g.scale(2,2);drawFace(g,k);}));
const bx=(par,w,h,d,mat,x,y,z)=>{const m=new THREE.Mesh(geoBox,mat);m.scale.set(w,h,d);m.position.set(x,y,z);par.add(m);return m;};
function creature(o){const g=new THREE.Group();const hs=o.hs||1,w=o.w||.5,L=o.legLen||.9,Tt=o.torso||.7,N=o.neck||.15,A=o.arm||.75;
  const skin=lam({color:o.skin}),cloth=lam({color:o.cloth??o.skin}),pants=lam({color:o.pants??0x141414}),mouthM=lam({color:0x2a0303});
  const seg=(par,sw,len,d,mat,y)=>{const m=new THREE.Mesh(geoBox,mat);m.scale.set(sw,len,d);m.position.y=y;par.add(m);return m;};
  const piv=(par,x,y,z)=>{const p=new THREE.Group();p.position.set(x,y,z);par.add(p);return p;};
  const hips=piv(g,0,L,0);const c={g,hs,L,fingers:[],p:{hips}};
  for(const s of[-1,1]){const th=piv(hips,s*w*.24,0,0);seg(th,w*.26,L*.52,.18*(o.limb||1),pants,-L*.26);const kn=piv(th,0,-L*.5,0);seg(kn,w*.22,L*.5,.15,o.bareLegs?skin:pants,-L*.25);const ft=seg(kn,w*.24,.07,.3,lam({color:0x111111}),-L*.5);ft.position.z=.07;
    c.p[s<0?'thighL':'thighR']=th;c.p[s<0?'kneeL':'kneeR']=kn;}
  const spine=piv(hips,0,0,0);c.p.spine=spine;seg(spine,w,Tt,.3,cloth,Tt/2);
  if(o.ribs){const rm=lam({color:0xe8e0c8}),dk=lam({color:0x3a1a14});const pt=new THREE.Mesh(geoBox,dk);pt.scale.set(w*.5,Tt*.5,.02);pt.position.set(0,Tt*.55,.151);spine.add(pt);for(let i=0;i<6;i++){const r=new THREE.Mesh(geoBox,rm);r.scale.set(w*.44,.022,.02);r.position.set(0,Tt*.35+i*Tt*.07,.163);r.rotation.z=(i%2?.08:-.08);spine.add(r);}}
  if(o.tag){const tg=new THREE.Mesh(new THREE.PlaneGeometry(.34,.1),basic({map:o.tag}));tg.position.set(w*.22,Tt*.8,.155);spine.add(tg);}
  const mkArm=(s,y,len,par)=>{const lw=o.limb||1;const sh=piv(par,s*(w/2+.05*lw),y,0);seg(sh,.1*lw,len*.5,.1*lw,o.bareArms?skin:cloth,-len*.25);const el=piv(sh,0,-len*.5,0);seg(el,.085*lw,len*.48,.085*lw,skin,-len*.24);const hd=piv(el,0,-len*.48,0);seg(hd,.13,.1,.05,skin,-.05);
    const fl=o.finger||.12;for(let i=0;i<4;i++){const f=piv(hd,-.05+i*.033,-.09,0);seg(f,.018,fl,.018,skin,-fl/2);c.fingers.push(f);}return[sh,el];};
  [c.p.armL,c.p.elbowL]=mkArm(-1,Tt-.06,A,spine);[c.p.armR,c.p.elbowR]=mkArm(1,Tt-.06,A,spine);
  c.extra=[];for(let i=0;i<(o.extraArms||0);i++){const[sh]=mkArm(i%2?1:-1,Tt*(.55-Math.floor(i/2)*.22),A*.85,spine);c.extra.push(sh);}
  const neck=piv(spine,0,Tt,0);c.p.neck=neck;seg(neck,.09,N,.09,skin,N/2);
  const head=piv(neck,0,N,0);
  const fm=lam({map:faceT[o.face]||faceT.blank});const sk=new THREE.Mesh(geoBox,[skin,skin,skin,skin,fm,skin]);sk.scale.set(.36*hs,.5*hs,.36*hs);sk.position.y=.27*hs;head.add(sk);
  const mo=new THREE.Mesh(geoBox,mouthM);mo.scale.set(.28*hs,.1*hs,.3*hs);mo.position.set(0,.0,0);head.add(mo);
  const jaw=piv(head,0,.03*hs,-.15*hs);const jm=lam({map:faceT[o.jawTex||'jaw']});const jb=new THREE.Mesh(geoBox,[skin,skin,skin,skin,jm,skin]);jb.scale.set(.32*hs,.13*hs,.34*hs);jb.position.set(0,-.065*hs,.155*hs);jaw.add(jb);
  Object.assign(c,{head,jaw,armL:c.p.armL,armR:c.p.armR,legL:c.p.thighL,legR:c.p.thighR,headH:L+Tt+N+.3*hs,ph:Math.random()*6,acc:0});
  scene.add(g);return c;}
// Stop-Motion-Animation: Pose nur ein paar Mal pro Sekunde, mit Zittern – wirkt absichtlich unnatürlich
function animC(c,mode,dt,o={}){c.ph+=dt*(o.speed||1);c.acc=Math.max(0,c.acc)+dt;if(c.acc<1/(o.fps||12))return false;c.acc=0;
  const P=c.p,ph=c.ph,jt=o.jit??.05,j=()=>rnd(-jt,jt),a=o.amp||1,hu=o.hunch??.3;
  if(mode==='walk'||mode==='limp'){const s=Math.sin(ph),s2=-s;
    P.hips.position.y=c.L+Math.abs(Math.cos(ph))*.05*a;P.hips.rotation.set(0,0,Math.sin(ph)*.07);
    P.spine.rotation.set(hu+j(),Math.sin(ph)*.1,j());
    P.thighL.rotation.x=-s*.55*a+j();P.kneeL.rotation.x=Math.max(0,Math.sin(ph-1.2))*1*a;
    P.thighR.rotation.x=-s2*.55*a+j();P.kneeR.rotation.x=Math.max(0,Math.sin(ph+Math.PI-1.2))*1*a;
    if(mode==='limp'){P.thighR.rotation.x=.45;P.kneeR.rotation.x=.25;P.hips.rotation.z=.18;P.spine.rotation.z=-.2;}
    P.armL.rotation.set(s*.3*a+(o.armUp||0)+j(),0,-.06);P.elbowL.rotation.x=-.2-Math.max(0,s)*.35+j();
    P.armR.rotation.set(s2*.3*a+(o.armUp||0)+j(),0,.06);P.elbowR.rotation.x=-.2-Math.max(0,s2)*.35+j();
    P.neck.rotation.x=-hu*.7+j();}
  else if(mode==='crawl'){const s=Math.sin(ph),cs=Math.cos(ph);
    P.hips.position.y=c.L*.62+Math.abs(cs)*.1;P.hips.rotation.set(0,0,j()*2);
    P.spine.rotation.set(1.22+Math.sin(ph*2)*.09+j(),s*.14,j()*2);
    P.thighL.rotation.x=-.95+s*.75+j();P.kneeL.rotation.x=1.35+cs*.5;
    P.thighR.rotation.x=-.95-s*.75+j();P.kneeR.rotation.x=1.35-cs*.5;
    P.armL.rotation.set(-1.2-s*.9+j(),0,-.3);P.elbowL.rotation.x=-.45+Math.max(0,-s)*.7;
    P.armR.rotation.set(-1.2+s*.9+j(),0,.3);P.elbowR.rotation.x=-.45+Math.max(0,s)*.7;
    P.neck.rotation.x=-1.1+j()*2;}
  else{P.hips.position.y=c.L;P.hips.rotation.set(0,0,0);const le=o.lean||0;
    P.spine.rotation.set(le+j(),0,j()+(o.tiltBody||0));P.thighL.rotation.x=0;P.kneeL.rotation.x=.05;P.thighR.rotation.x=0;P.kneeR.rotation.x=.05;
    P.armL.rotation.set((o.armUp||0)+j()*2,0,-.1+j());P.elbowL.rotation.x=-.15+j()*2;
    P.armR.rotation.set((o.armUp||0)+j()*2,0,.1+j());P.elbowR.rotation.x=-.15+j()*2;
    P.neck.rotation.x=-le*.8+j();}
  for(const f of c.fingers)f.rotation.x=-.25+rnd(-.5,.5)*(o.twitch??.6);
  c.extra.forEach((e,i)=>{e.rotation.x=Math.sin(ph*1.7+i)*.9-.7;e.rotation.z=(i%2?1:-1)*(.7+Math.sin(ph*1.3+i)*.4);});
  return true;}
function faceTo(o,dx,dz,dt,sp=6){const tr=Math.atan2(dx,dz);let d=tr-o.g.rotation.y;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;o.g.rotation.y+=d*Math.min(1,dt*sp);}
// Ruslan
function mkRuslan(){const MG=creature({legLen:1.5,torso:1.0,neck:.6,arm:2.05,finger:.34,w:.56,hs:1.15,skin:0xcfc6ae,cloth:0x1e4aa0,pants:0x18181e,face:'leiter',jawTex:'leiterJaw',ribs:true,bareArms:true,tag:textTex('RUSLAN',{fg:'#000',bg:'#ddd',font:'bold 30px Arial',w:160,h:44})});
{const wh=lam({color:0xeeeeea}),bl=lam({color:0x1e4aa0});const sp=MG.p.spine;
 for(let i=0;i<3;i++)bx(sp,.57,.05,.31,wh,0,.25+i*.28,0);
 const cape=new THREE.Group();cape.position.set(0,.95,-.17);sp.add(cape);MG.cape=cape;
 for(let i=0;i<7;i++){const len=rnd(1.1,1.7);bx(cape,.11,len*.45,.02,wh,-.33+i*.11,-len*.225,0);bx(cape,.11,len*.55,.02,bl,-.33+i*.11,-len*.45-len*.275,0);}}

return MG;}
function mkCaro(){const CA=creature({legLen:1.0,torso:1.05,neck:.12,arm:1.05,finger:.26,w:1.05,hs:1.55,limb:2.4,skin:0xe8d2c4,cloth:0x141418,pants:0x141418,face:'carolina',jawTex:'carolinaJaw',bareArms:true});
{const sk=lam({color:0xc8ab9c}),sp=CA.p.spine;const S1=new THREE.SphereGeometry(1,9,7);
 const b1=new THREE.Mesh(S1,sk);b1.scale.set(.62,.48,.5);b1.position.set(0,.22,.32);sp.add(b1);const b2=new THREE.Mesh(S1,sk);b2.scale.set(.52,.34,.42);b2.position.set(0,-.08,.36);sp.add(b2);
 const nv=new THREE.Mesh(S1,lam({color:0x8a5a4a}));nv.scale.set(.04,.04,.02);nv.position.set(0,.1,.82);sp.add(nv);CA.belly=[b1,b2];
 const hm=lam({color:0x0e0e12});CA.hair=[];const hs=CA.hs;bx(CA.head,.4*hs,.08*hs,.4*hs,hm,0,.54*hs,0);
 for(let i=0;i<16;i++){const fr=i<8;const x=fr?(-.2+i*.055)*hs:(i%2?-1:1)*.2*hs,z=fr?.2*hs:(-.18+(i-8)*.05)*hs;if(fr&&(i===2||i===3))continue;const len=rnd(.6,1.3);const s=new THREE.Group();s.position.set(x,.55*hs,z);CA.head.add(s);bx(s,.06,len,.04,hm,0,-len/2,0);CA.hair.push(s);}}
Object.assign(CA,{x:-16,z:-9,home:{x:-16,z:-9},active:false,state:'sleep',tx:0,tz:0,sniffT:0,stepT:0,breathT:0,path:null});CA.g.visible=false;return CA;}
function mkNina(){const NI=creature({legLen:.85,torso:.85,neck:.8,arm:1.05,finger:.3,w:.64,hs:1.15,skin:0xe8c0a0,cloth:0xa04a6a,pants:0x5a4a6a,face:'nina',jawTex:'jaw'});
{const sk=NI.p;const rock=lam({color:0x5a4a6a});const r=new THREE.Mesh(new THREE.CylinderGeometry(.3,.55,.9,8),rock);r.position.y=-.4;sk.hips.add(r);
 const gr=lam({color:0xd8d8dc});for(let i=0;i<12;i++){const a=i/12*Math.PI*2;bx(NI.head,.18,.16,.18,gr,Math.cos(a)*.2,.56+(i%3)*.05,Math.sin(a)*.2-.03);}
 const br=new THREE.Group();br.position.set(0,-.5,.05);NI.p.elbowR.add(br);br.rotation.x=-1.25;NI.broom=br;
 bx(br,.05,1.9,.05,lam({color:0x8a5a2a}),0,-.7,0);const bh=new THREE.Mesh(new THREE.CylinderGeometry(.1,.4,.75,8),lam({color:0xe0bc5a}));bh.position.y=-1.95;br.add(bh);bx(br,.3,.06,.3,lam({color:0xb03a3a}),0,-1.62,0);
 for(let i=0;i<5;i++)bx(br,.06,.06,.06,lam({color:0x6a0a0a}),rnd(-.25,.25),-2.25,rnd(-.25,.25));}
Object.assign(NI,{x:0,z:0,dir:1,path:null,on:false,st:0,ht:0,zEnd:0});NI.g.visible=false;return NI;}
function mkMasik(ghost){const g=new THREE.Group();const m=ghost?basic({color:0x60ffa0,transparent:true,opacity:.3,depthWrite:false}):lam({color:0x0c0c0e}),wh=ghost?m:lam({color:0xe8e8e4}),eye=basic({color:0xc8e040});
  bx(g,.42,.36,1.3,m,0,.6,0);for(let i=0;i<4;i++)bx(g,.12,.03,.14,wh,rnd(-.15,.15),.79,rnd(-.5,.5));
  const legs=[];for(const[x,z]of[[.15,.5],[-.15,.5],[.15,-.5],[-.15,-.5]]){const l=new THREE.Group();l.position.set(x,.45,z);g.add(l);bx(l,.07,.55,.07,m,0,-.27,0);legs.push(l);}
  const head=new THREE.Group();head.position.set(0,.85,.72);g.add(head);bx(head,.4,.36,.36,m,0,0,0).material=ghost?m:[m,m,m,m,lam({map:faceT.masik}),m];
  for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.ConeGeometry(.07,.18,4),m);e.position.set(s*.13,.24,-.02);head.add(e);const h=new THREE.Mesh(new THREE.ConeGeometry(.04,.3,5),ghost?m:lam({color:0x3a1a10}));h.position.set(s*.08,.3,.05);h.rotation.z=-s*.5;h.rotation.x=-.4;head.add(h);}
  if(!ghost)for(const[x,y]of[[-.1,.05],[.1,.05],[-.05,.12],[.05,.12],[-.14,-.02],[.14,-.02]])bx(head,.07,.05,.01,eye,x,y,.185);
  const tail=new THREE.Group();tail.position.set(0,.7,-.65);g.add(tail);let par=tail;const segs=[];for(let i=0;i<6;i++){const s=new THREE.Group();s.position.set(0,.12,-.04);par.add(s);bx(s,.06,.14,.06,m,0,.07,0);segs.push(s);par=s;}
  const cape=new THREE.Group();cape.position.set(0,.8,.45);g.add(cape);for(let i=0;i<5;i++)bx(cape,.12,.02,rnd(.8,1.2),ghost?m:lam({color:0x4a0a10}),-.24+i*.12,0,-.5);
  scene.add(g);return{g,head,legs,segs,cape};}
function mkBern(){const g=new THREE.Group();const sk=lam({color:0x8a7468}),sk2=lam({color:0x6e5650}),fl=lam({color:0x5a0c0c}),dk=basic({color:0x050000}),th=lam({color:0xece2c0}),nail=lam({color:0x8a7a50}),pale=lam({color:0xd8c0b0});
  const S1=new THREE.SphereGeometry(1,12,10);
  const body=new THREE.Mesh(S1,sk);body.scale.set(1.45,1.5,1.25);body.position.y=2.0;g.add(body);
  const low=new THREE.Mesh(S1,sk2);low.scale.set(1.3,.85,1.15);low.position.y=1.05;g.add(low);
  for(let i=0;i<3;i++){const f=new THREE.Mesh(new THREE.TorusGeometry(1,.07,5,18),sk2);f.rotation.x=Math.PI/2;f.scale.set(1.32-i*.1,1.18-i*.08,1);f.position.y=1.45+i*.6;g.add(f);}
  for(let i=0;i<14;i++){const v=new THREE.Mesh(geoBox,lam({color:0x6a3a4a}));v.scale.set(.03,rnd(.4,.9),.03);const a=rnd(-1.2,1.2);v.position.set(Math.sin(a)*1.38,rnd(1.4,2.6),Math.cos(a)*1.2-.05);v.rotation.set(rnd(-.4,.4),a,rnd(-.6,.6));g.add(v);}
  const maw=new THREE.Group();maw.position.set(0,1.85,1.27);g.add(maw);
  const hole=new THREE.Mesh(new THREE.CircleGeometry(.9,24),dk);hole.scale.set(.85,1.2,1);maw.add(hole);
  const throat=new THREE.Mesh(new THREE.CircleGeometry(.55,16),lam({color:0x3a0404}));throat.scale.set(.85,1.2,1);throat.position.z=-.02;maw.add(throat);hole.position.z=.01;
  const lip=new THREE.Mesh(new THREE.TorusGeometry(.9,.14,6,26),fl);lip.scale.set(.85,1.2,1);maw.add(lip);
  const rings=[];for(let r=0;r<3;r++){const ring=new THREE.Group();ring.position.z=.04-r*.1;ring.scale.set(.85*(1-r*.22),1.2*(1-r*.22),1);maw.add(ring);const n=24-r*5;for(let k=0;k<n;k++){const a=k/n*Math.PI*2;const t=new THREE.Mesh(new THREE.ConeGeometry(.07,.34,4),th);t.position.set(Math.cos(a)*.82,Math.sin(a)*.82,0);t.rotation.z=a+Math.PI/2;ring.add(t);}rings.push(ring);}
  const vic=new THREE.Group();maw.add(vic);const pant=lam({color:0x2a3a5a}),shoe=lam({color:0x111111});
  const vl=[];for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*.12,-.2,.05);vic.add(l);bx(l,.18,.18,.95,pant,0,0,.47);bx(l,.2,.2,.32,shoe,0,-.03,1.02);vl.push(l);}
  const hand=new THREE.Group();hand.position.set(.62,.62,.1);hand.rotation.z=-.5;maw.add(hand);bx(hand,.1,.38,.08,pale,0,.15,0);for(let i=0;i<4;i++)bx(hand,.025,.18,.025,pale,-.04+i*.027,.4,0);
  const head=new THREE.Group();head.position.set(0,3.58,.2);g.add(head);const hm=new THREE.Mesh(geoBox,[sk,sk,sk,sk,lam({map:faceT.grin}),sk]);hm.scale.set(.3,.34,.28);head.add(hm);
  const arms=[];for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*1.38,2.7,0);g.add(a);bx(a,.15,1.5,.15,sk,0,-.75,0);const fa=new THREE.Group();fa.position.y=-1.5;a.add(fa);bx(fa,.12,1.05,.12,sk,0,-.52,0);for(let i=0;i<4;i++)bx(fa,.03,.34,.03,nail,-.05+i*.033,-1.18,.03);arms.push({a,fa});}
  const legs=[];for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*.62,.8,0);g.add(l);bx(l,.44,.82,.44,sk2,0,-.4,0);legs.push(l);}
  g.visible=false;scene.add(g);
  return{g,body,low,maw,rings,vic,vl,hand,head,arms,legs,x:0,z:0,active:false,state:'roam',open:0,stepT:0,gulpT:0,talkT:8,suckT:0,tired:0,path:null,wt:null};}
function starGeo(r){const st=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,rr=i%2?r*.4:r;if(i)st.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);else st.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);}return new THREE.ShapeGeometry(st);}
function mkStarShield(r){const g=new THREE.Group();const blood=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const q=cv.getContext('2d');q.fillStyle='#4a6890';q.fillRect(0,0,64,64);for(let i=0;i<40;i++){q.fillStyle=`rgba(${rnd(60,120)|0},0,0,${rnd(.4,.9)})`;q.beginPath();q.ellipse(rnd(0,64),rnd(20,64),rnd(1,6),rnd(2,9),0,0,7);q.fill();}q.fillStyle='rgba(90,0,0,.85)';for(let i=0;i<6;i++)q.fillRect(rnd(5,59),rnd(0,40),rnd(1,3),rnd(10,30));q.strokeStyle='rgba(20,20,30,.8)';q.beginPath();q.moveTo(10,8);q.lineTo(30,30);q.lineTo(22,55);q.stroke();const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t;})();
  const pm=lam({map:blood});const plate=new THREE.Mesh(new THREE.CylinderGeometry(r,r,r*.14,6),[lam({color:0x3a4a6a}),pm,pm]);plate.rotation.x=Math.PI/2;g.add(plate);const rim=new THREE.Mesh(new THREE.TorusGeometry(r,r*.08,6,6),lam({color:0x9a7a2a}));rim.rotation.z=Math.PI/6;g.add(rim);
  const st=new THREE.Mesh(starGeo(r*.55),lam({color:0xd8d4c8,side:THREE.DoubleSide}));st.position.z=r*.08;g.add(st);const st2=st.clone();st2.position.z=-r*.08;g.add(st2);for(let i=0;i<6;i++){const d=new THREE.Mesh(geoBox,lam({color:0x5a0000}));d.scale.set(.02,rnd(.05,.18),.01);d.position.set(rnd(-.2,.2),rnd(-.25,.1),r*.09);g.add(d);}return g;}
function mkPusha(){const g=new THREE.Group();const f=[0x2b2c30,0x404147,0x5d5e66,0x8a8b93].map(c=>lam({color:c}));
  bx(g,1.6,1.5,1.8,f[0],0,1.1,-.2);bx(g,1.25,1.3,.8,f[1],0,1.85,.55);for(const s of[-1,1]){bx(g,.3,1.5,.3,f[1],s*.45,.75,.95);bx(g,.4,.18,.45,f[2],s*.45,.09,1.1);bx(g,.6,.8,1.05,f[0],s*.78,.5,-.3);}
  for(let i=0;i<40;i++)bx(g,rnd(.15,.3),rnd(.15,.3),rnd(.15,.3),f[(Math.random()*3)|0],rnd(-.8,.8),rnd(.4,2.4),rnd(-1,1));
  const head=new THREE.Group();head.position.set(0,3.0,.85);g.add(head);
  const sk=new THREE.Mesh(geoBox,[f[1],f[1],f[1],f[1],lam({map:faceT.pusha}),f[1]]);sk.scale.set(1.05,.95,.9);head.add(sk);
  bx(head,.5,.32,.45,f[2],0,-.28,.6);bx(head,.2,.14,.12,lam({color:0x141417}),0,-.18,.84);
  for(const s of[-1,1]){const e=bx(head,.26,.95,.16,f[0],s*.62,-.3,0);e.rotation.z=s*.12;for(let i=0;i<3;i++){const m=new THREE.Group();m.position.set(s*(.14+i*.05),-.36,.8);head.add(m);bx(m,.05,.9-i*.15,.05,f[3],0,-.45+i*.07,0);m.rotation.z=s*.25;}}
  const tail=bx(g,.18,.18,.9,f[1],0,.6,-1.3);
  g.position.set(-23.5,0,18.3);g.rotation.y=Math.PI;g.scale.setScalar(1.25);scene.add(g);cols.push({x0:-24.5,x1:-22.5,z0:17.3,z1:19.4});return{g,head,tail};}
function mkCap(){const c=creature({legLen:1.15,torso:1.0,neck:.16,arm:1.15,finger:.2,w:.74,hs:1.05,skin:0x8a9098,cloth:0x18284a,pants:0x141c30,face:'blank',jawTex:'jaw'});
  const helm=new THREE.Mesh(geoBox,lam({color:0x2a3a5a}));helm.scale.set(.42,.42,.42);helm.position.y=.3;c.head.add(helm);const vis=new THREE.Mesh(geoBox,basic({color:0x050505}));vis.scale.set(.36,.14,.05);vis.position.set(0,.32,.2);c.head.add(vis);
  for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.03,6,4),basic({color:0xff2020}));e.position.set(s*.08,.33,.23);c.head.add(e);}
  const star=new THREE.Mesh(starGeo(.16),basic({color:0xd8d8d8,side:THREE.DoubleSide}));star.position.set(0,.7,.165);c.p.spine.add(star);
  const stex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');for(let r=30;r>2;r-=6){g.fillStyle=(r/6|0)%2?'#6a6e74':'#3a2a24';g.beginPath();g.arc(32,32,r,0,Math.PI*2);g.fill();}g.strokeStyle='#8a1a10';g.lineWidth=3;g.beginPath();for(let a=0;a<12;a+=.2){const r=a*2.4;g.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r);}g.stroke();for(let i=0;i<30;i++){g.fillStyle='rgba(90,20,10,.5)';g.fillRect(Math.random()*64,Math.random()*64,2,2);}const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t;})();
  void stex;const sh=mkStarShield(.44);sh.position.set(0,-.45,.17);c.p.elbowL.add(sh);
  {const cape=new THREE.Group();cape.position.set(0,.95,-.17);c.p.spine.add(cape);c.cape=cape;const cb=lam({color:0x1a2a5a}),cr=lam({color:0x6a0a0a});for(let i=0;i<8;i++){const len=rnd(1.2,1.9);bx(cape,.1,len,.025,i%3===1?cr:cb,-.35+i*.1,-len/2,0);if(Math.random()<.6)bx(cape,.1,rnd(.1,.3),.03,lam({color:0x3a0000}),-.35+i*.1,-len+rnd(.1,.4),.01);}}
  for(let i=0;i<9;i++){const b2=bx(c.p.spine,rnd(.05,.12),rnd(.05,.2),.02,lam({color:0x4a0000}),rnd(-.28,.28),rnd(.2,.9),.16);void b2;}
  const fly=sh.clone();fly.visible=false;scene.add(fly);
  c.g.visible=false;return Object.assign(c,{shield:sh,fly,arm:c.p.armR,armR:c.p.armR,x:0,z:0,active:false,cd:6,st:'hunt',t:0});}
function mkDoll(){return creature({legLen:.95,torso:.68,neck:.14,arm:.78,w:.5,skin:0xe0dccf,cloth:0xe0dccf,pants:0xe0dccf,face:'doll',jawTex:'dollJaw',bareLegs:true});}
// ---------- Bau + Animation ----------
const take = (g) => { if (g.parent) g.parent.remove(g); g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); return g; };
function cAnim(c, o) { let last = null; return (t) => { const dt = last === null ? .016 : Math.min(.1, Math.max(0, t - last)); last = t; try { animC(c, 'walk', dt * 1.2, Object.assign({ speed: 3, fps: 9, hunch: .35, jit: .05 }, o || {})); } catch (e) { /* egal */ } }; }
const B = {
  ruslan() { const c = mkRuslan(); const g = take(c.g); g.userData.anim = cAnim(c, { hunch: .45, fps: 9 }); g.userData.rich = c; return g; },
  carolina() { const c = mkCaro(); const g = take(c.g); g.userData.anim = cAnim(c, { fps: 7, amp: .55, hunch: .35, armUp: -.55, jit: .04 }); return g; },
  nina() { const c = mkNina(); const g = take(c.g); const an = cAnim(c, { fps: 7, hunch: .75, amp: .5, jit: .05 }); g.userData.anim = (t) => { an(t); c.p.armR.rotation.set(-.9, 0, 0); c.broom.rotation.set(-1.25, Math.sin(t * 3.2) * .9, 0); }; return g; },
  bernhard() { const b = mkBern(); const g = take(b.g); g.userData.anim = (t) => { const sw = Math.sin(t * 2); b.legs[0].rotation.x = sw * .45; b.legs[1].rotation.x = -sw * .45; b.body.rotation.z = sw * .06; b.rings.forEach((r, i) => r.rotation.z = t * (i % 2 ? -1 : 1)); const ms = .6 + Math.max(0, Math.sin(t * .9)) * .3; b.maw.scale.set(ms, ms, 1); b.arms.forEach((a, i) => { a.a.rotation.x = (i ? sw : -sw) * .25 + .1; }); }; return g; },
  masik() { const m = mkMasik(false); const g = take(m.g); g.userData.anim = (t) => { m.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 6 + (i % 2 ? Math.PI : 0)) * .5); m.segs.forEach((s, i) => s.rotation.x = Math.sin(t * 2 + i * .6) * .3); m.head.rotation.z = Math.sin(t * .6) > .85 ? Math.PI : Math.sin(t * 2) * .15; }; return g; },
  pusha() { const p = mkPusha(); const g = take(p.g); g.userData.anim = (t) => { p.tail.rotation.y = Math.sin(t * 3) * .4; p.head.rotation.z = Math.sin(t * .7) * .3; g.children[0] && (g.children[0].position.y = 1.1 + Math.abs(Math.sin(t * 4)) * .05); }; return g; },
  kapitaen() { const c = mkCap(); if (c.fly && c.fly.parent) c.fly.parent.remove(c.fly); const g = take(c.g); const an = cAnim(c, { fps: 8, hunch: .2 }); g.userData.anim = (t) => { an(t); if (c.cape) c.cape.rotation.x = .15 + Math.sin(t * 1.3) * .08; }; return g; },
  doll() { const c = mkDoll(); const g = take(c.g); g.userData.anim = cAnim(c, { fps: 4, jit: .12 }); return g; }
};
B.kapitaen2 = B.kapitaen;
window.RICHMON = { has: (k) => !!B[k], build: (k) => B[k]() };
})();
