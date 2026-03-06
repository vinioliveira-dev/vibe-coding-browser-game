import { useEffect, useRef, useCallback, useState } from 'react';
import type { Character } from '../types';
import type { GameOverState } from '../types';
import { StickMan } from './StickMan';
import { GameOver } from './GameOver';

const GRAVITY = -0.6;
const JUMP_VELOCITY = 14;
const MOVE_SPEED = 6;
const GROUND_Y = 0;
const ARENA_WIDTH = 1000;
const ARENA_HEIGHT = 500;
const PLAYER_WIDTH = 52;
const GROUND_PX = 28;
const ATTACK_COOLDOWN_MS = 500;
const ATTACK_RANGE = 85;
const DAMAGE_PER_HIT = 10;
const MAX_HEALTH = 100;
const ROUNDS_TO_WIN = 2;

interface Fighter {
  character: Character;
  x: number;
  y: number;
  velocityY: number;
  health: number;
  facing: 'left' | 'right';
  isAttacking: boolean;
  attackCooldown: number;
  isGrounded: boolean;
  isMoving: boolean;
}

interface FightingArenaProps {
  playerCharacter: Character;
  opponentCharacter: Character;
  onGameOver: (state: GameOverState) => void;
  onBackToSelect: () => void;
}

export function FightingArena({
  playerCharacter,
  opponentCharacter,
  onGameOver,
  onBackToSelect,
}: FightingArenaProps) {
  const [playerRounds, setPlayerRounds] = useState(0);
  const [opponentRounds, setOpponentRounds] = useState(0);
  const [round, setRound] = useState(1);
  const [gameOver, setGameOver] = useState<GameOverState | null>(null);
  type RoundPhase = 'fighting' | 'round-result' | 'ready' | 'fight';
  const [roundPhase, setRoundPhase] = useState<RoundPhase>('fighting');
  const [roundResult, setRoundResult] = useState<boolean | null>(null);
  const roundPhaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const playerRef = useRef<Fighter>({
    character: playerCharacter,
    x: 180,
    y: GROUND_Y,
    velocityY: 0,
    health: MAX_HEALTH,
    facing: 'right',
    isAttacking: false,
    attackCooldown: 0,
    isGrounded: true,
    isMoving: false,
  });
  const opponentRef = useRef<Fighter>({
    character: opponentCharacter,
    x: ARENA_WIDTH - 180 - PLAYER_WIDTH,
    y: GROUND_Y,
    velocityY: 0,
    health: MAX_HEALTH,
    facing: 'left',
    isAttacking: false,
    attackCooldown: 0,
    isGrounded: true,
    isMoving: false,
  });

  const keysRef = useRef<Set<string>>(new Set());
  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const opponentActionRef = useRef<number>(0);
  const opponentMoveTicksRemaining = useRef<number>(0);
  const opponentMoveDirection = useRef<'left' | 'right' | null>(null);
  const playerHitThisAttack = useRef(false);
  const opponentHitThisAttack = useRef(false);

  const HALF_ARENA = ARENA_WIDTH / 2;
  const movePerTick = MOVE_SPEED * 2.2;
  const maxMoveTicks = Math.max(1, Math.floor(HALF_ARENA / movePerTick));

  const [, forceUpdate] = useState(0);
  const refresh = useCallback(() => forceUpdate((n) => n + 1), []);

  const resetRound = useCallback(() => {
    playerHitThisAttack.current = false;
    opponentHitThisAttack.current = false;
    opponentMoveTicksRemaining.current = 0;
    opponentMoveDirection.current = null;
    playerRef.current = {
      ...playerRef.current,
      x: 180,
      y: GROUND_Y,
      velocityY: 0,
      health: MAX_HEALTH,
      facing: 'right',
      isAttacking: false,
      attackCooldown: 0,
      isGrounded: true,
      isMoving: false,
    };
    opponentRef.current = {
      ...opponentRef.current,
      x: ARENA_WIDTH - 180 - PLAYER_WIDTH,
      y: GROUND_Y,
      velocityY: 0,
      health: MAX_HEALTH,
      facing: 'left',
      isAttacking: false,
      attackCooldown: 0,
      isGrounded: true,
      isMoving: false,
    };
    refresh();
  }, [refresh]);

  const checkHit = useCallback(() => {
    const p = playerRef.current;
    const o = opponentRef.current;
    const dist = Math.abs(p.x - o.x);
    if (p.isAttacking && dist < ATTACK_RANGE && p.facing === 'right' && !playerHitThisAttack.current) {
      playerHitThisAttack.current = true;
      opponentRef.current.health = Math.max(0, o.health - DAMAGE_PER_HIT);
    }
    if (!p.isAttacking) playerHitThisAttack.current = false;
    if (o.isAttacking && dist < ATTACK_RANGE && o.facing === 'left' && !opponentHitThisAttack.current) {
      opponentHitThisAttack.current = true;
      playerRef.current.health = Math.max(0, p.health - DAMAGE_PER_HIT);
    }
    if (!o.isAttacking) opponentHitThisAttack.current = false;
  }, []);

  const gameLoop = useCallback(
    (time: number) => {
      const dt = Math.min((time - lastTimeRef.current) / 16, 4);
      lastTimeRef.current = time;

      const p = playerRef.current;
      const o = opponentRef.current;

      if (gameOver) {
        animationRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      if (roundPhase !== 'fighting') {
        refresh();
        animationRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      p.isMoving = false;
      o.isMoving = false;

      // Player input
      if (keysRef.current.has('ArrowLeft')) {
        p.x = Math.max(24, p.x - MOVE_SPEED * dt);
        p.facing = 'left';
        p.isMoving = true;
      }
      if (keysRef.current.has('ArrowRight')) {
        p.x = Math.min(ARENA_WIDTH - PLAYER_WIDTH - 24, p.x + MOVE_SPEED * dt);
        p.facing = 'right';
        p.isMoving = true;
      }
      if (keysRef.current.has('ArrowUp') && p.isGrounded) {
        p.velocityY = JUMP_VELOCITY;
        p.isGrounded = false;
      }
      if (keysRef.current.has('a') || keysRef.current.has('A')) {
        if (p.attackCooldown <= 0) {
          p.isAttacking = true;
          p.attackCooldown = ATTACK_COOLDOWN_MS / 16;
        }
      }

      // Cooldowns
      if (p.attackCooldown > 0) {
        p.attackCooldown -= 1;
        if (p.attackCooldown <= 0) p.isAttacking = false;
      }
      if (o.attackCooldown > 0) {
        o.attackCooldown -= 1;
        if (o.attackCooldown <= 0) o.isAttacking = false;
      }

      // Opponent AI: apply sideways move every frame when ticks remain (including while jumping)
      if (opponentMoveTicksRemaining.current > 0) {
        o.isMoving = true;
        const dir = opponentMoveDirection.current;
        const step = movePerTick * (dt / 16);
        if (dir === 'left') {
          o.x = Math.max(PLAYER_WIDTH + 24, o.x - step);
          o.facing = 'left';
        } else if (dir === 'right') {
          o.x = Math.min(ARENA_WIDTH - PLAYER_WIDTH - 24, o.x + step);
          o.facing = 'right';
        }
        opponentMoveTicksRemaining.current -= 1;
      }

      // Pick new action when timer expires (attack, jump, or start sideways move)
      opponentActionRef.current -= dt;
      if (opponentActionRef.current <= 0) {
        const action = Math.random();
        const dist = Math.abs(p.x - o.x);
        if (action < 0.35 && o.attackCooldown <= 0 && dist < ATTACK_RANGE + 40) {
          o.isAttacking = true;
          o.attackCooldown = ATTACK_COOLDOWN_MS / 16;
        } else if (action < 0.5 && o.isGrounded) {
          o.velocityY = JUMP_VELOCITY * 0.85;
          o.isGrounded = false;
          const jumpMoveTicks = Math.floor(15 + Math.random() * 25);
          opponentMoveTicksRemaining.current = jumpMoveTicks;
          opponentMoveDirection.current = p.x < o.x ? 'left' : 'right';
        } else if (action < 0.85) {
          const ticks = Math.floor(1 + Math.random() * maxMoveTicks);
          opponentMoveTicksRemaining.current = ticks;
          opponentMoveDirection.current = p.x < o.x ? 'left' : 'right';
        }
        opponentActionRef.current = 8 + Math.random() * 18;
      }

      // Gravity
      p.velocityY += GRAVITY * dt;
      p.y += p.velocityY;
      if (p.y < GROUND_Y) {
        p.y = GROUND_Y;
        p.velocityY = 0;
        p.isGrounded = true;
      }
      o.velocityY += GRAVITY * dt;
      o.y += o.velocityY;
      if (o.y < GROUND_Y) {
        o.y = GROUND_Y;
        o.velocityY = 0;
        o.isGrounded = true;
      }

      checkHit();

      // Round end: someone died — show round result then ready/fight transition
      if (p.health <= 0 || o.health <= 0) {
        const playerWonRound = o.health <= 0;
        if (playerWonRound) {
          const newPR = playerRounds + 1;
          setPlayerRounds(newPR);
          if (newPR >= ROUNDS_TO_WIN) {
            setGameOver({
              playerWins: true,
              playerRounds: newPR,
              opponentRounds,
            });
            onGameOver({
              playerWins: true,
              playerRounds: newPR,
              opponentRounds,
            });
            animationRef.current = requestAnimationFrame(gameLoop);
            return;
          }
        } else {
          const newOR = opponentRounds + 1;
          setOpponentRounds(newOR);
          if (newOR >= ROUNDS_TO_WIN) {
            setGameOver({
              playerWins: false,
              playerRounds,
              opponentRounds: newOR,
            });
            onGameOver({
              playerWins: false,
              playerRounds,
              opponentRounds: newOR,
            });
            animationRef.current = requestAnimationFrame(gameLoop);
            return;
          }
        }
        setRoundResult(playerWonRound);
        setRoundPhase('round-result');
        animationRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      refresh();
      animationRef.current = requestAnimationFrame(gameLoop);
    },
    [
      gameOver,
      roundPhase,
      playerRounds,
      opponentRounds,
      checkHit,
      resetRound,
      onGameOver,
      refresh,
    ]
  );

  useEffect(() => {
    lastTimeRef.current = performance.now();
    opponentActionRef.current = 30;
    animationRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationRef.current);
  }, [gameLoop]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    if (roundPhase === 'round-result') {
      t = setTimeout(() => setRoundPhase('ready'), 1500);
    } else if (roundPhase === 'ready') {
      t = setTimeout(() => setRoundPhase('fight'), 1000);
    } else if (roundPhase === 'fight') {
      t = setTimeout(() => {
        setRound((r) => r + 1);
        resetRound();
        setRoundPhase('fighting');
        setRoundResult(null);
      }, 500);
    }
    roundPhaseTimeoutRef.current = t;
    return () => {
      if (t) clearTimeout(t);
      roundPhaseTimeoutRef.current = null;
    };
  }, [roundPhase, resetRound]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'a', 'A'].includes(e.key)) {
        e.preventDefault();
        keysRef.current.add(e.key);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const p = playerRef.current;
  const o = opponentRef.current;

  return (
    <div className="fighting-arena">
      <div
        className="arena-stage"
        style={{ width: ARENA_WIDTH, height: ARENA_HEIGHT }}
      >
        <div className="arena-scenery">
          <div className="arena-sky" />
          <div className="arena-mountains-back" />
          <div className="arena-mountains" />
          <div className="arena-sun" />
          <div className="arena-trees">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="arena-tree">
                <div className="arena-tree-foliage" />
                <div className="arena-tree-trunk" />
              </div>
            ))}
          </div>
        </div>
        <div className="arena-ground" />
        <StickMan
          character={playerCharacter}
          x={p.x}
          y={GROUND_PX + p.y}
          facing={p.facing}
          isAttacking={p.isAttacking}
          isMoving={p.isMoving}
        />
        <StickMan
          character={opponentCharacter}
          x={o.x}
          y={GROUND_PX + o.y}
          facing={o.facing}
          isAttacking={o.isAttacking}
          isMoving={o.isMoving}
        />

        {roundPhase !== 'fighting' && (
          <div className="arena-between-rounds-overlay">
            <div className="arena-between-rounds-card">
              {roundPhase === 'round-result' && (
                <p className={roundResult ? 'arena-round-msg win' : 'arena-round-msg lose'}>
                  {roundResult ? 'Round won' : 'Round lost'}
                </p>
              )}
              {roundPhase === 'ready' && <p className="arena-round-msg ready">Ready?</p>}
              {roundPhase === 'fight' && <p className="arena-round-msg fight">Fight!</p>}
            </div>
          </div>
        )}
      </div>

      <div className="arena-hud">
        <div className="arena-round">
          Round {round} / 3 · Best of 3
        </div>
        <div className="arena-health-bars">
          <div className="arena-health-block">
            <span className="arena-health-label">You</span>
            <div className="arena-health-track">
              <div
                className="arena-health-fill player"
                style={{ width: `${(p.health / MAX_HEALTH) * 100}%` }}
              />
            </div>
          </div>
          <div className="arena-health-block">
            <span className="arena-health-label">Opponent</span>
            <div className="arena-health-track">
              <div
                className="arena-health-fill opponent"
                style={{ width: `${(o.health / MAX_HEALTH) * 100}%` }}
              />
            </div>
          </div>
        </div>
        <div className="arena-controls-hint" aria-label="Controls">
          <span>↑ Jump</span>
          <span>← → Move</span>
          <span>A Attack</span>
        </div>
      </div>

      {gameOver && (
        <GameOver
          state={gameOver}
          onBackToSelect={onBackToSelect}
        />
      )}
    </div>
  );
}
