const roundNumber = document.querySelector("#roundNumber");
const shrinkReminder = document.querySelector("#shrinkReminder");
const shrinkTitle = document.querySelector("#shrinkTitle");
const shrinkDetail = document.querySelector("#shrinkDetail");
const statusStrip = document.querySelector(".status-strip");
const prevRound = document.querySelector("#prevRound");
const nextRound = document.querySelector("#nextRound");
const pageButtons = document.querySelectorAll("[data-page]");
const views = document.querySelectorAll(".view");
const setupChecks = document.querySelectorAll(".checklist input");
const setupProgress = document.querySelector("#setupProgress");
const setupTool = document.querySelector("#setupTool");
const setupToolTitle = document.querySelector("#setupToolTitle");
const setupToolSubtitle = document.querySelector("#setupToolSubtitle");
const heroHelper = document.querySelector("#heroHelper");
const teamHealth = document.querySelector("#teamHealth");
const decreaseHealth = document.querySelector("#decreaseHealth");
const increaseHealth = document.querySelector("#increaseHealth");
const shrinkDamage = document.querySelector("#shrinkDamage");
const healthWarning = document.querySelector("#healthWarning");
const diceButtons = document.querySelectorAll("#dicePage .dice-button");
const lastRoll = document.querySelector("#lastRoll");
const rollingDie = document.querySelector("#rollingDie");
const diceStageResult = document.querySelector("#diceStageResult");
const diceStageHint = document.querySelector("#diceStageHint");
const attackReminder = document.querySelector("#attackReminder");
const rubricSliders = document.querySelectorAll(".rubric-list input");
const finishScoring = document.querySelector("#finishScoring");
const finishBossScoring = document.querySelector("#finishBossScoring");
const debateWinnerTitle = document.querySelector("#debateWinnerTitle");
const debateWinnerDetail = document.querySelector("#debateWinnerDetail");
const bossDebateWinnerTitle = document.querySelector("#bossDebateWinnerTitle");
const bossDebateWinnerDetail = document.querySelector("#bossDebateWinnerDetail");
const bossTeamHealth = document.querySelector("#bossTeamHealth");
const bossTeamHealthFill = document.querySelector("#bossTeamHealthFill");
const bossHealth = document.querySelector("#bossHealth");
const bossHealthFill = document.querySelector("#bossHealthFill");
const rollBossPlayerAttack = document.querySelector("#rollBossPlayerAttack");
const bossPlayerRollIcon = document.querySelector("#bossPlayerRollIcon");
const bossPlayerRollLabel = document.querySelector("#bossPlayerRollLabel");
const useBossItem = document.querySelector("#useBossItem");
const playerActionStatus = document.querySelector("#playerActionStatus");
const bossPlayerRollResult = document.querySelector("#bossPlayerRollResult");
const bossPlayerRollHint = document.querySelector("#bossPlayerRollHint");
const bossDamageInput = document.querySelector("#bossDamageInput");
const applyBossDamage = document.querySelector("#applyBossDamage");
const rollBossAttack = document.querySelector("#rollBossAttack");
const bossActionIcon = document.querySelector("#bossActionIcon");
const bossRollResult = document.querySelector("#bossRollResult");
const bossRollHint = document.querySelector("#bossRollHint");
const bossStageTitle = document.querySelector("#bossStageTitle");
const bossStageCounter = document.querySelector("#bossStageCounter");
const bossStageHint = document.querySelector("#bossStageHint");
const bossStageSteps = document.querySelectorAll("[data-stage-step]");
const prevBossStage = document.querySelector("#prevBossStage");
const nextBossStage = document.querySelector("#nextBossStage");
const setupWarning = document.querySelector("#setupWarning");
const setUpFirst = document.querySelector("#setUpFirst");
const continueAnyway = document.querySelector("#continueAnyway");
const startNewGame = document.querySelector("#startNewGame");
const startNewGameVictory = document.querySelector("#startNewGameVictory");
const surrenderBoss = document.querySelector("#surrenderBoss");
const surrenderWarning = document.querySelector("#surrenderWarning");
const confirmSurrender = document.querySelector("#confirmSurrender");
const cancelSurrender = document.querySelector("#cancelSurrender");

let round = 1;
let health = 50;
let bossHp = 250;
let bossStage = 0;
let rollTimer;
let bossPlayerRollTimer;
let pendingPage;
const maxTeamHealth = 50;
const maxBossHealth = 250;

