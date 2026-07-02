const digitalMap = document.querySelector("#digitalMap");
const digitalRound = document.querySelector("#digitalRound");
const digitalTurn = document.querySelector("#digitalTurn");
const digitalMoveHint = document.querySelector("#digitalMoveHint");
const digitalPlayerList = document.querySelector("#digitalPlayerList");
const digitalNodeType = document.querySelector("#digitalNodeType");
const digitalEncounterText = document.querySelector("#digitalEncounterText");
const digitalEndTurn = document.querySelector("#digitalEndTurn");

const digitalNodes = [
  { id: "start", label: "Start", type: "Camp", x: 12, y: 50, neighbors: ["forest", "market"] },
  { id: "forest", label: "Forest", type: "Unknown", x: 32, y: 24, neighbors: ["start", "crossroad"] },
  { id: "market", label: "Market", type: "Shop", x: 32, y: 76, neighbors: ["start", "crossroad"] },
  { id: "crossroad", label: "Crossroad", type: "Debate", x: 52, y: 50, neighbors: ["forest", "market", "watchtower", "ruins"] },
  { id: "watchtower", label: "Tower", type: "Monster", x: 72, y: 24, neighbors: ["crossroad", "bossGate"] },
  { id: "ruins", label: "Ruins", type: "Empathy", x: 72, y: 76, neighbors: ["crossroad", "bossGate"] },
  { id: "bossGate", label: "Gate", type: "Boss Entry", x: 88, y: 50, neighbors: ["watchtower", "ruins"] },
];

const encounterPrompts = {
  Camp: "Starting space. Use this as a safe placeholder while setup becomes digital.",
  Unknown: "Draw an Unknown card. Later this will become a digital deck draw.",
  Shop: "Shop encounter placeholder. Later this should open item choices.",
  Debate: "Debate encounter placeholder. Later this should assign two players and open judging.",
  Monster: "Monster encounter placeholder. Later this should run digital combat.",
  Empathy: "Empathy encounter placeholder. Later this should resolve an empathy card.",
  "Boss Entry": "Boss gate reached. Later this will start the gathering countdown and final fight transition.",
};

const digitalGame = {
  round: 1,
  activePlayer: 0,
  players: [
    { name: "Player 1", nodeId: "start" },
    { name: "Player 2", nodeId: "start" },
    { name: "Player 3", nodeId: "start" },
    { name: "Player 4", nodeId: "start" },
  ],
  lastEncounter: "Move a player to trigger the node's encounter type.",
};

function getDigitalNode(nodeId) {
  return digitalNodes.find((node) => node.id === nodeId);
}

function advanceDigitalTurn() {
  digitalGame.activePlayer = (digitalGame.activePlayer + 1) % digitalGame.players.length;

  if (digitalGame.activePlayer === 0) {
    digitalGame.round += 1;
  }
}

function renderDigitalMap() {
  const activePlayer = digitalGame.players[digitalGame.activePlayer];
  const activeNode = getDigitalNode(activePlayer.nodeId);
  const reachable = activeNode.neighbors;

  digitalRound.textContent = digitalGame.round;
  digitalTurn.textContent = activePlayer.name;
  digitalMoveHint.textContent = `Move from ${activeNode.label}`;

  digitalMap.querySelectorAll(".digital-node").forEach((nodeButton) => nodeButton.remove());

  digitalNodes.forEach((node) => {
    const button = document.createElement("button");
    const playersHere = digitalGame.players
      .map((player, index) => (player.nodeId === node.id ? index + 1 : null))
      .filter(Boolean);

    button.type = "button";
    button.className = "digital-node";
    button.dataset.nodeId = node.id;
    button.style.left = `${node.x}%`;
    button.style.top = `${node.y}%`;
    button.disabled = node.id !== activePlayer.nodeId && !reachable.includes(node.id);
    button.classList.toggle("is-current", node.id === activePlayer.nodeId);
    button.classList.toggle("is-reachable", reachable.includes(node.id));
    button.innerHTML = `
      <strong>${node.label}</strong>
      <small>${node.type}</small>
      <span>${playersHere.length ? `P${playersHere.join(" P")}` : ""}</span>
    `;
    digitalMap.append(button);
  });

  digitalPlayerList.innerHTML = digitalGame.players
    .map((player, index) => {
      const node = getDigitalNode(player.nodeId);
      return `
        <button type="button" class="digital-player ${index === digitalGame.activePlayer ? "is-active" : ""}" data-digital-player="${index}">
          <strong>${player.name}</strong>
          <span>${node.label}</span>
        </button>
      `;
    })
    .join("");

  digitalNodeType.textContent = activeNode.type;
  digitalEncounterText.textContent = digitalGame.lastEncounter;
}

function moveDigitalPlayer(nodeId) {
  const activePlayer = digitalGame.players[digitalGame.activePlayer];
  const activeNode = getDigitalNode(activePlayer.nodeId);

  if (!activeNode.neighbors.includes(nodeId)) {
    return;
  }

  const destination = getDigitalNode(nodeId);
  activePlayer.nodeId = nodeId;
  digitalGame.lastEncounter = `${activePlayer.name} moved to ${destination.label}. ${encounterPrompts[destination.type]}`;
  renderDigitalMap();
}

digitalMap.addEventListener("click", (event) => {
  const nodeButton = event.target.closest(".digital-node");

  if (!nodeButton || nodeButton.disabled) {
    return;
  }

  moveDigitalPlayer(nodeButton.dataset.nodeId);
});

digitalPlayerList.addEventListener("click", (event) => {
  const playerButton = event.target.closest("[data-digital-player]");

  if (!playerButton) {
    return;
  }

  digitalGame.activePlayer = Number(playerButton.dataset.digitalPlayer);
  renderDigitalMap();
});

digitalEndTurn.addEventListener("click", () => {
  advanceDigitalTurn();
  renderDigitalMap();
});

renderDigitalMap();
