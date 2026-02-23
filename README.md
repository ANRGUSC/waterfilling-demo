# Water-Filling Power Allocation Simulator

An interactive, educational web application for exploring the classic water-filling solution to optimal power allocation across parallel channels. Built for students studying wireless networks and information theory.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20Site-brightgreen.svg)](https://waterfilling.vercel.app)
[![License: PolyForm Noncommercial](https://img.shields.io/badge/License-PolyForm%20Noncommercial-blue.svg)](LICENSE.md)
[![Built with React](https://img.shields.io/badge/Built%20with-React-61DAFB.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)

**[Try the Live Demo →](https://waterfilling.vercel.app)**

## Overview

In multi-channel communication systems, the fundamental question is: how should you distribute a fixed power budget across channels with different qualities to maximize total throughput? The answer is the **water-filling algorithm** — a classic result from information theory derived via KKT (Karush-Kuhn-Tucker) conditions.

This simulator makes the water-filling concept intuitive through real-time visualization. Students can adjust channel parameters, total power, and immediately see how the optimal allocation changes.

### Key Features

- **Interactive Water-Filling Diagram**: Canvas visualization showing channel "floors" (noise-to-gain ratios) with colored "water" representing allocated power, and a dashed line at the water level 1/λ*
- **2–8 Configurable Channels**: Adjust each channel's n_i/g_i ratio individually
- **Total Power Control**: Slider from 0 to 20 — watch channels activate/deactivate as power increases
- **Preset Configurations**: Equal, Gradual, One Bad, and Random presets for quick exploration
- **Power vs Total Power Plot**: Piecewise-linear Recharts plot showing how each channel's allocation changes as total power sweeps from 0 to 20, with inflection points where channels activate
- **Channel Rate vs Power Plot**: Log curves showing the diminishing-returns relationship R_i = log_2(1 + P_i · g_i/n_i) for each channel
- **Statistics Panel**: Water level, total rate, active channel count, and per-channel rate breakdown
- **KaTeX Equations**: Collapsible panel showing the optimization problem, KKT solution, and water-level formula
- **Dark/Light Mode**: Toggle with localStorage persistence

## How It Works

### The Math

Given N parallel channels, each with gain g_i and noise power n_i, the per-channel capacity is:

```
R_i = log_2(1 + P_i · g_i / n_i)
```

The optimization problem is:

```
maximize   Σ R_i
subject to Σ P_i ≤ P_tot,  P_i ≥ 0
```

Applying the KKT conditions yields the **water-filling solution**:

```
P_i* = max(1/λ* - n_i/g_i, 0)
```

where 1/λ* (the "water level") is chosen so that the power constraint is met with equality. The ratio n_i/g_i acts as the "floor" for each channel — channels with high floors (poor quality) may receive no power at all.

### The Algorithm

1. Sort channels by n_i/g_i ascending (best channels first)
2. Assume all N channels are active
3. Compute water level: `1/λ* = (P_tot + Σ(n_i/g_i for active)) / num_active`
4. If water level is below the worst active channel's floor, remove it and repeat step 3
5. Allocate: `P_i* = max(water_level - n_i/g_i, 0)`

### Key Insights Students Can Discover

| Observation | How to See It |
|-------------|---------------|
| **Better channels get more power** | Compare power bars across channels with different n/g |
| **Bad channels get zero power** | Set one channel's n/g very high, observe it receives nothing |
| **All channels get equal power when identical** | Use the "Equal" preset |
| **Channels activate one by one as power increases** | Slowly increase P_tot from 0 and watch the sweep plot |
| **Diminishing returns per channel** | The Rate vs Power plot shows log curves flattening |
| **Water level is uniform across active channels** | The dashed line is flat — P_i* + floor_i = constant for all active i |

## Quick Start

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/ANRGUSC/waterfilling-demo.git
cd waterfilling-demo

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Project Structure

```
waterfilling/
├── src/
│   ├── components/
│   │   ├── WaterFillingDiagram.tsx   # Canvas: bars + water + level line
│   │   ├── PowerAllocationPlot.tsx   # Recharts: Pi* vs Ptot sweep
│   │   ├── RateVsPowerPlot.tsx       # Recharts: Ri vs Pi curves
│   │   ├── Controls.tsx              # Sliders, presets, channel config
│   │   ├── StatsPanel.tsx            # Water level, rates, active count
│   │   └── EquationsPanel.tsx        # Collapsible KaTeX equations
│   ├── hooks/
│   │   ├── useWaterFilling.ts        # State management + algorithm
│   │   └── useTheme.ts              # Dark/light mode toggle
│   ├── utils/
│   │   └── waterfilling.ts          # Core water-filling algorithm
│   ├── types/
│   │   ├── index.ts                 # TypeScript interfaces
│   │   └── react-katex.d.ts         # Module declaration
│   ├── App.tsx                      # Main layout
│   ├── main.tsx                     # Entry point
│   └── index.css                    # Tailwind + theme styles
├── LICENSE.md                       # PolyForm Noncommercial 1.0.0
└── README.md
```

## Technologies Used

- **React 19** with hooks for UI
- **TypeScript 5.9** for type safety
- **Vite 7** for fast development and building
- **Tailwind CSS 4** for styling
- **Recharts 3** for line charts
- **HTML Canvas** for the water-filling diagram
- **KaTeX** for LaTeX equation rendering

## License

This project is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE.md).

- **Non-commercial use**: Free for educational, research, and personal use
- **Commercial use**: Requires a separate commercial license

For commercial licensing inquiries, please contact the author.

## Author

**Bhaskar Krishnamachari**
University of Southern California
EE 597 - Wireless Networks

Developed with Claude Code, February 2026
