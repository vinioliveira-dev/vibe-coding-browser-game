import type { GameOverState } from '../types';

interface GameOverProps {
  state: GameOverState;
  onBackToSelect: () => void;
}

export function GameOver({ state, onBackToSelect }: GameOverProps) {
  const won = state.playerWins;
  return (
    <div className="game-over-overlay">
      <div className="game-over-card">
        <h2 className={won ? 'game-over-title win' : 'game-over-title lose'}>
          {won ? 'You win!' : 'You lose!'}
        </h2>
        <p className="game-over-score">
          Final score: {state.playerRounds} – {state.opponentRounds}
        </p>
        <button type="button" className="game-over-back" onClick={onBackToSelect}>
          Back to character select
        </button>
      </div>
    </div>
  );
}
