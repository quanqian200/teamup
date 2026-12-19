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

  // Only presentation preferences and public example competition IDs are stored.
  const prefs = {
    read(key) {
      try { return localStorage.getItem('teamup.' + key); }
      catch { return null; }
    },
    write(key, value) {
      try { localStorage.setItem('teamup.' + key, value); return true; }
      catch { return false; }
    }
  };
  const items = all('.item');
  const enter = (list, initial = false) => {
    list.slice(0, 12).forEach((item, i) => {
      animate(item, [
        { opacity: 0, translate: '0 15px', scale: '.98' },
        { opacity: 1, translate: '0 0', scale: '1' }
      ], { duration: initial ? 500 : 300, delay: (initial ? 120 : 0) + i*46, fill: 'backwards' });
    });
  };
  // Measure after the responsive grid settles. No truncation without JS.
  if ('ResizeObserver' in window && $('.team')) {
    const clamp = new ResizeObserver(entries => {
      const changed = new Set(entries.map(entry => entry.target.closest('.team')));
      for (const team of changed) {
        if (team.hidden || team.classList.contains('expanded')) continue;
        const clipped = Array.from(team.querySelectorAll('h3, .facts span, .description p'))
          .some(text => text.scrollHeight > text.clientHeight + 1);
        team.querySelector('.expand').hidden = !clipped;
      }
    });
    all('.team').forEach(team => {
      const button = team.querySelector('.expand');
      team.classList.add('compact');
      team.querySelectorAll('h3, .facts span, .description p').forEach(text => clamp.observe(text));
      button.addEventListener('click', () => {
        const expanded = team.classList.toggle('expanded');
        button.setAttribute('aria-expanded', expanded);
        button.textContent = expanded ? '收起详情' : '展开详情';
        if (!expanded && team.getBoundingClientRect().top < 0) {
          team.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
        }
      });
    });
  }
  const modes = all('[data-mode]');
  if (modes.length && items.length) {
    const setMode = mode => {
      $('.rows').classList.toggle('list', mode === 'list');
      modes.forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
    };
    $('.view-switch').hidden = false;
    setMode(prefs.read('view') === 'list' ? 'list' : 'grid');
    modes.forEach(button => button.addEventListener('click', () => {
      const visible = items.filter(item => !item.hidden).slice(0, 18);
      const before = visible.map(item => item.getBoundingClientRect());
      setMode(button.dataset.mode);
      prefs.write('view', button.dataset.mode);
      const after = visible.map(item => item.getBoundingClientRect());
      visible.forEach((item, i) => {
        const dx = before[i].left - after[i].left;
        const dy = before[i].top - after[i].top;
        animate(item, [
          { translate: dx + 'px ' + dy + 'px', opacity: .4, scale: '.94' },
          { translate: '0 0', opacity: 1, scale: '1' }
        ], { duration: 410 });
      });
    }));
  }

  const search = $('.search');
  const field = search?.querySelector('input');
  const filters = all('[data-filter]');
  const preset = new URL(location.href).searchParams.get('event');
  const competition = $('input[name=competition]');
  const scopes = all('[data-scope]');
  const savedFilter = $('.saved-filter');
  const empty = $('.empty h3');
  const defaultMessage = empty.textContent;
  let scope = '', onlySaved = false, autoFilled = true;
  const saved = new Set((prefs.read('saved') || '').split(',').filter(Boolean));

  function updateBookmarks() {
    let total = 0;
    for (const item of items) {
      const button = item.querySelector('.bookmark');
      const active = saved.has(item.dataset.contest);
      button.hidden = false;
      button.setAttribute('aria-pressed', active);
      button.title = active ? '取消收藏' : '收藏到此浏览器';
      if (active) total++;
    }
    savedFilter.hidden = false;
    savedFilter.querySelector('span').textContent = total || '';
  }

  function applySearch(replay = false) {
    const query = field ? field.value.trim().toLowerCase() : '';
    if (preset && field) {
      const value = field.value.trim() === preset ? preset : '';
      if (competition && autoFilled) competition.value = value;
      all('input[name=event]').forEach(input => input.value = value);
    }
    const entering = [];
    let count = 0;
    for (const item of items) {
      const visible = (!scope || item.dataset.state === scope)
        && (!onlySaved || saved.has(item.dataset.contest))
        && (!query || item.dataset.text.toLowerCase().includes(query));
      if (visible) count++;
      if (visible && (item.hidden || replay)) entering.push(item);
      item.hidden = !visible;
    }
    filters.forEach(link => {
      if (link.dataset.filter === query && !onlySaved) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    scopes.forEach(button => button.setAttribute('aria-pressed', scope === button.dataset.scope));
    savedFilter?.setAttribute('aria-pressed', onlySaved);
    empty.textContent = onlySaved && !saved.size ? '还没有收藏赛事' :
      scope ? '这个分类下暂无匹配结果' : defaultMessage;
    $('.empty').hidden = count > 0;
    $('#count').textContent = '找到 ' + count + ' 项结果';
    enter(entering);
  }

  function commitSearch() {
    const url = new URL(search.action);
    const keyword = field.value.trim();
    if (keyword) url.searchParams.set(keyword === preset ? 'event' : field.name, keyword);
    history.replaceState(null, '', url);
    applySearch(true);
  }

  if (savedFilter) {
    updateBookmarks();
    items.forEach(item => {
      const button = item.querySelector('.bookmark');
      button.addEventListener('click', () => {
        const id = item.dataset.contest;
        if (saved.has(id)) saved.delete(id);
        else saved.add(id);
        const persisted = prefs.write('saved', [...saved].join(','));
        updateBookmarks();
        applySearch();
        if (item.hidden) savedFilter.focus({preventScroll:true});
        if (!persisted) savedFilter.title = '浏览器未允许存储，收藏只在本页有效';
        animate(button, [{scale:'.82'}, {scale:'1.24',rotate:'10deg'}, {scale:'1'}], {duration:350});
      });
    });
    savedFilter.addEventListener('click', () => {
      onlySaved = !onlySaved;
      field.value = '';
      commitSearch();
    });
  }
  if (scopes.length && items.length) {
    $('.scopes').hidden = false;
    scopes.forEach(button => button.addEventListener('click', () => {
      scope = button.dataset.scope;
      applySearch(true);
    }));
  }
  if (search) {
    competition?.addEventListener('input', () => autoFilled = false);
    field.addEventListener('input', () => applySearch());
    search.addEventListener('submit', event => {
      event.preventDefault();
      commitSearch();
      field.blur();
    });
    filters.forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      onlySaved = false;
      field.value = link.dataset.filter;
      commitSearch();
      animate(link, [{scale:'.9'}, {scale:'1.05'}, {scale:'1'}], {duration:330});
    }));
  }
  applySearch();
  window.addEventListener('pageshow', () => applySearch());
  enter(items.filter(item => !item.hidden), true);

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


// The local live-style preview stays opt-in and uses the current CSS URL.
try {
  if (sessionStorage.getItem('teamupLive') === '1') {
    const link = document.querySelector('link[href*="teamup.css"]');
    const url = new URL(link.href);
    let previous;
    setInterval(async () => {
      if (document.hidden) return;
      try {
        const response = await fetch(url, {cache:'no-store'});
        if (!response.ok) return;
        const text = await response.text();
        if (previous !== undefined && text !== previous) {
          link.href = url.href + '&live=' + Date.now();
        }
        previous = text;
      } catch { /* The local server may be restarting. */ }
    }, 1200);
  }
} catch { /* Storage disabled. */ }
