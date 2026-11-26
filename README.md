# Tic-Tac-Toe Web Application

**Internship:** Prodigy Infotech  
**Task:** Web Development Internship – Task 3  
**GitHub Repository:** `PRODIGY_WD_03`

## Description

A modern, responsive Tic-Tac-Toe web application built with **HTML5, CSS3, and Vanilla JavaScript**. Designed with a dark navy interface and subtle blue/purple lighting accents, it supports both local **Player vs Player** matches and an unbeatable **Player vs Computer** mode powered by the Minimax algorithm.

## Features

- **Two Game Modes:**
  - **Player vs Player (PvP):** Local two-player mode on the same device with alternating turns.
  - **Player vs Computer (PvC):** Single-player mode where you play as `X` against an unbeatable `O` AI using depth-aware **Minimax**, complete with a natural thinking delay.
- **Full Win & Draw Detection:** Detects all 8 winning combinations (horizontal, vertical, and diagonal), highlights the 3 winning cells, and detects draws when all 9 cells are filled.
- **Persistent Round Scoreboard:** Automatically tracks `Player X`, `Player O / Computer`, and `Draws` across rounds without double-counting.
- **Dedicated Game Controls:**
  - **Restart Round:** Clears the board for a new round while keeping existing scores.
  - **New Game:** Resets both the board and the scoreboard for a fresh session.
  - **Reset Scores:** Clears all scoreboard counters to `0`.
- **Smooth Animations & Visual Feedback:** Animated SVG `X` and `O` marks, active player indicators, subtle hover previews, and winning cell highlights (respecting `prefers-reduced-motion`).
- **Built-in Sound Effects:** Dependency-free Web Audio API sound effects with a **Sound On / Muted** toggle button.
- **Accessible & Responsive:** Semantic HTML, ARIA live status updates, keyboard focus outlines, and fluid sizing across desktop, tablet, and mobile viewports.

## Technologies Used

- **HTML5** – Semantic structure and accessibility attributes
- **CSS3** – Cascade layers, custom properties, CSS Grid, Flexbox, SVG stroke animations, and responsive media queries
- **Vanilla JavaScript (ES6+)** – Game state management, Minimax AI algorithm, DOM updates, and Web Audio API sound synthesis

## Project Structure

```text
PRODIGY_WD_03/
├── index.html   # Semantic page layout, scoreboard, board grid, and controls
├── style.css    # Dark navy theme, blue/purple accents, animations, and responsive styles
├── script.js    # Game logic, Minimax AI, scoreboard tracking, and Web Audio effects
└── README.md    # Project documentation
```

## How to Run Locally

1. Clone or download the `PRODIGY_WD_03` project folder.
2. Open the folder in **Visual Studio Code**.
3. Install the **Live Server** extension by Ritwick Dey (if not already installed).
4. Right-click `index.html` in the Explorer and select **Open with Live Server** (or click **Go Live** in the bottom-right status bar).
5. The application will open in your default browser (e.g., `http://127.0.0.1:5500/`).

## Game Instructions

1. **Choose a Mode:** Select **Player vs Player** or **Player vs Computer** at the top.
2. **Make a Move:** Click or tap any empty cell on the 3×3 board to place your mark (`X` always goes first).
3. **Win or Draw:** Align three matching marks horizontally, vertically, or diagonally to win the round. If all nine squares fill with no winner, the round ends in a draw.
4. **Manage Rounds & Scores:**
   - Click **Restart Round** to play another round while keeping your current scores.
   - Click **New Game** to reset both the board and all scores.
   - Click **Reset Scores** to clear the scoreboard to `0`.
   - Use **Sound On / Muted** in the header to toggle sound effects.
