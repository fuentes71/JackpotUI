import { Assets } from 'pixi.js';

/**
 * Simple Audio Manager.
 * Handles sound effects, looping audio, and global mute state.
 */
export class AudioManager {
  private static muted = false;
  private static activeAudios: Map<string, HTMLAudioElement> = new Map();
  private static currentMusic: HTMLAudioElement | null = null;

  // Fallback paths for known audio assets
  private static fallbackPaths: Record<string, string> = {
    'audio_win_machine': '/src/assets/sounds/slot_machine.mp3',
    'audio_coins': '/src/assets/sounds/coins.mp3',
    'audio_spin': '/src/assets/sounds/spin_achine.mp3',
    'audio_btn_press': '/src/assets/sounds/btn_press.mp3',
    'audio_bg_music': '/src/assets/sounds/music_background.mp3',
  };

  static play(soundId: string, volume: number = 0.5): void {
    if (this.muted) return;

    try {
      const src = this.getAssetSrc(soundId);
      if (src) {
        const audio = new Audio(src);
        audio.volume = volume;
        audio.play().catch((e) => console.warn(`AudioManager: play failed for ${soundId}:`, e));
      }
    } catch (e) {
      console.warn(`Error playing sound ${soundId}:`, e);
    }
  }

  static playLoop(soundId: string, volume: number = 0.5): HTMLAudioElement | null {
    try {
      const src = this.getAssetSrc(soundId);
      if (src) {
        const audio = new Audio(src);
        audio.volume = volume;
        audio.loop = true;

        if (!this.muted) {
          audio.play().catch((e) => console.warn(`AudioManager: loop play failed for ${soundId}:`, e));
        }

        this.activeAudios.set(soundId, audio);
        return audio;
      }
    } catch (e) {
      console.warn(`Error playing loop ${soundId}:`, e);
    }
    return null;
  }

  static playMusic(soundId: string, volume: number = 0.4): void {
    try {
      if (this.currentMusic) {
        this.currentMusic.pause();
        this.currentMusic.src = '';
      }

      const src = this.getAssetSrc(soundId);
      if (src) {
        this.currentMusic = new Audio(src);
        this.currentMusic.loop = true;
        this.currentMusic.volume = volume;

        if (!this.muted) {
          this.currentMusic.play().catch((e) => console.warn(`AudioManager: music play failed for ${soundId}:`, e));
        }
      }
    } catch (e) {
      console.warn(`Error playing music ${soundId}:`, e);
    }
  }

  static stop(soundId: string): void {
    const audio = this.activeAudios.get(soundId);
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      this.activeAudios.delete(soundId);
    }
  }

  private static getAssetSrc(soundId: string): string | null {
    const soundAsset = Assets.get(soundId);
    if (soundAsset) {
      if (typeof soundAsset === 'string') return soundAsset;
      if (soundAsset.src) {
        return Array.isArray(soundAsset.src) ? soundAsset.src[0] : soundAsset.src;
      }
    }

    // 2. Try fallback map
    if (this.fallbackPaths[soundId]) {
      return this.fallbackPaths[soundId];
    }

    // 3. Last resort: check if soundId itself is a path
    if (soundId.startsWith('/') || soundId.includes('.mp3')) {
      return soundId;
    }

    console.warn(`AudioManager: Asset not found for ID: ${soundId}`);
    return null;
  }

  static toggleMute(): boolean {
    this.muted = !this.muted;

    // Pause or resume all active loops
    this.activeAudios.forEach(audio => {
      if (this.muted) {
        audio.pause();
      } else {
        audio.play().catch(() => { });
      }
    });

    // Pause or resume music
    if (this.currentMusic) {
      if (this.muted) {
        this.currentMusic.pause();
      } else {
        this.currentMusic.play().catch(() => { });
      }
    }

    return this.muted;
  }

  static isMuted(): boolean {
    return this.muted;
  }
}