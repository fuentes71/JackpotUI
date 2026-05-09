import { AnimatedSprite, Assets, Container, Graphics, Texture, Text } from 'pixi.js';
import { gsap } from 'gsap';
import { AudioManager } from '@managers/audio-manager';

export class WinPopup extends Container {
  private overlay: Graphics;
  private animatedSprite: AnimatedSprite | null = null;
  private valueText: Text;
  public onComplete?: () => void;

  constructor() {
    super();

    this.overlay = new Graphics();
    this.overlay.alpha = 0;
    this.overlay.visible = false;
    this.addChild(this.overlay);

    this.valueText = new Text("", {
      fontFamily: 'Arial Black',
      fontSize: 100,
      fontWeight: '900',
      fill: ['#FFFFFF', '#FFD700'],
      stroke: 0x613D00,
      strokeThickness: 8,
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowBlur: 10,
      dropShadowDistance: 5,
    });
    this.valueText.anchor.set(0.5);
    this.valueText.alpha = 0;
    this.addChild(this.valueText);
  }

  private getTextures(type: string): Texture[] {
    const textures: Texture[] = [];
    for (let i = 0; i <= 45; i++) {
      const frame = i.toString().padStart(2, '0');
      const tex = Assets.get(`${type}_${frame}`);
      if (tex && tex !== Texture.EMPTY) {
        textures.push(tex);
      }
    }
    return textures;
  }

  public show(type: 'Big_Win' | 'Mega_Win' | 'Super_Mega_Win' | 'Total_Win', value: number): void {
    // Limpa animações anteriores
    gsap.killTweensOf(this);
    gsap.killTweensOf(this.overlay);
    gsap.killTweensOf(this.valueText);

    if (this.animatedSprite) {
      gsap.killTweensOf(this.animatedSprite);
      this.removeChild(this.animatedSprite);
      this.animatedSprite.destroy();
      this.animatedSprite = null;
    }

    const textures = this.getTextures(type);
    if (textures.length === 0) return;

    // Cria sprite animado
    this.animatedSprite = new AnimatedSprite(textures);
    this.animatedSprite.anchor.set(0.5);
    this.animatedSprite.animationSpeed = 0.5;
    this.animatedSprite.loop = false;

    const MAX_WIDTH = 700;
    const MAX_HEIGHT = 550;
    const originalWidth = this.animatedSprite.texture.width;
    const originalHeight = this.animatedSprite.texture.height;
    const maxScale = Math.min(MAX_WIDTH / originalWidth, MAX_HEIGHT / originalHeight, 1);

    this.animatedSprite.scale.set(maxScale * 0.15);
    this.animatedSprite.alpha = 1;
    this.animatedSprite.x = window.innerWidth / 2;
    this.animatedSprite.y = window.innerHeight / 2;
    this.addChildAt(this.animatedSprite, 1);

    this.overlay.clear();
    this.overlay.beginFill(0x000000, 0.7);
    this.overlay.drawRect(0, 0, window.innerWidth, window.innerHeight);
    this.overlay.endFill();
    this.overlay.alpha = 0;
    this.overlay.visible = true;

    this.valueText.text = "$ 0";
    this.valueText.alpha = 0;
    this.valueText.scale.set(0.5);
    this.valueText.x = window.innerWidth / 2;
    this.valueText.y = window.innerHeight / 2 + 150;

    this.visible = true;
    this.alpha = 1;

    this.animatedSprite.play();
    
    // Play win sound
    AudioManager.play('audio_coins');

    gsap.to(this.overlay, { alpha: 1, duration: 0.3 });

    // Animação da imagem
    gsap.to(this.animatedSprite.scale, {
      x: maxScale,
      y: maxScale,
      duration: 1,
      ease: 'back.out(1)',
    });

    // Animação do Texto
    gsap.to(this.valueText, {
      alpha: 1,
      scale: 1,
      duration: 0.8,
      delay: 0.2,
      ease: 'back.out(1.5)'
    });

    // Contador de Valor
    const counter = { val: 0 };
    gsap.to(counter, {
      val: value,
      duration: 1.5,
      delay: 0.3,
      onUpdate: () => {
        this.valueText.text = `$ ${Math.floor(counter.val).toLocaleString()}`;
      }
    });

    this.animatedSprite.onComplete = () => {
      gsap.to(this, {
        alpha: 0,
        duration: 1.5,
        delay: 1,
        onComplete: () => {
          this.visible = false;
          this.alpha = 1;
          this.overlay.alpha = 0;
          this.overlay.visible = false;
          if (this.onComplete) this.onComplete();
        }
      });
    };
  }


  public resize(width: number, height: number): void {
    if (this.animatedSprite) {
      this.animatedSprite.x = width / 2;
      this.animatedSprite.y = height / 2;
    }
    this.valueText.x = width / 2;
    this.valueText.y = height / 2 + 150;
    this.overlay.clear();
    this.overlay.beginFill(0x000000, 0.7);
    this.overlay.drawRect(0, 0, width, height);
    this.overlay.endFill();
  }
}
