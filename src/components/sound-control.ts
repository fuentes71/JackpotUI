import { Container, Sprite, Assets, Graphics } from 'pixi.js';
import { tween, killTweensOf } from '../utils/animation';
import { AudioManager } from '@managers/audio-manager';

export class SoundControl extends Container {
  private bg: Graphics;
  private iconSprite: Sprite;
  private isMuted: boolean = false;
  private musicKey: string;

  constructor(musicKey: string) {
    super();
    this.musicKey = musicKey;

    this.bg = new Graphics();
    this.bg.beginFill(0xFFFFFF);
    this.bg.drawCircle(0, 0, 30);
    this.bg.endFill();
    this.addChild(this.bg);

    this.iconSprite = Sprite.from(Assets.get('btn_sound_on'));
    this.iconSprite.anchor.set(0.5);
    this.iconSprite.scale.set(0.5);
    this.iconSprite.tint = 0x000000;
    this.addChild(this.iconSprite);

    this.isMuted = AudioManager.isMuted();
    this.updateIcon();

    this.setupInteractions();

    AudioManager.playMusic(this.musicKey);
  }

  private setupInteractions(): void {
    this.eventMode = 'static';
    this.cursor = 'pointer';

    this.on('pointerdown', () => {
      tween(this.scale, { x: 0.9, y: 0.9 }, 0.1, (t) => t);
    });

    this.on('pointerup', () => {
      tween(this.scale, { x: 1, y: 1 }, 0.1, (t) => t);
      this.toggleMute();
    });

    this.on('pointerupoutside', () => {
      tween(this.scale, { x: 1, y: 1 }, 0.1, (t) => t);
    });
  }

  private updateIcon() {
    if (this.isMuted) {
      this.iconSprite.texture = Assets.get('btn_sound_off');
      this.iconSprite.alpha = 0.5;
    } else {
      this.iconSprite.texture = Assets.get('btn_sound_on');
      this.iconSprite.alpha = 1;
    }
  }

  public toggleMute() {
    this.isMuted = AudioManager.toggleMute();
    this.updateIcon();
  }

  public destroy(options?: any) {
    killTweensOf(this.scale);
    super.destroy(options);
  }
}
