import { Container } from 'pixi.js';

export class UIContainer extends Container {
  constructor() {
    super();
  }

  resize(screenWidth: number, screenHeight: number, scale?: number): void {
    this.scale.set(scale ?? 1);
    this.x = screenWidth / 2;
    this.y = screenHeight / 2;
  }
}
