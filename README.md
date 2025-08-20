# 🐍 Culebrita - Snake Game

A classic Snake game implemented in JavaScript with modern features and progressive levels.

## 🚀 Quick Start

### Run Locally
1. Clone the repository
```bash
git clone https://github.com/HaroldVelez13/culebrita.git
```

2. Navigate to the project directory
```bash
cd culebrita
```

3. Open `index.html` in your browser
```bash
open index.html
```

### 🎮 How to Play
#### Controls
- Arrow keys: Move the snake
  - ⬆️ Up arrow: Up
  - ⬇️ Down arrow: Down
  - ⬅️ Left arrow: Left
  - ➡️ Right arrow: Right
- Space: Pause/Resume the game
- 🔊: Toggle sound

#### Objective
- Eat apples to grow and score points
- Avoid crashing into:
  - Walls
  - Your own body
  - Obstacles

## ✨ Features
### 🎯 Scoring System
- Regular apples: 10 points
- Golden apples: 50 points (appear randomly!)

### 🏆 Levels
- Level 1 (0-199 points)
  - Basic center obstacles
  - Initial speed
- Level 2 (200-399 points)
  - 4 corner obstacles
  - Gradually increasing speed
- Level 3 (400+ points)
  - 6 random obstacles
  - Higher speed and challenge

### 🚀 Difficulty Progression
- Speed increases every 50 points
- Resets when reaching a new level (every 200 points)
- Four speed stages per level:
  - 0-49: Base speed
  - 50-99: 20% faster
  - 100-149: 40% faster
  - 150-199: 60% faster

### 🎵 Sound Effects
- Background music
- Apple eating sound
- Game over sound
- Volume control

## 🛠️ Technologies Used
- HTML5 Canvas for rendering
- Vanilla JavaScript for game logic
- CSS for styling
- HTML5 Audio for sound effects

## 🏗️ Project Structure
```
src/
  ├── game.js      # Main game logic
  ├── index.html   # Main page
  ├── styles.css   # Game styles
  └── audio/       # Sound files
      ├── background.mp3
      ├── eat.mp3
      └── gameover.mp3
```
