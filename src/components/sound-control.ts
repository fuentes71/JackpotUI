import { Container, Sprite, Assets, Graphics } from 'pixi.js';
import gsap from 'gsap';
import { AudioManager } from '@managers/audio-manager';

export class SoundControl extends Container {
  private bg: Graphics;
  private iconSprite: Sprite;
  private isMuted: boolean = false;
  private musicKey: string;

  constructor(musicKey: string) {
    super();
    this.musicKey = musicKey;

    // Background branco redondo
    this.bg = new Graphics();
    this.bg.beginFill(0xFFFFFF);
    this.bg.drawCircle(0, 0, 30);
    this.bg.endFill();
    this.addChild(this.bg);

    this.iconSprite = Sprite.from(Assets.get('btn_sound_on'));
    this.iconSprite.anchor.set(0.5);
    this.iconSprite.scale.set(0.5);
    this.iconSprite.tint = 0x000000; // Ícone preto sobre fundo branco
    this.addChild(this.iconSprite);

    this.isMuted = AudioManager.isMuted();
    this.updateIcon();

    this.setupInteractions();
    
    // Start music
    AudioManager.playMusic(this.musicKey);
  }

  private setupInteractions(): void {
    this.eventMode = 'static';
    this.cursor = 'pointer';

    this.on('pointerdown', () => {
      gsap.to(this.scale, { x: 0.9, y: 0.9, duration: 0.1 });
    });

    this.on('pointerup', () => {
      gsap.to(this.scale, { x: 1, y: 1, duration: 0.1 });
      // Removido som de clique conforme pedido
      this.toggleMute();
    });

    this.on('pointerupoutside', () => {
      gsap.to(this.scale, { x: 1, y: 1, duration: 0.1 });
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

  public destroyComponent() {
    gsap.killTweensOf(this.scale);
  }
}


