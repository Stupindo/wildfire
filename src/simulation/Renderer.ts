import { Forest, CellState } from './Forest';

// Emerald: #10b981 → RGB(16, 185, 129)
// Dark charcoal bg: #0f1923 → RGB(15, 25, 35)

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private imageData: ImageData | null = null;
  private frame: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Could not get 2D context');
    this.ctx = ctx;
  }

  resize(width: number, height: number) {
    this.canvas.width = width;
    this.canvas.height = height;
    this.imageData = this.ctx.createImageData(width, height);
  }

  draw(forest: Forest) {
    if (
      !this.imageData ||
      this.imageData.width !== forest.width ||
      this.imageData.height !== forest.height
    ) {
      this.resize(forest.width, forest.height);
    }

    const data = this.imageData!.data;
    const grid = forest.grid;
    const len = grid.length;
    this.frame++;

    for (let i = 0; i < len; i++) {
      const state = grid[i];
      const offset = i * 4;

      if (state === CellState.Empty) {
        // Dark charcoal — deep forest floor
        data[offset]     = 15;
        data[offset + 1] = 25;
        data[offset + 2] = 35;
        data[offset + 3] = 255;
      } else if (state === CellState.Tree) {
        // Emerald green with subtle variation by position
        const variation = (i * 7 + 13) % 30; // deterministic per-cell shade
        data[offset]     = 16 - (variation >> 3);
        data[offset + 1] = 185 - variation;
        data[offset + 2] = 129 - (variation >> 1);
        data[offset + 3] = 255;
      } else if (state === CellState.Burning) {
        // Glowing orange-red flicker — alternates between two hues per frame
        const flicker = (i + this.frame) & 1;
        if (flicker === 0) {
          // Bright orange core
          data[offset]     = 255;
          data[offset + 1] = 106;
          data[offset + 2] = 0;
        } else {
          // Deep red edge
          data[offset]     = 220;
          data[offset + 1] = 38;
          data[offset + 2] = 10;
        }
        data[offset + 3] = 255;
      }
    }

    this.ctx.putImageData(this.imageData!, 0, 0);
  }
}
