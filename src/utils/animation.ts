import { Ticker } from 'pixi.js';

export function easeOutBack(t: number): number {
  const overshoot = 0.8;
  return --t * t * ((overshoot + 1) * t + overshoot) + 1;
}

export function easeBackOutCustom(overshoot: number = 1.70158): (t: number) => number {
  return (t: number) => {
    return --t * t * ((overshoot + 1) * t + overshoot) + 1;
  };
}

const activeTweens = new Map<any, (() => void)[]>();

export function killTweensOf(target: any) {
  const targetTweens = activeTweens.get(target);
  if (targetTweens) {
    targetTweens.forEach(stop => stop());
    activeTweens.delete(target);
  }
}

export function tween(
  target: any,
  props: { 
    y?: number; 
    x?: number; 
    alpha?: number; 
    scale?: { x: number, y: number } | number | any; // using any for complex scale objects
    val?: number; // For generic value counter
  },
  durationSeconds: number,
  ease: (t: number) => number,
  onComplete?: () => void,
  delaySeconds: number = 0,
  onUpdate?: () => void
) {
  const startProps: Record<string, any> = {};
  for (const key in props) {
    if (key === 'scale') {
      startProps[key] = typeof target[key] === 'number' ? target[key] : { x: target[key].x, y: target[key].y };
    } else {
      startProps[key] = target[key];
    }
  }

  let timeElapsed = -delaySeconds;

  const tick = () => {
    timeElapsed += Ticker.shared.elapsedMS / 1000;

    if (timeElapsed < 0) return;

    const progress = Math.min(timeElapsed / durationSeconds, 1);
    const easedProgress = ease(progress);

    for (const key in props) {
      if (key === 'scale') {
        const start = startProps[key];
        const end = (props as any)[key];
        if (typeof end === 'number') {
           target[key].set ? target[key].set(start + (end - start) * easedProgress) : (target[key] = start + (end - start) * easedProgress);
        } else {
           target[key].set(
             start.x + (end.x - start.x) * easedProgress,
             start.y + (end.y - start.y) * easedProgress
           );
        }
      } else {
        const start = startProps[key];
        const end = (props as any)[key];
        target[key] = start + (end - start) * easedProgress;
      }
    }

    if (onUpdate) onUpdate();

    if (progress >= 1) {
      stop();
      if (onComplete) onComplete();
    }
  };

  const stop = () => {
    Ticker.shared.remove(tick);
    const targetTweens = activeTweens.get(target);
    if (targetTweens) {
      const index = targetTweens.indexOf(stop);
      if (index !== -1) targetTweens.splice(index, 1);
      if (targetTweens.length === 0) activeTweens.delete(target);
    }
  };

  if (!activeTweens.has(target)) activeTweens.set(target, []);
  activeTweens.get(target)!.push(stop);

  Ticker.shared.add(tick);
  
  return { stop };
}
