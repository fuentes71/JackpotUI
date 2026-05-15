import { SlotLogicManager } from "@managers/slot-logic-manager";

export class LettersFeature {
  private _isActive = false;
  private _rewardsSum = 0;

  public get isActive(): boolean {
    return this._isActive;
  }

  public set isActive(value: boolean) {
    this._isActive = value;
  }

  public get rewardsSum(): number {
    return this._rewardsSum;
  }

  public addReward(value: number) {
    this._rewardsSum += value;
  }

  public resetRewards() {
    this._rewardsSum = 0;
  }

  public static getJAKQ10Sequence(): string[] {
    return ['letter_J', 'letter_a', 'letter_k', 'letter_q', 'letter_10'];
  }

  public getRewardedCells(grid: string[][], cols: number, rows: number): { col: number, row: number }[] {
    const wins = SlotLogicManager.checkWins(grid, cols, rows);
    const jakq10Rows = new Set(wins.filter((w: any) => w.special === 'JAKQ10').map((w: any) => w.row));
    const rewards: { col: number, row: number }[] = [];

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const symbol = grid[i][j];
        if (symbol.startsWith('letter_')) {
          if (jakq10Rows.has(j) && i < 5) continue;
          rewards.push({ col: i, row: j });
        }
      }
    }
    return rewards;
  }

  public getRandomRewardValue(): number {
    return Math.random() < 0.5 ? 3 : 8;
  }

  public getJAKQ10RewardValue(): number {
    return Math.random() < 0.3 ? 8 : 3;
  }
}
