/* Menu thay cho hàng tab (Ms yêu cầu 2026-12-28): máy tính là thanh dọc luôn hiện bên trái, màn hình hẹp / điện thoại là nút Menu trên đầu trang.
   Các nút tab cũ vẫn nằm trong nav.tabs (đã ẩn) và vẫn là nơi chuyển trang; menu chỉ đọc tên, số nhắc việc rồi bấm hộ,
   nên nút nào đang ẩn (VD tài khoản trợ giảng) thì menu cũng không hiện. */
(function(){
  const nav=document.querySelector('nav.tabs'),hd=document.querySelector('header.app');if(!nav||!hd)return;
  const NHOM=[['Dạy học',['nhap','luu','lich','lotrinh']],['Học sinh và phụ huynh',['hs','cs','bc']],['Hệ thống',['caidat']]];
  const VE={nhap:'M4 16l1-4 8.5-8.5 3 3L8 15zM11.5 5.5l3 3',luu:'M3 6h5l1.5 2H17v8H3z',lich:'M3.5 5h13v11.5h-13zM3.5 8.5h13M7 3v3M13 3v3',lotrinh:'M5 16V4M5 5h9l-2 2.75L14 10.5H5',hs:'M10 9.5a3 3 0 100-6 3 3 0 000 6zM4 16.5c.6-3 3-4.5 6-4.5s5.4 1.500 6 4.500',cs:'M5 3.500l2.500 0 1.200 3.500-1.700 1.300c.8 1.700 2 2.900 3.700 3.700l1.300-1.700 3.500 1.200v2.500c0 1-.8 1.700-1.800 1.600C8.500 15 4.500 11 3.500 5.300 3.400 4.300 4 3.500 5 3.500z',bc:'M4 16.500V10M8 16.500V6M12 16.500V8.500M16 16.500V3.500',caidat:'M4 6h7M15 6h1M4 14h1M9 14h7M13 4v4M7 12v4'};
  const muc=()=>[...nav.querySelectorAll('button,a')].filter(x=>getComputedStyle(x).display!=='none').map(x=>{
    const t=x.textContent.replace(/^[^\p{L}]+/u,'').trim(),m=/^(.*?)\s*\((\d+)\)$/.exec(t);return {x,k:x.dataset.v||'bc',ten:m?m[1]:t,so:m?+m[2]:0,on:x.classList.contains('on')};});
  const hinh=k=>`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${VE[k]||''}"/></svg>`;
  const w=document.createElement('div');w.className='mn';
  w.innerHTML='<button type="button" class="mn-b" id="mnMo" aria-haspopup="true" aria-expanded="false" aria-controls="mnDs"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5.500h14M3 10h14M3 14.500h14"/></svg><span></span><i hidden></i></button><div class="mn-ds" id="mnDs" hidden></div>';
  const ray=document.createElement('nav');ray.className='mn-ray';ray.setAttribute('aria-label','Menu');document.body.appendChild(ray);
  const cao=()=>document.documentElement.style.setProperty('--mnt',hd.offsetHeight+'px');new ResizeObserver(cao).observe(hd);
  hd.insertBefore(w,hd.firstChild);document.documentElement.classList.add('co-menu');
  const b=w.querySelector('.mn-b'),ds=w.querySelector('.mn-ds');
  const xepNhom=a=>{const x=NHOM.map(([t,k])=>[t,k.map(y=>a.find(z=>z.k===y)).filter(Boolean)]),con=a.filter(z=>!NHOM.some(n=>n[1].includes(z.k)));if(con.length)x[x.length-1][1].push(...con);return x.filter(n=>n[1].length);};
  let rayCu='';
  function veRay(a){const s=JSON.stringify(a.map(z=>[z.k,z.ten,z.so,z.on]));if(s===rayCu)return;rayCu=s;const f=ray.contains(document.activeElement)&&document.activeElement.dataset.ray;ray.innerHTML='';
    xepNhom(a).forEach(([t,k])=>{const g=document.createElement('div');g.setAttribute('role','group');g.setAttribute('aria-label',t);
      k.forEach(z=>{const e=document.createElement('button');e.type='button';e.dataset.ray=z.k;e.innerHTML=hinh(z.k)+'<span></span>'+(z.so?`<em>${z.so}</em>`:'');e.querySelector('span').textContent=z.ten;if(z.on){e.className='on';e.setAttribute('aria-current','page');}
        e.onclick=()=>{z.x.click();if(z.x.tagName!=='A')scrollTo({top:0});};g.appendChild(e);});ray.appendChild(g);});
    if(f){const e=ray.querySelector(`[data-ray=${f}]`);if(e)e.focus({preventScroll:true});}}
  const ten=()=>{const a=muc(),c=a.find(x=>x.on)||a[0],n=a.some(x=>x.so&&!x.on);b.querySelector('span').textContent=c?c.ten:'Menu';b.setAttribute('aria-label','Menu, đang ở '+(c?c.ten:'')+(n?', có việc cần xem':''));b.querySelector('i').hidden=!n;veRay(a);};
  const dong=ve=>{if(ds.hidden)return;ds.hidden=true;b.setAttribute('aria-expanded','false');if(ve)b.focus();};
  const mo=()=>{const xep=xepNhom(muc());
    ds.innerHTML='';xep.forEach(([t,k])=>{const g=document.createElement('div');g.className='mn-n';g.innerHTML='<b></b>';g.firstChild.textContent=t;
      k.forEach(z=>{const e=document.createElement('button');e.type='button';e.dataset.mn=z.k;e.innerHTML=hinh(z.k)+'<span></span>'+(z.so?`<em>${z.so}</em>`:'');e.querySelector('span').textContent=z.ten;if(z.on){e.className='on';e.setAttribute('aria-current','page');}
        e.onclick=()=>{dong();z.x.click();if(z.x.tagName!=='A')scrollTo({top:0});};g.appendChild(e);});ds.appendChild(g);});
    ds.hidden=false;b.setAttribute('aria-expanded','true');};
  b.onclick=()=>{if(ds.hidden){mo();if(matchMedia('(pointer:fine)').matches)(ds.querySelector('.on')||ds.querySelector('button')).focus();}else dong();};
  document.addEventListener('pointerdown',e=>{if(!w.contains(e.target))dong();});
  w.addEventListener('focusout',e=>{if(e.relatedTarget&&!w.contains(e.relatedTarget))dong();});
  w.addEventListener('keydown',e=>{if(e.key==='Escape'){dong(1);return;}if(ds.hidden||!/^Arrow(Up|Down)$|^Home$|^End$/.test(e.key))return;
    const a=[...ds.querySelectorAll('button')],i=a.indexOf(document.activeElement),n=a.length;e.preventDefault();a[e.key==='Home'?0:e.key==='End'?n-1:e.key==='ArrowDown'?(i+1)%n:(i-1+n)%n].focus();});
  new MutationObserver(ten).observe(nav,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style']});ten();
})();
