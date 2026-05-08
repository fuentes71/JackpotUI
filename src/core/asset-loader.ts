import { Assets } from 'pixi.js';

export class AssetLoader {
  /**
   * Initializes the asset loader and manifest
   */
  static async init(): Promise<void> {
    // Assets.init({ manifest: ... }) could be used here for bundles
    await Assets.init();
  }

  /**
   * Loads a specific bundle or list of assets with progress tracking
   */
  static async load(
    assets: Record<string, string>, 
    onProgress?: (progress: number) => void
  ): Promise<void> {
    
    // Add assets to be loaded
    Object.entries(assets).forEach(([key, url]) => {
      Assets.add(key, url);
    });

    const keys = Object.keys(assets);
    
    // Load with progress callback
    await Assets.load(keys, onProgress);
  }
}
