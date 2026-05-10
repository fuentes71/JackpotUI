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

  static addFrames(
    assets: Record<string, string>,
    folderPath: string,
    fileName: string,
    count: number,
    padding: number = 2,
    keyPrefix?: string
  ): void {
    for (let i = 0; i <= count; i++) {
      const frame = i.toString().padStart(padding, '0');
      const key = keyPrefix ? `${keyPrefix}_${frame}` : `${fileName}_${frame}`;
      assets[key] = `/src/assets/images/${folderPath}/${fileName}_${frame}.png`;
    }
  }
}
