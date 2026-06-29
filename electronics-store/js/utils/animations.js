function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function fadeIn(element, duration = 300) {
  if (!element) return Promise.resolve();
  if (prefersReducedMotion()) { element.style.opacity = '1'; return Promise.resolve(); }
  return new Promise(resolve => {
    element.style.opacity = '0';
    element.style.display = '';
    element.style.transition = `opacity ${duration}ms ease`;
    requestAnimationFrame(() => {
      element.style.opacity = '1';
      setTimeout(() => {
        element.style.transition = '';
        resolve();
      }, duration);
    });
  });
}

export function fadeOut(element, duration = 300) {
  if (!element) return Promise.resolve();
  if (prefersReducedMotion()) { element.style.display = 'none'; return Promise.resolve(); }
  return new Promise(resolve => {
    element.style.transition = `opacity ${duration}ms ease`;
    element.style.opacity = '0';
    setTimeout(() => {
      element.style.display = 'none';
      element.style.transition = '';
      element.style.opacity = '';
      resolve();
    }, duration);
  });
}

export function slideIn(element, direction = 'right', duration = 300) {
  if (!element) return Promise.resolve();
  if (prefersReducedMotion()) { element.style.display = ''; element.style.transform = 'none'; return Promise.resolve(); }
  return new Promise(resolve => {
    const offsets = {
      right: 'translateX(100%)',
      left: 'translateX(-100%)',
      up: 'translateY(-100%)',
      down: 'translateY(100%)',
    };
    element.style.display = '';
    element.style.transform = offsets[direction] || offsets.right;
    element.style.transition = `transform ${duration}ms ease`;
    requestAnimationFrame(() => {
      element.style.transform = 'translate(0, 0)';
      setTimeout(() => {
        element.style.transition = '';
        resolve();
      }, duration);
    });
  });
}

export function slideOut(element, direction = 'right', duration = 300) {
  if (!element) return Promise.resolve();
  if (prefersReducedMotion()) { element.style.display = 'none'; return Promise.resolve(); }
  return new Promise(resolve => {
    const offsets = {
      right: 'translateX(100%)',
      left: 'translateX(-100%)',
      up: 'translateY(-100%)',
      down: 'translateY(100%)',
    };
    element.style.transition = `transform ${duration}ms ease`;
    element.style.transform = offsets[direction] || offsets.right;
    setTimeout(() => {
      element.style.display = 'none';
      element.style.transition = '';
      element.style.transform = '';
      resolve();
    }, duration);
  });
}

export function scaleIn(element, duration = 300) {
  if (!element) return Promise.resolve();
  if (prefersReducedMotion()) { element.style.display = ''; element.style.transform = 'none'; return Promise.resolve(); }
  return new Promise(resolve => {
    element.style.display = '';
    element.style.transform = 'scale(0)';
    element.style.transition = `transform ${duration}ms ease`;
    requestAnimationFrame(() => {
      element.style.transform = 'scale(1)';
      setTimeout(() => {
        element.style.transition = '';
        resolve();
      }, duration);
    });
  });
}

export function animate(element, keyframes, options = {}) {
  if (!element) return null;
  if (prefersReducedMotion()) return null;
  return element.animate(keyframes, {
    duration: 300,
    easing: 'ease',
    fill: 'forwards',
    ...options,
  });
}

export function staggerAnimation(elements, animationFn, staggerDelay = 100) {
  if (!elements || elements.length === 0) return [];
  return [...elements].map((el, index) => {
    return setTimeout(() => animationFn(el), index * staggerDelay);
  });
}

export function countUp(element, target, duration = 1000) {
  if (!element) return;
  const startTime = performance.now();
  const startValue = 0;

  const updateCount = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(easeOut * target);
    element.textContent = current.toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(updateCount);
    } else {
      element.textContent = target.toLocaleString();
    }
  };

  requestAnimationFrame(updateCount);
}

export function typewriter(element, text, speed = 50) {
  if (!element) return;
  element.textContent = '';
  let index = 0;

  function type() {
    if (index < text.length) {
      element.textContent += text[index];
      index++;
      setTimeout(type, speed);
    }
  }

  type();
}