const bossStages = [
  { name: "Fight", hint: "Fight stage: players may attack or use an item on their turn." },
  { name: "Debate", hint: "Debate stage: resolve a debate encounter, then grant the winner an extra attack or item-use turn." },
  { name: "Fight", hint: "Fight stage: keep pressuring the Rift King while protecting team health." },
  { name: "Debate", hint: "Debate stage: judges score the encounter, then award the bonus turn." },
  { name: "Fight", hint: "Final fight stage: defeat the Rift King before he escapes. Each player gets one last action." },
];

function isSetupComplete() {
  return [...setupChecks].every((input) => input.checked);
}

function updateRound() {
  const roundsUntilShrink = 2 - (round % 2 || 2);
  const shrinkNow = round % 2 === 0;

  roundNumber.textContent = round;
  statusStrip.classList.toggle("is-shrink", shrinkNow);

  if (shrinkNow) {
    shrinkReminder.textContent = "Map shrinks at the end of this round.";
    shrinkTitle.textContent = "Shrink Warning";
    shrinkDetail.textContent = "Resolve player turns, then remove inaccessible map colors before the next round.";
  } else {
    shrinkReminder.textContent = `Map shrinks after round ${round + roundsUntilShrink}.`;
    shrinkTitle.textContent = "Stable Route";
    shrinkDetail.textContent = "Use this round to move, collect resources, or set up a debate encounter.";
  }
}

function updateHealth(change) {
  health = Math.max(0, health + change);
  teamHealth.textContent = health;
  bossTeamHealth.textContent = `${health}/${maxTeamHealth}`;
  bossTeamHealthFill.style.width = `${Math.max(0, Math.min(100, (health / maxTeamHealth) * 100))}%`;
  healthWarning.hidden = health > 10;

  if (health === 0) {
    showPage("gameOverPage");
  }
}

function updateBossHealth(change) {
  bossHp = Math.max(0, bossHp + change);
  bossHealth.textContent = `${bossHp}/${maxBossHealth}`;
  bossHealthFill.style.width = `${Math.max(0, Math.min(100, (bossHp / maxBossHealth) * 100))}%`;

  if (bossHp === 0) {
    showPage("victoryPage");
  }
}

function updateBossStage() {
  const stage = bossStages[bossStage];
  const debateStage = stage.name === "Debate";
  const finalStage = bossStage === bossStages.length - 1;

  bossStageTitle.textContent = `Stage ${bossStage + 1}: ${stage.name}`;
  bossStageCounter.textContent = `${bossStage + 1}/5`;
  bossStageHint.textContent = stage.hint;
  bossActionIcon.classList.toggle("is-debate", debateStage);
  bossRollResult.textContent = debateStage
    ? "Debate Rubric"
    : finalStage
      ? "Final Stand"
      : "Ready for the Rift King's attack";
  bossRollHint.textContent = debateStage
    ? "Open the judging rubric for this debate stage."
    : finalStage
      ? "Defeat the Rift King before he escapes. There is no D20 boss attack this stage."
    : "Roll D20 to deal that much damage to team health.";
  rollBossAttack.textContent = debateStage ? "Open Debate Rubric" : finalStage ? "Finish Final Stand" : "Roll D20 Boss Attack";
  rollBossAttack.disabled = false;
  nextBossStage.disabled = finalStage;

  bossStageSteps.forEach((step, index) => {
    step.classList.toggle("is-current", index === bossStage);
    step.classList.toggle("is-complete", index < bossStage);
  });
}

function updateSetupProgress() {
  const checked = [...setupChecks].filter((input) => input.checked).length;
  const complete = isSetupComplete();

  setupProgress.textContent = `${checked}/${setupChecks.length} ready`;
  setupTool.disabled = complete;
  setupToolTitle.textContent = complete ? "Game is set up" : "Setup Checklist";
  setupToolSubtitle.textContent = complete ? "All setup steps complete" : "Ready the board and decks";
  heroHelper.textContent = complete
    ? "The path is open. Use the tools below for your convenience!"
    : "Begin your quest by using the setup checklist.";

  if (complete) {
    showPage("setupCompletePage");
  }
}

