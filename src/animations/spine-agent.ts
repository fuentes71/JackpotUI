import { Spine } from 'pixi-spine';
import { Container } from 'pixi.js';
import { Assets } from 'pixi.js';

export class SpineAgent extends Container {
  private spineInstance: Spine | null = null;

  constructor() {
    super();
  }

  async build(assetKey: string): Promise<void> {
    this.destroySpine();

    const resource = await Assets.load(assetKey);

    if (!resource || !resource.spineData) {
      console.error(`Spine data not found for key: ${assetKey}`);
      return;
    }

    this.spineInstance = new Spine(resource.spineData);
    this.addChild(this.spineInstance);
  }

  /**
   * Play a specific animation
   * @param name Name of the animation inside the Spine JSON
   * @param loop Should it loop?
   */
  play(name: string, loop = true): void {
    if (!this.spineInstance) return;

    this.spineInstance.state.setAnimation(0, name, loop);
  }

  /**
   * Stops the current animation and clears tracks
   */
  stop(): void {
    if (!this.spineInstance) return;
    this.spineInstance.state.clearTracks();
    this.spineInstance.skeleton.setToSetupPose();
  }

  /**
   * Safely destroys the spine instance to free memory
   */
  destroySpine(): void {
    if (this.spineInstance) {
      // Destroys the spine and removes it from parent, without destroying the base textures 
      // (so they can be reused by other instances)
      this.spineInstance.destroy({ children: true, texture: false, baseTexture: false });
      this.spineInstance = null;
    }
  }

  destroyComponent(): void {
    this.destroySpine();
    this.destroy({ children: true });
  }
}
