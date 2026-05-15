import { Container, Sprite, Assets, FederatedPointerEvent } from 'pixi.js';
import { tween } from '../utils/animation';
import { AudioManager } from '@managers/audio-manager';
import { InteractionManager } from '@managers/interaction-manager';

export class UIValueButton extends Container {
  private iconSprite: Sprite;
  private onUp: () => void;
  private onDown: () => void;
  public disabled = false;

  constructor(
    iconKey: string,
    iconScale: number = 1,
    onUp: () => void,
    onDown: () => void
  ) {
    super();
    this.onUp = onUp;
    this.onDown = onDown;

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
      tween(this.iconSprite, { y: 3 }, 0.1, (t) => t);
    });

    this.on('pointerup', (e: FederatedPointerEvent) => {
      if (this.disabled || !InteractionManager.isInteractive) return;
      tween(this.iconSprite, { y: 0 }, 0.1, (t) => t);

      AudioManager.play('audio_btn_press');

      const localY = this.toLocal(e.global).y;

      if (localY < 0) {
        this.onUp();
      } else {
        this.onDown();
      }
    });

    this.on('pointerupoutside', () => {
      if (this.disabled) return;
      tween(this.iconSprite, { y: 0 }, 0.1, (t) => t);
    });
  }
}
