# Wildfire Simulation

A web-based simulation of forest fires using cellular automata principles, built with **React**, **TypeScript**, and **Vite**.

![Wildfire Simulation](https://via.placeholder.com/800x400?text=Wildfire+Simulation+Preview)

## Features

- **Real-time Visualization**: Watch trees grow and fires spread on a customizable grid.
- **Configurable Parameters**:
  - **Grid Size**: Simulation width and height.
  - **Tree Spawning**: Rate of new tree growth.
  - **Lightning Strikes**: Frequency of fire ignition.
- **High Performance**: Uses HTML5 Canvas with `ImageData` manipulation to handle large grids (e.g., 500x500+) at smooth 60 FPS.
- **Live Statistics**:
  - Real-time tree count.
  - Burn rate monitoring (last 10 seconds).
  - Total historical stats (Total Grown, Total Burned).
  - Live graph visualization.

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1.  Clone the repository.
2.  Install dependencies:

    ```bash
    npm install
    ```

### Running the App

Start the development server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Architecture

The application separates the simulation logic from the React UI to ensure high performance.

### 1. `Forest` (Simulation Engine)

- **Location**: `src/simulation/Forest.ts`
- **Logic**: Manages the grid state using a 1D `Uint8Array` for memory efficiency.
- **Double Buffering**: Uses `grid` and `nextGrid` buffers to ensure atomic state updates during a tick (preventing cascading updates within a single frame).
- **Rules**:
  - **Growth**: Random trees appear on empty spots.
  - **Ignition**: Lightning hits random spots; if it hits a tree, it burns.
  - **Spread**: Fire spreads to all 8 neighbors (Moore neighborhood).
  - **Decay**: Burning trees turn empty in the next tick.

### 2. `Renderer` (Visualization)

- **Location**: `src/simulation/Renderer.ts`
- **Logic**: Maps the `Forest` grid directly to an HTML5 Canvas `ImageData` buffer.
- **Optimization**: Updates pixel data directly rather than drawing thousands of rectangle shapes, allowing for massive grid sizes without rendering overhead.

### 3. `App` (Game Loop)

- **Location**: `src/App.tsx`
- **Logic**: Uses `requestAnimationFrame` to drive the simulation loop.
  - **Tick**: Advances the forest simulation.
  - **Draw**: Triggers the renderer.
  - **Stats**: Collects and throttles data updates for the UI (Panel & Graph).

### 4. UI Components

- **`ControlPanel`**: React inputs for tweaking simulation parameters in real-time.
- **`StatsPanel`**: Displays current counter values.
- **`StatsGraph`**: SVG-based line chart for visualizing trends over time.
