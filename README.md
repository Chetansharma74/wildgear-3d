# WildGear — 3D Outdoor Gear Store 🏕️

A premium, immersive 3D shopping experience for trending outdoor gear and camping products. Explore a virtual campsite and discover products interactively.

## ✨ Features

- **Immersive 3D Environment** — Low-poly forest scene with tent, campfire, mountains, stars, and natural lighting built with Three.js
- **Interactive Product Discovery** — Click on 3D objects (Tent, Backpack, Table) to browse product categories
- **Glassmorphism UI** — Modern frosted-glass product panels with smooth slide-in animations
- **Shopping Cart** — Full add/remove cart functionality with live total
- **Ambient Audio** — Procedurally generated campfire crackling sound
- **Scroll-Based Camera** — Smooth camera movement through the campsite as you scroll
- **Hover Effects** — Object glow rings, scale animations, and tooltip labels
- **Hero Intro** — Animated landing screen with staggered text reveal
- **Responsive Design** — Works on desktop and mobile

## 🛠️ Tech Stack

- **Three.js** (r128) — 3D rendering
- **Vanilla JS** — No frameworks, pure performance
- **CSS3** — Glassmorphism, animations, custom properties
- **Google Fonts** — Outfit typeface
- **Web Audio API** — Ambient fire sound

## 🚀 Getting Started

1. Clone the repo:
   ```bash
   git clone https://github.com/Chetansharma74/wildgear-3d.git
   ```
2. Serve locally:
   ```bash
   npx serve .
   ```
3. Open `http://localhost:3000` in your browser

## 📁 Project Structure

```
├── index.html     # Main HTML with all UI components
├── styles.css     # Complete design system & styles
├── data.js        # Product data catalog
├── scene.js       # 3D scene builder (terrain, objects, lighting)
├── app.js         # Main app logic (camera, interactions, cart)
├── images/        # Product images
│   ├── tent.png
│   ├── backpack.png
│   └── gadget.png
└── README.md
```

## 📸 Preview

Open the site and click **"Enter Campsite"** to explore the 3D scene. Click on glowing objects to view products.

## 📄 License

MIT
