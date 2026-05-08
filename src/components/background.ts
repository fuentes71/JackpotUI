import { Container, Graphics, Sprite, Assets } from 'pixi.js';
import { COLORS } from '@utils/constants';

export class Background extends Container {
  private bgGraphics: Graphics;
  private bgImage: Sprite | null = null;

  constructor(textureKey: string = 'global_bg') {
    super();
    this.bgGraphics = new Graphics();
    this.addChild(this.bgGraphics);

    const tex = Assets.get(textureKey);
    if (tex) {
      this.bgImage = new Sprite(tex);
      this.bgImage.anchor.set(0.5);
      this.addChild(this.bgImage);
    }
  }

  resize(width: number, height: number): void {
    this.bgGraphics.clear();
    this.bgGraphics.beginFill(COLORS.secondary);
    this.bgGraphics.drawRect(0, 0, width, height);
    this.bgGraphics.endFill();

    if (this.bgImage) {
      this.bgImage.x = width / 2;
      this.bgImage.y = height / 2;

      this.bgImage.width = width;
      this.bgImage.height = height;
    }
  }
}
