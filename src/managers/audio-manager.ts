/**
 * Simple Audio Manager stub.
 * In a real scenario, this could wrap Howler.js or PixiJS Sound.
 */
export class AudioManager {
  private static muted = false;

  static play(_soundId: string): void {
    if (this.muted) return;
    // console.log(`Playing sound: ${soundId}`);
    // Implement sound logic here
  }

  static toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  static isMuted(): boolean {
    return this.muted;
  }
}
