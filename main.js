(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll reveal
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // KITE walk-through: each step spotlights its columns in the screenshot.
  // Boxes are percentages of the image: left, top, width, height.
  var spots = [
    [17.7, 28, 12.8, 72],   // Inbound: lead and source
    [30.6, 28, 30.8, 72],   // Scored: score, qualification, readiness, confidence, urgency
    [70.4, 28, 25.2, 72],   // Routed: owner through next action
    [78.0, 28, 6.0, 72]     // Tracked: SLA
  ];
  var pipe = document.getElementById('pipeline');
  var stages = Array.prototype.slice.call(document.querySelectorAll('#pipeline .stage'));
  var shot = document.getElementById('shot'), spot = document.getElementById('spot');
  var timers = [];
  function showStage(n) {
    stages.forEach(function (s, i) {
      s.classList.toggle('on', i === n);
      s.classList.toggle('done', i < n);
      s.setAttribute('aria-pressed', i === n ? 'true' : 'false');
    });
    var b = spots[n];
    spot.style.left = b[0] + '%'; spot.style.top = b[1] + '%';
    spot.style.width = b[2] + '%'; spot.style.height = b[3] + '%';
    shot.style.transformOrigin = (n === 0 ? 14 : b[0] + b[2] / 2) + '% 45%';
    shot.classList.add('lit');
  }
  function stopPipeline() { timers.forEach(clearTimeout); timers = []; }
  function playPipeline() {
    stopPipeline();
    stages.forEach(function (s, i) {
      timers.push(setTimeout(function () { showStage(i); }, 1900 * i));
    });
  }
  if (pipe && shot && spot) {
    stages.forEach(function (s, i) {
      s.addEventListener('click', function () { stopPipeline(); showStage(i); });
    });
    document.getElementById('replay').addEventListener('click', playPipeline);
    showStage(0);
  }

  // Resume preview: opens in a dialog, or falls back to the PDF link
  var dlg = document.getElementById('resume-dialog'), openR = document.getElementById('resume-open');
  if (dlg && openR && dlg.showModal) {
    openR.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); dlg.showModal(); dlg.scrollTop = 0;
    });
    document.getElementById('resume-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }

  // Copy email
  var copy = document.getElementById('copy-mail');
  if (copy && navigator.clipboard) {
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(copy.dataset.mail).then(function () {
        copy.textContent = 'Copied';
        setTimeout(function () { copy.textContent = 'Copy email'; }, 1800);
      }, function () {});
    });
  } else if (copy) copy.hidden = true;

  // Signature interaction: one slider takes the inquiries from messy (0) to running (100).
  // Each row gets --k from 0 to 1; styles.css turns that into position, color and labels.
  var desk = document.getElementById('desk'), range = document.getElementById('desk-range');
  if (!desk || !range) return;
  var rows = Array.prototype.slice.call(desk.querySelectorAll('li'));
  var statusEl = document.getElementById('desk-status');
  function setDesk(v) {
    var owned = 0;
    rows.forEach(function (r, i) {
      var k = Math.min(Math.max((v / 100) * 1.8 - i * 0.2, 0), 1);
      k = k * k * (3 - 2 * k);
      if (k > 0.75) owned++;
      r.style.setProperty('--k', k.toFixed(3));
    });
    var text = rows.length + ' sample inquiries, ' + (owned || 'none') + ' with an owner';
    statusEl.textContent = text;
    range.setAttribute('aria-valuetext', text);
    range.style.setProperty('--v', v + '%');
  }
  range.addEventListener('input', function () { desk.classList.remove('settling'); setDesk(+range.value); });
  if (reduce) { setDesk(100); return; }
  // Start messy, then settle into order once (a single short reveal). After that the visitor drives.
  range.value = 0; setDesk(0);
  var touched = false;
  range.addEventListener('pointerdown', function () { touched = true; });
  range.addEventListener('keydown', function () { touched = true; });
  var d0 = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    d0.disconnect();
    setTimeout(function () {
      if (touched) return;
      desk.classList.add('settling');
      range.value = 100; setDesk(100);
      setTimeout(function () { desk.classList.remove('settling'); }, 450);
    }, 1200);
  }, { threshold: 0.5 });
  d0.observe(desk);
})();

/* ==================================================================
   HIGHTOWER CASE STUDY PAGE (hightower.html only)
   Does nothing on pages without .cs-toggle or #cs-stepper.
   ================================================================== */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Shared tab behavior: click, or arrow keys when a tab has focus
  function tabs(list, onPick) {
    var btns = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function show(n) {
      btns.forEach(function (b, i) {
        b.setAttribute('aria-selected', i === n ? 'true' : 'false');
        b.tabIndex = i === n ? 0 : -1;
        document.getElementById(b.getAttribute('aria-controls')).classList.toggle('on', i === n);
      });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { show(i); if (onPick) onPick(i); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = (i + d + btns.length) % btns.length;
        btns[n].focus(); btns[n].click();
      });
    });
    return { show: show, count: btns.length };
  }

  var toggle = document.querySelector('.cs-toggle');
  if (toggle) tabs(toggle);

  // Follow one inquiry: moves on every 3.5 seconds while on screen, until the visitor clicks
  var stepper = document.getElementById('cs-stepper');
  if (!stepper) return;
  var STEP_MS = 3500;
  var line = stepper.querySelector('.cs-line i');
  var current = 0, timer = 0, stopped = reduce;
  var steps = tabs(stepper.querySelector('.cs-steps'), function (n) { current = n; stop(); });

  function fill(part, ms) {
    line.style.transition = ms ? 'transform ' + ms + 'ms linear' : 'none';
    line.style.transform = 'scaleX(' + part + ')';
  }
  function play() {
    clearTimeout(timer);
    steps.show(current);
    fill(current / steps.count, 0);
    line.getBoundingClientRect();               // apply the start point before animating
    fill((current + 1) / steps.count, STEP_MS);
    timer = setTimeout(function () { current = (current + 1) % steps.count; play(); }, STEP_MS);
  }
  function rest() { clearTimeout(timer); fill((current + 1) / steps.count, 0); }
  function stop() { stopped = true; rest(); }

  stepper.addEventListener('click', stop);
  if (stopped) { rest(); return; }
  new IntersectionObserver(function (entries) {
    if (stopped) return;
    if (entries[entries.length - 1].isIntersecting) play(); else rest();
  }, { threshold: 0.35 }).observe(stepper);
})();
/* ================= END HIGHTOWER CASE STUDY PAGE ================= */
