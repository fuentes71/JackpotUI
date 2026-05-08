import { Container, Sprite, Assets } from 'pixi.js';
import gsap from 'gsap';

export class SpinButton extends Container {
  private baseSprite: Sprite;
  private bulbSprite: Sprite;
  private onClick: () => void;

  constructor(onClick: () => void) {
    super();
    this.onClick = onClick;

    // Fixed Base
    this.baseSprite = Sprite.from(Assets.get('btn_base_spin'));
    this.baseSprite.anchor.set(0.5);
    this.addChild(this.baseSprite);

    // Interactive Bulb (No Text, as requested)
    this.bulbSprite = Sprite.from(Assets.get('btn_spin'));
    this.bulbSprite.anchor.set(0.5);
    this.bulbSprite.scale.set(0.7); // Reduced scale to fit
    this.addChild(this.bulbSprite);

    this.setupInteractions();
  }

  private setupInteractions(): void {
    this.eventMode = 'static';
    this.cursor = 'pointer';

    this.on('pointerdown', () => {
      gsap.to(this.bulbSprite, { y: 10, duration: 0.1 });
    });

    this.on('pointerup', () => {
      gsap.to(this.bulbSprite, { y: 0, duration: 0.1 });
      this.onClick();
    });

    this.on('pointerupoutside', () => {
      gsap.to(this.bulbSprite, { y: 0, duration: 0.1 });
    });
  }

  public destroyComponent(): void {
    gsap.killTweensOf(this.bulbSprite);
  }
}
