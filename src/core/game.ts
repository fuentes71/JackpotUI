import { Application } from 'pixi.js';
import { SceneManager } from './scene-manager';
import { ResizeManager } from './resize-manager';
import { AssetLoader } from './asset-loader';

export class Game {
  private static app: Application;

  static async init(containerId: string): Promise<void> {
    this.app = new Application({
      resizeTo: window,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      antialias: true,
    });

    const container = document.getElementById(containerId);
    if (container) {
      container.appendChild(this.app.view as HTMLCanvasElement);
    } else {
      document.body.appendChild(this.app.view as HTMLCanvasElement);
    }

    await AssetLoader.init();
    ResizeManager.init(this.app);
    SceneManager.init(this.app.stage);

    this.app.ticker.add((dt: number) => {
      SceneManager.update(dt);
    });
  }
}
