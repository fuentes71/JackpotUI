import { AnimatedSprite, Assets, Container, Graphics, Texture, Text, Sprite } from 'pixi.js';
import { tween, killTweensOf, easeOutBack } from '../utils/animation';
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
    killTweensOf(this);
    killTweensOf(this.overlay);
    killTweensOf(this.valueText);

    if (this.animatedSprite) {
      killTweensOf(this.animatedSprite);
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
    this.addChildAt(this.animatedSprite, 1);

    this.updateOverlay(window.innerWidth, window.innerHeight);

    this.valueText.text = "$ 0";
    this.valueText.alpha = 0;
    this.valueText.scale.set(0.5);
    this.valueText.x = 0;
    this.valueText.y = 200;

    this.visible = true;
    this.alpha = 1;

    this.animatedSprite.play();

    // Play win sound
    AudioManager.play('audio_coins');

    tween(this.overlay, { alpha: 1 }, 0.3, (t) => t);

    tween(this.animatedSprite.scale, { x: maxScale, y: maxScale }, 1, easeOutBack);

    tween(this.valueText, { alpha: 1, scale: 1 }, 0.8, easeOutBack, undefined, 0.2);

    const counter = { val: 0 };
    tween(counter, { val: value }, 1.5, (t) => t, () => { }, 0.3, () => {
      this.valueText.text = `$ ${Math.floor(counter.val).toLocaleString()}`;
    });

    this.animatedSprite.onComplete = () => {
      tween(this, { alpha: 0 }, 0.5, (t) => t, () => {
        this.visible = false;
        this.alpha = 1;
        this.overlay.alpha = 0;
        this.overlay.visible = false;
        if (this.onComplete) this.onComplete();
      }, 1.5);
    };
  }

  public showSpecial(assetId: string): void {
  killTweensOf(this);
    killTweensOf(this.overlay);
  killTweensOf(this.valueText);

  if(this.animatedSprite) {
  killTweensOf(this.animatedSprite);
  this.removeChild(this.animatedSprite);
  this.animatedSprite.destroy();
  this.animatedSprite = null;
}

const texture = Assets.get(assetId);
if (!texture) return;

const sprite = new Sprite(texture);
sprite.anchor.set(0.5);
sprite.scale.set(0.15);
sprite.alpha = 1;
this.addChildAt(sprite, 1);

this.updateOverlay(window.innerWidth, window.innerHeight);

this.valueText.text = "";
this.valueText.alpha = 0;

this.visible = true;
this.alpha = 1;

AudioManager.play('audio_win_machine');

tween(this.overlay, { alpha: 1 }, 0.3, (t) => t);

const maxScale = Math.min(700 / sprite.texture.width, 550 / sprite.texture.height, 1.5);

sprite.scale.set(0.5);
tween(sprite.scale, { x: maxScale, y: maxScale }, 1, easeOutBack);

    tween(this, { alpha: 0 }, 1.0, (t) => t, () => {
      this.visible = false;
      this.alpha = 1;
      this.overlay.alpha = 0;
      this.removeChild(sprite);
      sprite.destroy();
      if (this.onComplete) this.onComplete();
    }, 3.0);
  }


  private updateOverlay(width: number, height: number): void {
  const padding = 2000;
  this.overlay.clear();
  this.overlay.beginFill(0x000000, 0.8);
  this.overlay.drawRect(-width - padding, -height - padding, (width + padding) * 2, (height + padding) * 2);
  this.overlay.endFill();
  this.overlay.alpha = 0;
  this.overlay.visible = true;
}

  public resize(width: number, height: number): void {
  this.valueText.x = 0;
  this.valueText.y = 200;
  this.updateOverlay(width, height);
}
}