function updateRubricTotal() {
  document.querySelectorAll(".rubric-card").forEach((card) => {
    const sliders = [...card.querySelectorAll("input")];
    const total = sliders.reduce((sum, slider) => sum + Number(slider.value), 0);

    sliders.forEach((slider) => {
      const value = slider.parentElement.querySelector(".score-value");
      value.textContent = slider.value;
    });

    card.querySelector(".rubric-total").textContent = `${total}/20`;
  });
}

function getRubricScores(scope) {
  return [...scope.querySelectorAll(".rubric-card")].map((card) =>
    [...card.querySelectorAll("input")].reduce((sum, slider) => sum + Number(slider.value), 0),
  );
}

function showDebateResult() {
  const [playerOneScore, playerTwoScore] = getRubricScores(document.querySelector("#rubricPage"));

  if (playerOneScore === playerTwoScore) {
    debateWinnerTitle.textContent = "Debate tied!";
    debateWinnerDetail.textContent = `Both players scored ${playerOneScore}/20. Judges should discuss the final call.`;
  } else {
    const winner = playerOneScore > playerTwoScore ? "Player 1" : "Player 2";
    const winnerScore = Math.max(playerOneScore, playerTwoScore);
    const otherScore = Math.min(playerOneScore, playerTwoScore);

    debateWinnerTitle.textContent = `Congrats, ${winner}!`;
    debateWinnerDetail.textContent = `${winner} wins this debate encounter, ${winnerScore}/20 to ${otherScore}/20.`;
  }

  showPage("debateResultPage");
}

function showBossDebateResult() {
  const [playerOneScore, playerTwoScore] = getRubricScores(document.querySelector("#bossRubricPage"));

  if (playerOneScore === playerTwoScore) {
    bossDebateWinnerTitle.textContent = "Boss debate tied!";
    bossDebateWinnerDetail.textContent = `Both players scored ${playerOneScore}/20. Judges should discuss who earns the bonus turn.`;
  } else {
    const winner = playerOneScore > playerTwoScore ? "Player 1" : "Player 2";
    const winnerScore = Math.max(playerOneScore, playerTwoScore);
    const otherScore = Math.min(playerOneScore, playerTwoScore);

    bossDebateWinnerTitle.textContent = `Congrats, ${winner}!`;
    bossDebateWinnerDetail.textContent = `${winner} earns the extra boss turn, ${winnerScore}/20 to ${otherScore}/20.`;
  }

  showPage("bossDebateResultPage");
}

function resetRubric() {
  rubricSliders.forEach((slider) => {
    slider.value = 0;
  });
  updateRubricTotal();
}

function showPage(pageId) {
  if (pageId === "rubricPage" || pageId === "bossRubricPage") {
    resetRubric();
  }

  views.forEach((view) => view.classList.toggle("is-visible", view.id === pageId));
}

function showSetupWarning(pageId) {
  pendingPage = pageId;
  setupWarning.hidden = false;
}

function hideSetupWarning() {
  setupWarning.hidden = true;
}

function showSurrenderWarning() {
  surrenderWarning.hidden = false;
}

function hideSurrenderWarning() {
  surrenderWarning.hidden = true;
}

function startFreshGame() {
  round = 1;
  health = 50;
  bossHp = 250;
  bossStage = 0;
  setupChecks.forEach((input) => {
    input.checked = false;
  });
  updateRound();
  updateHealth(0);
  updateBossHealth(0);
  updateBossStage();
  window.clearTimeout(bossPlayerRollTimer);
  bossPlayerRollIcon.classList.remove("is-rolling");
  bossPlayerRollLabel.textContent = "Roll D10";
  bossPlayerRollResult.textContent = "No roll yet";
  playerActionStatus.textContent = "Choose an action";
  bossPlayerRollHint.textContent = "Roll, add character strength, then enter final damage.";
  bossDamageInput.value = "";
  updateSetupProgress();
  resetRubric();
  showPage("mainPage");
  hideSurrenderWarning();
}

prevRound.addEventListener("click", () => {
  round = Math.max(1, round - 1);
  updateRound();
});

nextRound.addEventListener("click", () => {
  round += 1;
  updateRound();
});

