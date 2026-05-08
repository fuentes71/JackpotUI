import { Application } from 'pixi.js';
import { calculateScaleFactor } from '@utils/responsive';

export class ResizeManager {
  private static app: Application;
  private static listeners: ((width: number, height: number, scale: number) => void)[] = [];
  
  static init(app: Application): void {
    this.app = app;
    window.addEventListener('resize', this.onResize.bind(this));
    // Trigger initial resize
    this.onResize();
  }

  static addListener(listener: (width: number, height: number, scale: number) => void): void {
    this.listeners.push(listener);
  }

  static removeListener(listener: (width: number, height: number, scale: number) => void): void {
    this.listeners = this.listeners.filter(l => l !== listener);
  }

  private static onResize(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Resize renderer
    this.app.renderer.resize(width, height);

    // Calculate global scale
    const scale = calculateScaleFactor(width, height);

    // Notify listeners
    this.listeners.forEach(listener => listener(width, height, scale));
  }
}
