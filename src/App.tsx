import { useState, useCallback } from 'react';
import type { Character } from './types';
import './App.css';
import type { GameOverState } from './types';
import { CharacterSelect } from './components/CharacterSelect';
import { FightingArena } from './components/FightingArena';

type GamePhase = 'character-select' | 'fighting';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('character-select');
  const [playerCharacter, setPlayerCharacter] = useState<Character | null>(null);
  const [opponentCharacter, setOpponentCharacter] = useState<Character | null>(null);

  const handleStartFight = useCallback((player: Character, opponent: Character) => {
    setPlayerCharacter(player);
    setOpponentCharacter(opponent);
    setPhase('fighting');
  }, []);

  const handleGameOver = useCallback((_state: GameOverState) => {
    // Optional: could store result for stats
  }, []);

  const handleBackToSelect = useCallback(() => {
    setPhase('character-select');
    setPlayerCharacter(null);
    setOpponentCharacter(null);
  }, []);

  return (
    <>
      {phase === 'character-select' && (
        <CharacterSelect onStartFight={handleStartFight} />
      )}
      {phase === 'fighting' && playerCharacter && opponentCharacter && (
        <FightingArena
          playerCharacter={playerCharacter}
          opponentCharacter={opponentCharacter}
          onGameOver={handleGameOver}
          onBackToSelect={handleBackToSelect}
        />
      )}
    </>
  );
}
