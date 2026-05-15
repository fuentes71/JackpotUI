import { Container, Sprite, Assets } from 'pixi.js';
import { tween, killTweensOf } from '../utils/animation';
import { AudioManager } from '@managers/audio-manager';
import { InteractionManager } from '@managers/interaction-manager';

export class UIButton extends Container {
  private iconSprite: Sprite;
  private onClick: () => void;
  public disabled = false;

  constructor(
    iconKey: string,
    iconScale: number = 0.7,
    onClick: () => void
  ) {
    super();
    this.onClick = onClick;



    this.iconSprite = Sprite.from(Assets.get(iconKey));
    this.iconSprite.anchor.set(0.5);
    this.iconSprite.scale.set(iconScale);
    this.addChild(this.iconSprite);

    this.setupInteractions();
  }

  private setupInteractions(): void {
    this.eventMode = 'static';
    this.cursor = 'pointer';

    this.on('pointerdown', () => {
      if (this.disabled || !InteractionManager.isInteractive) return;
      tween(this.iconSprite, { y: 5 }, 0.1, (t) => t);
    });

    this.on('pointerup', () => {
      if (this.disabled || !InteractionManager.isInteractive) return;

      AudioManager.play('audio_btn_press');

      tween(this.iconSprite, { y: 0 }, 0.1, (t) => t);
      this.onClick();
    });

    this.on('pointerupoutside', () => {
      if (this.disabled) return;
      tween(this.iconSprite, { y: 0 }, 0.1, (t) => t);
    });
  }

  public destroyComponent(): void {
    killTweensOf(this.iconSprite);
  }
}
