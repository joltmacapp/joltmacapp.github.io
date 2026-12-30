(() => {
  'use strict';
  const one = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const clamp = n => Math.max(0, Math.min(1,n));
  const tween = (x, a, b) => {
    const k = clamp((x - a) / (b - a));
    return k * k * (3 - 2 * k);
  };
  const mix = (a, b, k) => a + (b - a) * k;
  const pulse = (t, a, b) => Math.sin(Math.PI * clamp((t - a) / (b - a))) ** 2;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width:800px) and (orientation:portrait),(max-width:735px)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const top = one('#top'), header = one('header'), tour = one('#features');
  const nav = one('#links'), menu = one('#menu');
  const live = one('.live'), hub = one('.preview', live), caption = one('.bubble', live);
  const actions = all('[data-icon]',live), book = one('.hardware');
  const heroCopy = one('.hero-copy'), sky = one('.landscape'), explore = one('.explore');
  const steps = all('[data-step]'), lines = all('.lines>div'), sample = one('#sample');
  const fig = one('.mini-ring'), flash = one('.flash'), drag = one('.capture');
  const island = one('.island'), tray = one('.file-panel'), pointer = one('.mock-cursor');
  const price = one('#pricing'), faq = one('#faq'), priceSky = one('.price-sky');
  const light = one('.ambient'), wall = one('.desktop'), backdrop = one('.swatch');
  const position = (el,x,y) => { el.style.left=x+'%'; el.style.top=y+'%'; };
  const alpha = (el,n) => el.style.opacity=clamp(n);
  const move = (el,transform) => el.style.transform=transform;
  let allow = false, selected = 0, currentStep = -1, currentPage = '', frame = 0, m = {};
  let demoID = 0, shakeID = 0;

  // A test checkout is never a public call to action.
  if (BUY_URL) {
    try {
      const url = new URL(BUY_URL);
      if (url.origin === 'https://checkout.dodopayments.com' && !url.username && !url.password && /^[/]buy[/]pdt_[a-z0-9]+[/]?$/i.test(url.pathname)) {
        all('.buy').forEach(b=>{
          b.href=url.href;
          b.removeAttribute('aria-disabled');
          b.textContent=b.closest('nav')?'Buy':'Buy · $4.99';
        });
        one('#pricing-note').textContent='Try every feature free for 7 days. Pay once to keep Jolt.';
      }
    } catch { /* Keep the trial download visible with no purchase link. */ }
  }
  if (/^[^@\s]+@[^@\s]+$/.test(EMAIL)) one('#contact').href='mailto:'+EMAIL;
  const toggleMenu = open => {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{if (!menu.contains(e.target)) toggleMenu(false)});
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
  });
  document.addEventListener('focusin',e=>{ if (!header.contains(e.target)) toggleMenu(false); });
  const installation=one('#install');
  one('.instructions').addEventListener('click',()=>{ installation.open=true; });
  if(location.hash==='#install') installation.open=true;

  // All three ring views use the same action list. The tour and preferences copy is decorative.
  function glyph(id) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(svg.namespaceURI,'use');
    use.setAttribute('href','#'+id);
    svg.append(use);
    svg.setAttribute('aria-hidden','true');
    return svg;
  }
  actions.forEach((b,i)=>{
    b.style.setProperty('--delay', (70 + 30*i)+'ms');
    b.append(glyph(b.dataset.icon));
    if (i===0 || i===7) {
      const sub=document.createElement('i');
      sub.append(glyph('arrowhead'));
      b.append(sub);
    }
  });
  function active(i,hover=false){
    actions.forEach((btn,j)=>btn.classList.toggle('active',j===i));
    live.classList.toggle('using',hover);
    request();
    caption.textContent=actions[i].getAttribute('aria-label');
  }
  active(1);
  [fig,sample].forEach(holder=>{
    const copy=live.cloneNode(true);
    copy.className='dial';
    copy.removeAttribute('role');
    copy.removeAttribute('aria-label');
    copy.setAttribute('inert','');
    all('button',copy).forEach(b=>b.tabIndex=-1);
    holder.append(copy);
  });
  ['apps','music','folder','time','tray','wave','shot','colour'].forEach(name=>one('.island-tabs').append(glyph(name)));
  const rows = ['              ','~1234567890-= ',' QWERTYUIOP[] ',' ASDFGHJKL    ','  ZXCVBNM,./  ','          '];
  for(const ch of rows.join('')){
    const key=document.createElement('i');
    key.textContent=ch;
    one('.keys').append(key);
  }
  function reset(){
    clearTimeout(demoID);
    hub.classList.remove('on');
    hub.style.background='';
    active(1);
  }
  function preview(i){
    clearTimeout(demoID);
    active(i,true);
    const item=actions[i].dataset.icon;
    hub.replaceChildren();
    hub.style.background='';
    hub.classList.add('on');
    const started=performance.now();
    const show = msg=>{hub.textContent=msg;};
    switch(item) {
      case 'time':show('25:00'); break;
      case 'calc':show('6 × 7');break;
      case 'colour':hub.style.background='#624EE0';show('#624EE0');break;
      case 'music':hub.append(glyph('wave'));break;
      case 'shot':hub.append(glyph('shot'));break;
      case 'tray':show('1 file');break;
      case 'folder':show('Projects');break;
      default:hub.append(glyph('apps'));break;
    }
    if (item==='shot' && allow) hub.animate([{background:'white'},{background:'#16133ec7'}],{duration:360});
    demoID=setTimeout(()=>{
      if(item==='time')show('24:59');
      if(item==='calc')show('42');
      if(item==='shot'){hub.style.background='url(media/alps.webp) center / cover';hub.replaceChildren(glyph('check'));}
      demoID=setTimeout(reset,Math.max(700,2200-(performance.now()-started)));
    },item==='time'?1000:500);
  }
  actions.forEach((button,i)=>{
    button.onpointerenter=e=>{
      if(e.pointerType==='mouse'){reset();active(i,true);}
    };
    button.onfocus=()=>active(i,true);
    button.onclick=()=>preview(i);
  });
  live.addEventListener('pointerleave',()=>{if(!hub.classList.contains('on'))reset()});
  live.addEventListener('focusout',e=>{if(!live.contains(e.relatedTarget)&&!hub.classList.contains('on'))reset()});
  let lastX=0,extreme=0,lastTime=0,direction=0,turns=0,lock=0,ax=0,ay=0;
  top.addEventListener('pointermove',e=>{
    if(!allow || !fine.matches || e.pointerType!=='mouse' || scrollY>m.hero*.35)return;
    ax=e.clientX/innerWidth-.5;
    ay=e.clientY/innerHeight-.5;
    request();
    const t=performance.now(),x=e.clientX;
    if(t<lock)return;
    if (t-lastTime>190) {turns=0; direction=0; extreme=x;}
    const sign=Math.sign(x-lastX);
    if(direction===0 || sign===direction){direction=sign||direction; extreme=x;}
    else if (sign && Math.abs(x-extreme)>35) {direction=sign; turns++; extreme=x;}
    lastX=x;lastTime=t;
    if(turns>=4) {
      reset();turns=0;lock=t+1200;
      live.classList.add('reopen');
      clearTimeout(shakeID);
      shakeID=setTimeout(()=>live.classList.remove('reopen'),600);
    }
  },{passive:true});
  top.addEventListener('pointerleave',()=>{ax=ay=0; request()});
  function customize(){
    sample.dataset.skin=one('input[name=skin]:checked').value;
    sample.style.setProperty('--choice',one('input[name=accent]:checked').value);
  }
  customize();
  all('fieldset input').forEach(el=>el.onchange=()=>{
    customize();
    if(allow)sample.firstChild.animate([{transform:'scale(1)'},{transform:'scale(.944)'},{transform:'scale(1)'}],310);
  });

  // Measurements are cached outside the scroll path. No wheel or touch hijacking.
  function measure(){
    allow=!motion.matches && innerHeight>=(compact.matches?590:650);
    document.body.classList.toggle('motion',allow);
    const offset = node => node.getBoundingClientRect().top+scrollY;
    m={h:innerHeight,head:header.offsetHeight,hero:top.offsetHeight,begin:offset(tour),height:tour.offsetHeight,
       journey:Math.max(1,tour.offsetHeight-one('.pinned').offsetHeight),
       tools:offset(one('#tools')),sample:offset(backdrop)+backdrop.offsetHeight/2,
       price:offset(price),end:offset(faq),mobile:compact.matches};
    request();
  }
  const stops=[.197,.617,.93];
  steps.forEach((btn,i)=>btn.onclick=()=>{
    selected=i;
    if(allow)window.scrollTo({top:m.begin+m.journey*stops[i],behavior:'smooth'});
    else request();
  });
  const stepAt = k => k<.354?0:k<.717?1:2;
  function showStep(k){
    const i=stepAt(k);
    if(i===currentStep)return;
    steps.forEach((b,j)=>{
      b.setAttribute('aria-pressed',String(i===j));
      lines[j].classList.toggle('current',i===j);
    });
    currentStep=i;
  }
  let previous=1, nextTrack=false;
  function laptop(k,entry){
    showStep(k);
    const advance=tween(k,.928,.985);
    const intoTray=tween(k,.29,.49), intoPlayer=tween(k,.645,.9);
    const approach=allow?tween(entry,0,1):1;
    const orbit=allow?(-15 + 29*intoTray-16*intoPlayer+3*k):0;
    const tilt=-7.8-4*(1-approach)+1.3*intoTray+4.5*intoPlayer;
    const scale=(.58+.32*approach+.186*pulse(k,.062,.396)+.136*pulse(k,.39,.73)+.62*intoPlayer);
    const drop=lerpPosition(approach,intoPlayer);
    move(book,'translate3d('+((1-approach)*-16)+'%,'+drop+'%,0) scale('+scale+') rotateX('+tilt+'deg) rotateY('+orbit+'deg) rotateZ('+(-5*(1-approach))+'deg)');
    move(one('.lid',book),'rotateX('+(-68*(1-approach))+'deg)');
    alpha(one('.shadow'),(1-intoPlayer)*approach);
    light.style.setProperty('--light',(30+intoTray*47-intoPlayer*28)+'%');
    move(wall,'scale('+(1.18-intoPlayer*.08)+') translateX('+(-4+intoTray*8-intoPlayer*4)+'%)');
    wall.style.filter='saturate(1.24) hue-rotate('+(intoPlayer*38-intoTray*12)+'deg)';
    tour.style.setProperty('--journey',.04+.96*k);

    const ringIn=tween(k,.022,.105), hover=tween(k,.14,.21), shutter=tween(k,.265,.326);
    alpha(fig,(1-shutter)*(allow?(.98+.02*ringIn):1));
    move(fig,'scale('+(1-.21*(1-ringIn)-.39*shutter)+') rotate('+(-14*(1-ringIn))+'deg)');
    one('[data-icon="shot"]',fig).classList.toggle('active',hover>.5 || !allow);
    if(allow && previous<.278 && k>=.278 && k<.36){
      flash.animate([{opacity:0},{opacity:.82,offset:.26},{opacity:0}],{duration:215});
    }
    previous=k;
    const fileIn=tween(k,.299,.367), fileOut=tween(k,.47,.514);
    const trayIn=tween(k,.338,.451),trayOut=tween(k,.656,.756);
    const loaded=tween(k,.478,.531),converted=tween(k,.552,.612),tab=tween(k,.731,.851);
    const dx=17+24*tween(k,.398,.485),dy=67-24*tween(k,.398,.485);
    alpha(tray,trayIn-trayOut);
    move(tray,'translateY('+(18*(1-trayIn)-16*trayOut)+'%) scale('+(.88+.17*trayIn+.06*converted-.22*trayOut)+')');
    alpha(one('.files',tray),loaded);
    alpha(one('.jpg',tray),converted);
    one('.zones span',tray).style.background=k>.41&&k<.488?'#448cff91':'';
    alpha(drag,fileIn-fileOut);
    position(drag,dx-6.5,dy-4.5);
    move(drag,'rotate('+(-9*fileIn)+'deg) scale('+(1.9-fileIn*.87-fileOut*.44)+')');
    alpha(island,tween(k,.726,.79));
    move(island,'scale('+(.29+.71*tab)+')');
    if(nextTrack!==(advance>.55)){
      nextTrack=advance>.55;
      one('.music b',island).textContent=nextTrack?'Daybreak':'Afterglow';
      one('.music span',island).textContent=nextTrack?'Kori':'Luna Park';
      one('.thumb',island).style.backgroundImage=nextTrack?'url(media/alps.webp)':'';
    }
    one('.seek i',island).style.width=(nextTrack?4:17+tab*23+23*tween(k,.856,1))+'%';
    move(one('.music svg:last-child',island),'scale('+(1-.29*pulse(k,.915,.96))+')');

    let x=50+Math.sin(k*142)*7*(1-ringIn)+11*hover,y=53-11*hover;
    const f=tween(k,.244,.342),g=tween(k,.48,.565),h=tween(k,.666,.761),j=tween(k,.775,.917);
    x=mix(mix(mix(mix(x,dx,f),69,g),49,h),72.8,j)+4*advance;
    y=mix(mix(mix(mix(y,dy,f),59,g),2.8,h),23,j)+6*advance;
    position(pointer,x,y);
    move(pointer,'scale('+(1-.25*pulse(k,.23,.281)-.24*pulse(k,.522,.576)-.25*pulse(k,.92,.96)) +')');
  }
  function lerpPosition(entry,zoom){return (m.mobile?-14:-5)+19*(1-entry)+28*zoom}
  function render(){
    frame=0;
    const y=Math.max(0,window.scrollY);
    const path=y+m.head<m.begin-1?'top':y+m.h*.48<m.tools?'features':y+m.h*.48<m.price?'tools':y+m.h*.48<m.end?'pricing':'faq';
    if(currentPage!==path) {
      all('#links a').forEach(a=>{
        if(a.hash==='#'+path)a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
      currentPage=path;
    }
    header.classList.toggle('scrolled',y>12);
    header.classList.toggle('midnight',y+m.head>=m.begin-1 && y+m.head<m.tools-1);
    if(y<m.hero+10 || !allow) {
      const k=allow?clamp(y/m.hero):0, explosion=pulse(k,0,.82);
      if(!allow){ax=ay=0;}
      move(sky,'translate3d(0,'+k*31+'%,0) scale('+(1+k*.09)+')');
      alpha(explore,1-k*8);
      alpha(heroCopy,1-tween(k,.08,.54));
      move(heroCopy,'translate3d(0,'+(-23*k)+'%,0)');
      move(live,'translate3d('+(-11*k)+'%,'+(54*k)+'%,0) rotateX('+(8-9*ay-49*k)+'deg) rotateY('+(-12+12*ax+48*k)+'deg) rotateZ('+(-5+20*k)+'deg) scale('+(1+.06*k)+')');
      live.style.setProperty('--lift',explosion*83+'px');
      live.style.setProperty('--pop',explosion*68+'px');
      live.style.setProperty('--rad',(36.45+16*explosion)+'cqw');
      if(!live.classList.contains('using'))alpha(one('.pointer',live),1-k*5);
      else one('.pointer',live).style.removeProperty('opacity');
      alpha(caption,1-k*5);
    }
    if(y+m.h*1.12>=m.begin && y<m.begin+m.height+m.h*.1 || !allow || currentStep<0){
      laptop(allow?clamp((y-m.begin)/m.journey):stops[selected],clamp((y-m.begin+m.h*.78)/(m.h*.78)));
    }
    const par=allow?Math.max(-1,Math.min(1,(y+m.h*.5-m.sample)/m.h)):0;
    move(sample,'rotateY('+(par*33)+'deg) rotateX('+(-par*25)+'deg) translate3d(0,'+(par*23)+'%,0)');
    const shift=allow?clamp((y+m.h-m.price)/(m.end-m.price+m.h)):0;
    move(priceSky,'scale(1.13) translateY('+(6-12*shift)+'%)');
  }
  function request(){if(!frame)frame=requestAnimationFrame(render)}
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.querySelector('main'));
  motion.addEventListener('change',measure);
  document.fonts.ready.then(measure);
  measure();
})();

