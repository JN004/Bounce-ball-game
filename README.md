# 🏀 Bounce - Classic Nokia Game

A faithful recreation of the classic Nokia Bounce game built with HTML5 Canvas and JavaScript.

## 🎮 How to Play

1. **Objective**: Guide the bouncing ball through each level by collecting all the golden rings and reaching the goal flag.

2. **Controls**:
   - **Arrow Keys OR WASD**: Move the ball and control direction
   - **Left Arrow/A**: Apply horizontal force to the left
   - **Right Arrow/D**: Apply horizontal force to the right
   - **Up Arrow/W**: Jump (when on ground) or slight upward control (in air)
   - **Down Arrow/S**: Fast fall when in air

3. **Game Elements**:
   - **Blue Ball**: Your character - bounces and rolls with realistic physics
   - **Gray Platforms**: Safe surfaces to bounce on
   - **Red Spikes**: Dangerous obstacles that cost you a life
   - **Golden Rings**: Collect all rings in a level to activate the goal
   - **Flag**: The level exit (only active when all rings are collected)

4. **Game Rules**:
   - You start with 3 lives
   - Touching spikes or falling off the screen costs a life
   - Collect all rings in a level to make the goal flag green
   - Touch the green goal flag to advance to the next level
   - Complete all levels to win!

## 🚀 Getting Started

1. Open `index.html` in any modern web browser
2. Use the arrow keys or WASD to control the ball
3. Have fun bouncing through the levels!

## 🎯 Features

- **Realistic Physics**: Gravity, friction, and bounce mechanics
- **Multiple Levels**: Two challenging levels with increasing difficulty
- **Lives System**: Three lives to complete all levels
- **Pause/Resume**: Click the pause button or lose window focus to pause
- **Responsive Design**: Clean, Nokia-inspired visual design
- **Collision Detection**: Precise collision detection for platforms, spikes, and collectibles

## 🎨 Game Design

The game features a retro Nokia-inspired design with:
- Dark background reminiscent of old mobile screens
- Simple geometric shapes and clean lines
- Smooth animations and particle effects
- Classic color scheme with blue ball and golden rings

## 🔧 Technical Details

- Built with vanilla JavaScript (no external dependencies)
- HTML5 Canvas for rendering
- 60 FPS game loop using `requestAnimationFrame`
- Object-oriented game architecture
- Modular level design system

Enjoy playing this nostalgic recreation of the classic Bounce game!
