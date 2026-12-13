(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('nav');
  const closeNav = () => {
    if (!menu || !nav) return;
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded','false');
    menu.setAttribute('aria-label','Open navigation');
  };
  if(menu && nav){
    menu.addEventListener('click',()=>{
      const open=menu.getAttribute('aria-expanded')!=='true';
      menu.setAttribute('aria-expanded',String(open));
      menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
      nav.classList.toggle('open',open);
    });
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeNav));
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav();});
    document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menu.contains(e.target))closeNav();});
  }

  const progress=document.createElement('div');
  progress.className='motion-progress';
  progress.setAttribute('aria-hidden','true');
  progress.innerHTML='<span></span>';
  document.body.appendChild(progress);
  const progressBar=progress.firstElementChild;
  const updateProgress=()=>{
    const max=document.documentElement.scrollHeight-window.innerHeight;
    const amount=max>0?window.scrollY/max:0;
    progressBar.style.transform='scaleX('+Math.max(0,Math.min(1,amount))+')';
  };
  window.addEventListener('scroll',updateProgress,{passive:true});
  window.addEventListener('resize',updateProgress,{passive:true});
  updateProgress();

  // Mark motion as initialized only after the script has successfully attached.
  document.documentElement.classList.add('motion-ready');
  const hero = document.querySelector('.hero');
  if(hero){
    hero.querySelectorAll('.hero-copy > *, .hero-art > *').forEach((el,i)=>{
      el.classList.add('motion-enter');
      el.style.setProperty('--motion-delay',(i*110)+'ms');
    });
    // Keep the hero visible immediately; entrance animation runs on first paint.
    requestAnimationFrame(()=>hero.classList.add('motion-start'));
  }

  // Seamless duplicated logo track. The track is created once and can animate independently.
  const logoRow=document.querySelector('.logos');
  if(logoRow && !logoRow.querySelector('.logos-track')){
    const track=document.createElement('div');
    track.className='logos-track';
    [...logoRow.children].forEach(node=>track.appendChild(node));
    const duplicate=track.cloneNode(true);
    duplicate.setAttribute('aria-hidden','true');
    logoRow.append(track,duplicate);
  }

  // Scroll reveal with a visible fallback: content is never left hidden if IO fails.
  const revealSelector='.intro .kicker,.intro .two,.intro .wide,.partners .kicker,.event .kicker,.event-grid,.audience .kicker,.audience .split-head,.people article,.why .kicker,.why .split-head,.why-grid article,.speakers .kicker,.speaker-grid article,.network .kicker,.network-grid,.steps article,.sponsor .kicker,.sponsor-grid,.sponsor-foot,.tags span,.facts>div,.support span';
  const revealItems=[...document.querySelectorAll(revealSelector)];
  revealItems.forEach((el,i)=>{
    el.classList.add('scroll-reveal');
    el.style.setProperty('--reveal-delay',((i%4)*75)+'ms');
  });
  if(reduceMotion || !('IntersectionObserver' in window)){
    revealItems.forEach(el=>el.classList.add('revealed'));
  }else{
    try{
      const observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting){
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },{threshold:0.08,rootMargin:'0px 0px -4% 0px'});
      revealItems.forEach(el=>observer.observe(el));
    }catch(error){
      revealItems.forEach(el=>el.classList.add('revealed'));
    }
  }

  // Add a slow image drift only where motion is permitted.
  if(!reduceMotion){
    document.querySelectorAll('.hero-img,.hero-star,.hero-ring').forEach((el,i)=>{
      el.classList.add('ambient-motion');
      el.style.setProperty('--ambient-delay',(i*450)+'ms');
    });
  }

  document.querySelectorAll('[data-lang]').forEach(button=>{
    button.addEventListener('click',()=>{
      document.querySelectorAll('[data-lang]').forEach(item=>item.classList.toggle('active',item===button));
      document.documentElement.lang=button.dataset.lang;
    });
  });
})();