
export interface WinResult {
  symbol?: string;
  special?: string;
  row: number;
}

export interface SpinConfig {
  cols: number;
  rows: number;
  symbolSets: string[][];
  currentSetIndex: number;
  winProbability: number;
  forcedWinLines: number;
  winningChancePerRow: number;
  isLuckyMultiplierHighRate: boolean;
  isLuckyMode: boolean;
  lockedCells: Set<string>;
  isLettersFeatureActive: boolean;
  isAutoSpinning: boolean;
  isBankTheme: boolean;
}

export class SlotLogicManager {

  public static generateNextGrid(config: SpinConfig): string[][] {
    const {
      cols,
      rows,
      symbolSets,
      currentSetIndex,
      winProbability,
      forcedWinLines,
      winningChancePerRow,
      isLuckyMultiplierHighRate,
      isLuckyMode,
      lockedCells,
      isLettersFeatureActive,
      isAutoSpinning,
      isBankTheme
    } = config;

    const nextGrid: string[][] = [];
    const symbols = symbolSets[currentSetIndex];

    const activeWinProb = isLuckyMultiplierHighRate ? 1.0 : winProbability;
    const activeForcedLines = (isLuckyMultiplierHighRate && isBankTheme) ? 2 : forcedWinLines;

    const shouldForceSequence = !isAutoSpinning && (isLettersFeatureActive || Math.random() < 0.01);
    const sequenceRow = isLettersFeatureActive ? 2 : Math.floor(Math.random() * rows);
    const letterSequence = ['letter_J', 'letter_a', 'letter_k', 'letter_q', 'letter_10'];

    if (!isLuckyMode) {
      const winningRows: Set<number> = new Set();
      if (Math.random() < activeWinProb) {
        while (winningRows.size < activeForcedLines && winningRows.size < rows) {
          winningRows.add(Math.floor(Math.random() * rows));
        }
      }

      const symbolToForce = (isLuckyMultiplierHighRate && isBankTheme) ? 'Bank' : this.getRandomSymbol(symbols);

      for (let i = 0; i < cols; i++) {
        nextGrid[i] = [];
        for (let j = 0; j < rows; j++) {
          if (shouldForceSequence && j === sequenceRow && i < letterSequence.length) {
            nextGrid[i][j] = letterSequence[i];
            continue;
          }

          if (winningRows.has(j)) nextGrid[i][j] = symbolToForce;
          else nextGrid[i][j] = this.getRandomSymbol(symbols);
        }
      }
    } else {
      for (let i = 0; i < cols; i++) {
        nextGrid[i] = [];
        for (let j = 0; j < rows; j++) {
          if (shouldForceSequence && j === sequenceRow && i < letterSequence.length && !lockedCells.has(`${i},${j}`)) {
            nextGrid[i][j] = letterSequence[i];
            continue;
          }

          if (lockedCells.has(`${i},${j}`)) {
            nextGrid[i][j] = 'Bank';
          } else {
            if (Math.random() < winningChancePerRow) nextGrid[i][j] = 'Bank';
            else nextGrid[i][j] = this.getRandomSymbol(symbols);
          }
        }
      }
    }
    return nextGrid;
  }

  public static checkWins(grid: string[][], cols: number, rows: number): WinResult[] {
    const wins: WinResult[] = [];
    const letterSequence = ['letter_J', 'letter_a', 'letter_k', 'letter_q', 'letter_10'];
    let hasJAKQ10 = false;

    for (let j = 0; j < rows; j++) {
      let isJAKQ10 = true;
      for (let i = 0; i < letterSequence.length; i++) {
        if (grid[i][j] !== letterSequence[i]) {
          isJAKQ10 = false;
          break;
        }
      }

      if (isJAKQ10) {
        wins.push({ special: 'JAKQ10', row: j });
        hasJAKQ10 = true;
        continue;
      }

      const firstSymbol = grid[0][j];

      if (firstSymbol.startsWith('letter_')) continue;

      let isLineWin = true;

      for (let i = 1; i < cols; i++) {
        if (grid[i][j] !== firstSymbol) {
          isLineWin = false;
          break;
        }
      }

      if (isLineWin) wins.push({ symbol: firstSymbol, row: j });

    }

    if (hasJAKQ10) return wins.filter(w => w.special === 'JAKQ10');

    return wins;
  }

  public static getFullRowsCount(cols: number, rows: number, lockedCells: Set<string>): number {
    let count = 0;
    for (let j = 0; j < rows; j++) {
      let isFull = true;
      for (let i = 0; i < cols; i++) {
        if (!lockedCells.has(`${i},${j}`)) {
          isFull = false;
          break;
        }
      }
      if (isFull) count++;
    }
    return count;
  }

  public static getRandomSymbol(symbols: string[]): string {
    const letters = symbols.filter(s => s.startsWith('letter_'));
    const normalSymbols = symbols.filter(s => !s.startsWith('letter_'));

    if (letters.length > 0 && Math.random() < 0.02) return letters[Math.floor(Math.random() * letters.length)];

    return normalSymbols[Math.floor(Math.random() * normalSymbols.length)];
  }

  public static isRowFull(rowIndex: number, cols: number, lockedCells: Set<string>): boolean {
    for (let i = 0; i < cols; i++) {
      if (!lockedCells.has(`${i},${rowIndex}`)) return false;
    }

    return true;
  }
}
