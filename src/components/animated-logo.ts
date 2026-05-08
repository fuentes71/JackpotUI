import { Container, Text } from 'pixi.js';
import { AnimationManager } from '@animations/animation-manager';
import { COLORS } from '@utils/constants';
import gsap from 'gsap';

export class AnimatedLogo extends Container {
  private logoText: Text;
  private idleTween: gsap.core.Tween | null = null;

  constructor() {
    super();

    this.logoText = new Text('JACKPOT', {
      fontFamily: 'Arial',
      fontSize: 120,
      fontWeight: 'bold',
      fill: COLORS.primary,
      dropShadow: true,
      dropShadowColor: COLORS.accent,
      dropShadowBlur: 10,
      dropShadowAngle: Math.PI / 6,
      dropShadowDistance: 6,
    });

    this.logoText.anchor.set(0.5);
    this.addChild(this.logoText);
  }

  /**
   * Play enter animation
   */
  async playEnter(): Promise<void> {
    this.scale.set(0);
    this.alpha = 0;
    
    await gsap.to(this, {
      alpha: 1,
      duration: 0.5,
      ease: 'power2.out',
    });

    await gsap.to(this.scale, {
      x: 1,
      y: 1,
      duration: 1,
      ease: 'elastic.out(1, 0.5)',
      onComplete: () => this.playIdle()
    });
  }

  /**
   * Continuous subtle animation
   */
  playIdle(): void {
    if (this.idleTween) return;
    this.idleTween = AnimationManager.pulse(this.logoText, 1.02, 1.5);
  }

  /**
   * Clean up
   */
  destroyComponent(): void {
    AnimationManager.killAnimations(this);
    AnimationManager.killAnimations(this.logoText);
  }
}
