import { Container } from 'pixi.js';

/**
 * Handles global interactions.
 * Centralizing interactions allows us to easily disable/enable UI globally
 * (e.g. during a transition or spin).
 */
export class InteractionManager {
  private static _isInteractive = true;

  static get isInteractive(): boolean {
    return this._isInteractive;
  }

  static setInteractive(value: boolean): void {
    this._isInteractive = value;
  }

  /**
   * Helper to make a container clickable only if global interaction is enabled
   */
  static bindClick(target: Container, callback: () => void): void {
    target.eventMode = 'static';
    target.cursor = 'pointer';
    
    target.on('pointerdown', () => {
      if (!this._isInteractive) return;
      callback();
    });
  }
}
