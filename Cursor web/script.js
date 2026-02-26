// ---------- Utility ----------

function formatRupees(amount) {
  try {
    return amount.toLocaleString("en-IN");
  } catch {
    return amount.toLocaleString();
  }
}

// ---------- Login + Global Toggles ----------

function setupLogin(initDashboard) {
  const loginScreen = document.getElementById("loginScreen");
  const enterButton = document.getElementById("enterButton");
  const typewriterText = document.getElementById("typewriterText");
  const loginPlayerId = document.getElementById("loginPlayerId");
  const sidebarPlayerId = document.getElementById("sidebarPlayerId");
  const app = document.getElementById("app");
  const suspenseSound = document.getElementById("suspenseSound");
  const soundToggle = document.getElementById("soundToggle");
  const soundToggleHeader = document.getElementById("soundToggleHeader");

  if (!loginScreen || !enterButton || !typewriterText || !loginPlayerId || !sidebarPlayerId || !app) {
    return;
  }

  let soundOn = true;

  function setSound(on) {
    soundOn = on;
    if (suspenseSound) {
      suspenseSound.muted = !on;
    }
    [soundToggle, soundToggleHeader].forEach((btn) => {
      if (!btn) return;
      btn.textContent = `Sound: ${on ? "ON" : "OFF"}`;
      btn.classList.toggle("pill-toggle--on", on);
    });
  }

  function generatePlayerId() {
    const num = Math.floor(100 + Math.random() * 900);
    return `Player ${num}`;
  }

  function runTypewriter(text, el) {
    let idx = 0;
    el.textContent = "";
    const interval = setInterval(() => {
      el.textContent += text.charAt(idx);
      idx += 1;
      if (idx >= text.length) {
        clearInterval(interval);
      }
    }, 45);
  }

  const playerId = generatePlayerId();
  loginPlayerId.textContent = playerId;
  sidebarPlayerId.textContent = playerId;

  const introText =
    "You have been selected for Campus Survival. Clear DS, Automata, Hackathon and Placement rounds to graduate alive.";
  runTypewriter(introText, typewriterText);

  if (suspenseSound && soundOn) {
    suspenseSound.currentTime = 0;
    suspenseSound.play().catch(() => {});
  }

  if (soundToggle) {
    soundToggle.addEventListener("click", () => setSound(!soundOn));
  }
  if (soundToggleHeader) {
    soundToggleHeader.addEventListener("click", () => setSound(!soundOn));
  }

  enterButton.addEventListener("click", () => {
    loginScreen.classList.add("login-screen--hidden");
    setTimeout(() => {
      loginScreen.style.display = "none";
      app.classList.remove("app--hidden");
      if (typeof initDashboard === "function") {
        initDashboard({ playerId });
      }
    }, 650);
  });
}

function setupThemeToggle() {
  const toggle = document.getElementById("themeToggle");
  if (!toggle) return;
  toggle.addEventListener("click", () => {
    const body = document.body;
    const isDark = body.classList.toggle("theme-dark");
    toggle.textContent = isDark ? "Dark Mode" : "Neon Mode";
  });
}

// ---------- Prize Pool ----------

