import { Container } from 'pixi.js';

export class InteractionManager {
  private static _isInteractive = true;

  static get isInteractive(): boolean {
    return this._isInteractive;
  }

  static setInteractive(value: boolean): void {
    this._isInteractive = value;
  }

  static bindClick(target: Container, callback: () => void): void {
    target.eventMode = 'static';
    target.cursor = 'pointer';

    target.on('pointerdown', () => {
      if (!this._isInteractive) return;
      callback();
    });
  }
}
