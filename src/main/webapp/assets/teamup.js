(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.2,.78,.24,1)';
  const animate = (element, frames, options) => {
    if (!reduced.matches) element.animate(frames, { easing, ...options });
  };

  const scene = $('.play');
  if (scene) {
    const hero = $('.hero');
    const syncMotion = () => {
      scene.disabled = reduced.matches;
      scene.setAttribute('aria-hidden', String(scene.disabled));
    };
    syncMotion();
    reduced.addEventListener('change', syncMotion);
    hero.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || reduced.matches) return;
      const box = scene.getBoundingClientRect();
      const clamp = value => Math.min(1, Math.max(-1, value));
      const x = clamp(2 * (event.clientX - box.left) / box.width - 1);
      const y = clamp(2 * (event.clientY - box.top) / box.height - 1);
      scene.style.setProperty('--x', (x * 4) + 'px');
      scene.style.setProperty('--y', (y * 4) + 'px');
    });
    hero.addEventListener('pointerleave', () => {
      scene.style.removeProperty('--x');
      scene.style.removeProperty('--y');
    });
    let jumping = false;
    scene.addEventListener('click', () => {
      if (jumping || reduced.matches) return;
      jumping = true;
      all('.runner').forEach((runner, i) => {
        const angle = (i - 1) * 10;
        animate(runner, [
          { translate: '0 0' }, { translate: '0 6px', offset: .13 },
          { translate: i === 1 ? '0 -16px' : '0 -30px', rotate: angle+'deg', offset: .48 },
          { translate: '0 3px', offset: .85 }, { translate: '0 0', rotate: '0deg' }
        ], { delay: i * 85, duration: 630, easing: 'ease-in-out' });
      });
      for (let i = 0; i < 24; i++) {
        const bit = document.createElement('i');
        const angle = Math.PI * (i / 23);
        const radius = .32 + Math.random() * .27;
        const dx = Math.cos(angle) * scene.clientWidth * radius;
        const dy = -Math.sin(angle) * scene.clientHeight * radius;
        bit.style.cssText = 'position:absolute;left:50%;top:48%;width:7px;height:11px;border-radius:2px;pointer-events:none;background:' +
          ['#ffd141','#4270ff','#ff8b44','#33c890'][i%4];
        scene.append(bit);
        const frames = Array.from({length: 16}, (_, step) => {
          const t = step / 15;
          return {
            transform: 'translate(' + dx*t + 'px,' + (dy*2*t + scene.clientHeight*.67*t*t) + 'px) rotate(' + (t*540+i*47) + 'deg)',
            opacity: Math.min(1, (1-t)*3)
          };
        });
        bit.animate(frames, {duration: 780, easing: 'ease-out'}).onfinish = () => bit.remove();
      }
      setTimeout(() => jumping = false, 810);
    });
  }

  const items = all('.item');
  const enter = (list, initial = false) => {
    list.slice(0, 15).forEach((item, i) => {
      animate(item, [
        { opacity: 0, translate: '0 18px', scale: '.98' },
        { opacity: 1, translate: '0 0', scale: '1' }
      ], { duration: initial ? 580 : 360, delay: (initial ? 155 : 0) + i*65, fill: 'backwards' });
    });
  };
  enter(items.filter(item => !item.hidden), true);
  const search = $('.search');
  if (search) {
    const field = search.querySelector('input');
    const filters = all('[data-filter]');
    const preset = new URL(location.href).searchParams.get('event');
    const competition = $('input[name=competition]');
    let autoFilled = true;
    competition?.addEventListener('input', () => autoFilled = false);
    const applySearch = (replay = false) => {
      const query = field.value.trim().toLowerCase();
      if (preset) {
        const value = field.value.trim() === preset ? preset : '';
        if (competition && autoFilled) competition.value = value;
        all('input[name=event]').forEach(input => input.value = value);
      }
      const entering = [];
      let count = 0;
      for (const item of items) {
        const visible = item.dataset.text.toLowerCase().includes(query);
        if (visible) count++;
        if (visible && (item.hidden || replay)) entering.push(item);
        item.hidden = !visible;
      }
      filters.forEach(link => {
        if (link.dataset.filter === query) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      $('.empty').hidden = count > 0;
      $('#count').textContent = '找到 ' + count + ' 项结果';
      enter(entering);
    };
    field.addEventListener('input', () => applySearch());
    const commit = () => {
      const url = new URL(search.action);
      if (field.value.trim()) url.searchParams.set(field.value.trim() === preset ? 'event' : field.name, field.value.trim());
      history.replaceState(null, '', url);
      applySearch(true);
    };
    search.addEventListener('submit', event => {
      event.preventDefault();
      commit();
      field.blur();
      if (matchMedia('(max-width: 680px)').matches) {
        $('#results').scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth'});
      }
    });
    filters.forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      field.value = link.dataset.filter;
      commit();
      animate(link, [{scale:'.9'}, {scale:'1.05'}, {scale:'1'}], {duration:330});
    }));
    window.addEventListener('pageshow', () => applySearch());
  }

  const dialog = $('dialog');
  if (typeof dialog.showModal === 'function') {
    const showView = name => {
      const view = dialog.querySelector('[data-view="' + name + '"]');
      all('[data-view]').forEach(form => form.hidden = form !== view);
      all('.switch a').forEach(link => {
        if (link.dataset.panel === name) link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      });
      if (!dialog.open) dialog.showModal();
      else animate(view, [{opacity:0, translate:'0 8px'}, {opacity:1, translate:'0 0'}], {duration:260});
      view.querySelector('input:not([type=hidden])').focus({preventScroll:true});
    };
    if (dialog.open) {
      dialog.removeAttribute('open');
      showView($('[data-view]:not([hidden])').dataset.view);
    }
    all('[data-panel]').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      dialog.querySelector('[role=status]')?.remove();
      showView(link.dataset.panel);
    }));
    dialog.querySelector('.close').addEventListener('click', event => {
      event.preventDefault();
      dialog.close();
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      const url = new URL(location.href);
      url.searchParams.delete('panel');
      history.replaceState(null, '', url);
      all('input[type=password]').forEach(field => field.value = '');
    });
  }
  const toast = $('.toast');
  if (toast) {
    toast.querySelector('button').onclick = () => toast.remove();
    setTimeout(() => toast.remove(), 4200);
  }
})();


if (sessionStorage.getItem('teamupLive') === '1') { const l = document.querySelector('link[href*="teamup.css"]'); if (l) { const u = l.href.split('?')[0]; let previous; l.href = u + '?live=' + Date.now(); setInterval(async () => { try { const s = await fetch(u, {cache:'no-store'}).then(r => r.text()); if (previous !== undefined && s !== previous) l.href = u + '?live=' + Date.now(); previous = s; } catch (_) {} }, 1200); } }
