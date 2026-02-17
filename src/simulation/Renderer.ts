import { Forest, CellState } from './Forest';

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private imageData: ImageData | null = null;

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
    if (!this.imageData || this.imageData.width !== forest.width || this.imageData.height !== forest.height) {
      this.resize(forest.width, forest.height);
    }

    const data = this.imageData!.data;
    const grid = forest.grid;
    const len = grid.length;

    for (let i = 0; i < len; i++) {
        const state = grid[i];
        const offset = i * 4;
        
        // Pixel manipulation
        if (state === CellState.Empty) {
            data[offset] = 20;     // R
            data[offset + 1] = 20; // G
            data[offset + 2] = 20; // B
            data[offset + 3] = 255;// A
        } else if (state === CellState.Tree) {
            data[offset] = 34;
            data[offset + 1] = 139;
            data[offset + 2] = 34; // ForestGreen
            data[offset + 3] = 255;
        } else if (state === CellState.Burning) {
            data[offset] = 255;
            data[offset + 1] = 69;
            data[offset + 2] = 0;  // OrangeRed
            data[offset + 3] = 255;
        }
    }

    this.ctx.putImageData(this.imageData!, 0, 0);
  }
}
