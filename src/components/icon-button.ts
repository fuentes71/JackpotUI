import { Container, Sprite, Assets } from 'pixi.js';
import gsap from 'gsap';

export class IconButton extends Container {
  private baseSprite?: Sprite;
  private iconSprite: Sprite;
  private onClick: () => void;

  constructor(textureKey: string, onClick: () => void, baseTextureKey?: string) {
    super();
    this.onClick = onClick;

    if (baseTextureKey) {
      const baseTex = Assets.get(baseTextureKey);
      this.baseSprite = Sprite.from(baseTex);
      this.baseSprite.anchor.set(0.5);
      this.addChild(this.baseSprite);
    }

    const iconTex = Assets.get(textureKey);
    this.iconSprite = Sprite.from(iconTex);
    this.iconSprite.anchor.set(0.5);
    this.iconSprite.scale.set(0.3);
    this.addChild(this.iconSprite);

    this.setupInteractions();
  }

  private setupInteractions(): void {
    this.eventMode = 'static';
    this.cursor = 'pointer';

    this.on('pointerdown', () => {
      gsap.to(this.iconSprite, { y: 3, duration: 0.1 });
    });

    this.on('pointerup', () => {
      gsap.to(this.iconSprite, { y: 0, duration: 0.1 });
      this.onClick();
    });

    this.on('pointerupoutside', () => {
      gsap.to(this.iconSprite, { y: 0, duration: 0.1 });
    });
  }

  public destroyComponent(): void {
    gsap.killTweensOf(this.iconSprite);
  }
}
