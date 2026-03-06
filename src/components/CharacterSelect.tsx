import { useState, useEffect } from 'react';
import type { Character } from '../types';
import { CHARACTERS, pickRandomOpponent } from '../data/characters';
import { WeaponIcon } from './WeaponIcon';

const WEAPON_LABELS: Record<string, string> = {
  sword: 'Sword',
  staff: 'Staff',
  nunchucks: 'Nunchucks',
  axe: 'Axe',
  spear: 'Spear',
};

interface CharacterSelectProps {
  onStartFight: (player: Character, opponent: Character) => void;
}

export function CharacterSelect({ onStartFight }: CharacterSelectProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<Character | null>(null);
  const [opponentHighlight, setOpponentHighlight] = useState<Character | null>(null);
  const [selectedOpponent, setSelectedOpponent] = useState<Character | null>(null);
  const [isSelectingOpponent, setIsSelectingOpponent] = useState(false);

  useEffect(() => {
    if (!selectedPlayer) return;
    setIsSelectingOpponent(true);
    setSelectedOpponent(null);
    const others = CHARACTERS.filter((c) => c.id !== selectedPlayer.id);
    let step = 0;
    const maxSteps = 12;
    const interval = setInterval(() => {
      setOpponentHighlight(others[step % others.length]);
      step += 1;
      if (step >= maxSteps) {
        clearInterval(interval);
        const chosen = pickRandomOpponent(selectedPlayer.id);
        setSelectedOpponent(chosen);
        setOpponentHighlight(chosen);
        setIsSelectingOpponent(false);
      }
    }, 120);
    return () => clearInterval(interval);
  }, [selectedPlayer?.id]);

  const handlePlayerClick = (c: Character) => {
    setSelectedPlayer(c);
    setSelectedOpponent(null);
    setIsSelectingOpponent(true);
  };

  const handleStartFight = () => {
    if (selectedPlayer && selectedOpponent) {
      onStartFight(selectedPlayer, selectedOpponent);
    }
  };

  return (
    <div className="character-select">
      <h1 className="character-select-title">Pick your fighter</h1>
      <p className="character-select-subtitle">
        Choose your character (left). Opponent is selected at random (right).
      </p>

      <div className="character-select-split">
        <div className="character-select-column">
          <h2 className="character-select-column-title">Your fighter</h2>
          <div className="character-select-grid">
            {CHARACTERS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`character-card ${selectedPlayer?.id === c.id ? 'selected' : ''}`}
                onClick={() => handlePlayerClick(c)}
                style={{ '--card-color': c.color } as React.CSSProperties}
              >
                <div className="character-card-icon" aria-hidden>
                  <WeaponIcon weapon={c.weapon} />
                </div>
                <span className="character-card-name">{c.name}</span>
                <span className="character-card-weapon">{WEAPON_LABELS[c.weapon]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="character-select-column character-select-column-opponent">
          <h2 className="character-select-column-title">Opponent</h2>
          <div className="character-select-grid character-select-grid-opponent">
            {CHARACTERS.map((c) => {
              const isDisabled = c.id === selectedPlayer?.id;
              const isHighlight = opponentHighlight?.id === c.id;
              const isChosen = selectedOpponent?.id === c.id;
              return (
                <div
                  key={c.id}
                  className={`character-card character-card-opponent ${isDisabled ? 'disabled' : ''} ${isHighlight ? 'highlight' : ''} ${isChosen ? 'chosen' : ''}`}
                  style={{ '--card-color': c.color } as React.CSSProperties}
                  aria-hidden
                >
                  <div className="character-card-icon" aria-hidden>
                    <WeaponIcon weapon={c.weapon} />
                  </div>
                  <span className="character-card-name">{c.name}</span>
                  <span className="character-card-weapon">{WEAPON_LABELS[c.weapon]}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {selectedPlayer && selectedOpponent && !isSelectingOpponent && (
        <div className="character-select-actions">
          <button
            type="button"
            className="character-select-fight-btn"
            onClick={handleStartFight}
          >
            Fight!
          </button>
        </div>
      )}
    </div>
  );
}
