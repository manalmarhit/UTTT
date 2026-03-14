import React, { useState, useEffect, useCallback } from 'react';
import { makeInitialState, getLegalMoves, applyMove } from './logic.js';
import { mcts } from './mcts.js';

const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Mono:wght@400;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{
  --bg:#0a0a0f;--panel:#12121a;--border:#2a2a3a;
  --x-color:#ff4d6d;--o-color:#4cc9f0;
  --active-bg:#1a1a2e;--active-glow:rgba(76,201,240,0.13);
  --won-x:rgba(255,77,109,0.18);--won-o:rgba(76,201,240,0.18);--won-d:rgba(120,120,140,0.1);
  --text:#e0e0f0;--muted:#55556a;--accent:#7b5ea7;
}
body{background:var(--bg);color:var(--text);font-family:'Space Mono',monospace;}
.app{min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:24px 16px 48px;}
.title{font-family:'Bebas Neue',sans-serif;font-size:clamp(2.4rem,6vw,4rem);letter-spacing:.12em;background:linear-gradient(135deg,var(--x-color) 0%,var(--accent) 50%,var(--o-color) 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;margin-bottom:4px;}
.subtitle{font-size:.65rem;color:var(--muted);letter-spacing:.22em;text-transform:uppercase;margin-bottom:22px;}
.controls{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;margin-bottom:18px;}
.ctrl-label{font-size:.65rem;color:var(--muted);letter-spacing:.12em;text-transform:uppercase;}
.sep{width:1px;height:22px;background:var(--border);}
.btn{font-family:'Space Mono',monospace;font-size:.65rem;letter-spacing:.1em;text-transform:uppercase;border:1px solid var(--border);background:var(--panel);color:var(--text);padding:7px 16px;cursor:pointer;transition:border-color .15s,color .15s,background .15s;}
.btn:hover{border-color:var(--accent);color:var(--o-color);}
.btn-active{border-color:var(--o-color) !important;color:var(--o-color) !important;background:rgba(76,201,240,0.08) !important;}
.status-bar{font-size:.72rem;letter-spacing:.1em;padding:8px 22px;border:1px solid var(--border);background:var(--panel);margin-bottom:20px;min-width:260px;text-align:center;}
.txt-x{color:var(--x-color);font-weight:700;}
.txt-o{color:var(--o-color);font-weight:700;}
.txt-thinking{color:var(--accent);animation:pulse 1s infinite;}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}

/* board */
.big-board{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:8px;
  border:2px solid var(--border);
  padding:8px;
  background:var(--panel);
}
.sb-wrap{position:relative;}
.small-board{
  display:grid;
  grid-template-columns:repeat(3,44px);
  grid-template-rows:repeat(3,44px);
  gap:3px;
  padding:5px;
  background:var(--bg);
  transition:background .25s;
}
.sb-active{background:var(--active-bg) !important;box-shadow:inset 0 0 14px var(--active-glow);}
.sb-won-x{background:var(--won-x) !important;}
.sb-won-o{background:var(--won-o) !important;}
.sb-won-d{background:var(--won-d) !important;}

.cell{
  width:44px;
  height:44px;
  display:flex;
  align-items:center;
  justify-content:center;
  font-family:'Bebas Neue',sans-serif;
  font-size:1.5rem;
  border:1px solid #1c1c2a;
  background:transparent;
  color:transparent;
  cursor:default;
  user-select:none;
  transition:background .1s,border-color .1s;
}
.cell-x{color:var(--x-color);text-shadow:0 0 10px var(--x-color);}
.cell-o{color:var(--o-color);text-shadow:0 0 10px var(--o-color);}
.cell-playable{cursor:pointer;}
.cell-playable:hover{background:rgba(255,255,255,0.06);border-color:var(--accent);}

.sb-overlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2;}
.big-sym{font-family:'Bebas Neue',sans-serif;font-size:5rem;opacity:.88;animation:pop .28s cubic-bezier(0.175,0.885,0.32,1.275);}
.sym-x{color:var(--x-color);text-shadow:0 0 28px var(--x-color);}
.sym-o{color:var(--o-color);text-shadow:0 0 28px var(--o-color);}
.sym-d{color:var(--muted);font-size:3rem;}
@keyframes pop{from{transform:scale(0.2);opacity:0}to{transform:scale(1);opacity:.88}}

