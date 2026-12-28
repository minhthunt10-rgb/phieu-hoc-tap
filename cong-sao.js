/* Kiểu trời sao cho cổng học viên: nền sao, chòm sao các buổi học, sao bắn. Chỉ là hình, không đụng tới dữ liệu. */
(function(){
  const $=s=>document.querySelector(s),KEY='gwe-cong-hieu-ung',it=matchMedia('(prefers-reduced-motion:reduce)');
  let on=true;try{on=localStorage.getItem(KEY)!=='0';}catch(e){}
  const bat=()=>on&&!it.matches,e2=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  document.body.insertAdjacentHTML('afterbegin','<div id="nen"></div><canvas id="sky" aria-hidden="true"></canvas><canvas id="fx" aria-hidden="true"></canvas>');
  // ---- hình vẽ
  const sao5=(x,y,R,a)=>`<path d="M${[...Array(10)].map((_,i)=>{const t=(i*36-90)*Math.PI/180,q=i%2?R*.5:R;return(x+q*Math.cos(t)).toFixed(1)+' '+(y+q*Math.sin(t)).toFixed(1);}).join('L')}Z" stroke-linejoin="round" ${a}/>`;
  const tia=(x,y,R,d)=>`<path class="lap" style="animation-delay:-${d}s" d="M${x} ${y-R}Q${x} ${y} ${x+R} ${y}Q${x} ${y} ${x} ${y+R}Q${x} ${y} ${x-R} ${y}Q${x} ${y} ${x} ${y-R}Z" fill="#fff3c4"/>`;
  const oc=(x,y,g)=>`<g transform="translate(${x} ${y}) rotate(${g})"><g class="snail"><path d="M-50 0C-38-9-20-11 8-10 22-10 21-32 32-39 44-46 58-37 54-23 51-8 40 0 24 0Z" fill="#ffdca8"/><path d="M-50 0C-38-5-10-5 20-6 38-7 49-13 54-24 52-8 40 0 24 0Z" fill="#f3b873"/><path d="M38-40L34-57M47-39L53-55" stroke="#f3b873" stroke-width="3.5" stroke-linecap="round"/><circle cx="34" cy="-58" r="3.5" fill="#5b3413"/><circle cx="54" cy="-56" r="3.5" fill="#5b3413"/><path d="M42-22q5 4 9-1" fill="none" stroke="#5b3413" stroke-width="2.2" stroke-linecap="round"/><circle cx="-9" cy="-31" r="26" fill="#ee7d2b"/><path d="M-35-31a26 26 0 0 0 52 0 30 30 0 0 1-52 0z" fill="#cf5f14"/><path d="M-9-31c3-4 8 0 6 5-3 6-13 5-15-3-2-10 8-17 17-13 10 4 13 16 6 25" fill="none" stroke="#fff1d6" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="-37" r="33" fill="#bff3ff" fill-opacity=".2" stroke="#e4fbff" stroke-width="3"/><path d="M24-55a26 26 0 0 1 14-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M18-8q24 9 48 0" fill="none" stroke="#ffd45e" stroke-width="6" stroke-linecap="round"/></g></g>`;
  const CS=[[50,262],[150,196],[252,236],[352,166],[462,196],[575,92]],ln=(a,b,x)=>a.length>1?`<path d="M${a.map(p=>p.join(' ')).join('L')}" fill="none" stroke="${b}" ${x} stroke-linecap="round" stroke-linejoin="round"/>`:'';
  // tối đa 4 buổi gần nhất + tối đa 2 buổi sắp tới; buổi nghỉ là sao rỗng
  window.chomSao=function(ss,tot){
    if(!ss.length)return '';
    const so=x=>parseInt(String(x.fNo).split('+').pop())||0,cuoi=so(ss[ss.length-1]);
    const D=ss.slice(-4).map(x=>({n:String(x.fNo||'?').replace(/\s/g,''),c:x.abs?3:1})),n=D.length;
    for(let k=cuoi+1;cuoi&&k<=tot&&D.length<n+2;k++)D.push({n:String(k),c:k===cuoi+1?2:0});
    const P=CS.slice(0,D.length),[ox,oy]=P[n-1],nghi=D.some(d=>d.c===3);
    return `<svg class="pic" viewBox="0 20 640 316" role="img" aria-label="Các buổi gần nhất: ${e2(D.slice(0,n).map(d=>d.n+(d.c===3?' (nghỉ)':'')).join(', '))}${D[n]?'. Buổi tới: '+e2(D[n].n):''}"><path d="M150 40a44 44 0 1 0 40 62 36 36 0 1 1-40-62z" fill="#ffe9a8"/>${tia(250,70,13,.4)+tia(470,52,10,1.2)+tia(60,150,9,1.9)+tia(610,220,12,.8)+tia(300,300,8,1.5)}${ln(P.slice(n-1),'#ffffff70','stroke-width="3" stroke-dasharray="2 11"')+ln(P.slice(0,n),'#ffd45e40','stroke-width="13"')+ln(P.slice(0,n),'#ffd45e','stroke-width="4"')}${P.map(([x,y],i)=>{const{c,n:t}=D[i],m=c===1?'#ffd45e':c===2?'#ff9a4a':'#2b625f';return(c===2?`<circle class="song" cx="${x}" cy="${y}" r="36" fill="none" stroke="#ff9a4a" stroke-width="4"/>`:c===1?`<circle class="lap" style="animation-delay:-${i*.6}s" cx="${x}" cy="${y}" r="39" fill="#ffd45e" fill-opacity=".22"/>`:'')+sao5(x,y,31,`fill="${m}" stroke="${c===1||c===2?m:'#8fbdb2'}" stroke-width="${c===1||c===2?6:3}"`)+`<text x="${x}" y="${y+8}" text-anchor="middle" font-size="${t.length>2?16:23}" fill="${c===1||c===2?'#3a1c00':'#e4f6f0'}">${e2(t)}</text>`;}).join('')}${oc(ox-4,oy-36,-8)}<text x="610" y="322" text-anchor="end" font-size="27" fill="#ffe9a8">${D[n]?'Buổi tới: buổi '+e2(D[n].n):'Đã học hết khóa'}${nghi?', sao rỗng là buổi nghỉ':''}</text></svg>`;
  };
  $('.auth-copy').insertAdjacentHTML('afterend',`<svg class="auth-pic" viewBox="0 90 640 200" aria-hidden="true"><defs><linearGradient id="mo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a0"/><stop offset=".5" stop-color="#ffe3a0" stop-opacity="0"/></linearGradient></defs><circle cx="320" cy="370" r="180" fill="url(#mo)"/>${tia(130,140,13,.3)+tia(500,130,14,.8)+tia(80,250,9,1.1)+tia(560,240,10,1.8)}${oc(316,192,-3)}</svg>`);
  // ---- hiệu ứng
  const cs=$('#sky'),cf=$('#fx'),g1=cs.getContext('2d'),g2=cf.getContext('2d'),MAU=['#ffd45e','#fff3c4','#ff9a4a','#7ff0c0'];
  let sao=[],hat=[],bang=null,cu=0,tr=0,chay=0,W=0,H=0;
  const tia2=(g,x,y,R,a)=>{g.beginPath();for(let i=0;i<4;i++){const t=a+i*Math.PI/2,u=t+Math.PI/4;g.lineTo(x+R*Math.cos(t),y+R*Math.sin(t));g.lineTo(x+R*.26*Math.cos(u),y+R*.26*Math.sin(u));}g.fill();};
  const co=()=>{const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;for(const[c,g]of[[cs,g1],[cf,g2]]){c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);}
    const n=Math.min(130,Math.round(W*H/7500));if(sao.length!==n)sao=[...Array(n)].map((_,i)=>({x:i%7?Math.random():.52+Math.random()*.47,y:Math.random(),r:i%7?.6+Math.random()*1.3:5+Math.random()*5,p:Math.random()*6.28,v:.6+Math.random()*1.2,m:MAU[i%9===0?3:i%5===0?2:i%2]}));troi(0);};
  const troi=t=>{g1.clearRect(0,0,W,H);for(const s of sao){g1.globalAlpha=bat()?.25+.75*Math.abs(Math.sin(s.p+t/1000*s.v)):.7;g1.fillStyle=s.m;if(s.r>4)tia2(g1,s.x*W,s.y*H,s.r,0);else{g1.beginPath();g1.arc(s.x*W,s.y*H,s.r,0,7);g1.fill();}}
    if(bang){const k=(t-bang.t)/900;if(k>1)bang=null;else{const x=bang.x-k*W*.4,y=bang.y+k*H*.3,l=g1.createLinearGradient(x,y,x+130,y-80);l.addColorStop(0,'#fff');l.addColorStop(1,'#ffffff00');g1.globalAlpha=1-k;g1.strokeStyle=l;g1.lineWidth=3;g1.beginPath();g1.moveTo(x,y);g1.lineTo(x+130,y-80);g1.stroke();}}
    else if(t>1500&&bat()&&Math.random()<.006)bang={t,x:W*(.5+Math.random()*.5),y:H*Math.random()*.3};g1.globalAlpha=1;};
  const vong=t=>{if(bat()&&t-cu>33){cu=t;troi(t);}requestAnimationFrame(vong);};
  const ve=t=>{const k=tr?Math.min(3,Math.max(.2,(t-tr)/16.7)):1;tr=t;g2.clearRect(0,0,W,H);hat=hat.filter(p=>p.s>0);for(const p of hat){p.x+=p.a*k;p.y+=p.b*k;p.b+=p.g*k;p.a*=.985**k;p.s-=p.d*k;p.q+=.09*k;g2.globalAlpha=Math.max(0,Math.min(1,p.s*1.6));g2.fillStyle=p.m;tia2(g2,p.x,p.y,p.r,p.q);}g2.globalAlpha=1;if(hat.length)requestAnimationFrame(ve);else chay=tr=0;};
  const ban=(x,y,n)=>{if(!bat()||hat.length>400)return;for(let i=0;i<n;i++){const t=Math.random()*6.28,v=2+Math.random()*7;hat.push({x,y,a:Math.cos(t)*v,b:Math.sin(t)*v-3,g:.16,s:1,d:.012+Math.random()*.014,r:5+Math.random()*9,q:t,m:MAU[i%4]});}if(!chay){chay=1;requestAnimationFrame(ve);}};
  window.mungSao=()=>[0,260,560].forEach((d,i)=>setTimeout(()=>ban(W*[.5,.25,.75][i],H*[.3,.38,.34][i],45),d));
  document.addEventListener('click',e=>{if(e.target.closest('.snail'))ban(e.clientX,e.clientY,40);});
  $('.wrap').insertAdjacentHTML('beforeend','<button type="button" id="tatfx"></button>');
  const nut=()=>{$('#tatfx').textContent=on?'Tắt hiệu ứng':'Bật hiệu ứng';document.body.classList.toggle('yen',!on);};
  $('#tatfx').onclick=()=>{on=!on;try{localStorage.setItem(KEY,on?'1':'0');}catch(e){}nut();troi(0);};
  nut();co();addEventListener('resize',co);requestAnimationFrame(vong);
})();
