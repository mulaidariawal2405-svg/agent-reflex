/* Agent Reflex, a VALORANT style aim trainer.
   Vanilla JS, no dependencies, no server, no API keys. */

(function () {
  "use strict";

  var DIFFICULTY = {
    rookie:  { size: 86, life: 1500, spawn: 950, label: "Rookie" },
    agent:   { size: 68, life: 1150, spawn: 780, label: "Agent" },
    radiant: { size: 54, life: 900,  spawn: 620, label: "Radiant" }
  };

  var BEST_KEY = "agentReflexBest";

  var $ = function (id) { return document.getElementById(id); };

  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var resultScreen = $("resultScreen");
  var arena = $("arena");
  var countdownEl = $("countdown");
  var feedbackEl = $("feedback");

  var state = null;
  var soundOn = true;
  var audioCtx = null;

  function show(screen) {
    [startScreen, gameScreen, resultScreen].forEach(function (s) {
      s.classList.toggle("active", s === screen);
    });
  }

  function loadBest() {
    try {
      var raw = localStorage.getItem(BEST_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveBest(best) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(best)); } catch (e) { /* storage unavailable, best score just is not saved */ }
  }

  function renderBestLine() {
    var best = loadBest();
    var text = best
      ? "Personal best: " + best.score + " points, " + best.accuracy + "% accuracy, " + best.reaction + " ms avg reaction (" + best.difficulty + ")."
      : "No personal best yet. Set one.";
    $("bestLine").textContent = text;
  }

  function beep(freq, dur, type) {
    if (!soundOn) { return; }
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (e) { /* audio unavailable, game plays silent */ }
  }

  function comboMultiplier(combo) {
    return Math.min(1 + Math.floor(combo / 4), 5);
  }

  function gradeFor(accuracy, avgReaction, hits) {
    if (hits >= 20 && accuracy >= 90 && avgReaction <= 450) { return ["S", "Radiant level aim. The range is yours."]; }
    if (hits >= 15 && accuracy >= 80 && avgReaction <= 600) { return ["A", "Sharp shooting. A little more speed and you are Radiant."]; }
    if (hits >= 10 && accuracy >= 65) { return ["B", "Solid aim. Your crosshair is warming up."]; }
    if (hits >= 5) { return ["C", "A good start. Keep your eyes on the next target."]; }
    return ["D", "Every Radiant started somewhere. Run it back."];
  }

  function currentSettings() {
    var base = DIFFICULTY[$("difficultySelect").value] || DIFFICULTY.agent;
    var level = state ? state.level : 1;
    var shrink = Math.pow(0.93, level - 1);
    return {
      size: Math.max(40, Math.round(base.size * shrink)),
      life: Math.round(base.life * shrink),
      spawn: Math.round(base.spawn * shrink),
      label: base.label
    };
  }

  function spawnTarget() {
    if (!state || !state.running) { return; }
    var cfg = currentSettings();
    var rect = arena.getBoundingClientRect();
    var margin = 8;
    var maxX = Math.max(margin, rect.width - cfg.size - margin);
    var maxY = Math.max(margin, rect.height - cfg.size - margin);
    var x = margin + Math.random() * (maxX - margin);
    var y = margin + Math.random() * (maxY - margin);

    var el = document.createElement("div");
    el.className = "target";
    el.style.width = cfg.size + "px";
    el.style.height = cfg.size + "px";
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.dataset.born = String(Date.now());
    el.dataset.size = String(cfg.size);

    var born = Date.now();
    var life = cfg.life;
    var startSize = cfg.size;
    var shrinkTimer = setInterval(function () {
      var age = Date.now() - born;
      var left = 1 - age / life;
      if (left <= 0) {
        clearInterval(shrinkTimer);
        if (el.parentNode) {
          el.remove();
          if (state && state.running) { expireTarget(); }
        }
        return;
      }
      var scale = 0.55 + 0.45 * left;
      el.style.transform = "scale(" + scale.toFixed(3) + ")";
    }, 50);

    el.addEventListener("pointerdown", function (ev) {
      ev.stopPropagation();
      clearInterval(shrinkTimer);
      hitTarget(el, ev);
    });

    arena.appendChild(el);
    state.spawnTimer = setTimeout(spawnTarget, cfg.spawn);
  }

  function expireTarget() {
    state.combo = 0;
    updateHud();
    flashFeedback("Target escaped, combo lost", "#9aa8b5");
  }

  function hitTarget(el, ev) {
    var now = Date.now();
    var born = parseInt(el.dataset.born, 10);
    var size = parseInt(el.dataset.size, 10);
    var reaction = now - born;
    var rect = el.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var dist = Math.hypot(ev.clientX - cx, ev.clientY - cy);
    var headshot = dist <= size * 0.17;

    var wasInArena = el.parentNode === arena;
    if (!wasInArena) { return; }
    el.remove();

    state.hits += 1;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.reactions.push(reaction);
    if (headshot) { state.headshots += 1; }

    var mult = comboMultiplier(state.combo);
    var basePoints = headshot ? 200 : 100;
    var points = basePoints + (mult - 1) * 25;
    state.score += points;

    var newLevel = 1 + Math.floor(state.hits / 10);
    if (newLevel !== state.level) {
      state.level = newLevel;
      flashFeedback("Level " + newLevel + ", targets get faster!", "#ffd166");
    } else if (headshot) {
      flashFeedback("Headshot! +" + points, "#ffffff");
    } else if (state.combo >= 4) {
      flashFeedback("Combo x" + mult + "! +" + points, "#ffd166");
    }

    showHitPop(ev, "+" + points, headshot);
    beep(headshot ? 880 : 620, 0.08, "square");
    updateHud();
  }

  function showHitPop(ev, text, head) {
    var rect = arena.getBoundingClientRect();
    var pop = document.createElement("div");
    pop.className = "hit-pop" + (head ? " head" : "");
    pop.textContent = text;
    pop.style.left = (ev.clientX - rect.left) + "px";
    pop.style.top = (ev.clientY - rect.top) + "px";
    arena.appendChild(pop);
    setTimeout(function () { pop.remove(); }, 750);
  }

  function flashFeedback(text, color) {
    feedbackEl.textContent = text;
    feedbackEl.style.color = color || "#ffd166";
    clearTimeout(feedbackEl._t);
    feedbackEl._t = setTimeout(function () { feedbackEl.textContent = ""; }, 1400);
  }

  function updateHud() {
    var shots = state.hits + state.misses;
    var acc = shots === 0 ? 100 : Math.round((state.hits / shots) * 100);
    $("scoreVal").textContent = state.score;
    $("comboVal").textContent = "x" + comboMultiplier(state.combo);
    $("comboVal").classList.toggle("hot", state.combo >= 8);
    $("accVal").textContent = acc + "%";
    $("levelVal").textContent = state.level;
    $("hitsVal").textContent = state.hits;
  }

  function startRound() {
    state = {
      running: false,
      score: 0,
      hits: 0,
      misses: 0,
      combo: 0,
      bestCombo: 0,
      headshots: 0,
      level: 1,
      reactions: [],
      duration: parseInt($("durationSelect").value, 10) || 60,
      timeLeft: 0,
      spawnTimer: null,
      tickTimer: null
    };
    show(gameScreen);
    updateHud();
    $("timeVal").textContent = state.duration;
    $("timeBar").style.width = "100%";

    var count = 3;
    countdownEl.hidden = false;
    countdownEl.textContent = count;
    beep(440, 0.15);
    var countTimer = setInterval(function () {
      count -= 1;
      if (count <= 0) {
        clearInterval(countTimer);
        countdownEl.textContent = "GO!";
        beep(880, 0.25);
        setTimeout(function () { countdownEl.hidden = true; }, 450);
        beginPlay();
      } else {
        countdownEl.textContent = count;
        beep(440, 0.15);
      }
    }, 700);
  }

  function beginPlay() {
    state.running = true;
    state.timeLeft = state.duration;
    spawnTarget();
    state.tickTimer = setInterval(function () {
      state.timeLeft = Math.max(0, state.timeLeft - 0.1);
      $("timeVal").textContent = Math.ceil(state.timeLeft);
      $("timeBar").style.width = (state.timeLeft / state.duration * 100) + "%";
      if (state.timeLeft <= 0) { endRound(); }
    }, 100);
  }

  function endRound() {
    if (!state) { return; }
    state.running = false;
    clearInterval(state.tickTimer);
    clearTimeout(state.spawnTimer);
    arena.querySelectorAll(".target, .hit-pop").forEach(function (el) { el.remove(); });
    beep(523, 0.2);
    setTimeout(function () { beep(784, 0.3); }, 180);

    var shots = state.hits + state.misses;
    var acc = shots === 0 ? 0 : Math.round((state.hits / shots) * 100);
    var avgReact = state.reactions.length
      ? Math.round(state.reactions.reduce(function (a, b) { return a + b; }, 0) / state.reactions.length)
      : 0;
    var grade = gradeFor(acc, avgReact, state.hits);

    $("gradeVal").textContent = "Grade " + grade[0];
    $("resultTitle").textContent = grade[1];
    $("finalScore").textContent = state.score;
    $("finalHits").textContent = state.hits;
    $("finalAcc").textContent = acc + "%";
    $("finalReact").textContent = avgReact + " ms";
    $("finalCombo").textContent = "x" + comboMultiplier(state.bestCombo);
    $("finalHead").textContent = state.headshots;

    var best = loadBest();
    var isBest = !best || state.score > best.score;
    $("newBest").hidden = !isBest;
    if (isBest && state.score > 0) {
      var newBest = {
        score: state.score,
        accuracy: acc,
        reaction: avgReact,
        difficulty: currentDifficultyLabel()
      };
      saveBest(newBest);
      best = newBest;
    }
    $("resultBestLine").textContent = best
      ? "Personal best: " + best.score + " points, " + best.accuracy + "% accuracy, " + best.reaction + " ms avg reaction (" + best.difficulty + ")."
      : "No personal best yet. Set one.";
    show(resultScreen);
    renderBestLine();
  }

  function currentDifficultyLabel() {
    return (DIFFICULTY[$("difficultySelect").value] || DIFFICULTY.agent).label;
  }

  function quitRound() {
    if (!state) { return; }
    state.running = false;
    clearInterval(state.tickTimer);
    clearTimeout(state.spawnTimer);
    arena.querySelectorAll(".target, .hit-pop").forEach(function (el) { el.remove(); });
    countdownEl.hidden = true;
    show(startScreen);
    renderBestLine();
  }

  arena.addEventListener("pointerdown", function (ev) {
    if (!state || !state.running) { return; }
    if (ev.target === arena) {
      state.misses += 1;
      state.combo = 0;
      beep(180, 0.08, "sawtooth");
      updateHud();
    }
  });

  $("startBtn").addEventListener("click", startRound);
  $("againBtn").addEventListener("click", startRound);
  $("quitBtn").addEventListener("click", quitRound);
  $("menuBtn").addEventListener("click", function () { show(startScreen); renderBestLine(); });
  $("soundBtn").addEventListener("click", function () {
    soundOn = !soundOn;
    this.textContent = "Sound: " + (soundOn ? "On" : "Off");
    this.setAttribute("aria-pressed", String(soundOn));
    if (soundOn) { beep(660, 0.08); }
  });
  $("helpBtn").addEventListener("click", function () { $("helpModal").hidden = false; });
  $("closeHelpBtn").addEventListener("click", function () { $("helpModal").hidden = true; });
  $("helpModal").addEventListener("click", function (ev) {
    if (ev.target === this) { this.hidden = true; }
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && startScreen.classList.contains("active")) { startRound(); }
    if ((ev.key === "r" || ev.key === "R") && resultScreen.classList.contains("active")) { startRound(); }
    if (ev.key === "Escape") { $("helpModal").hidden = true; }
  });

  renderBestLine();
})();
