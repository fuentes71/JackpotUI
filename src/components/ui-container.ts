import { Container } from 'pixi.js';
import { calculateScaleFactor } from '@utils/responsive';

export class UIContainer extends Container {
  constructor() {
    super();
  }

  resize(screenWidth: number, screenHeight: number): void {
    const scale = calculateScaleFactor(screenWidth, screenHeight);

    this.scale.set(scale);
    this.x = screenWidth / 2;
    this.y = screenHeight / 2;
  }
}
