export const CellState = {
  Empty: 0,
  Tree: 1,
  Burning: 2,
} as const;

export type CellState = (typeof CellState)[keyof typeof CellState];

export class Forest {
  width: number;
  height: number;
  grid: Uint8Array;
  private nextGrid: Uint8Array;
  
  // Stats
  treeCount: number = 0;
  burnedCount: number = 0;
  totalGrown: number = 0;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.grid = new Uint8Array(width * height);
    this.nextGrid = new Uint8Array(width * height);
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.grid = new Uint8Array(width * height);
    this.nextGrid = new Uint8Array(width * height);
    this.treeCount = 0;
    this.burnedCount = 0;
    this.totalGrown = 0;
  }

  spawnTrees(count: number) {
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(Math.random() * this.grid.length);
      if (this.grid[idx] === CellState.Empty) {
        this.grid[idx] = CellState.Tree;
        this.treeCount++;
        this.totalGrown++;
      }
    }
  }

  strikeLightning() {
    const idx = Math.floor(Math.random() * this.grid.length);
    if (this.grid[idx] === CellState.Tree) {
      this.grid[idx] = CellState.Burning;
      this.treeCount--;
      this.burnedCount++;
    }
  }

  tick() {
    // Copy current state to next state as a baseline
    this.nextGrid.set(this.grid);

    const w = this.width;
    const h = this.height;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const state = this.grid[idx];

        if (state === CellState.Burning) {
          // 1. Burning cell turns empty (burns out)
          this.nextGrid[idx] = CellState.Empty;

          // 2. Spread to neighbors
          this.igniteNeighbor(x - 1, y);
          this.igniteNeighbor(x + 1, y);
          this.igniteNeighbor(x, y - 1);
          this.igniteNeighbor(x, y + 1);
          this.igniteNeighbor(x - 1, y - 1);
          this.igniteNeighbor(x + 1, y - 1);
          this.igniteNeighbor(x - 1, y + 1);
          this.igniteNeighbor(x + 1, y + 1);
        }
      }
    }

    // Swap buffers
    const temp = this.grid;
    this.grid = this.nextGrid;
    this.nextGrid = temp;
  }

  private igniteNeighbor(x: number, y: number) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      const idx = y * this.width + x;
      // We check the OLD grid state to see if it's a tree
      // But we update the NEW grid state to Burning
      if (this.grid[idx] === CellState.Tree) {
        // In this specific double-buffer logic:
        // We need to be careful not to double-count if multiple neighbors ignite the same tree.
        
        // Let's check if we already marked it as Burning in nextGrid (which starts as copy of grid)
        // If grid[idx] is Tree, and nextGrid[idx] is ALREADY Burning, it means another neighbor ignited it this tick.
        if (this.nextGrid[idx] !== CellState.Burning) {
             this.treeCount--;
             this.burnedCount++;
             this.nextGrid[idx] = CellState.Burning;
        }
      }
    }
  }
}