function setupPrizePool() {
  const prizeEl = document.getElementById("prizeAmount");
  if (!prizeEl) return { addToPrize: () => {} };

  let current = 0;
  let target = 12000000; // ₹ 1,20,00,000

  function render() {
    prizeEl.textContent = formatRupees(Math.round(current));
  }

  function animateTo(newTarget, duration = 1200) {
    const start = current;
    const delta = newTarget - start;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      current = start + delta * progress;
      render();
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  animateTo(target);

  function addToPrize(delta) {
    target += delta;
    animateTo(target, 900);
  }

  return { addToPrize };
}

// ---------- Rounds + Timer + Activity ----------

const ROUNDS = [
  {
    id: 0,
    title: "DS Round",
    type: "Quiz",
    description: "Solve time/space questions and choose correct data structures.",
    difficulty: "Medium",
    reward: 1500,
    durationSeconds: 60,
    nextLabel: "Unlocks Automata Round",
  },
  {
    id: 1,
    title: "Automata Round",
    type: "Memory game",
    description: "Remember states and transitions while patterns speed up.",
    difficulty: "Hard",
    reward: 2000,
    durationSeconds: 50,
    nextLabel: "Unlocks Hackathon Round",
  },
  {
    id: 2,
    title: "Hackathon Round",
    type: "Coding challenge",
    description: "Implement logic under pressure with limited hints.",
    difficulty: "Hard",
    reward: 2500,
    durationSeconds: 70,
    nextLabel: "Unlocks Placement Round",
  },
  {
    id: 3,
    title: "Placement Round",
    type: "Boss round",
    description: "Answer behaviour + DSA mix while timer shrinks rapidly.",
    difficulty: "Extreme",
    reward: 4000,
    durationSeconds: 45,
    nextLabel: "Final Campus Survival boss",
  },
];

function setupActivityFeed() {
  const list = document.getElementById("activityFeed");
  if (!list) return { push: () => {} };

  function renderItem(entry) {
    const li = document.createElement("li");
    li.className = "activity-item";
    if (entry.glitch) li.classList.add("activity-item--glitch");

    const dot = document.createElement("span");
    dot.className = "activity-dot " + (entry.positive ? "activity-dot--positive" : "activity-dot--negative");

    const textWrapper = document.createElement("div");
    const main = document.createElement("div");
    main.className = "activity-text-main";
    main.textContent = entry.text;

    const sub = document.createElement("div");
    sub.className = "activity-text-sub";
    sub.textContent = entry.meta;

    textWrapper.appendChild(main);
    textWrapper.appendChild(sub);

    li.appendChild(dot);
    li.appendChild(textWrapper);
    return li;
  }

  function push(entry) {
    const li = renderItem(entry);
    list.appendChild(li);
  }

  // Seed events
  push({
    text: "Arena boot sequence completed.",
    meta: "Systems calibrated for Campus Survival simulation.",
    positive: true,
  });

  return { push };
}

function setupConfetti() {
  const layer = document.getElementById("confettiLayer");
  if (!layer) return { burst: () => {} };

  const colors = ["#ff006e", "#00f5d4", "#ffbe0b", "#ffffff"];

  function burst() {
    const count = 80;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "%";
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = Math.random() * 0.3 + "s";
      layer.appendChild(piece);
      setTimeout(() => {
        piece.remove();
      }, 2800);
    }
  }

  return { burst };
}

