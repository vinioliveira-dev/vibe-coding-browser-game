export type WeaponType = 'sword' | 'staff' | 'nunchucks' | 'axe' | 'spear';

export interface Character {
  id: string;
  name: string;
  weapon: WeaponType;
  color: string;
}

export interface FighterState {
  x: number;
  y: number;
  velocityY: number;
  health: number;
  facing: 'left' | 'right';
  isAttacking: boolean;
  attackCooldown: number;
  isGrounded: boolean;
}

export type GamePhase = 'character-select' | 'fighting' | 'game-over';

export interface GameOverState {
  playerWins: boolean;
  playerRounds: number;
  opponentRounds: number;
}
