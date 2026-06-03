/* ============================================================
   Pixel Art Desk Scene — Hero canvas animation
   Vanilla JS Canvas, no dependencies. ~340×240 virtual grid.
   ============================================================ */

class PixelScene {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.W  = 340;
    this.H  = 240;
    this.scale = 2;
    canvas.width  = this.W * this.scale;
    canvas.height = this.H * this.scale;
    this.ctx.imageSmoothingEnabled = false;

    this.frame = 0;
    this.parallax = { x: 0, y: 0 }; // mouse-driven

    // Animation state machine
    this.state = 'typing';   // typing | idle | sip | stretch | think
    this.stateTimer = 0;
    this.stateDuration = { typing: 140, idle: 60, sip: 40, stretch: 50, think: 55 };
    this.blinkTimer = 0;

    // Screen code scroll
    this.codeOffset = 0;

    // ---- Palette ----
    this.P = {
      wall:       '#2a2533',
      wallDark:   '#1f1b26',
      floor:      '#3d3647',
      floorLine:  '#4a4256',
      desk:       '#5c4a3a',
      deskTop:    '#6b5845',
      deskEdge:   '#4a3a2c',
      monitor:    '#2d2834',
      monitorBez: '#1e1b24',
      screen:     '#1a1720',
      screenGlow: '#a78bfa',
      screenText: '#c4b5fd',
      keyboard:   '#3d3538',
      keyLight:   '#4a3f43',
      lampBase:   '#3d3647',
      lampArm:    '#4a4256',
      lampGlow:   '#a78bfa',
      mug:        '#4a3f52',
      mugSteam:   '#c4b5fd',

      // Character
      skin:       '#e8c99b',
      skinShadow: '#c9a37a',
      hair:       '#2d2530',
      hoodie:     '#3d3647',
      hoodieLight:'#4e4558',
      pants:      '#2d2834',
      shoe:       '#1f1b26',
    };

