const CFG = {
  maxRounds: 10,
  storageKey: "rps_scores",
  choices: {
    rock: { label: "حجر", img: "images/rock.png" },
    paper: { label: "ورقة", img: "images/paper.png" },
    cut: { label: "مقص", img: "images/cut.png" },
  },
  beats: { rock: "cut", paper: "rock", cut: "paper" },
};

const ROUND_RESULT = {
  player: { title: "فزت! 🎉", cls: "win", score: "player" },
  computer: { title: "خسرت 😔", cls: "lose", score: "computer" },
  draw: { title: "تعادل!", cls: "draw", score: "draw" },
};

const FINAL_RESULT = {
  player: { title: "أنت بطل اللعبة! 🏆", cls: "win" },
  computer: { title: "الكمبيوتر فاز باللعبة!", cls: "lose" },
  draw: { title: "اللعبة انتهت بالتعادل!", cls: "draw" },
};

const choiceBtns = [...document.querySelectorAll(".choice-btn")];
const battleOverlay = document.getElementById("battleOverlay");
const battleStatus = document.getElementById("battleStatus");
const playerChoiceImg = document.getElementById("playerChoiceImg");
const computerChoiceImg = document.getElementById("computerChoiceImg");
const playerCard = document.getElementById("playerCard");
const computerCard = document.getElementById("computerCard");
const vsBadge = document.getElementById("vsBadge");
const resultPanel = document.getElementById("resultPanel");
const resultText = document.getElementById("resultText");
const resultDetail = document.getElementById("resultDetail");
const playAgainBtn = document.getElementById("playAgainBtn");
const newGameBtn = document.getElementById("newGameBtn");
const gameHint = document.getElementById("gameHint");
const progressFill = document.getElementById("progressFill");
const playerScoreEl = document.getElementById("playerScore");
const computerScoreEl = document.getElementById("computerScore");
const drawScoreEl = document.getElementById("drawScore");
const roundCountEl = document.getElementById("roundCount");

const choiceKeys = Object.keys(CFG.choices);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let playing = false;
let scores = loadScores();

function loadScores() {
  try {
    const data = JSON.parse(localStorage.getItem(CFG.storageKey));
    if (!data) throw new Error();
    return {
      player: +data.player || 0,
      computer: +data.computer || 0,
      draw: +data.draw || 0,
      rounds: +data.rounds || 0,
    };
  } catch {
    return { player: 0, computer: 0, draw: 0, rounds: 0 };
  }
}

function saveScores() {
  localStorage.setItem(CFG.storageKey, JSON.stringify(scores));
}

const gameOver = () => scores.rounds >= CFG.maxRounds;
const randomChoice = () => choiceKeys[Math.floor(Math.random() * choiceKeys.length)];

function getWinner(player, computer) {
  if (player === computer) return "draw";
  return CFG.beats[player] === computer ? "player" : "computer";
}

function getOverallWinner() {
  if (scores.player > scores.computer) return "player";
  if (scores.computer > scores.player) return "computer";
  return "draw";
}

function renderUI(popTarget) {
  playerScoreEl.textContent = scores.player;
  computerScoreEl.textContent = scores.computer;
  drawScoreEl.textContent = scores.draw;
  roundCountEl.textContent = scores.rounds;
  progressFill.style.width = `${(scores.rounds / CFG.maxRounds) * 100}%`;

  if (popTarget) {
    const card = document.querySelector(`.score-${popTarget}`);
    if (card) {
      card.classList.remove("score-pop");
      void card.offsetWidth;
      card.classList.add("score-pop");
    }
  }

  choiceBtns.forEach((btn) => {
    btn.disabled = gameOver();
  });

  if (gameOver()) {
    gameHint.textContent = "انتهت الـ 10 جولات. اضغط «لعبة جديدة».";
    gameHint.classList.add("is-over");
    return;
  }

  gameHint.textContent = `${CFG.maxRounds - scores.rounds} جولات متبقية — اختار حركتك`;
  gameHint.classList.remove("is-over");
}

function resetBattle() {
  [playerCard, computerCard].forEach((card) => {
    card.className = "fighter-card";
  });
  [playerChoiceImg, computerChoiceImg].forEach((img) => {
    img.parentElement.classList.remove("is-shuffling");
  });
  vsBadge.classList.remove("is-clash");
  resultPanel.classList.add("hidden");
  resultText.className = "result-text";
}

