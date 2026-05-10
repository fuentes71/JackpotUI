import { Application } from 'pixi.js';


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

    this.app.renderer.resize(width, height);

    this.listeners.forEach(listener => listener(width, height, 1));
  }
}
