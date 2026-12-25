/* ===== Tự chia lộ trình theo số buổi + số phút mỗi buổi (2026-12-25) =====
   lapLT({key, tu, den, n, phut, kt:{np,tv,nhanh}}) lấy nội dung buổi tu…den của lộ trình chuẩn (LT_HK), chia lại thành n buổi.
   - Việc bắt buộc trên lớp (từ mới, ngữ pháp A–F, cụm từ, kiểm tra) giữ đúng thứ tự trong sách, chia đều các buổi.
   - Mọi bài tập còn lại trong 2 cuốn sách: dư giờ thì làm trên lớp, không thì thành bài về nhà → không bài nào bị bỏ.
   - Thiếu giờ thì rút gọn (trên lớp c1→5, còn lại về nhà); vẫn thiếu thì báo cần thêm buổi hay thêm phút. */
(function(){
const L='ABCDEFGH';
// mỗi khối khác nhau số từ (H.nt) và số mục ngữ pháp; trang: P lý thuyết, Q bài luyện (khối 11 mỗi mục 1 trang nên chỉ có A)
const NT=H=>H.nt||52,tu1=H=>`1–${NT(H)/2}`,tu2=H=>`${NT(H)/2+1}–${NT(H)}`,pg=(x,j)=>x.P?x.P[j]:x.A+j,qg=(x,j)=>x.Q?x.Q[j]:x.A+j,cuoi=x=>L[x.m.length-1],e1=t=>/^Ex/.test(t)?t:'Ex 1 '+t;
function viec(H,tu,den,kt){ // → {C: việc trên lớp theo thứ tự, B: bài tập gắn sau việc nào}
  const C=[],B=[],us=new Set();H.buoi.slice(tu-1,den).forEach(b=>{if(/^\d/.test(b.u))us.add(b.u);});
  const c=(u,ty,ten,d,g)=>{C.push({u,ty,ten,d,g:g||d});return C.length-1;}; // d = dòng đủ giờ, g = dòng rút gọn
  const bt=(u,mon,ref,p,l,s,o)=>B.push({u,mon,ref,p,l,s,a:C.length-1,...o}); // p phút làm ở nhà, l/s phút làm/chữa nếu làm trên lớp
  for(let i=tu;i<=den;i++){const b=H.buoi[i-1],u=b.u;
    if(!/^\d/.test(u)){const r=b.tg.filter(x=>/[hlct]/.test(x[1]));
      if(b.q===3){c(u,'de',b.k,r,r.map(x=>x[1]==='c'?[15,...x.slice(1)]:x));}
      else c(u,'on',b.k,r,r.map(x=>[x[1]==='l'?20:10,...x.slice(1)]));
      const un=(b.k.match(/Unit (\d+)$/)||[])[1];
      b.next.split('\n').forEach(t=>{if(un&&us.has(un)&&/BTVN B/.test(t))return;B.push({u,line:t,p:15,a:C.length-1});});continue;}
    const x=H.raw[u],np=(j)=>{const f=[[8,'h','NP',`Slide Unit ${u}, mục ${L[j]}: ${x.m[j]} (sách tr${pg(x,j)})`]];
      const k=c(u,'np',L[j],[...f,[8,'l','NP',`Luyện tập ${L[j]} c1→5, c11→15/tr${qg(x,j)}`],[4,'c','NP',`Bấm slide chữa Luyện tập ${L[j]}`]],
        [[6,...f[0].slice(1)],[5,'l','NP',`Luyện tập ${L[j]} c1→5/tr${qg(x,j)}`],[3,'c','NP',`Bấm slide chữa Luyện tập ${L[j]}`]]);
      B.push({u,mon:'NP',ex:L[j],tr:qg(x,j),p:8,l:8,s:4,a:k});},
      tu26=(t,tr)=>c(u,'tu',t,[[12,'w','TV',`Bật flashcard Unit ${u} từ ${t} (sách tr${tr}) · khobaitap.msminhthu.com/grow-with-english-kit/kho-tv-u${u}-lop${H.khoi}/`]]),
      tv=j=>bt(u,'TV',`Bài ${j}/tr${x.tv[j-1]}`,8,7,4),nb=j=>bt(u,'NP',`Bài ${j}/tr${x.b[j-1]}`,10,10,4),ex=j=>bt(u,'TV',e1(x.e1[j]),14,12,5,{ex1:1});
    if(b.s===1){tu26(tu1(H),x.w[0]);np(0);np(1);tv(1);}
    if(b.s===2){tu26(tu2(H),x.w[1]);c(u,'mr','mở rộng từ',[[8,'w','TV',`Phần Mở rộng: họ từ, collocation (sách tr${x.mr})`]],[[5,'w','TV',`Phần Mở rộng: họ từ, collocation (sách tr${x.mr})`]]);np(2);np(3);tv(2);tv(3);ex(0);}
    if(b.s===3){c(u,'cum','cụm từ',[[10,'h','TV',`Cụm từ và cấu trúc (sách tr${x.c})`]],[[7,'h','TV',`Cụm từ và cấu trúc (sách tr${x.c})`]]);np(4);np(5);
      if(kt.nhanh)c(u,'nh','bài nhanh 10 câu',[[10,'t','NP',`Kiểm tra nhanh: Luyện tập tổng hợp Bài 1/tr${x.b[0]}, 10 câu, thu và chấm`]]);else nb(1);tv(4);tv(5);ex(1);}
    if(b.s===4){for(let j=6;j<x.m.length;j++)np(j);c(u,'ot','ôn mục A–'+cuoi(x),[[8,'h','NP',`Ôn nhanh mục A–${cuoi(x)}: ${x.np}`]],[[5,'h','NP',`Ôn nhanh mục A–${cuoi(x)}: ${x.np}`]]);nb(2);nb(3);tv(6);tv(7);nb(4);nb(5);bt(u,'NP',`BTVN A/tr${x.bt[0]}`,10,10,4);bt(u,'NP',`Bảng tự kiểm tra/tr${x.tk}`,5,6,3);tv(8);ex(2);}
    if(b.s===5){if(kt.np)c(u,'tnp','Kiểm tra ngữ pháp',[[45,'t','NP',`Bài test tổng hợp Chuyên đề ${u}, 50 câu/tr${x.ts}`]]);
      if(!kt.np&&C.length)bt(u,'NP',`Bài test Chuyên đề ${u}/tr${x.ts}`,40,45,10);
      const D=(j,p)=>bt(u,'TV',`Bài đọc ${j}/tr${x.d[j-1]}`,p,15,5);if(!C.length)c(u,'ot','ôn mục A–'+cuoi(x),[[8,'h','NP',`Ôn nhanh mục A–${cuoi(x)}: ${x.np}`]]);D(1,12);D(2,12);D(3,12);ex(3);}
    if(b.s===6){if(kt.tv)c(u,'ttv','Kiểm tra từ vựng + đọc hiểu',[[45,'t','TV','Từ vựng + đọc hiểu: '+x.kt]]);else{if(!C.length)c(u,'ot','ôn từ vựng',[[8,'h','TV',`Ôn ${NT(H)} từ Unit ${u}`]]);bt(u,'TV',x.kt,40,40,10);}
      if(kt.np)c(u,'cnp','sửa bài kiểm tra ngữ pháp',[[20,'c','NP',`Trả bài kiểm tra ngữ pháp Unit ${u}, chữa câu nhiều em sai`]],[[10,'c','NP',`Trả bài kiểm tra ngữ pháp Unit ${u}, chữa câu nhiều em sai`]]);
      bt(u,'TV',x.sx,14,12,5);nb(6);if(x.th)bt(u,'TV',x.th,20,18,6);nb(7);bt(u,'NP',`BTVN B/tr${x.bt[1]}`,10,10,4);bt(u,'NP',`BTVN C/tr${x.bt[2]}`,10,10,4);}
  }
  // bài luyện chung của Unit giao được ngay khi đã học đủ phần cần: rải sớm cho đều, không dồn cuối Unit
  B.forEach(b=>{if(!b.ref)return;const tim=(ty,ten)=>C.findIndex(c=>c.u===b.u&&c.ty===ty&&(!ten||c.ten===ten));let v=-1;
    if(b.mon==='TV'&&!/^Bài [123]\//.test(b.ref)&&b.p<40)v=b.ex1?Math.max(tim('tu',tu2(H)),tim('mr')):tim('cum');
    if(b.mon==='NP'&&b.p<40)v=tim('np',cuoi(H.raw[b.u]));
    if(v>=0&&v<b.a)b.a=v;});
  return {C,B};}
const M=d=>d.reduce((a,r)=>a+r[0],0);
const DAY=new Set(['np','tu','cum','mr']),KT=new Set(['tnp','ttv','de']);
function khung(T){return {k:T<75?10:15,s:T<75?8:T<120?10:15,n:T<120?0:T<150?5:10,g:5};}
// phút dành cho bài mới của buổi gồm việc a…b
const trong=(T,q,co)=>T-q.s-q.n-q.g-(co.ttv?0:co.tnp||co.de?10:q.k);
/* chia dãy việc thành n buổi: không vượt giờ, không kiểm tra cùng buổi vừa dạy của Unit đó, chênh lệch ít nhất */
function chia(C,m,n,T){const K=C.length,q=khung(T),INF=1e15;if(n>K)return null;
  const W=[];for(let i=0;i<K;i++){W[i]=[];const co={},day={},u=new Set();let s=0,nk=0;
    for(let j=i;j<K;j++){const c=C[j];s+=m[j];u.add(c.u);
      if(DAY.has(c.ty))day[c.u]=1;if(KT.has(c.ty)){co[c.ty]=1;nk++;if(day[c.u])break;if(nk>1&&T<150)break;}
      if(c.ty==='cnp'&&co.tnp&&C.slice(i,j).some(z=>z.ty==='tnp'&&z.u===c.u))break;
      const a=trong(T,q,co);if(s>T)break;if(s>a){W[i][j]=INF;continue;}W[i][j]=Math.pow((a-s)/a,2)*100+(u.size-1)*12+(co.tnp&&C.slice(i,j+1).some(z=>z.ty==='nh')?60:0);}}
  let f=Array(K+1).fill(INF);f[0]=0;const tr=[];
  for(let k=1;k<=n;k++){const g=Array(K+1).fill(INF),t=[];
    for(let i=0;i<K;i++)if(f[i]<INF)for(let j=i;j<W[i].length;j++){const w=W[i][j];if(w===undefined||w>=INF)continue;if(f[i]+w<g[j+1]){g[j+1]=f[i]+w;t[j+1]=i;}}
    f=g;tr.push(t);}
  if(f[K]>=INF)return null;const o=[];let e=K;for(let k=n-1;k>=0;k--){const i=tr[k][e];o.unshift([i,e-1]);e=i;}return o;}
// rút gọn ít việc nhất có thể để vừa n buổi; trả về {cat, m, gon}
function vua(C,n,T){const thu=C.map((c,i)=>i).filter(i=>M(C[i].g)<M(C[i].d)).sort((a,b)=>({cnp:0,on:1,ot:2,mr:3,cum:4,np:5,de:6})[C[a].ty]-({cnp:0,on:1,ot:2,mr:3,cum:4,np:5,de:6})[C[b].ty]||b-a);
  const go=k=>{const s=new Set(thu.slice(0,k)),m=C.map((c,i)=>M(s.has(i)?c.g:c.d)),cat=chia(C,m,n,T);return cat&&{cat,m,gon:s};};
  let r=go(0);if(r)return r;r=go(thu.length);if(!r)return null;let a=0,b=thu.length;while(b-a>1){const k=(a+b)>>1,x=go(k);if(x){b=k;r=x;}else a=k;}return r;}
const dm2=(a,k)=>a.filter(x=>x.ty===k);
const idC=c=>c.u+'|'+c.ty+'|'+c.ten,idB=b=>b.u+'|'+(b.mon||'')+'|'+(b.ex||b.ref||b.line);
window.lapLT=function(o){
  const H=LT_HK[o.key],T=+o.phut,n=+o.n,kt={np:true,tv:true,nhanh:true,...(o.kt||{})},{C,B}=viec(H,o.tu,o.den,kt),q=khung(T);
  if(o.bo&&o.bo.cv.length){const da=new Set(o.bo.cv),gi=new Set(o.bo.bg),moi=[],C2=C.filter((c,i)=>{const g=!da.has(idC(c));moi[i]=g?1:0;return g;});let s=0;const cs=moi.map(x=>s+=x);
    const B2=B.filter(b=>!gi.has(idB(b))).map(b=>({...b,a:Math.max(0,cs[b.a]-1)}));C.splice(0,C.length,...C2);B.splice(0,B.length,...B2);}
  if(!C.length)return {loi:'Phần này em đã học hết. Chọn buổi kết thúc xa hơn.'};if(!(n>0))return {loi:'Chọn số buổi.'};
  // dư nhiều giờ → thêm buổi ôn phần yếu trước bài kiểm tra
  const avail=T-q.k-q.s-q.n-q.g,core=C.reduce((a,c)=>a+M(c.d),0),tap=B.reduce((a,b)=>a+(b.l?b.l+b.s:0),0),du=Math.max(0,Math.floor((n*avail-core-tap*.85)/avail),n-C.length);
  if(du){const r=Math.min(avail,60),a=Math.round(r*.2),c2=Math.round(r*.25),dg=[[a,'h','TV+NP','Hỏi lại phần em hay sai, giảng lại ngắn'],[r-a-c2,'l','TV+NP','Làm lại câu sai trong tờ câu sai, mỗi em theo lỗi của mình'],[c2,'c','TV+NP','Chữa hết, ghi câu còn sai vào tờ câu sai']];
    const vt=C.map((c,i)=>c.ty==='tnp'||c.ty==='de'?i:-1).filter(i=>i>=0);if(!vt.length)vt.push(C.length);
    const them=vt.map((v,i)=>[v,Math.floor(du/vt.length)+(i<du%vt.length?1:0)]).reverse();
    them.forEach(([v,k])=>{const u=(C[v]||C[C.length-1]).u;for(let z=0;z<k;z++){C.splice(v,0,{u,ty:'yeu',ten:'ôn tập phần yếu',d:dg,g:dg});B.forEach(b=>{if(b.a>=v)b.a++;});}});}
  const r=vua(C,n,T);
  if(!r){let n2=0,T2=0;for(let k=n+1;k<=Math.min(C.length,80);k++)if(vua(C,k,T)){n2=k;break;}for(let t=T+15;t<=240;t+=15)if(vua(C,n,t)){T2=t;break;}
    return {loi:'thieu',n2,T2,C};}
  // giao bài: mỗi buổi lấy bài đang chờ, dư giờ thì làm trên lớp, còn lại về nhà theo mức đều nhau
  const exR=(b,gon)=>`Ex ${b.ex} ${gon?'c6→20':'c6→10, c16→20'}/tr${b.tr}`;
  const hang=b=>b.ex?0:b.line?1:+b.u*100+(/^Bài (\d)/.test(b.ref)?+b.ref[4]*2+(b.mon==='TV'?0:1):/^BTVN|^Bảng/.test(b.ref)?20:/^Bài đọc/.test(b.ref)?30:b.ex1?31:40);
  const chay=tran=>{const cho=[],out=[];let bi=0;const S=B.slice().sort((x,y)=>x.a-y.a);
    r.cat.forEach(([i,j],si)=>{const cs=C.slice(i,j+1),co={};cs.forEach(c=>co[c.ty]=1);
      while(bi<S.length&&S[bi].a<=j)cho.push(S[bi++]);cho.sort((x,y)=>hang(x)-hang(y)); // theo thứ tự trong sách: Bài trước, bài đọc và Exercise sau
      let rest=trong(T,q,co)-r.m.slice(i,j+1).reduce((a,b)=>a+b,0);const lop=[],nha=[];
      // bài vừa giờ còn dư thì làm trên lớp; câu còn lại của Luyện tập A–F luôn để về nhà; giữ ít nhất 20 phút bài về nhà
      let con=cho.reduce((a,b)=>a+b.p,0);
      for(let z=0;z<cho.length;z++){const b=cho[z];if(!b.ref||!b.l||b.l+b.s>rest||(con-b.p<20&&rest<20))continue;lop.push(b);rest-=b.l+b.s;con-=b.p;cho.splice(z--,1);}
      let tg=0;const cuoi=si===n-1,uu=[...cho.filter(b=>b.ex||b.line),...cho.filter(b=>!b.ex&&!b.line)];
      for(const b of uu){const p=b.p+(b.ex&&r.gon.has(b.a)?5:0);if(!cuoi&&tg&&tg+p>tran&&!b.ex)continue;nha.push(b);tg+=p;cho.splice(cho.indexOf(b),1);}
      out.push({i,j,cs,co,lop,nha,rest,p:tg});});
    return out;};
  let tran=15,ds;const tong=B.reduce((a,b)=>a+b.p,0);tran=Math.max(20,Math.ceil(tong/n*.7));
  for(let z=0;z<60;z++){ds=chay(tran);if(ds[ds.length-1].p<=tran*1.2||n===1)break;tran=Math.ceil(tran*1.06);}
  // viết từng buổi
  const un=a=>[...new Set(a)],X=o.dau&&o.dau.kU?o.dau:H.buoi[o.tu-1],hoc=ds.map(d=>d.cs.filter(c=>c.ty==='tu'));
  const khao=k=>{ // buổi k khảo từ học ở buổi trước
    if(k===0)return {vNum:X.vNum,kU:X.kU,t:`Khảo ${X.kU}${X.vNum?` (${X.vNum} từ)`:''}`};
    if(k>=n)return {vNum:'',kU:'Không giao',t:''};const w=hoc[k-1],d=ds[k],pu=ds[k-1].cs[ds[k-1].cs.length-1].u;
    if(d.co.ttv)return {vNum:'',kU:`Unit ${d.cs.find(c=>c.ty==='ttv').u}, trong bài kiểm tra`,t:''};
    if(w.length){const g={};w.forEach(c=>(g[c.u]=g[c.u]||[]).push(c.ten));const ten=Object.entries(g).map(([u,a])=>`Unit ${u}, từ ${a.length>1?a[0].split('–')[0]+'–'+a[a.length-1].split('–')[1]:a[0]}`).join(' ; ');
      return {vNum:NT(H)/2*w.length,kU:ten,t:`Khảo ${NT(H)/2*w.length} từ: ${ten}${w.length>1?', chỉ hỏi nghĩa':''}`};}
    const ten=ds[k-1].co.cum?`Unit ${ds[k-1].cs.find(c=>c.ty==='cum').u}, 10 cụm từ và 10 từ`:/^\d/.test(pu)?`Unit ${pu}, từ trộn`:`${pu}, từ hay sai`;return {vNum:20,kU:ten,t:`Khảo 20 từ: ${ten}`};};
  const items=ds.map((d,k)=>{const kh=khao(k),kn=khao(k+1),us=un(d.cs.map(c=>c.u)),tg=[];
    if(!d.co.ttv)tg.push([d.co.tnp||d.co.de?10:q.k,'k','TV',kh.t]);
    const tr=ds[k-1],btTr=tr?['NP','TV'].map(m=>{const a=tr.nha.filter(b=>b.mon===m).map(b=>b.ex?`Ex ${b.ex}`:b.ref.replace(/\/tr[^;,]*/g,'').trim());return a.length?(m==='NP'?'ngữ pháp ':'từ vựng ')+a.slice(0,5).join(', ')+(a.length>5?'…':''):'';}).filter(Boolean):[];
    tg.push([q.s,'s','TV+NP','Sửa '+(btTr.length?btTr.join('; '):'bài buổi trước')+', chữa câu nhiều em sai'+(tr&&tr.co.ttv?'; trả bài kiểm tra từ vựng':'')]);
    const giua=[];d.cs.forEach((c,z)=>{const ix=d.i+z;(r.gon.has(ix)?c.g:c.d).forEach(x=>giua.push(x.slice()));});
    const kt1=giua.findIndex(x=>x[1]==='t'&&x[0]>=45),lam0=[];d.lop.forEach(b=>{const t=b.ex?`Luyện tập ${exR(b,r.gon.has(b.a)).slice(3)}`:(b.mon==='NP'?'Ngữ pháp ':/^Bài đọc/.test(b.ref)?'':'Từ vựng ')+b.ref;lam0.push([b.l,'l',b.mon,t+(us.length>1||!us.includes(b.u)?` (Unit ${b.u})`:'')],[b.s,'c',b.mon,'Chữa '+(b.ex?`Luyện tập ${b.ex}`:b.ref.replace(/\/tr[^;]*/g,'').trim())]);});
    giua.splice(kt1>=0?kt1:giua.length,0,...lam0); // luyện tập xong mới kiểm tra
    let du=d.rest;if(du>=8){giua.push([du,'l','TV+NP',du>=20?'Làm lại câu sai trong tờ câu sai, đặt câu với từ mới':'Đặt câu với từ mới, đọc lại câu hay sai']);du=0;}
    if(q.n){let s=0,z=0;const nua=(M(giua))/2;while(z<giua.length&&(s+giua[z][0]<=nua||giua[z][1]==='l')){s+=giua[z][0];z++;}giua.splice(Math.min(z+(giua[z]&&giua[z][1]==='c'?1:0),giua.length),0,[q.n,'n','','Nghỉ giải lao']);}
    tg.push(...giua,[q.g+du,'g','','Chốt bài, giao bài tập về nhà, nhập phiếu']);
    // bài về nhà theo mẫu phiếu
    const bv=[];un(d.nha.filter(b=>b.mon).map(b=>b.u)).forEach(u=>['NP','TV'].forEach(m=>{const a=d.nha.filter(b=>b.u===u&&b.mon===m).map(b=>b.ex?exR(b,r.gon.has(b.a)):b.ref);if(a.length)bv.push(`Làm BT ${m==='NP'?'Ngữ pháp':'từ vựng'} Unit ${u} (${a.join(' ; ')})`);}));
    un(d.nha.filter(b=>b.line).map(b=>b.line)).forEach(t=>bv.push(t));
    if(d.co.tnp||d.co.ttv)bv.push('Copy các câu sai trong tờ kiểm tra (2 lần/1 câu)');
    const so=us.filter(u=>/^\d/.test(u));if(!bv.length)bv.push('Làm lại các câu trong tờ câu sai');if(so.length)bv.push(`Làm link BT từ vựng gửi Ms (Unit ${so.join(', ')})`);
    const nx=ds[k+1],on=nx?nx.cs.filter(c=>c.ty==='tnp'||c.ty==='ttv').map(c=>c.ty==='tnp'?`Ôn mục A–${cuoi(H.raw[c.u])} để kiểm tra ngữ pháp Unit ${c.u}`:`Ôn ${NT(H)} từ và cụm từ để kiểm tra từ vựng Unit ${c.u}`):[];bv.push(...on);
    const thuoc=hoc[k].map(c=>`Học thuộc ${NT(H)/2} từ Unit ${c.u} (từ ${c.ten})/tr${H.raw[c.u].w[c.ten[0]==='1'?0:1]}`);
    // tên buổi + nội dung ghi lên phiếu
    const kn1=[],gr=[];us.forEach(u=>{const a=d.cs.filter(c=>c.u===u),w=dm2(a,'tu'),g=dm2(a,'np'),kh2=a.filter(c=>c.ty==='tnp'||c.ty==='ttv'),kx=[];
      if(!/^\d/.test(u)){a.forEach(c=>{kn1.push(c.ten);gr.push(c.ten);});return;}
      kh2.forEach(c=>{kx.push(c.ten);gr.push(`${c.ten} Unit ${u} (45 phút)`);});
      const tu=w.length?`từ ${w[0].ten.split('–')[0]}–${w[w.length-1].ten.split('–')[1]}`:'',ngoai=a.filter(c=>['mr','cum'].includes(c.ty)).map(c=>c.ten);
      if(tu||ngoai.length)gr.push(`Unit ${u}: ${[tu&&'học '+tu,...ngoai].filter(Boolean).join(', ')}`);if(tu)kx.push(tu);if(ngoai.includes('cụm từ'))kx.push('cụm từ');
      if(g.length){kx.push('ngữ pháp mục '+g.map(c=>c.ten).join(', '));g.forEach(c=>gr.push(`Ngữ pháp ${c.ten}. ${H.raw[u].m[L.indexOf(c.ten)]}`));}
      a.filter(c=>['nh','ot','cnp','yeu'].includes(c.ty)).forEach(c=>{if(!kx.includes(c.ten)&&(kx.length<3||c.ty==='yeu'))kx.push(c.ten);});
      if(a.some(c=>c.ty==='cnp'))gr.push('Sửa bài kiểm tra ngữ pháp');if(a.some(c=>c.ty==='yeu'))gr.push(`Ôn tập phần yếu Unit ${u}`);
      if(!gr.length||a.every(c=>c.ty==='ot'))gr.push(`Unit ${u}: luyện tập tổng hợp`);
      kn1.push((us.length>1?`Unit ${u}: `:'')+kx.join(', '));});
    const lam=un(d.lop.filter(b=>b.ref).map(b=>b.ref.replace(/\/tr[^;]*/g,'').trim()));if(lam.length)gr.push('Luyện tập: '+lam.slice(0,5).join(', ')+(lam.length>5?'…':''));
    let ten=kn1.join('; ');ten=ten.charAt(0).toUpperCase()+ten.slice(1);
    const de=d.cs.filter(c=>c.ty==='de').map(c=>c.ten),tk=d.cs.filter(c=>c.ty==='tnp'||c.ty==='ttv');
    return {u:us.join(', '),s:0,src:'tc',hk:o.key,k:ten,gram:un(gr).join('\n'),btvn:[...bv,...thuoc].join('\n'),next:bv.join('\n'),vNum:kh.vNum,kU:kh.kU,nvNum:kn.vNum,vU:kn.kU,prep:'',th:'',tg,hwp:d.p,cv:d.cs.map(idC),bg:[...d.lop,...d.nha].map(idB),
      p:un([so.length?`Slide ngữ pháp, web flashcard Unit ${so.join(', ')}`:'Tờ câu sai của từng em',...tk.map(c=>`bài ${c.ten.toLowerCase()} Unit ${c.u}`),...de.map(()=>'đề thi thử (cần soạn)')]).join(', ')};});
  items.forEach((it,k)=>{const nx=items[k+1],d=ds[k+1];it.prep=!nx?'':d.cs.some(c=>KT.has(c.ty))?nx.gram.split('\n').filter(t=>/^Kiểm tra/.test(t)).join('\n'):'Sửa BT, '+nx.k.charAt(0).toLowerCase()+nx.k.slice(1);});
  const g={};items.forEach(it=>it.s=(g[it.u]=(g[it.u]||0)+1));
  return {items,gon:r.gon.size,du,hw:Math.round(items.reduce((a,b)=>a+b.hwp,0)/n),hwMax:Math.max(...items.map(b=>b.hwp)),lop:ds.reduce((a,d)=>a+d.lop.length,0),bai:B.length,kt:C.filter(c=>c.ty==='tnp'||c.ty==='ttv'||c.ty==='de').length,cu:o.den-o.tu+1};};
})();
