/* Ruang Belajar Digital – logika halaman
   Tema terang/gelap, pembuka, transisi halaman, pencarian dan filter tag,
   kuis mini, checklist latihan, dan progres belajar. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PROGRESS_KEY = 'rbd-progress';
  const THEME_KEY = 'rbd-theme';
  const FONT_KEY = 'rbd-font';
  const SKILL_IDS = ['menyimak', 'berbicara', 'membaca', 'menulis'];

  const store = {
    get(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
      } catch (error) {
        return fallback;
      }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* penyimpanan tidak tersedia */ }
    }
  };

  const progress = Object.assign({ tasks: {}, quiz: {} }, store.get(PROGRESS_KEY, {}));
  const saveProgress = () => store.set(PROGRESS_KEY, progress);

  /* ---------- Tema terang dan gelap ---------- */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const button = $('#themeToggle');
    if (!button) return;
    button.textContent = theme === 'dark' ? '☀' : '☾';
    button.setAttribute('aria-label', theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
  }

  function initTheme() {
    applyTheme(document.documentElement.dataset.theme || 'light');
    const button = $('#themeToggle');
    if (!button) return;
    button.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      store.set(THEME_KEY, next);
    });
  }

  /* ---------- Ukuran huruf dan mode fokus ---------- */
  function initDisplay() {
    const main = $('main');
    let size = store.get(FONT_KEY, 16);
    const apply = () => {
      if (main) main.style.fontSize = size + 'px';
      store.set(FONT_KEY, size);
    };
    apply();
    const up = $('#fontUp');
    const down = $('#fontDown');
    if (up) up.addEventListener('click', () => { size = Math.min(21, size + 1); apply(); });
    if (down) down.addEventListener('click', () => { size = Math.max(14, size - 1); apply(); });

    const focus = $('#focusToggle');
    if (focus) focus.addEventListener('click', () => {
      const on = document.body.classList.toggle('focus-mode');
      focus.setAttribute('aria-pressed', String(on));
    });
  }

  /* ---------- Menu untuk layar kecil ---------- */
  function initMenu() {
    const button = $('#menuBtn');
    const nav = $('#mainNav');
    if (!button || !nav) return;
    button.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? '✕' : '☰';
    });
  }

  /* ---------- Progres baca dan tombol kembali ke atas ---------- */
  function initScroll() {
    const bar = $('#scrollProgress');
    const backTop = $('#backTop');
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
      if (backTop) backTop.classList.toggle('visible', window.scrollY > 400);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    if (backTop) backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Elemen yang muncul saat di-scroll ---------- */
  function initReveal() {
    const items = $$('.reveal');
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('shown'));
      return;
    }
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('shown');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    items.forEach((el, i) => {
      el.style.transitionDelay = (i % 3) * 90 + 'ms';
      observer.observe(el);
    });
  }

  /* ---------- Angka statistik naik dari nol ---------- */
  function initCounters() {
    $$('.count').forEach(el => {
      const target = Number(el.dataset.target);
      if (reduce) { el.textContent = target; return; }
      const start = performance.now();
      const duration = 1000;
      const tick = now => {
        const t = Math.min((now - start) / duration, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(tick);
      };
      el.textContent = '0';
      requestAnimationFrame(tick);
    });
  }

  /* ---------- Transisi halus antarhalaman ---------- */
  function initPageTransitions() {
    document.body.classList.add('entering');
    setTimeout(() => document.body.classList.remove('entering'), 1100);

    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      const link = event.target.closest('a[href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || /^(https?:|mailto:|tel:)/.test(href)) return;
      const url = new URL(href, window.location.href);
      if (url.pathname === window.location.pathname && url.hash) return;
      event.preventDefault();
      document.body.classList.add('leaving');
      setTimeout(() => { window.location.href = url.href; }, reduce ? 0 : 420);
    });
  }

  /* ---------- Pembuka: video jika tersedia, jika tidak animasi bawaan ---------- */
  function initIntro() {
    const intro = $('#intro');
    const root = document.documentElement;
    if (!intro) return;
    if (root.classList.contains('intro-seen')) { intro.remove(); return; }

    root.classList.add('intro-active');
    let finished = false;
    let outroStarted = false;
    const timers = [];

    const finish = () => {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      intro.classList.add('intro--fade');
      setTimeout(() => {
        intro.remove();
        root.classList.remove('intro-active');
        root.classList.add('intro-seen');
      }, 650);
    };

    const outro = () => {
      if (outroStarted) return;
      outroStarted = true;
      timers.forEach(clearTimeout);
      intro.classList.add('intro--outro');
      timers.push(setTimeout(finish, 1000));
    };

    const skip = $('.intro-skip', intro);
    if (skip) skip.addEventListener('click', outro);
    window.addEventListener('keydown', event => { if (event.key === 'Escape') outro(); });

    const video = $('.intro-video', intro);
    let fallbackTimer = setTimeout(outro, reduce ? 0 : 3900);
    timers.push(fallbackTimer);

    if (video && !reduce) {
      video.addEventListener('loadeddata', () => {
        clearTimeout(fallbackTimer);
        intro.classList.add('intro--video');
        const play = video.play();
        if (play && play.catch) play.catch(() => { /* autoplay diblokir: pakai animasi */ });
      });
      video.addEventListener('ended', outro);
      video.addEventListener('error', () => { /* tidak ada video: animasi bawaan tetap berjalan */ });
      video.src = video.dataset.src;
    }

    timers.push(setTimeout(finish, 9000));
  }

  /* ---------- Kuis mini ---------- */
  function initQuizzes() {
    $$('.quiz').forEach(quiz => {
      const skill = quiz.dataset.skill;
      const questions = $$('.q', quiz);
      const scoreEl = $('.quiz-score', quiz);
      const resetBtn = $('.quiz-reset', quiz);
      let answered = 0;
      let score = 0;

      const showSaved = () => {
        const saved = progress.quiz[skill];
        scoreEl.textContent = saved !== undefined ? `Skor terakhir: ${saved} dari ${questions.length}` : '';
      };
      showSaved();

      questions.forEach(question => {
        const options = $$('.opt', question);
        const explain = $('.explain', question);
        options.forEach(option => option.addEventListener('click', () => {
          if (question.dataset.done) return;
          question.dataset.done = '1';
          answered += 1;
          options.forEach(other => { other.disabled = true; });
          if (option.dataset.correct === 'true') {
            score += 1;
            option.classList.add('correct');
          } else {
            option.classList.add('wrong');
            $('.opt[data-correct="true"]', question).classList.add('correct');
          }
          explain.hidden = false;
          if (answered === questions.length) {
            progress.quiz[skill] = score;
            saveProgress();
            const perfect = score === questions.length ? ' · Luar biasa!' : '';
            scoreEl.textContent = `Skor kamu: ${score} dari ${questions.length}${perfect}`;
            updateProgressUI();
          }
        }));
      });

      if (resetBtn) resetBtn.addEventListener('click', () => {
        answered = 0;
        score = 0;
        questions.forEach(question => {
          delete question.dataset.done;
          $$('.opt', question).forEach(option => {
            option.disabled = false;
            option.classList.remove('correct', 'wrong');
          });
          $('.explain', question).hidden = true;
        });
        showSaved();
      });
    });
  }

  /* ---------- Checklist latihan ---------- */
  function initChecklists() {
    $$('input[data-task]').forEach(box => {
      const key = box.dataset.task;
      const label = box.closest('.check');
      box.checked = Boolean(progress.tasks[key]);
      label.classList.toggle('done', box.checked);
      box.addEventListener('change', () => {
        progress.tasks[key] = box.checked;
        saveProgress();
        label.classList.toggle('done', box.checked);
        updateProgressUI();
      });
    });
  }

  /* ---------- Progres keseluruhan ---------- */
  function updateProgressUI() {
    const doneTasks = SKILL_IDS.filter(id => progress.tasks[id]).length;
    const doneQuiz = SKILL_IDS.filter(id => progress.quiz[id] !== undefined).length;
    const total = SKILL_IDS.length * 2;
    const percent = ((doneTasks + doneQuiz) / total) * 100;
    $$('[data-progress-task]').forEach(el => { el.textContent = doneTasks; });
    $$('[data-progress-quiz]').forEach(el => { el.textContent = doneQuiz; });
    $$('[data-progress-bar]').forEach(el => { el.style.width = percent + '%'; });
  }

  /* ---------- Pencarian dan filter tag ---------- */
  function initFilters() {
    const root = $('[data-filter-root]');
    if (!root) return;
    const items = $$('.filterable', root);
    const search = $('#search');
    const tagbar = $('#tagbar');
    const status = $('#searchStatus');
    const noResults = $('#noResults');
    let activeTag = '';

    const tags = [...new Set(items.flatMap(item => (item.dataset.tags || '').split(' ').filter(Boolean)))].sort();
    if (tagbar) tags.forEach(tag => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.dataset.tag = tag;
      chip.setAttribute('aria-pressed', 'false');
      chip.textContent = '#' + tag;
      tagbar.appendChild(chip);
    });

    const normalize = text => text.toLocaleLowerCase('id');

    const apply = () => {
      const raw = search ? search.value.trim() : '';
      const query = normalize(raw);
      let visible = 0;
      items.forEach(item => {
        const itemTags = (item.dataset.tags || '').split(' ');
        const matchTag = !activeTag || itemTags.includes(activeTag);
        const matchText = !query || normalize(item.textContent).includes(query);
        item.hidden = !(matchTag && matchText);
        if (!item.hidden) visible += 1;
      });
      if (noResults) noResults.hidden = visible > 0;
      if (status) {
        const info = [];
        if (raw) info.push(`kata “${raw}”`);
        if (activeTag) info.push(`tag #${activeTag}`);
        status.textContent = info.length ? `${visible} hasil untuk ${info.join(' dan ')}` : '';
      }
    };

    const setTag = tag => {
      activeTag = tag;
      $$('.chip', tagbar || document).forEach(chip => {
        chip.setAttribute('aria-pressed', String(chip.dataset.tag === activeTag));
      });
      apply();
    };

    if (tagbar) tagbar.addEventListener('click', event => {
      const chip = event.target.closest('.chip');
      if (chip) setTag(chip.dataset.tag);
    });
    root.addEventListener('click', event => {
      const button = event.target.closest('.tag-btn');
      if (button) setTag(button.dataset.tag);
    });
    if (search) search.addEventListener('input', apply);
  }

  /* ---------- Inisialisasi ---------- */
  function init() {
    initTheme();
    initDisplay();
    initMenu();
    initScroll();
    initReveal();
    initCounters();
    initChecklists();
    initQuizzes();
    initFilters();
    updateProgressUI();
    initPageTransitions();
    initIntro();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