function setupRounds(prizeApi, activityApi, confettiApi) {
  const roundListEl = document.getElementById("roundList");
  const currentTitleEl = document.getElementById("currentRoundTitle");
  const currentTypeEl = document.getElementById("currentRoundType");
  const currentStatusEl = document.getElementById("currentRoundStatus");
  const currentDiffEl = document.getElementById("currentRoundDifficulty");
  const currentRewardEl = document.getElementById("currentRoundReward");
  const timerDisplayEl = document.getElementById("timerDisplay");
  const timerProgressEl = document.getElementById("timerProgress");
  const roundHintEl = document.getElementById("roundHint");
  const startButton = document.getElementById("startRoundButton");
  const previewButton = document.getElementById("skipPreviewButton");
  const playerStatusEl = document.getElementById("playerStatus");
  const pointsCounterEl = document.getElementById("pointsCounter");
  const pointsProgressEl = document.getElementById("pointsProgress");
  const rankEl = document.getElementById("playerRank");

  if (
    !roundListEl ||
    !currentTitleEl ||
    !currentTypeEl ||
    !currentStatusEl ||
    !currentDiffEl ||
    !currentRewardEl ||
    !timerDisplayEl ||
    !timerProgressEl ||
    !roundHintEl ||
    !startButton ||
    !previewButton ||
    !playerStatusEl ||
    !pointsCounterEl ||
    !pointsProgressEl ||
    !rankEl
  ) {
    return;
  }

  let currentRoundIndex = 0;
  const completed = new Array(ROUNDS.length).fill(false);

  let timerSecondsRemaining = 0;
  let timerInterval = null;
  let timerRunning = false;
  let eliminated = false;
  let totalPoints = 0;
  let currentRank = 27;

  function updatePointsDisplay() {
    pointsCounterEl.textContent = totalPoints.toString();
    const capped = Math.min(totalPoints, 10000);
    const pct = (capped / 10000) * 100;
    pointsProgressEl.style.width = pct + "%";
  }

  function updateRank(delta) {
    currentRank = Math.max(1, currentRank - delta);
    rankEl.textContent = `# ${currentRank}`;
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerRunning = false;
  }

  function renderTimer() {
    const minutes = String(Math.floor(timerSecondsRemaining / 60)).padStart(2, "0");
    const seconds = String(timerSecondsRemaining % 60).padStart(2, "0");
    timerDisplayEl.textContent = `${minutes}:${seconds}`;

    const total = ROUNDS[currentRoundIndex].durationSeconds;
    const pct = ((total - timerSecondsRemaining) / total) * 100;
    timerProgressEl.style.width = `${Math.min(100, Math.max(0, pct))}%`;

    if (timerSecondsRemaining <= 10 && timerSecondsRemaining > 0) {
      timerDisplayEl.classList.add("timer-display--danger");
    } else {
      timerDisplayEl.classList.remove("timer-display--danger");
    }
  }

  function handleRoundEnd(success) {
    stopTimer();
    const round = ROUNDS[currentRoundIndex];

    if (success) {
      completed[currentRoundIndex] = true;
      totalPoints += round.reward;
      updatePointsDisplay();
      updateRank(3);
      currentStatusEl.textContent = "Completed";
      currentStatusEl.classList.remove("badge--active");

      activityApi.push({
        text: `${round.title} cleared.`,
        meta: `+${round.reward} pts • Rank improved`,
        positive: true,
      });

      if (currentRoundIndex === ROUNDS.length - 1) {
        // Campus Survival cleared
        playerStatusEl.textContent = "🏆 Survived";
        playerStatusEl.classList.remove("badge--alive");
        playerStatusEl.classList.add("badge--active");
        if (confettiApi) confettiApi.burst();
        activityApi.push({
          text: "Campus Survival completed.",
          meta: "All rounds cleared. Confetti protocol triggered.",
          positive: true,
        });
      } else {
        currentRoundIndex += 1;
      }
    } else {
      eliminated = true;
      currentStatusEl.textContent = "Eliminated";
      currentStatusEl.classList.remove("badge--active");
      currentStatusEl.classList.add("badge--eliminated");

      playerStatusEl.textContent = "🔴 Eliminated";
      playerStatusEl.classList.remove("badge--alive");
      playerStatusEl.classList.add("badge--eliminated");

      prizeApi.addToPrize(250000);

      activityApi.push({
        text: `${round.title} failed.`,
        meta: "Timer expired • Prize pool increased.",
        positive: false,
        glitch: true,
      });
    }

    renderRoundList();
    renderCurrentRound();
  }

  function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    const round = ROUNDS[currentRoundIndex];
    timerSecondsRemaining = round.durationSeconds;
    renderTimer();

    activityApi.push({
      text: `${round.title} started.`,
      meta: `${round.type} • ${round.difficulty} • ${round.durationSeconds}s`,
      positive: true,
    });

    currentStatusEl.textContent = "In Progress";
    currentStatusEl.classList.add("badge--active");

    timerInterval = setInterval(() => {
      timerSecondsRemaining -= 1;
      if (timerSecondsRemaining <= 0) {
        timerSecondsRemaining = 0;
        renderTimer();
        handleRoundEnd(false);
      } else {
        renderTimer();
      }
    }, 1000);
  }

  function renderRoundList() {
    roundListEl.innerHTML = "";
    ROUNDS.forEach((round, index) => {
      const li = document.createElement("li");
      li.className = "round-item";
      if (index > 0 && !completed[index - 1]) {
        li.classList.add("round-item--locked");
      }
      const main = document.createElement("div");
      main.className = "round-item-main";
      const title = document.createElement("div");
      title.className = "round-item-title";
      title.textContent = `${index + 1}. ${round.title}`;
      const sub = document.createElement("div");
      sub.className = "round-item-sub";
      sub.textContent = round.type;
      main.appendChild(title);
      main.appendChild(sub);

      const status = document.createElement("div");
      status.className = "round-item-status";
      if (completed[index]) {
        status.textContent = "Completed";
      } else if (index === currentRoundIndex) {
        status.textContent = "Current";
      } else if (index > 0 && !completed[index - 1]) {
        status.textContent = "Locked";
      } else {
        status.textContent = "Upcoming";
      }

      li.appendChild(main);
      li.appendChild(status);
      roundListEl.appendChild(li);
    });
  }

  function renderCurrentRound() {
    const round = ROUNDS[currentRoundIndex];
    currentTitleEl.textContent = round.title;
    currentTypeEl.textContent = `${round.type} • ${round.nextLabel}`;
    currentDiffEl.textContent = round.difficulty;
    currentRewardEl.textContent = `+${round.reward} pts`;
    roundHintEl.textContent = round.description;

    timerDisplayEl.classList.remove("timer-display--danger");
    timerSecondsRemaining = round.durationSeconds;
    renderTimer();

    if (completed[currentRoundIndex]) {
      currentStatusEl.textContent = "Completed";
      currentStatusEl.classList.remove("badge--active", "badge--eliminated");
    } else if (eliminated) {
      currentStatusEl.textContent = "Eliminated";
      currentStatusEl.classList.remove("badge--active");
      currentStatusEl.classList.add("badge--eliminated");
    } else {
      currentStatusEl.textContent = "In Lobby";
      currentStatusEl.classList.remove("badge--eliminated");
    }
  }

  startButton.addEventListener("click", () => {
    if (eliminated) return;

    if (!timerRunning && !completed[currentRoundIndex]) {
      startTimer();
    } else if (timerRunning) {
      // Second click = clear round early
      handleRoundEnd(true);
    }
  });

  previewButton.addEventListener("click", () => {
    const next = Math.min(ROUNDS.length - 1, currentRoundIndex + 1);
    if (next === currentRoundIndex) return;
    const nextRound = ROUNDS[next];
    roundHintEl.textContent = `Next: ${nextRound.title} – ${nextRound.description}`;
  });

  updatePointsDisplay();
  renderRoundList();
  renderCurrentRound();
}

