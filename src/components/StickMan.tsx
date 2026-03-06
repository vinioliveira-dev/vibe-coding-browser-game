import type { Character } from '../types';
import { WeaponIcon } from './WeaponIcon';

interface StickManProps {
  character: Character;
  x: number;
  y: number;
  facing: 'left' | 'right';
  isAttacking: boolean;
  isMoving?: boolean;
  scale?: number;
}

export function StickMan({
  character,
  x,
  y,
  facing,
  isAttacking,
  isMoving = false,
  scale = 1,
}: StickManProps) {
  return (
    <div
      className="stick-man"
      style={{
        left: x,
        bottom: y,
        '--stick-color': character.color,
        transform: `scaleX(${facing === 'left' ? -1 : 1}) scale(${scale})`,
      } as React.CSSProperties}
      aria-hidden
    >
      <div className="stick-man-head" />
      <div className="stick-man-body" />
      <div className={`stick-man-legs ${isMoving ? 'moving' : ''}`}>
        <div className="stick-man-leg stick-man-leg-left" />
        <div className="stick-man-leg stick-man-leg-right" />
      </div>
      <div className="stick-man-arms">
        <div className="stick-man-arm stick-man-arm-left" />
        <div className={`stick-man-arm stick-man-arm-right ${isAttacking ? 'attacking' : ''}`}>
          <span className="stick-man-weapon-wrap" aria-hidden>
            <WeaponIcon weapon={character.weapon} />
          </span>
        </div>
      </div>
    </div>
  );
}
