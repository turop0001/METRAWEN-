/* METRAWEN: чат с первого экрана, примеры, расчёт потерь, пакеты, сравнение на телефоне */
(function(){
  var ru = /^ru/i.test(document.documentElement.lang || '');
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  /* открыть настоящий чат; текст подставляется, отправляет сам посетитель */
  document.addEventListener('click', function(e){
    var q = e.target.closest && e.target.closest('[data-ask]');
    if(!q) return;
    e.preventDefault(); e.stopPropagation();
    if(window.mwOpenChat) window.mwOpenChat(q.getAttribute('data-ask') || '');
  }, true);

  /* сменяющиеся экраны: листаются сами, после нажатия на вкладку ждут 9 секунд и продолжают */
  $$('.stack').forEach(function(s){
    var v = s.querySelector('.stack__v'), a = $$('a', v), b = $$('.stack__t button', s), i = 0, t, seen = true, STEP = 3800;
    var auto = a.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    var bar = document.createElement('i'); bar.className = 'stack__bar'; bar.setAttribute('aria-hidden', 'true'); if(auto) v.appendChild(bar);
    function go(n){
      a.forEach(function(x,k){ x.classList.toggle('was', k === i && k !== n); x.classList.toggle('on', k === n); x.tabIndex = k === n ? 0 : -1; x.setAttribute('aria-hidden', k === n ? 'false' : 'true'); });
      b.forEach(function(x,k){ x.setAttribute('aria-pressed', String(k === n)); }); i = n;
      var nx = a[(n + 1) % a.length].querySelector('img'); if(nx) nx.loading = 'eager';
    }
    function plan(ms){
      clearTimeout(t); if(!auto) return;
      bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = 'stb ' + ms + 'ms linear both';
      t = setTimeout(function(){ if(!document.hidden && seen && !s.contains(document.activeElement && document.activeElement.matches(':focus-visible') ? document.activeElement : null)) go((i + 1) % a.length); plan(STEP); }, ms);
    }
    b.forEach(function(x,k){ x.addEventListener('click', function(){ go(k); plan(9000); }); });
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[0].isIntersecting; }).observe(v);
    go(0); plan(STEP);
  });

  /* первый экран: сотрудник -> отдел -> система */
  $$('.os').forEach(function(o){
    var M = JSON.parse(o.dataset.os), tb = $$('.os__tabs button', o), tl = $$('.os__t', o), ln = $$('.os__l path', o), core = o.querySelector('.os__core b'), p = o.querySelector('.os__f p'), a = o.querySelector('.os__f a');
    var m = 2, role = 0, tick = 0, auto = !matchMedia('(prefers-reduced-motion: reduce)').matches, SET = [null, [1,2,3], [0,1,2,3,4,5]];
    function paint(){
      var on = m ? SET[m] : [role];
      [tl, ln].forEach(function(g){ g.forEach(function(x){ x.classList.toggle('on', on.indexOf(+x.dataset.i) > -1); }); });
      o.dataset.m = m; tb.forEach(function(x,i){ x.setAttribute('aria-pressed', String(i === m)); });
      core.textContent = M[m].c; p.textContent = M[m].x; a.href = M[m].u;
    }
    tb.forEach(function(x,i){ x.addEventListener('click', function(){ auto = false; m = i; paint(); }); });
    tl.forEach(function(x){ x.addEventListener('mouseenter', function(){ if(m === 0){ role = +x.dataset.i; paint(); } }); });
    paint();
    var seen = true; if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[0].isIntersecting; }).observe(o);
    /* шаг 1,5 с: в режиме «сотрудник» перебираем роли, затем отдел и система */
    if(auto) setInterval(function(){
      if(!auto && m) return; if(document.hidden || !seen || o.matches(':hover')) return;
      if(!auto){ role = (role + 1) % 6; paint(); return; }
      tick++; var k = tick % 12;
      if(k === 0 || k === 4){ m = k ? 0 : 2; role = 1; } else if(k < 8 && k > 4) role = [1,4,0,3][k - 4]; else if(k === 8) m = 1; else return;
      paint();
    }, 1500);
  });

  /* роли AI-сотрудников: вкладки */
  (function(){
    var w = document.getElementById('wf'); if(!w) return;
    var t = $$('[role=tab]', w), p = $$('[role=tabpanel]', w);
    function pick(i, f){ t.forEach(function(x, k){ x.setAttribute('aria-selected', String(k === i)); x.tabIndex = k === i ? 0 : -1; p[k].hidden = k !== i; }); if(f) t[i].focus(); }
    t.forEach(function(x, i){
      x.addEventListener('click', function(){ pick(i); });
      x.addEventListener('keydown', function(e){ var d = {ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1}[e.key]; if(d){ e.preventDefault(); pick((i + d + t.length) % t.length, true); } });
    });
  })();
  /* рабочий день: задачи появляются по ходу дня, когда блок виден */
  (function(){
    var d = document.getElementById('wd'); if(!d || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    d.classList.add('is-wait');
    new IntersectionObserver(function(e, o){ if(e[0].isIntersecting){ d.classList.remove('is-wait'); d.classList.add('is-go'); o.disconnect(); } }, {threshold:.3}).observe(d);
  })();

  /* примеры: стрелки по бокам, на узких экранах под карточками */
  $$('.demos__row').forEach(function(row){
    var ru = document.documentElement.lang === 'ru', box = document.createElement('div'); box.className = 'demos__rail';
    row.parentNode.insertBefore(box, row); box.appendChild(row);
    var mk = function(dir, label, d){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'demos__nav demos__nav--' + (dir < 0 ? 'prev' : 'next'); b.setAttribute('aria-label', label);
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
      b.addEventListener('click', function(){
        var c = row.children, step = c[1].offsetLeft - c[0].offsetLeft, n = Math.max(1, Math.floor((row.clientWidth + 20) / step));
        row.scrollBy({left: dir * step * n, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
      });
      box.appendChild(b); return b;
    };
    var prev = mk(-1, ru ? 'Предыдущие примеры' : 'Previous examples', 'M15 5l-7 7 7 7'), next = mk(1, ru ? 'Следующие примеры' : 'Next examples', 'M9 5l7 7-7 7');
    var upd = function(){ var max = row.scrollWidth - row.clientWidth; box.classList.toggle('is-fit', max < 8); prev.disabled = row.scrollLeft < 8; next.disabled = row.scrollLeft > max - 8; };
    row.addEventListener('scroll', upd, {passive:true}); window.addEventListener('resize', upd); window.addEventListener('load', upd); upd();
  });

  /* видео: файл загружается только после нажатия */
  var film = document.querySelector('.film__v');
  if(film){
    var play = function(){
      var v = film.querySelector('video');
      if(!v){
        v = document.createElement('video'); v.controls = true; v.playsInline = true; v.preload = 'auto';
        v.src = (innerWidth < 900 || (navigator.connection && navigator.connection.saveData)) ? film.dataset.sd : film.dataset.hd;
        v.poster = film.querySelector('img').src; v.setAttribute('aria-label', document.getElementById('h-film').textContent);
        if(film.dataset.cc){ var tr = document.createElement('track'); tr.kind = 'captions'; tr.src = film.dataset.cc; tr.srclang = document.documentElement.lang || 'en'; tr.label = tr.srclang === 'ru' ? 'Русский' : 'English'; v.appendChild(tr); }
        film.appendChild(v); film.querySelector('.film__p').hidden = true; film.querySelector('.film__p').style.display = 'none';
        v.addEventListener('ended', function(){ if(document.fullscreenElement) document.exitFullscreen(); if(window.mwTrack) window.mwTrack('intro_complete', {page_path: location.pathname}); });
        if(window.mwTrack) window.mwTrack('intro_play', {page_path: location.pathname});
        if(window.IntersectionObserver) new IntersectionObserver(function(e){ if(e[0].isIntersecting){ v.wasSeen = 1; return; } if(v.wasSeen && !document.fullscreenElement && !document.pictureInPictureElement) v.pause(); }).observe(film);
      }
      var r = v.play(); if(r && r.catch) r.catch(function(){}); v.focus({preventScroll:true});
    };
    film.querySelector('.film__p').addEventListener('click', play);
    $$('[data-film]').forEach(function(b){ b.addEventListener('click', function(e){ e.preventDefault(); play(); film.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'center'}); }); });
  }

  /* было / стало */
  $$('.compare-wrap').forEach(function(w){
    var h = $$('.compare-card__head b', w); if(h.length < 2) return;
    var seg = document.createElement('div'); seg.className = 'cmp-seg'; seg.setAttribute('role','group');
    ['before','after'].forEach(function(k,i){
      var x = document.createElement('button'); x.type = 'button'; x.textContent = h[i].textContent;
      x.addEventListener('click', function(){ set(k); }); x.dataset.k = k; seg.appendChild(x);
    });
    function set(k){ w.dataset.side = k; $$('button', seg).forEach(function(x){ x.setAttribute('aria-pressed', String(x.dataset.k === k)); }); }
    w.insertBefore(seg, w.firstChild); set('after');
  });

  /* расчёт на цифрах посетителя */
  var L = document.getElementById('loss');
  if(L){
    var g = function(id){ return L.querySelector('#' + id); };
    var P = JSON.parse(L.dataset.p);
    var f = function(n){ n = Math.round(n); return ru ? n.toLocaleString('ru-RU') + ' ₽' : '$' + n.toLocaleString('en-US'); };
    var plural = function(n){ if(!ru) return n === 1 ? 'month' : 'months'; var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'месяц' : (a > 1 && a < 5 && (b < 12 || b > 14) ? 'месяца' : 'месяцев'); };
    var calc = function(){
      var n = +g('l-n').value, m = +g('l-m').value, c = +g('l-c').value, a = +g('l-a').value;
      g('o-n').textContent = n; g('o-m').textContent = m + '%'; g('o-c').textContent = c + '%'; g('o-a').textContent = f(a);
      var lost = n * m / 100 * c / 100 * a, net = lost / 2 - P.month;
      g('l-v').textContent = f(lost);
      var t;
      if(net > 0 && P.once / net <= 18){ var k = Math.max(1, Math.ceil(P.once / net)); t = P.ok.replace('{n}', k + ' ' + plural(k)); }
      else t = P.no;
      g('l-p').textContent = t;
    };
    $$('input', L).forEach(function(i){ i.addEventListener('input', calc); });
    calc();
  }

  /* пакет -> калькулятор */
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-pack]');
    if(b && window.mwCalcPick) window.mwCalcPick(b.getAttribute('data-pack').split(','));
  });

  /* значок чата не закрывает главную кнопку на телефоне */
  if(window.IntersectionObserver){
    var watch = function(cls, els){ var on = []; var o = new IntersectionObserver(function(es){ es.forEach(function(e){ var i = els.indexOf(e.target); on[i] = e.isIntersecting; }); document.body.classList.toggle(cls, on.some(Boolean)); }, {threshold:.15}); els.forEach(function(e){ o.observe(e); }); };
    watch('mw-cta-on', $$('.hero .btn--lg, .hero-d .btn--lg, .lp-hero .btn--lg'));
    watch('mw-live-on', $$('.live'));   /* рядом с живым чатом второй значок не нужен */
  }
})();

