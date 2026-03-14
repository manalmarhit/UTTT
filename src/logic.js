const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

export function checkWinner(cells) {
  for (const [a,b,c] of LINES) {
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) return cells[a];
  }
  return null;
}

export function isBoardFull(cells) { return cells.every(c => c !== null); }

export function makeInitialState() {
  return {
    boards: Array(9).fill(null).map(() => Array(9).fill(null)),
    bigBoard: Array(9).fill(null),
    currentPlayer: 'X',
    nextBoard: null,
    winner: null,
  };
}

export function cloneState(s) {
  return { boards: s.boards.map(b => [...b]), bigBoard: [...s.bigBoard], currentPlayer: s.currentPlayer, nextBoard: s.nextBoard, winner: s.winner };
}

export function getLegalMoves(s) {
  if (s.winner) return [];
  const active = s.nextBoard !== null && s.bigBoard[s.nextBoard] === null
    ? [s.nextBoard]
    : s.bigBoard.map((w,i) => w === null ? i : -1).filter(i => i >= 0);
  const moves = [];
  for (const bi of active)
    for (let ci = 0; ci < 9; ci++)
      if (s.boards[bi][ci] === null) moves.push([bi, ci]);
  return moves;
}

export function applyMove(s, bi, ci) {
  const ns = cloneState(s);
  ns.boards[bi][ci] = ns.currentPlayer;
  const sw = checkWinner(ns.boards[bi]);
  if (sw) ns.bigBoard[bi] = sw;
  else if (isBoardFull(ns.boards[bi])) ns.bigBoard[bi] = 'D';
  const bw = checkWinner(ns.bigBoard);
  if (bw) ns.winner = bw;
  else if (ns.bigBoard.every(c => c !== null)) ns.winner = 'D';
  if (!ns.winner) ns.nextBoard = ns.bigBoard[ci] === null ? ci : null;
  ns.currentPlayer = ns.currentPlayer === 'X' ? 'O' : 'X';
  return ns;
}
