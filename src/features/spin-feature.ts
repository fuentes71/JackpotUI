export class SpinFeature {
  private _isSpinning = false;
  public isAutoSpinning = false;

  public winProbability = 0.05;
  public forcedWinLines = 1;
  public winningChancePerRow = 0.05;

  private _isLuckyMultiplierHighRate = false;

  public get isSpinning(): boolean {
    return this._isSpinning;
  }

  public set isSpinning(value: boolean) {
    this._isSpinning = value;
  }

  public get isLuckyMultiplierHighRate(): boolean {
    return this._isLuckyMultiplierHighRate;
  }

  public set isLuckyMultiplierHighRate(value: boolean) {
    this._isLuckyMultiplierHighRate = value;
  }

  public checkLuckyMultiplierTrigger(isBankTheme: boolean): boolean {
    const wasForced = this._isLuckyMultiplierHighRate;
    if (!wasForced && isBankTheme && Math.random() < 0.05) {
      this._isLuckyMultiplierHighRate = true;
      return true;
    }
    return wasForced;
  }

  public resetLuckyMultiplierTrigger(wasForced: boolean) {
    if (!wasForced) {
      this._isLuckyMultiplierHighRate = false;
    }
  }
}