/* отправка заявки: успех показываем после ответа сервера, при сбое даём запасной путь */
window.mwLead = function(form, req, ok, back){
  var ru = /^ru/i.test(document.documentElement.lang || '');
  var btn = form.querySelector('[type=submit]'), txt = btn ? btn.innerHTML : '', shown = false;
  var old = form.querySelector('.mw-err'); if(old) old.remove();
  if(btn){ btn.disabled = true; btn.textContent = ru ? 'Отправляем…' : 'Sending…'; }
  function free(){ if(btn){ btn.disabled = false; btn.innerHTML = txt; } }
  function done(){ if(shown) return; shown = true; clearTimeout(t); free(); ok(); }
  /* сервер иногда отвечает дольше: не держим человека, но при ошибке вернём форму */
  var t = setTimeout(done, 5000);
  req.then(function(r){ if(!r.ok) throw new Error('HTTP ' + r.status); done(); }).catch(function(err){
    console.error('lead: отправка не прошла', err);
    clearTimeout(t); free(); if(shown && back) back(); shown = true;
    var p = document.createElement('p'); p.className = 'mw-err'; p.setAttribute('role', 'alert');
    p.style.cssText = 'margin:0;padding:12px 14px;border-radius:12px;background:rgba(224,120,105,.14);border:1px solid rgba(224,120,105,.45);color:#F3C2BA;font-size:.9375rem;line-height:1.5';
    p.innerHTML = ru ? 'Заявка не отправилась. Попробуйте ещё раз или <a href="https://t.me/metrawen_os_bot?start=site" target="_blank" rel="noopener" style="text-decoration:underline">напишите в Telegram</a>.'
                     : 'Your request was not sent. Please try again or <a href="https://wa.me/66985955242" target="_blank" rel="noopener" style="text-decoration:underline">message us on WhatsApp</a>.';
    form.appendChild(p);
  });
};