// Simulated clicks stay inside these controls. Never send pointer or key events.
(() => {
  const key = document.getElementById('simulate-key');
  const clicks = document.getElementById('simulate-clicks');
  const drawing = document.getElementById('simulate-shape');
  const feedback = document.getElementById('feedback');
  const count = clicks.querySelector('b');
  const target = clicks.querySelector('.click-target');
  const label = el => el.querySelector('.testlabel');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let keyDelay, timer, presses=0, shapeIndex=0;

  function resetKey(){
    clearTimeout(keyDelay);
    key.classList.remove('down','popup');
    label(key).textContent='Try right-click';
    key.setAttribute('aria-label','Try Keys as Mouse. Simulate Option and period for a right-click.');
  }
  key.onclick=()=>{
    if(key.classList.contains('popup') || key.classList.contains('down')) {resetKey();return;}
    key.classList.add('down');
    keyDelay=setTimeout(()=>{
      key.classList.remove('down');
      key.classList.add('popup');
      label(key).textContent='Close menu';
      key.setAttribute('aria-label','Close the simulated menu');
      feedback.textContent='Option and period opened a right-click menu.';
    },motion.matches?0:165);
  };

  function stopClicks(announce=true){
    clearInterval(timer);timer=undefined;
    label(clicks).textContent=presses===6?'Run again':'Run 6 clicks';
    clicks.setAttribute('aria-label','Run six simulated clicks');
    if(announce) feedback.textContent='Demo stopped after '+presses+(presses===1?' click.':' clicks.');
  }
  function runClick(){
    count.textContent=String(++presses);
    if(!motion.matches) target.animate([{transform:'scale(1)'},{transform:'scale(.89)'},{transform:'scale(1)'}],215);
    if(presses===6)stopClicks();
  }
  clicks.onclick=()=>{
    if(timer!==undefined){stopClicks();return;}
    presses=0;
    label(clicks).textContent='Stop';
    clicks.setAttribute('aria-label','Stop simulated clicks');
    timer=setInterval(runClick,425);
    runClick();
  };
  // Default bindings in GestureStore. Cycle through all six built-in shapes.
  const shapes=[
    ['Circle · Open the ring','M100 10a47 47 0 1 1-.01 0'],
    ['Check · Next track','M40 59 L82 94 L158 18'],
    ['Triangle · Pomodoro','M99 12 L45 101 L155 101 Z'],
    ['Z · Play or pause','M49 16 H151 L49 99 H151'],
    ['L · Calculator','M67 14 V99 H140'],
    ['V · Screenshot','M48 14 L100 101 L152 14']
  ];
  drawing.onclick=()=>{
    shapeIndex=(shapeIndex+1)%shapes.length;
    const [action,curve]=shapes[shapeIndex];
    drawing.querySelectorAll('path').forEach(path=>{
      path.setAttribute('d',curve);
      path.getAnimations().forEach(a=>a.cancel());
      if(!motion.matches) path.animate([{strokeDasharray:'1',strokeDashoffset:'1'},{strokeDasharray:'1',strokeDashoffset:'0'}],{duration:530,easing:'ease-in-out'});
    });
    drawing.querySelector('.gesture-effect').textContent=action;
    feedback.textContent=action;
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){resetKey();if(timer!==undefined) stopClicks();}
  });
  function clearDemos(){resetKey();stopClicks(false)}
  window.addEventListener('pagehide',clearDemos);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) clearDemos()});
})();
