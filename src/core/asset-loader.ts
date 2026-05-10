import { Assets } from 'pixi.js';

export class AssetLoader {
  static async init(): Promise<void> {
    await Assets.init();
  }
  static async load(
    assets: Record<string, string>,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    Object.entries(assets).forEach(([key, url]) => {
      Assets.add(key, url);
    });

    const keys = Object.keys(assets);

    await Assets.load(keys, onProgress);
  }
}
