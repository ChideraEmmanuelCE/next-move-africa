(() => {
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('nav');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function closeNav() {
    if (!menu || !nav) return;
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
  }
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('open', open);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNav));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeNav(); });
    document.addEventListener('click', event => {
      if (nav.classList.contains('open') && !nav.contains(event.target) && !menu.contains(event.target)) closeNav();
    });
  }

  // The partner strip is a seamless, duplicated marquee rather than a static logo grid.
  const logoRow = document.querySelector('.logos');
  if (logoRow && !logoRow.querySelector('.logos-track')) {
    const logos = [...logoRow.children];
    const track = document.createElement('div');
    track.className = 'logos-track';
    logos.forEach(logo => track.appendChild(logo));
    const clone = track.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    logoRow.append(track, clone);
  }

  // Reveal choreography: hero stagger, word-by-word headline, and scroll entrances.
  const heroItems = document.querySelectorAll('.hero-copy .eyebrow,.hero h1,.hero-copy>p,.hero .actions,.hero-art,.hero-art .flyer,.hero-art .sticker,.hero-foot');
  heroItems.forEach((element, index) => {
    element.classList.add('hero-in');
    element.style.setProperty('--d', (index * 115 + 100) + 'ms');
    if (element.matches('h1,.hero-copy>p,.hero .actions,.hero-foot')) element.classList.add('hero-rise');
    if (element.matches('.sticker')) element.classList.add('hero-pop');
    if (element.matches('.hero-art')) element.classList.add('hero-reveal');
  });
  const heroArrow = document.querySelector('.hero-arrow');
  if (heroArrow) heroArrow.classList.add('hero-in');

  const aboutHeading = document.querySelector('.intro h2');
  if (aboutHeading && !aboutHeading.dataset.split) {
    aboutHeading.dataset.split = 'true';
    const words = aboutHeading.innerHTML.replace(/<br\s*\/?\s*>/gi, ' <br> ').split(/\s+/).filter(Boolean);
    aboutHeading.innerHTML = words.map((word, index) => {
      if (word === '<br>') return '<br>';
      const clean = word.replace(/<[^>]*>/g, '');
      const accent = /another|conference\./i.test(clean) ? ' about-accent' : '';
      return '<span class="about-mask"><span class="about-word' + accent + '" style="--i:' + index + '">' + word + '</span></span>';
    }).join(' ');
  }

  const revealTargets = document.querySelectorAll(
    '.intro .kicker,.intro>div,.intro .wide,.partners .kicker,.event .kicker,.event-grid,.audience .kicker,.split-head,.why .kicker,.why-grid article,.speaker-grid article,.speakers .kicker,.network .kicker,.network-grid,.steps article,.sponsor .kicker,.sponsor-grid,.sponsor-foot,.volunteer>div,.volunteer>img,footer'
  );
  revealTargets.forEach((element, index) => {
    element.classList.add('reveal-up');
    if (element.matches('.why-grid article,.speaker-grid article')) element.style.setProperty('--card-delay', (index % 5) * 85 + 'ms');
    else element.style.setProperty('--reveal-delay', (index % 3) * 65 + 'ms');
  });

  const aboutSection = document.querySelector('.intro');
  if (aboutSection) aboutSection.classList.add('about-in');
  const aboutPhoto = document.querySelector('.intro .wide');
  if (aboutPhoto) aboutPhoto.classList.add('about-photo');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.hero-in,.reveal-up,.about-in,.about-enter,.people article,.why-grid article,.speaker-grid article').forEach(el => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    document.querySelectorAll('.hero-in,.reveal-up,.about-in,.about-enter,.people article,.why-grid article,.speaker-grid article').forEach(el => observer.observe(el));
  }

  // Keep the image treatment subtle on touch screens; desktop gets a restrained scroll parallax.
  if (!reduceMotion && window.matchMedia('(min-width: 900px)').matches) {
    const photo = document.querySelector('.intro .wide');
    if (photo) {
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const rect = photo.getBoundingClientRect();
          if (rect.top < innerHeight && rect.bottom > 0) {
            const offset = (rect.top - innerHeight / 2) * -0.025;
            photo.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0) scale(1.025)';
          }
          ticking = false;
        });
      }, { passive: true });
    }
  }

  // Language controls remain clear and accessible; English is the default clone route.
  document.querySelectorAll('[data-lang]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-lang]').forEach(item => item.classList.toggle('active', item === button));
      const language = button.dataset.lang;
      document.documentElement.lang = language;
      if (language === 'fr') {
        const translations = {
          'Home':'Accueil','About':'À propos','Event':'Événement','Sponsor':'Partenaire','Volunteer':'Bénévolat',
          'Register now ↗':"S'inscrire ↗",'Become a sponsor ↗':'Devenir partenaire ↗',
          'What's your':'Quel est votre','next move?':'prochain pas ?'
        };
        document.querySelectorAll('nav a,.hero h1 .hero-line,.actions a').forEach(element => {
          if (!element.dataset.enText) element.dataset.enText = element.textContent.trim();
          const value = translations[element.dataset.enText];
          if (value) element.textContent = value;
        });
      } else {
        document.querySelectorAll('[data-en-text]').forEach(element => element.textContent = element.dataset.enText);
      }
    });
  });
})();