.winner-banner{margin-top:22px;font-family:'Bebas Neue',sans-serif;font-size:clamp(1.5rem,5vw,2.8rem);letter-spacing:.2em;text-align:center;animation:pop .4s cubic-bezier(0.175,0.885,0.32,1.275);}
.win-x{color:var(--x-color);text-shadow:0 0 28px var(--x-color);}
.win-o{color:var(--o-color);text-shadow:0 0 28px var(--o-color);}
.win-d{color:var(--muted);}
`;

function SmallBoard({ boardIndex, cells, winner, isActive, legalCells, isHumanTurn, onCellClick }) {
  const boardCls = [
    'small-board',
    isActive ? 'sb-active' : '',
    winner === 'X' ? 'sb-won-x' : winner === 'O' ? 'sb-won-o' : winner === 'D' ? 'sb-won-d' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className="sb-wrap">
      <div className={boardCls}>
        {cells.map((cell, ci) => {
          const playable = !winner && legalCells.has(ci) && isHumanTurn;
          const cellCls = [
            'cell',
            cell === 'X' ? 'cell-x' : cell === 'O' ? 'cell-o' : '',
            playable ? 'cell-playable' : ''
          ].filter(Boolean).join(' ');
          return (
            <div key={ci} className={cellCls} onClick={() => playable && onCellClick(boardIndex, ci)}>
              {cell ?? ''}
            </div>
          );
        })}
      </div>
      {winner && (
        <div className="sb-overlay">
          <span className={`big-sym ${winner === 'X' ? 'sym-x' : winner === 'O' ? 'sym-o' : 'sym-d'}`}>
            {winner === 'D' ? '—' : winner}
          </span>
        </div>
      )}
    </div>
  );
}

function BigBoard({ state, legalMoves, isHumanTurn, onCellClick }) {
  const legalMap = new Map();
  for (const [bi, ci] of legalMoves) {
    if (!legalMap.has(bi)) legalMap.set(bi, new Set());
    legalMap.get(bi).add(ci);
  }
  const activeBoards = new Set(legalMoves.map(([bi]) => bi));
  return (
    <div className="big-board">
      {state.boards.map((cells, bi) => (
        <SmallBoard
          key={bi}
          boardIndex={bi}
          cells={cells}
          winner={state.bigBoard[bi]}
          isActive={activeBoards.has(bi) && !state.winner}
          legalCells={legalMap.get(bi) ?? new Set()}
          isHumanTurn={isHumanTurn}
          onCellClick={onCellClick}
        />
      ))}
    </div>
  );
}

function Controls({ mode, onModeChange, iters, onItersChange, onReset }) {
  return (
    <div className="controls">
      <span className="ctrl-label">Mode</span>
      {[['human-ai','Human vs AI'],['human-human','Human vs Human'],['ai-ai','AI vs AI']].map(([v,l]) => (
        <button key={v} className={`btn${mode===v?' btn-active':''}`} onClick={() => onModeChange(v)}>{l}</button>
      ))}
      <div className="sep" />
      <span className="ctrl-label">AI iters</span>
      {[400,800,1600,3200].map(n => (
        <button key={n} className={`btn${iters===n?' btn-active':''}`} onClick={() => onItersChange(n)}>{n}</button>
      ))}
      <div className="sep" />
      <button className="btn" onClick={onReset}>New Game</button>
    </div>
  );
}

function StatusBar({ state, thinking, isHumanTurn }) {
  const { currentPlayer, winner } = state;
  let content;
  if (winner === 'D') content = <span>It&apos;s a <b>DRAW</b></span>;
  else if (winner) content = <span className={`txt-${winner.toLowerCase()}`}>{winner} WINS THE GAME</span>;
  else if (thinking) content = <span className="txt-thinking">AI is thinking…</span>;
  else content = (
    <span>
      Turn: <span className={`txt-${currentPlayer.toLowerCase()}`}>{currentPlayer}</span>
      {isHumanTurn ? ' — your move' : ' — AI'}
    </span>
  );
  return <div className="status-bar">{content}</div>;
}

export default function App() {
  const [state, setState] = useState(makeInitialState);
  const [thinking, setThinking] = useState(false);
  const [iters, setIters] = useState(1200);
  const [mode, setMode] = useState('human-ai');

  const isHumanTurn = useCallback(() => {
    if (mode === 'human-human') return true;
    if (mode === 'ai-ai') return false;
    return state.currentPlayer === 'X';
  }, [mode, state.currentPlayer]);

  const doAIMove = useCallback((s) => {
    setThinking(true);
    setTimeout(() => {
      const move = mcts(s, iters);
      if (move) setState(prev => applyMove(prev, move[0], move[1]));
      setThinking(false);
    }, 20);
  }, [iters]);

  useEffect(() => {
    if (state.winner || thinking || isHumanTurn()) return;
    doAIMove(state);
  }, [state, thinking, isHumanTurn, doAIMove]);

  const handleCellClick = (bi, ci) => {
    if (thinking || state.winner || !isHumanTurn()) return;
    const legal = getLegalMoves(state);
    if (!legal.some(([b,c]) => b === bi && c === ci)) return;
    setState(prev => applyMove(prev, bi, ci));
  };

  const reset = () => { setThinking(false); setState(makeInitialState()); };
  const handleModeChange = (m) => { setMode(m); reset(); };
  const legalMoves = getLegalMoves(state);
  const w = state.winner;

  return (
    <>
      <style>{STYLE}</style>
      <div className="app">
        <h1 className="title">Ultimate Tic-Tac-Toe</h1>
        <p className="subtitle">Monte Carlo Tree Search · UCB1</p>
        <Controls mode={mode} onModeChange={handleModeChange} iters={iters} onItersChange={setIters} onReset={reset} />
        <StatusBar state={state} thinking={thinking} isHumanTurn={isHumanTurn()} />
        <BigBoard
          state={state}
          legalMoves={legalMoves}
          isHumanTurn={isHumanTurn() && !thinking && !w}
          onCellClick={handleCellClick}
        />
        {w && (
          <div className={`winner-banner ${w === 'D' ? 'win-d' : `win-${w.toLowerCase()}`}`}>
            {w === 'D' ? 'DRAW — No Winner' : `${w} WINS!`}
          </div>
        )}
      </div>
    </>
  );
}
