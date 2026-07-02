# Road to Concordia Companion App

This repository records the prototype for a browser-based companion app for the board game **Road to Concordia**.

The companion app is designed to support the physical tabletop game rather than replace it. It helps players manage setup, round flow, team health, dice rolling, debate judging, and the final Rift King boss fight.

## Current Demo

- Setup checklist with completion celebration
- Main hub with setup-gated utility buttons
- Round tracker and map shrinking reminder
- Team health tracker with shrink damage shortcut and low-health warning
- D10 player attack dice roller
- Judge rubric for regular debate encounters
- Digital map phase prototype with placeholder nodes, player tokens, connected movement, turn order, and encounter prompts
- Boss fight mode with:
  - Team and Rift King health bars
  - Five boss stages: Fight, Debate, Fight, Debate, Fight
  - Player action tools for rolling D10, using items, and applying manual damage
  - Rift King D20 attack on non-final fight stages
  - Boss-specific debate rubric
  - Victory and game-over states
  - Surrender confirmation

## How to Open

Open `index.html` in a browser.

No build step or server is required.

## Design Notes

The app is intentionally lightweight. It acts like a table facilitator: it tracks shared state, prompts players at key moments, and keeps face-to-face discussion at the center of play.
