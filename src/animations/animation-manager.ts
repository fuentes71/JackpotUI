import gsap from 'gsap';
import { Container, Sprite } from 'pixi.js';

export class AnimationManager {
  /**
   * Basic pulse animation for buttons or logos
   */
  static pulse(target: Container, scaleTo = 1.05, duration = 0.8): gsap.core.Tween {
    return gsap.to(target.scale, {
      x: scaleTo,
      y: scaleTo,
      duration: duration,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });
  }

  /**
   * Hover enter animation
   */
  static hoverEnter(target: Container, scaleTo = 1.05, duration = 0.2): gsap.core.Tween {
    return gsap.to(target.scale, {
      x: scaleTo,
      y: scaleTo,
      duration: duration,
      ease: 'power2.out',
    });
  }

  /**
   * Hover leave animation
   */
  static hoverLeave(target: Container, scaleTo = 1.0, duration = 0.2): gsap.core.Tween {
    return gsap.to(target.scale, {
      x: scaleTo,
      y: scaleTo,
      duration: duration,
      ease: 'power2.out',
    });
  }

  static fadeIn(target: Container, duration = 0.5, delay = 0): gsap.core.Tween {
    target.alpha = 0;
    return gsap.to(target, {
      alpha: 1,
      duration,
      delay,
      ease: 'power1.inOut',
    });
  }

  static fadeOut(target: Container, duration = 0.5, delay = 0): gsap.core.Tween {
    return gsap.to(target, {
      alpha: 0,
      duration,
      delay,
      ease: 'power1.inOut',
    });
  }

  static killAnimations(target: Container | Sprite): void {
    gsap.killTweensOf(target);
    gsap.killTweensOf(target.scale);
    gsap.killTweensOf(target.position);
  }
}
