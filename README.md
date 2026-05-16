# 3D Collect-and-Avoid Platformer

An endless runner game built with Three.js where players jump between platforms, collect gold, and avoid obstacles.

## Features

- **Endless Procedural Generation**: Platforms are dynamically generated ahead of the player with randomized properties
- **Infinite Replayability**: No two playthroughs are identical
- **Core Mechanics**: 
  - Jump and land on platforms
  - Collect gold/yellow spheres for points
  - Avoid red box obstacles
  - Game over on obstacle collision or falling too far
- **Camera System**: Smoothly follows player progression
- **Performance Optimized**: Automatic cleanup of distant platforms

## Controls

- **Movement**: Arrow Keys or WASD
- **Jump**: Space Bar
- **Restart**: Click "Play Again" button after game over

## How to Run

To avoid browser security warnings with file:// URLs:

1. Open terminal in the game directory
2. Run: `python -m http.server` (or any local web server)
3. Visit: `http://localhost:8000` in your browser
4. Enjoy endless platform-hopping fun!

## Game Design

- Platforms generate with randomized width (2-4), depth (2-4), height (0.1-0.3), and gap size (2-5)
- Collectibles spawn on any active platform with padding from edges
- Obstacles can spawn from left or right and move toward center
- Camera follows player with offset: (0, +3, +10) units
- Systems automatically clean up when platforms are removed

## Development

Built with:
- Three.js for 3D rendering
- Custom physics for jumping and collision detection
- Modular JavaScript architecture

Enjoy the endless adventure!