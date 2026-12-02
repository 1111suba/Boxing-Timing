/**
 * Hitbox and hurtbox collision geometry helpers for sprite combat.
 */

export function rectsOverlap(a, b) {
  if (!a || !b || !a.active || !b.active) return false;
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function getOverlapCenter(a, b) {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.w, b.x + b.w);
  const y2 = Math.min(a.y + a.h, b.y + b.h);
  return {
    x: (x1 + x2) * 0.5,
    y: (y1 + y2) * 0.5
  };
}

export function createBox(x = 0, y = 0, w = 0, h = 0, active = true) {
  return { x, y, w, h, active };
}

export function checkAttackCollision(attackerHitbox, defenderHurtbox, defenderGuardbox, isBlocking) {
  if (!attackerHitbox || !attackerHitbox.active) {
    return { hit: false, blocked: false, point: null };
  }

  if (isBlocking && defenderGuardbox && rectsOverlap(attackerHitbox, defenderGuardbox)) {
    return {
      hit: false,
      blocked: true,
      point: getOverlapCenter(attackerHitbox, defenderGuardbox)
    };
  }

  if (defenderHurtbox && rectsOverlap(attackerHitbox, defenderHurtbox)) {
    return {
      hit: true,
      blocked: false,
      point: getOverlapCenter(attackerHitbox, defenderHurtbox)
    };
  }

  return { hit: false, blocked: false, point: null };
}