export function parallax(element, speed = 0.5) {
  if (!element) return;
  const onScroll = () => {
    const rect = element.getBoundingClientRect();
    const scrollPosition = window.scrollY;
    const elementCenter = rect.top + rect.height / 2;
    const viewportCenter = window.innerHeight / 2;
    const offset = (elementCenter - viewportCenter) * speed;
    element.style.transform = `translateY(${offset * -0.1}px)`;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  return () => window.removeEventListener('scroll', onScroll);
}

export function observeIntersection(elements, callback, options = {}) {
  if (!elements) return null;
  const items = elements instanceof NodeList ? [...elements] : Array.isArray(elements) ? elements : [elements];
  if (items.length === 0) return null;

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      callback(entry, entry.target);
    }
  }, {
    root: options.root || null,
    rootMargin: options.rootMargin || '0px',
    threshold: options.threshold ?? 0.1,
  });

  for (const el of items) {
    observer.observe(el);
  }

  return observer;
}

export function lazyLoadImages(images, options = {}) {
  if (!images) return;
  const items = images instanceof NodeList ? [...images] : Array.isArray(images) ? images : [images];

  const observer = observeIntersection(items, (entry, target) => {
    if (entry.isIntersecting) {
      if (target.dataset.src) {
        target.src = target.dataset.src;
        target.removeAttribute('data-src');
      }
      if (target.dataset.srcset) {
        target.srcset = target.dataset.srcset;
        target.removeAttribute('data-srcset');
      }
      observer?.unobserve(target);
      target.addEventListener('load', () => {
        target.classList.add('loaded');
      }, { once: true });
    }
  }, { rootMargin: options.rootMargin || '200px' });

  return observer;
}

export function animateOnScroll(elements, animationClass, options = {}) {
  if (!elements) return;
  const items = elements instanceof NodeList ? [...elements] : Array.isArray(elements) ? elements : [elements];

  for (const el of items) {
    el.classList.add('animate-on-scroll');
  }

  const observer = observeIntersection(items, (entry, target) => {
    if (entry.isIntersecting) {
      target.classList.add(animationClass);
      if (!options.repeat) {
        observer?.unobserve(target);
      }
    } else if (options.repeat) {
      target.classList.remove(animationClass);
    }
  }, options);

  return observer;
}

export function createParticleEffect(container, options = {}) {
  if (!container) return;
  const {
    particleCount = 50,
    colors = ['#2563eb', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'],
    sizeRange = [2, 6],
    speedRange = [1, 3],
    lifetime = 2000,
  } = options;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
  canvas.width = container.offsetWidth;
  canvas.height = container.offsetHeight;
  container.style.position = 'relative';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const particles = [];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * (sizeRange[1] - sizeRange[0]) + sizeRange[0],
      speedX: (Math.random() - 0.5) * speedRange[1],
      speedY: (Math.random() - 0.5) * speedRange[1],
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: Math.random() * 0.8 + 0.2,
    });
  }

  let animationId;
  const startTime = performance.now();

  function animateParticles(currentTime) {
    const elapsed = currentTime - startTime;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of particles) {
      p.x += p.speedX;
      p.y += p.speedY;
      const lifeRatio = Math.min(elapsed / lifetime, 1);
      const opacity = p.opacity * (1 - lifeRatio);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, opacity);
      ctx.fill();

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
    }

    if (elapsed < lifetime) {
      animationId = requestAnimationFrame(animateParticles);
    } else {
      canvas.remove();
    }
  }

  animationId = requestAnimationFrame(animateParticles);

  return () => {
    if (animationId) cancelAnimationFrame(animationId);
    canvas.remove();
  };
}

export function createRippleEffect(event, element) {
  if (!event || !element) return;
  if (prefersReducedMotion()) return;

  const ripple = document.createElement('span');
  const rect = element.getBoundingClientRect();

  const size = Math.max(rect.width, rect.height);
  const x = (event.clientX || event.touches?.[0]?.clientX || rect.left + rect.width / 2) - rect.left - size / 2;
  const y = (event.clientY || event.touches?.[0]?.clientY || rect.top + rect.height / 2) - rect.top - size / 2;

  ripple.style.cssText = `
    position: absolute;
    width: ${size}px;
    height: ${size}px;
    left: ${x}px;
    top: ${y}px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.4);
    transform: scale(0);
    animation: ripple-effect 600ms ease-out;
    pointer-events: none;
  `;

  const style = document.createElement('style');
  style.textContent = `
    @keyframes ripple-effect {
      to { transform: scale(4); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  element.style.position = element.style.position || 'relative';
  element.style.overflow = element.style.overflow || 'hidden';
  element.appendChild(ripple);

  setTimeout(() => {
    ripple.remove();
    style.remove();
  }, 600);
}
