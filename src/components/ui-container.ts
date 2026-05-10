import { Container } from 'pixi.js';

export class UIContainer extends Container {
  constructor() {
    super();
  }

  resize(screenWidth: number, screenHeight: number): void {
    this.scale.set(1);
    this.x = screenWidth / 2;
    this.y = screenHeight / 2;
  }
}
