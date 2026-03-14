# Ultimate Tic-Tac-Toe

A web-based Ultimate Tic-Tac-Toe game with a **Monte Carlo Tree Search (MCTS)** AI using the UCB1 tree descent policy.

## Project structure

```
uttt/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx              # React entry point
    ├── App.jsx               # Root component + game orchestration
    ├── game/
    │   ├── logic.js          # Pure game rules (state, moves, win detection)
    │   └── mcts.js           # MCTS AI (UCB1, rollout, backprop)
    ├── components/
    │   ├── BigBoard.jsx      # The outer 3×3 grid of small boards
    │   ├── SmallBoard.jsx    # One small 3×3 board
    │   ├── Controls.jsx      # Mode + iteration selector + new game
    │   └── StatusBar.jsx     # Turn / thinking / winner display
    └── styles/
        ├── global.css        # CSS variables, reset, fonts
        ├── App.module.css
        ├── Board.module.css
        ├── Controls.module.css
        └── StatusBar.module.css
```

## Running in GitHub Codespaces

### Option A — Automatic (recommended)
The `.devcontainer/devcontainer.json` config will auto-run `npm install` and forward port 5173 when the Codespace starts.

1. Push this repo to GitHub (the whole `uttt/` folder contents at the repo root).
2. Click **Code → Codespaces → Create codespace on main**.
3. Wait for the container to finish setup (~1 min).
4. In the terminal that opens, run:
```bash
npm run dev
```
5. A popup will say "Your app is running on port 5173" — click **Open in Browser**.

### Option B — Manual
If the popup doesn't appear, in the terminal run:
```bash
npm install      # only needed once
npm run dev
```
Then go to the **Ports** tab (bottom panel), find port **5173**, and click the globe icon 🌐 to open it.

> **Note:** If you see `Port 5173 is in use, trying another one…` Vite will pick 5174 — use that port in the Ports tab instead.

## Running locally

```bash
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

## How the MCTS AI works

| Phase | What happens |
|---|---|
| **Selection** | Walk the tree from the root, always choosing the child with the highest UCB1 score, until we hit a node that is not fully expanded or is terminal. |
| **Expansion** | Pick one random untried move and add it as a new child node. |
| **Rollout** | From the new node, make random moves until the game ends (capped at 200 plies to avoid infinite loops on unlikely positions). |
| **Backpropagation** | Walk back up to the root, adding +1 (win), −1 (loss), or 0 (draw) to each ancestor — from the root player's perspective. |

At the end of all iterations, the **move with the most visits** (not highest win rate) is chosen — this is the most robust selection criterion.

The number of iterations is configurable in the UI: 400 / 800 / 1600 / 3200.