function closeOverlay() {
  battleOverlay.classList.add("hidden");
  battleOverlay.setAttribute("aria-hidden", "true");
  resetBattle();
  battleStatus.textContent = "جاري اللعب...";
  playAgainBtn.textContent = gameOver() ? "لعبة جديدة" : "الجولة التالية";
}

function resetGame() {
  scores = { player: 0, computer: 0, draw: 0, rounds: 0 };
  saveScores();
  choiceBtns.forEach((btn) => btn.classList.remove("is-selected"));
  renderUI();
}

function startNewGame() {
  if (playing) return;
  if (scores.rounds > 0 && !confirm("بدء لعبة جديدة؟ سيتم مسح النتائج.")) return;
  closeOverlay();
  resetGame();
}

function showResult(playerChoice, computerChoice, winner) {
  playerChoiceImg.src = CFG.choices[playerChoice].img;
  computerChoiceImg.src = CFG.choices[computerChoice].img;
  vsBadge.classList.add("is-clash");

  if (winner === "draw") {
    playerCard.classList.add("is-draw");
    computerCard.classList.add("is-draw");
  } else {
    const playerWon = winner === "player";
    playerCard.classList.add(playerWon ? "is-winner" : "is-loser");
    computerCard.classList.add(playerWon ? "is-loser" : "is-winner");
  }

  const round = ROUND_RESULT[winner];
  const pLabel = CFG.choices[playerChoice].label;
  const cLabel = CFG.choices[computerChoice].label;

  scores.rounds += 1;
  scores[round.score] += 1;
  saveScores();
  renderUI(round.score);

  resultText.textContent = round.title;
  resultText.classList.add(round.cls);
  resultDetail.textContent =
    winner === "draw" ? `كلاهما اختار ${pLabel}` : `${pLabel} يغلب ${cLabel}`;

  if (gameOver()) {
    const overall = getOverallWinner();
    const finalMsg = FINAL_RESULT[overall];
    resultText.textContent = finalMsg.title;
    resultText.className = `result-text ${finalMsg.cls}`;
    resultDetail.textContent = `النتيجة ${scores.player} - ${scores.computer} (${scores.draw} تعادل)`;
    battleStatus.textContent = "انتهت اللعبة";
    playAgainBtn.textContent = "لعبة جديدة";
  } else {
    battleStatus.textContent = `انتهت الجولة ${scores.rounds} من ${CFG.maxRounds}`;
    playAgainBtn.textContent = "الجولة التالية";
  }

  resultPanel.classList.remove("hidden");
}

async function shuffleChoices() {
  const boxes = [playerChoiceImg.parentElement, computerChoiceImg.parentElement];
  boxes.forEach((box) => box.classList.add("is-shuffling"));

  for (let i = 0; i < 12; i += 1) {
    playerChoiceImg.src = CFG.choices[randomChoice()].img;
    computerChoiceImg.src = CFG.choices[choiceKeys[i % choiceKeys.length]].img;
    await wait(85);
  }

  boxes.forEach((box) => box.classList.remove("is-shuffling"));
}

async function playRound(playerChoice, button) {
  if (playing || gameOver()) return;

  playing = true;
  choiceBtns.forEach((btn) => {
    btn.disabled = true;
    btn.classList.remove("is-selected");
  });
  button.classList.add("is-selected");
  resetBattle();

  battleOverlay.classList.remove("hidden");
  battleOverlay.setAttribute("aria-hidden", "false");
  playerCard.classList.add("is-visible");
  computerCard.classList.add("is-visible");
  battleStatus.textContent = `الجولة ${scores.rounds + 1} من ${CFG.maxRounds}`;
  playerChoiceImg.src = CFG.choices[playerChoice].img;
  computerChoiceImg.src = CFG.choices.rock.img;

  await wait(300);
  await shuffleChoices();

  const computerChoice = randomChoice();
  showResult(playerChoice, computerChoice, getWinner(playerChoice, computerChoice));
  playing = false;
}

function continueGame() {
  if (gameOver()) return startNewGame();
  closeOverlay();
  choiceBtns.forEach((btn) => btn.classList.remove("is-selected"));
  renderUI();
}

choiceBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const choice = btn.dataset.choice;
    if (gameOver() || !CFG.choices[choice]) return;
    playRound(choice, btn);
  });
});

playAgainBtn.addEventListener("click", continueGame);
newGameBtn.addEventListener("click", startNewGame);
battleOverlay.addEventListener("click", (e) => {
  if (e.target === battleOverlay && !playing && !resultPanel.classList.contains("hidden")) {
    continueGame();
  }
});

renderUI();