decreaseHealth.addEventListener("click", () => updateHealth(-1));
increaseHealth.addEventListener("click", () => updateHealth(1));
shrinkDamage.addEventListener("click", () => updateHealth(-10));
rollBossPlayerAttack.addEventListener("click", () => {
  const result = Math.floor(Math.random() * 10) + 1;

  window.clearTimeout(bossPlayerRollTimer);
  bossPlayerRollIcon.classList.add("is-rolling");
  bossPlayerRollLabel.textContent = "Rolling...";
  bossPlayerRollResult.textContent = "D10 in motion";
  playerActionStatus.textContent = "Rolling D10";
  bossPlayerRollHint.textContent = "The attack die is rolling.";

  bossPlayerRollTimer = window.setTimeout(() => {
    bossPlayerRollIcon.classList.remove("is-rolling");
    bossPlayerRollLabel.textContent = `Result: ${result}`;
    bossPlayerRollResult.textContent = "Roll D10 again";
    playerActionStatus.textContent = "D10 rolled";
    bossPlayerRollHint.textContent = "Add this roll to character strength, then type the final damage below.";
  }, 620);
});
useBossItem.addEventListener("click", () => {
  playerActionStatus.textContent = "Item use";
  bossPlayerRollHint.textContent = "Resolve the item card effect, then adjust boss or team health if needed.";
});
applyBossDamage.addEventListener("click", () => {
  const damage = Math.max(0, Number(bossDamageInput.value) || 0);

  if (damage === 0) {
    bossPlayerRollHint.textContent = "Enter a damage number before applying the attack.";
    return;
  }

  updateBossHealth(-damage);
  playerActionStatus.textContent = `${damage} damage dealt`;
  bossPlayerRollHint.textContent = `The Rift King takes ${damage} damage.`;
  bossDamageInput.value = "";
});
prevBossStage.addEventListener("click", () => {
  bossStage = Math.max(0, bossStage - 1);
  updateBossStage();
});
nextBossStage.addEventListener("click", () => {
  bossStage = Math.min(bossStages.length - 1, bossStage + 1);
  updateBossStage();
});
rollBossAttack.addEventListener("click", () => {
  if (bossStages[bossStage].name === "Debate") {
    showPage("bossRubricPage");
    return;
  }

  if (bossStage === bossStages.length - 1) {
    if (bossHp > 0) {
      showPage("gameOverPage");
    }
    return;
  }

  const result = Math.floor(Math.random() * 20) + 1;

  bossRollResult.textContent = `D20 result: ${result}`;
  bossRollHint.textContent = `The Rift King deals ${result} damage to team health.`;
  updateHealth(-result);

  if (health > 0) {
    bossStage = Math.min(bossStages.length - 1, bossStage + 1);
    updateBossStage();
  }
});

pageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.requiresSetup === "true" && !isSetupComplete()) {
      showSetupWarning(button.dataset.page);
      return;
    }

    showPage(button.dataset.page);
  });
});

setupChecks.forEach((input) => input.addEventListener("change", updateSetupProgress));
finishScoring.addEventListener("click", showDebateResult);
finishBossScoring.addEventListener("click", showBossDebateResult);
setUpFirst.addEventListener("click", () => {
  hideSetupWarning();
  showPage("setupPage");
});
continueAnyway.addEventListener("click", () => {
  hideSetupWarning();
  showPage(pendingPage);
});
startNewGame.addEventListener("click", startFreshGame);
startNewGameVictory.addEventListener("click", startFreshGame);
surrenderBoss.addEventListener("click", showSurrenderWarning);
cancelSurrender.addEventListener("click", hideSurrenderWarning);
confirmSurrender.addEventListener("click", startFreshGame);

diceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const result = Math.floor(Math.random() * 10) + 1;

    window.clearTimeout(rollTimer);
    rollingDie.classList.add("is-rolling");
    diceStageResult.textContent = "Rolling D10...";
    diceStageHint.textContent = "Player attack roll in motion.";
    attackReminder.hidden = true;

    rollTimer = window.setTimeout(() => {
      rollingDie.classList.remove("is-rolling");
      lastRoll.textContent = `Last roll: D10 = ${result}`;
      diceStageResult.textContent = result;
      diceStageHint.textContent = "D10 result";
      attackReminder.hidden = false;
    }, 620);
  });
});

rubricSliders.forEach((slider) => slider.addEventListener("input", updateRubricTotal));

updateRound();
updateBossHealth(0);
updateBossStage();
updateSetupProgress();
updateRubricTotal();
