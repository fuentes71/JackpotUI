import { SlotLogicManager } from '@managers/slot-logic-manager';

export class LuckyMultiplierFeature {
  private _isActive = false;
  private _spinsLeft = 0;
  private _lockedCells: Set<string> = new Set();
  private _goldenRows: Set<number> = new Set();

  public get isActive(): boolean {
    return this._isActive;
  }

  public get spinsLeft(): number {
    return this._spinsLeft;
  }

  public get lockedCells(): Set<string> {
    return this._lockedCells;
  }

  public get goldenRows(): Set<number> {
    return this._goldenRows;
  }

  public start(initialRows: number[], cols: number) {
    this._isActive = true;
    this._lockedCells.clear();
    this._goldenRows.clear();
    this._spinsLeft = 5;

    const possibleGoldenRows = [0, 1, 2, 3, 4];
    const goldenCount = Math.random() < 0.5 ? 1 : 2;
    for (let i = 0; i < goldenCount; i++) {
      const idx = Math.floor(Math.random() * possibleGoldenRows.length);
      this._goldenRows.add(possibleGoldenRows.splice(idx, 1)[0]);
    }

    for (const j of initialRows) {
      for (let i = 0; i < cols; i++) {
        this._lockedCells.add(`${i},${j}`);
      }
    }
  }

  public nextSpin() {
    if (this._spinsLeft > 0) {
      this._spinsLeft--;
    }
  }

  public update(grid: string[][], cols: number, rows: number): { newSymbols: boolean, fullRows: number[] } {
    let newSymbols = false;
    const fullRows: number[] = [];

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if (!this._lockedCells.has(`${i},${j}`) && grid[i][j] === 'Bank') {
          this._lockedCells.add(`${i},${j}`);
          newSymbols = true;
        }
      }
    }

    for (let j = 0; j < rows; j++) {
      if (SlotLogicManager.isRowFull(j, cols, this._lockedCells)) {
        fullRows.push(j);
      }
    }

    return { newSymbols, fullRows };
  }

  public getFullRowsCount(cols: number, rows: number): number {
    return SlotLogicManager.getFullRowsCount(cols, rows, this._lockedCells);
  }

  public getTotalMultiplier(cols: number, rows: number): number {
    let total = 0;
    for (let j = 0; j < rows; j++) {
      let isFull = true;
      for (let i = 0; i < cols; i++) {
        if (!this._lockedCells.has(`${i},${j}`)) {
          isFull = false;
          break;
        }
      }
      if (isFull) {
        total += this._goldenRows.has(j) ? 2 : 1;
      }
    }
    return total;
  }

  public finish() {
    this._isActive = false;
    this._lockedCells.clear();
  }
}
