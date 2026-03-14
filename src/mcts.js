import { getLegalMoves, applyMove } from './logic.js';

class MCTSNode {
  constructor(state, parent = null, move = null) {
    this.state = state; this.parent = parent; this.move = move;
    this.children = []; this.wins = 0; this.visits = 0;
    this.untriedMoves = getLegalMoves(state);
  }
  ucb1(c = 1.41) {
    if (this.visits === 0) return Infinity;
    return this.wins / this.visits + c * Math.sqrt(Math.log(this.parent.visits) / this.visits);
  }
  bestChild() { return this.children.reduce((a,b) => b.ucb1() > a.ucb1() ? b : a); }
  expand() {
    const idx = Math.floor(Math.random() * this.untriedMoves.length);
    const [bi,ci] = this.untriedMoves.splice(idx,1)[0];
    const child = new MCTSNode(applyMove(this.state,bi,ci), this, [bi,ci]);
    this.children.push(child);
    return child;
  }
  isFullyExpanded() { return this.untriedMoves.length === 0; }
  isTerminal() { return this.state.winner !== null; }
}

function rollout(state) {
  let s = state;
  for (let d = 0; d < 200; d++) {
    if (s.winner) break;
    const moves = getLegalMoves(s);
    if (!moves.length) break;
    const [bi,ci] = moves[Math.floor(Math.random() * moves.length)];
    s = applyMove(s, bi, ci);
  }
  return s.winner;
}

export function mcts(state, iterations = 1200) {
  const root = new MCTSNode(state);
  const rootPlayer = state.currentPlayer;
  for (let i = 0; i < iterations; i++) {
    let node = root;
    while (!node.isTerminal() && node.isFullyExpanded()) node = node.bestChild();
    if (!node.isTerminal() && !node.isFullyExpanded()) node = node.expand();
    const outcome = rollout(node.state);
    const score = outcome === null || outcome === 'D' ? 0 : outcome === rootPlayer ? 1 : -1;
    let cur = node;
    while (cur !== null) {
      cur.visits++;
      const mover = cur.state.currentPlayer === 'X' ? 'O' : 'X';
      cur.wins += mover === rootPlayer ? score : -score;
      cur = cur.parent;
    }
  }
  if (!root.children.length) return null;
  return root.children.reduce((a,b) => b.visits > a.visits ? b : a).move;
}