// ---------- Leaderboard ----------

const initialLeaderboard = [
  { alias: "DS-CHAMP", difficulty: "hard", score: 3200, streak: "4 clears" },
  { alias: "AUTOMATA-ACE", difficulty: "extreme", score: 4100, streak: "3 clears" },
  { alias: "HACK-LEGEND", difficulty: "hard", score: 3650, streak: "2 clears" },
  { alias: "PLACED-OP", difficulty: "extreme", score: 4500, streak: "5 clears" },
  { alias: "FRESHER-007", difficulty: "normal", score: 2100, streak: "3 clears" },
  { alias: "STACK-OVERFLOW", difficulty: "normal", score: 1980, streak: "2 clears" },
];

function setupLeaderboard() {
  const list = document.getElementById("leaderboardList");
  const mvpContainer = document.getElementById("mvpHighlight");
  const filterButtons = document.querySelectorAll(".leaderboard-controls .pill-toggle");

  if (!list || !mvpContainer) return;

  let players = [...initialLeaderboard];
  let activeFilter = "all";

  function sortPlayers(data) {
    return [...data].sort((a, b) => b.score - a.score);
  }

  function getFilteredPlayers() {
    if (activeFilter === "all") return sortPlayers(players);
    return sortPlayers(players.filter((p) => p.difficulty === activeFilter));
  }

  function renderRows() {
    const filtered = getFilteredPlayers();
    list.innerHTML = "";

    filtered.forEach((player, index) => {
      const li = document.createElement("li");
      li.className = "leaderboard-row";

      const difficultyClass =
        player.difficulty === "normal"
          ? "difficulty--normal"
          : player.difficulty === "hard"
          ? "difficulty--hard"
          : "difficulty--extreme";

      li.innerHTML = `
        <span class="rank">${index + 1}</span>
        <span class="alias">${player.alias}</span>
        <span class="difficulty ${difficultyClass}">${player.difficulty}</span>
        <span class="score">${player.score.toLocaleString()}</span>
        <span class="streak">${player.streak}</span>
      `;

      list.appendChild(li);
    });

    highlightMVP();
  }

  function highlightMVP() {
    const sorted = sortPlayers(players);
    const mvp = sorted[0];
    if (!mvp) {
      mvpContainer.innerHTML = "<p>No data yet.</p>";
      return;
    }

    mvpContainer.innerHTML = `
      <div class="mvp-label">Highest campus score right now</div>
      <div class="mvp-name">${mvp.alias}</div>
      <div class="mvp-meta">
        <span>Difficulty: <strong>${mvp.difficulty}</strong></span>
        <span>Score: <strong>${mvp.score.toLocaleString()}</strong></span>
        <span>Current streak: <strong>${mvp.streak}</strong></span>
      </div>
    `;
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      if (!filter) return;
      activeFilter = filter;
      filterButtons.forEach((b) => b.classList.remove("pill-toggle--active"));
      btn.classList.add("pill-toggle--active");
      renderRows();
    });
  });

  renderRows();
}

// ---------- Misc ----------

function setupYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

// ---------- Bootstrap ----------

document.addEventListener("DOMContentLoaded", () => {
  const prizeApi = setupPrizePool();
  const activityApi = setupActivityFeed();
  const confettiApi = setupConfetti();
  setupThemeToggle();
  setupLeaderboard();
  setupYear();

  setupLogin(() => {
    setupRounds(prizeApi, activityApi, confettiApi);
  });
});