    this._loop();
  }

  // ---- helpers ----
  px(x) { return Math.round(x * this.scale); }
  rect(x, y, w, h, color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(this.px(x), this.px(y), this.px(w), this.px(h));
  }
  setParallax(mx, my) {
    // Normalize to -1..1 based on viewport center
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    this.parallax.x = ((mx - cx) / cx) * 3;
    this.parallax.y = ((my - cy) / cy) * 2;
  }

  _loop() {
    this.ctx.clearRect(0, 0, this.c.width, this.c.height);
    this.ctx.save();
    // Subtle parallax shift
    this.ctx.translate(this.px(this.parallax.x), this.px(this.parallax.y));
    this._drawScene();
    this.ctx.restore();
    this.frame++;
    this._updateState();
    requestAnimationFrame(() => this._loop());
  }

  _updateState() {
    this.stateTimer++;
    this.codeOffset = (this.codeOffset + 0.3) % 60;
    if (this.stateTimer >= this.stateDuration[this.state]) {
      this.stateTimer = 0;
      // Transition
      const next = { typing:'idle', idle:'typing', sip:'typing', stretch:'idle', think:'typing' };
      // Occasionally sip, stretch or think
      if (this.state === 'typing' && Math.random() < 0.15) {
        const r = Math.random();
        this.state = r < 0.4 ? 'sip' : r < 0.7 ? 'stretch' : 'think';
      } else if (this.state === 'idle' && Math.random() < 0.2) {
        this.state = Math.random() < 0.5 ? 'sip' : 'think';
      } else {
        this.state = next[this.state] || 'typing';
      }
    }
    // Blink
    this.blinkTimer = (this.blinkTimer + 1) % 90;
  }

  // ============================================================
  // Scene composition
  // ============================================================
  _drawScene() {
    this._drawRoom();
    this._drawDesk();
    this._drawMonitor();
    this._drawScreen();
    this._drawKeyboard();
    this._drawLamp();
    this._drawMug();
    this._drawCharacter();
  }

  // ---- Room ----
  _drawRoom() {
    // Wall
    this.rect(0, 0, 340, 150, this.P.wall);
    // Wall texture lines
    for (let y = 30; y < 150; y += 40) {
      this.rect(0, y, 340, 1, this.P.wallDark);
    }
    // Floor
    this.rect(0, 150, 340, 90, this.P.floor);
    for (let x = 20; x < 340; x += 40) {
      this.rect(x, 150, 1, 90, this.P.floorLine);
      this.rect(x + 20, 165, 1, 75, this.P.floorLine);
    }
    // Baseboard
    this.rect(0, 148, 340, 4, this.P.deskEdge);

    // Window (left wall)
    this.rect(22, 20, 55, 70, '#1a1720');
    this.rect(24, 22, 51, 66, '#0d0a14');
    // stars
    const stars = [[30,28],[40,35],[55,25],[48,50],[35,58],[60,45],[32,62],[50,70]];
    stars.forEach(([sx,sy]) => {
      const twinkle = Math.sin(this.frame * 0.04 + sx) * 0.5 + 0.5;
      const alpha = 0.3 + twinkle * 0.5;
      this.rect(sx, sy, 2, 2, `rgba(196,181,253,${alpha})`);
    });
    // Window frame
    this.rect(22, 20, 55, 2, '#2d2834');
    this.rect(22, 88, 55, 2, '#2d2834');
    this.rect(22, 20, 2, 70, '#2d2834');
    this.rect(49, 20, 1, 70, '#2d2834');
    this.rect(75, 20, 2, 70, '#2d2834');
  }

  // ---- Desk ----
  _drawDesk() {
    // Desk top
    this.rect(75, 130, 240, 6, this.P.deskTop);
    // Front face
    this.rect(75, 136, 240, 3, this.P.deskEdge);
    // Left leg
    this.rect(80, 139, 8, 26, this.P.desk);
    // Right leg
    this.rect(302, 139, 8, 26, this.P.desk);
    // Drawer area
    this.rect(140, 145, 60, 18, this.P.deskEdge);
    this.rect(143, 148, 54, 14, this.P.desk);
    this.rect(168, 153, 3, 3, '#7a6a55');
  }

  // ---- Monitor ----
  _drawMonitor() {
    // Stand
    this.rect(173, 122, 34, 8, this.P.monitorBez);
    this.rect(180, 116, 20, 6, this.P.monitorBez);
    // Bezels
    this.rect(148, 36, 84, 80, this.P.monitorBez);
    // Screen
    this.rect(152, 40, 76, 68, this.P.screen);
  }

  // ---- Screen content ----
  _drawScreen() {
    const sx = 152, sy = 40, sw = 76, sh = 68;
    // Screen glow (pulsing)
    const glowAlpha = 0.08 + Math.sin(this.frame * 0.03) * 0.04;
    this.rect(sx, sy, sw, sh, `rgba(167,139,250,${glowAlpha})`);

    // Code lines
    const lines = [
      'def agent_loop():', '  while True:', '    state = think()',
      '    action = act(state)', '    if done(action):',
      '      save_result(action)', 'class FishingManus:', '  def __init__(self):',
      '    self.tools = [', '      WebSearchTool,', '    ]',
      'class FishingManus:', '  def __init__(self):',
    ];
    const lineH = 7;
    const startY = sy + 6 - (this.codeOffset % lineH);
    for (let i = 0; i < 12; i++) {
      const y = startY + i * lineH;
      if (y > sy && y < sy + sh - 4) {
        const text = lines[i % lines.length];
        // Vary opacity — brighter lines near top, "active" line highlighted
        const isActive = Math.abs(y - (sy + sh/2)) < 5;
        const color = isActive ? this.P.screenText : 'rgba(148,139,166,0.6)';
        this._pixelText(sx + 4, y, text, color);
      }
    }
    // Blinking cursor
    if (this.blinkTimer < 45) {
      const cursorY = sy + sh - 10;
      this.rect(sx + 8, cursorY, 6, 1, this.P.screenGlow);
    }

    // Screen reflection lines
    this.rect(sx, sy + 10, sw, 1, 'rgba(255,255,255,0.03)');
    this.rect(sx, sy + 30, sw, 1, 'rgba(255,255,255,0.02)');
  }

  _pixelText(x, y, str, color) {
    // Super simple — draw dots to simulate small text
    const len = Math.min(str.length, 18);
    for (let i = 0; i < len; i++) {
      const ch = str[i];
      if (ch !== ' ') {
        this.rect(x + i * 4, y, 1, 1, color);
      }
      // Simulate wider chars
      if (/[mwWM]/.test(ch)) this.rect(x + i * 4 + 1, y + 1, 1, 1, color);
    }
  }

  // ---- Keyboard ----
  _drawKeyboard() {
    const kx = 155, ky = 122;
    // Keyboard body
    this.rect(kx, ky, 70, 8, this.P.keyboard);
    // Key rows
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 12; col++) {
        const lit = (row === 1 && col === 6) ? this.P.keyLight : this.P.keyboard;
        this.rect(kx + 3 + col * 5.5, ky + 2 + row * 2, 4, 1.5, lit);
      }
    }

    // Typing animation — flash random keys
    if (this.state === 'typing') {
      const flashKeys = [
        [kx + 3 + ((this.frame * 2) % 12) * 5.5, ky + 2],
        [kx + 3 + ((this.frame * 2 + 5) % 12) * 5.5, ky + 4],
        [kx + 3 + ((this.frame * 2 + 3) % 12) * 5.5, ky + 6],
      ];
      flashKeys.forEach(([fx, fy]) => {
        this.rect(fx, fy, 4, 1.5, this.P.screenGlow);
      });
    }
  }

  // ---- Lamp ----
  _drawLamp() {
    const lx = 100, ly = 60;
    const glowPulse = 0.06 + Math.sin(this.frame * 0.025) * 0.025;
    // Glow circle
    for (let r = 20; r > 0; r -= 4) {
      this.rect(lx - r, ly - r, r * 2, r * 2,
        `rgba(167,139,250,${glowPulse * (1 - r/24)})`);
    }
    // Shade
    this.rect(lx - 8, ly - 6, 16, 8, this.P.lampBase);
    this.rect(lx - 6, ly - 10, 12, 4, '#555061');
    // Arm
    this.rect(lx - 1, ly + 2, 2, 30, this.P.lampArm);
    // Base
    this.rect(lx - 6, ly + 32, 12, 3, this.P.lampBase);
  }

  // ---- Coffee Mug ----
  _drawMug() {
    const mx = 270, my = 118;
    // Mug body
    this.rect(mx, my, 10, 10, this.P.mug);
    // Handle
    this.rect(mx - 2, my + 2, 2, 4, this.P.mug);
    this.rect(mx + 10, my + 2, 2, 4, this.P.mug);

    // Steam (when idle/sip)
    if (this.state === 'sip' || (this.frame % 120 < 60)) {
      const steamShift = Math.sin(this.frame * 0.1) * 1;
      const steamAlpha = 0.2 + Math.sin(this.frame * 0.08) * 0.1;
      this.rect(mx + 3 + steamShift, my - 4, 2, 3, `rgba(196,181,253,${steamAlpha})`);
      this.rect(mx + 6 - steamShift, my - 7, 2, 3, `rgba(196,181,253,${steamAlpha * 0.7})`);
    }

    // Sip animation — mug lifts to character
    if (this.state === 'sip' && this.stateTimer > 8 && this.stateTimer < 28) {
      const liftY = -(this.stateTimer - 8) * 0.8;
      this.rect(248, 108 + liftY, 10, 10, this.P.mug);
      this.rect(246, 110 + liftY, 2, 4, this.P.mug);
    }
  }

  // ---- Character ----
  _drawCharacter() {
    const cx = 230; // base X
    const cy = 68;  // base Y

    let bob = 0;
    let armShift = 0;

    if (this.state === 'typing') {
      bob = Math.sin(this.frame * 0.15) * 0.8;
      armShift = Math.sin(this.frame * 0.3) * 1.5;
    } else if (this.state === 'idle') {
      bob = Math.sin(this.frame * 0.06) * 1;
    } else if (this.state === 'sip') {
      armShift = this.stateTimer < 25 ? -3 : 0;
    } else if (this.state === 'stretch') {
      bob = this.stateTimer < 25 ? -2 : 2;
      armShift = this.stateTimer < 25 ? -5 : 4;
    } else if (this.state === 'think') {
      bob = 0;
      armShift = -2;
    }

    const by = cy + Math.round(bob);

    // Pants / lower body
    this.rect(cx + 6, by + 34, 20, 16, this.P.pants);
    // Shoes
    this.rect(cx + 5, by + 50, 10, 4, this.P.shoe);
    this.rect(cx + 17, by + 50, 10, 4, this.P.shoe);

    // Hoodie body
    this.rect(cx + 4, by + 14, 24, 22, this.P.hoodie);
    // Hoodie highlight
    this.rect(cx + 6, by + 16, 3, 18, this.P.hoodieLight);

    // Arms
    if (this.state === 'sip' && this.stateTimer > 8 && this.stateTimer < 28) {
      // Right arm reaching for mug
      this.rect(cx - 6, by + 18, 14, 5, this.P.hoodie);
      this.rect(cx + 26, by + 20, 8, 5, this.P.hoodie);
    } else if (this.state === 'stretch') {
      // Arms up
      this.rect(cx - 2, by + 8, 6, 18, this.P.hoodie);
      this.rect(cx + 28, by + 8, 6, 18, this.P.hoodie);
    } else {
      // Normal — arms on desk
      const ax = Math.round(armShift);
      this.rect(cx + 2, by + 18 + ax, 8, 5, this.P.hoodie);
      this.rect(cx + 22, by + 18, 8, 5, this.P.hoodie);
    }

    // Hands
    this.rect(cx + 3, by + 23, 6, 4, this.P.skin);
    this.rect(cx + 23, by + 23, 6, 4, this.P.skin);

    // Head
    this.rect(cx + 7, by, 18, 16, this.P.skin);
    // Hair
    this.rect(cx + 5, by - 4, 22, 8, this.P.hair);
    this.rect(cx + 7, by - 6, 18, 4, this.P.hair);
    // Side hair
    this.rect(cx + 5, by, 3, 10, this.P.hair);
    this.rect(cx + 24, by, 3, 10, this.P.hair);

    // Face
    // Eyes
    if (this.blinkTimer < 4) {
      // Blink
      this.rect(cx + 12, by + 6, 3, 1, this.P.hair);
      this.rect(cx + 19, by + 6, 3, 1, this.P.hair);
    } else {
      this.rect(cx + 12, by + 6, 3, 3, this.P.hair);
      this.rect(cx + 19, by + 6, 3, 3, this.P.hair);
      // Eye highlights
      this.rect(cx + 13, by + 7, 1, 1, '#fff');
      this.rect(cx + 20, by + 7, 1, 1, '#fff');
    }
    // Mouth
    const mouthY = this.state === 'think' ? by + 12 : by + 11;
    this.rect(cx + 15, mouthY, 3, 1, '#c9a37a');
  }
}

// Export
if (typeof window !== 'undefined') window.PixelScene = PixelScene;
