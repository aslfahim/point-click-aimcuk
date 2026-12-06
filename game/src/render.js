// The Inkwell Alibi — render, part 1: the painted office.
// One clear job: everything the eye sees — the rainy office, the suspect, the
// desk and its objects — drawn on canvas with gradients and shapes, no images.
// All art is original vector painting done here in code.

INK._dialogueOptions = []; // clickable question rows, rebuilt each frame
INK._inventorySlots = [];  // clickable inventory slots, rebuilt each frame

INK.roundRect = function (ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

INK.textWrap = function (ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
};

// The whole scene, in order: wall, window, shelf, desk, suspect, objects.
INK.drawScene = function (ctx, state, now) {
  const P = INK.PALETTE;
  // Wall and wainscot.
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 560);
  wallGrad.addColorStop(0, P.wall);
  wallGrad.addColorStop(1, P.wallDark);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, INK.W, 560);
  ctx.fillStyle = P.wainscot;
  ctx.fillRect(0, 500, INK.W, 60);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 500, INK.W, 4);
  // Framed portrait on the wall, centre-left above the desk.
  INK.drawPortrait(ctx, 420, 90, 150, 190);
  // Rainy window, left; bookshelf, right.
  INK.drawWindow(ctx, state, now);
  INK.drawShelf(ctx);
  // Desk: top surface, then the front with its drawer.
  const deskGrad = ctx.createLinearGradient(0, 520, 0, 748);
  deskGrad.addColorStop(0, P.deskTop);
  deskGrad.addColorStop(0.12, P.desk);
  deskGrad.addColorStop(1, P.floor);
  ctx.fillStyle = deskGrad;
  ctx.fillRect(0, 520, INK.W, 228);
  ctx.fillStyle = P.deskEdge;
  ctx.fillRect(0, 520, INK.W, 6);
  // The suspect sits behind the desk; the desk front overlaps his lower half.
  INK.drawSuspect(ctx, state, now);
  INK.drawDeskClock(ctx, state);
  INK.drawLetter(ctx, state);
  INK.drawInkwell(ctx, state);
  INK.drawDrawer(ctx, state);
  INK.drawLamp(ctx, state);
  // Hover glow: the hotspot under the mouse answers back at once.
  if (state.hover && state.phase === 'play' && !state.dialogue) {
    const hs = INK.HOTSPOTS.find(function (h) { return h.id === state.hover; });
    if (hs) {
      ctx.save();
      ctx.strokeStyle = 'rgba(216, 180, 90, 0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      INK.roundRect(ctx, hs.x - 6, hs.y - 6, hs.w + 12, hs.h + 12, 12);
      ctx.stroke();
      ctx.restore();
    }
  }
};

// The rainy window and the theatre marquee across the street.
INK.drawWindow = function (ctx, state, now) {
  const P = INK.PALETTE;
  const x = 64, y = 74, w = 236, h = 296;
  ctx.save();
  // Night sky through the glass.
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#0e1c2c');
  sky.addColorStop(1, '#27435e');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Rain, clipped to the glass; frozen at t=0 for staged screenshots.
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(127, 168, 201, 0.55)';
  ctx.lineWidth = 1.4;
  const t = state.shotFrozen ? 0 : now / 1000;
  for (const drop of state.rain) {
    const dx = ((drop.x + drop.drift * t) % INK.W + INK.W) % INK.W;
    const dy = (drop.y + drop.speed * t) % (INK.H + 40);
    if (dx < x || dx > x + w || dy < y || dy > y + h) continue;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx - 3, dy + drop.len);
    ctx.stroke();
  }
  ctx.restore();
  // Window frame and sill.
  ctx.strokeStyle = '#171008';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // The Grand Bijou marquee, glowing across the street. Drawn after the
  // frame so its board covers the window's divider bars.
  ctx.fillStyle = '#3d2c14';
  ctx.fillRect(x + 18, y + 196, w - 36, 62);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GRAND BIJOU', x + w / 2, y + 222);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#e8c87a';
  ctx.fillText('CURTAIN 8 O’CLOCK', x + w / 2, y + 244);
  ctx.fillStyle = '#241a13';
  ctx.fillRect(x - 12, y + h, w + 24, 14);
};

// A framed portrait: the detective agency's founder, watching the room.
INK.drawPortrait = function (ctx, x, y, w, h) {
  const P = INK.PALETTE;
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  ctx.fillStyle = '#20242e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.skin;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.38, 26, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3a44';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.32, 28, 12, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.moveTo(x + 18, y + h);
  ctx.lineTo(x + w / 2, y + h * 0.62);
  ctx.lineTo(x + w - 18, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.paper;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('E. MARLOWE, 1898', x + w / 2, y + h + 22);
};

// Bookshelf, right wall: rows of law books and case files.
INK.drawShelf = function (ctx) {
  const x = 1064, y = 84, w = 172, h = 330;
  ctx.fillStyle = '#2b1d12';
  ctx.fillRect(x, y, w, h);
  const colors = ['#6e1f1f', '#274435', '#2e3a5c', '#6b4a1f', '#4a2a3a', '#3a3a2e'];
  const rand = INK.rng(42);
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 14 + shelf * 104;
    let bx = x + 10;
    while (bx < x + w - 22) {
      const bw = 14 + rand() * 12;
      const bh = 78 + rand() * 10;
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.fillRect(bx, sy + 88 - bh, bw, bh);
      bx += bw + 2;
    }
    ctx.fillStyle = '#171008';
    ctx.fillRect(x + 4, sy + 88, w - 8, 8);
  }
};

// The suspect: Mr. Aldous Finch, nervous, in a dark suit and fedora, across
// the desk. He reads by silhouette — wide shoulders, hat brim, drumming hand.
// He sweats when the evidence is shown to him, and sweats more after the lie.
INK.drawSuspect = function (ctx, state, now) {
  const P = INK.PALETTE;
  const cx = 816, top = 168;
  const nervous = state.memory.letterShown || state.memory.contradiction || state.memory.inkAccused;
  // Shoulders and suit.
  ctx.fillStyle = P.suit;
  ctx.beginPath();
  ctx.moveTo(cx - 148, 560);
  ctx.quadraticCurveTo(cx - 150, 340, cx - 96, 316);
  ctx.lineTo(cx + 96, 316);
  ctx.quadraticCurveTo(cx + 150, 340, cx + 148, 560);
  ctx.closePath();
  ctx.fill();
  // Shirt and tie.
  ctx.fillStyle = P.shirt;
  ctx.beginPath();
  ctx.moveTo(cx - 34, 318);
  ctx.lineTo(cx + 34, 318);
  ctx.lineTo(cx, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.tie;
  ctx.beginPath();
  ctx.moveTo(cx - 10, 330);
  ctx.lineTo(cx + 10, 330);
  ctx.lineTo(cx + 14, 420);
  ctx.lineTo(cx, 448);
  ctx.lineTo(cx - 14, 420);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = P.skin;
  ctx.beginPath();
  ctx.ellipse(cx, 262, 52, 60, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.skinShadow;
  ctx.beginPath();
  ctx.ellipse(cx + 20, 292, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fedora: brim and crown.
  ctx.fillStyle = P.hat;
  ctx.beginPath();
  ctx.ellipse(cx, 214, 84, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 56, 214);
  ctx.quadraticCurveTo(cx - 52, 158, cx, 156);
  ctx.quadraticCurveTo(cx + 52, 158, cx + 56, 214);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2f28';
  ctx.fillRect(cx - 56, 204, 112, 8);
  // Eyes: shifty, looking to the side; brows angled when nervous.
  ctx.fillStyle = '#14100c';
  ctx.beginPath();
  ctx.ellipse(cx - 20, 258, 6, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 22, 258, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#14100c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 30, nervous ? 242 : 246);
  ctx.lineTo(cx - 10, 250);
  ctx.moveTo(cx + 30, nervous ? 242 : 246);
  ctx.lineTo(cx + 10, 250);
  ctx.stroke();
  // Moustache and tight mouth.
  ctx.fillStyle = P.hair;
  ctx.beginPath();
  ctx.ellipse(cx - 12, 292, 14, 5, -0.2, 0, Math.PI * 2);
  ctx.ellipse(cx + 12, 292, 14, 5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a28';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - 12, 310);
  ctx.lineTo(cx + 12, 310);
  ctx.stroke();
  // Sweat: one drop when nervous, two after the contradiction.
  if (nervous) {
    ctx.fillStyle = '#a8c8e0';
    ctx.beginPath();
    ctx.arc(cx + 46, 246, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 46, 240);
    ctx.lineTo(cx + 41, 250);
    ctx.lineTo(cx + 51, 250);
    ctx.closePath();
    ctx.fill();
  }
  if (state.memory.contradiction) {
    ctx.beginPath();
    ctx.arc(cx - 48, 252, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Name tag under the suspect, so the player always knows who he is.
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(20, 14, 10, 0.75)';
  const label = 'MR. ALDOUS FINCH — SUSPECT';
  const lw = ctx.measureText(label).width + 20;
  INK.roundRect(ctx, cx - lw / 2, 516, lw, 26, 6);
  ctx.fill();
  ctx.fillStyle = P.accent;
  ctx.fillText(label, cx, 534);
};

// The brass desk clock. Its hands show the hour the player wound it to.
INK.drawDeskClock = function (ctx, state) {
  const P = INK.PALETTE;
  const x = 148, y = 428, w = 132, h = 118;
  ctx.fillStyle = P.brassDark;
  INK.roundRect(ctx, x, y + 78, w, 40, 8);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 46, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.paper;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 46, 38, 0, Math.PI * 2);
  ctx.fill();
  // Hour hand points at the wound hour; minute hand rests at twelve.
  const cx = x + w / 2, cy = y + 46;
  const ang = ((state.clockHour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * 22, cy + Math.sin(ang) * 22);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 30);
  ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = P.accent;
  ctx.fillText(state.clockHour + ' O’CLOCK', cx, y + 112);
  // The hidden compartment, sprung open at the alibi hour.
  if (state.compartmentOpen && !state.keyTaken) {
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(x + w - 8, y + 8, 10, 0, Math.PI * 2);
    ctx.fill();
  }
};

// The torn letter, lying on the desk.
INK.drawLetter = function (ctx, state) {
  const P = INK.PALETTE;
  const x = 372, y = 540;
  ctx.save();
  ctx.translate(x + 79, y + 37);
  ctx.rotate(-0.06);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(-76, -30, 158, 74);
  ctx.fillStyle = P.paper;
  ctx.beginPath();
  ctx.moveTo(-79, -37);
  ctx.lineTo(79, -37);
  ctx.lineTo(70, 0);
  ctx.lineTo(79, 37);
  ctx.lineTo(-79, 37);
  ctx.lineTo(-70, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-64, -20); ctx.lineTo(50, -20);
  ctx.moveTo(-64, -4); ctx.lineTo(64, -4);
  ctx.moveTo(-64, 12); ctx.lineTo(30, 12);
  ctx.stroke();
  // A dark ink stain on the letter's edge — the match to the inkwell.
  ctx.fillStyle = '#1c1a22';
  ctx.beginPath();
  ctx.ellipse(58, 24, 12, 6, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (state.letterRead) {
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = P.textDim;
    ctx.fillText('“meet me at nine…”', x + 79, y + 92);
  }
};

// The brass inkwell, with its ring of spilled ink.
INK.drawInkwell = function (ctx, state) {
  const P = INK.PALETTE;
  const x = 556, y = 538;
  ctx.fillStyle = 'rgba(28, 26, 34, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x + 42, y + 52, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.ellipse(x + 42, y + 44, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.ellipse(x + 42, y + 38, 30, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0e1420';
  ctx.beginPath();
  ctx.ellipse(x + 42, y + 38, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 34, y + 35, 6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // The quill, resting in the ink.
  ctx.strokeStyle = P.paperDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 52, y + 40);
  ctx.quadraticCurveTo(x + 78, y + 8, x + 88, y - 18);
  ctx.stroke();
};

// The desk drawer: locked, then open with the ticket stub inside.
INK.drawDrawer = function (ctx, state) {
  const P = INK.PALETTE;
  const x = 992, y = 556, w = 208, h = 116;
  ctx.fillStyle = '#3a2413';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  if (!state.drawerOpen) {
    ctx.fillStyle = P.desk;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#171008';
    ctx.fillRect(x + w / 2 - 2, y + h / 2 - 2, 4, 8);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = P.textDim;
    ctx.fillText(state.keyTaken ? 'UNLOCKED — CLICK TO OPEN' : 'LOCKED DRAWER', x + w / 2, y + h + 18);
  } else {
    ctx.fillStyle = '#241608';
    ctx.fillRect(x, y, w, h);
    if (!state.stubTaken) {
      ctx.fillStyle = P.paper;
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(0.08);
      ctx.fillRect(-52, -18, 104, 36);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-42, -8); ctx.lineTo(42, -8);
      ctx.moveTo(-42, 4); ctx.lineTo(20, 4);
      ctx.stroke();
      ctx.fillStyle = '#6e1f1f';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('8:15', 0, 14);
      ctx.restore();
    }
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = P.accent;
    ctx.fillText(state.stubTaken ? 'DRAWER — EMPTY' : 'A TICKET STUB!', x + w / 2, y + h + 18);
  }
};

// The banker's lamp on the desk's right end, and its pool of light.
INK.drawLamp = function (ctx, state) {
  const P = INK.PALETTE;
  const x = 1150, y = 380;
  const glow = ctx.createRadialGradient(x, y + 120, 20, x, y + 120, 260);
  glow.addColorStop(0, P.lampGlow);
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 260, y - 140, 520, 420);
  ctx.fillStyle = '#1c1a16';
  ctx.fillRect(x - 4, y + 60, 8, 110);
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.ellipse(x, y + 172, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e5c3a';
  ctx.beginPath();
  ctx.moveTo(x - 58, y + 60);
  ctx.quadraticCurveTo(x, y + 18, x + 58, y + 60);
  ctx.lineTo(x + 58, y + 74);
  ctx.lineTo(x - 58, y + 74);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.lampLight;
  ctx.beginPath();
  ctx.ellipse(x, y + 74, 52, 8, 0, 0, Math.PI * 2);
  ctx.fill();
};

// Hotspot name tags, drawn under each hotspot in staged shots so the cover
// reads at a glance; in live play they appear only for the hovered hotspot.
INK.drawHotspotLabels = function (ctx, state) {
  const P = INK.PALETTE;
  const showAll = !!state.shotLabels;
  for (const hs of INK.HOTSPOTS) {
    if (!showAll && state.hover !== hs.id) continue;
    if (state.dialogue && !showAll) continue;
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(hs.label).width + 18;
    const x = INK.clamp(hs.x + hs.w / 2 - w / 2, 8, INK.W - w - 8);
    // In staged shots the labels sit above the hotspot, clear of the
    // dialogue box; in live play they sit below it, for the hovered one.
    const y = showAll ? hs.y - 30 : hs.y + hs.h + 8;
    ctx.fillStyle = 'rgba(20, 14, 10, 0.85)';
    INK.roundRect(ctx, x, y, w, 22, 6);
    ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 1;
    INK.roundRect(ctx, x, y, w, 22, 6);
    ctx.stroke();
    ctx.fillStyle = P.text;
    ctx.textAlign = 'center';
    ctx.fillText(hs.label, x + w / 2, y + 16);
  }
};

// The dialogue box: speaker, wrapped text, and the three questions as rows.
INK.drawDialogue = function (ctx, state) {
  const P = INK.PALETTE;
  const d = state.dialogue;
  if (!d) return;
  // With questions to answer, the box rises so the option buttons clear the
  // inventory strip at the bottom of the screen. The box height follows the
  // text, so a short line does not leave a hollow box.
  const box = {
    x: INK.DIALOGUE_BOX.x,
    y: d.options ? 556 : INK.DIALOGUE_BOX.y,
    w: INK.DIALOGUE_BOX.w,
    h: INK.DIALOGUE_BOX.h,
  };
  ctx.font = '17px Georgia, serif';
  const lines = INK.textWrap(ctx, d.text, box.w - 44);
  box.h = Math.max(92, 56 + (Math.min(lines.length, 3) - 1) * 22 + 18);
  ctx.fillStyle = 'rgba(10, 8, 6, 0.55)';
  ctx.fillRect(0, 0, INK.W, INK.H);
  ctx.fillStyle = P.dialogue;
  INK.roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.strokeStyle = P.dialogueEdge;
  ctx.lineWidth = 2;
  INK.roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = P.accent;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(d.speaker.toUpperCase(), box.x + 22, box.y + 28);
  ctx.fillStyle = P.text;
  ctx.font = '17px Georgia, serif';
  lines.slice(0, 3).forEach(function (line, i) {
    ctx.fillText(line, box.x + 22, box.y + 56 + i * 22);
  });
  // Question rows as a row of buttons beneath the dialogue box.
  INK._dialogueOptions = [];
  if (d.options) {
    const btnH = 34;
    const gap = 10;
    const totalW = d.options.reduce(function (sum, opt) {
      ctx.font = '15px Georgia, serif';
      return sum + ctx.measureText(opt.label).width + 28 + gap;
    }, -gap);
    let bx = box.x + (box.w - totalW) / 2;
    const by = box.y + box.h + 10;
    d.options.forEach(function (opt) {
      ctx.font = '15px Georgia, serif';
      const bw = ctx.measureText(opt.label).width + 28;
      ctx.fillStyle = '#2b211b';
      INK.roundRect(ctx, bx, by, bw, btnH, 8);
      ctx.fill();
      ctx.strokeStyle = P.brass;
      ctx.lineWidth = 1.5;
      INK.roundRect(ctx, bx, by, bw, btnH, 8);
      ctx.stroke();
      ctx.fillStyle = P.text;
      ctx.textAlign = 'center';
      ctx.fillText(opt.label, bx + bw / 2, by + 22);
      INK._dialogueOptions.push({ id: opt.id, x: bx, y: by, w: bw, h: btnH });
      bx += bw + gap;
    });
  } else {
    ctx.fillStyle = P.textDim;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', box.x + box.w - 22, box.y + box.h - 12);
  }
};

// The inventory strip: the detective's pockets, always on screen.
INK.drawInventory = function (ctx, state) {
  const P = INK.PALETTE;
  const inv = INK.INVENTORY;
  ctx.fillStyle = P.inventory;
  ctx.fillRect(inv.x, inv.y, inv.w, inv.h);
  ctx.fillStyle = P.inventoryEdge;
  ctx.fillRect(inv.x, inv.y, inv.w, 2);
  ctx.fillStyle = P.textDim;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKETS', 24, inv.y + 32);
  INK._inventorySlots = [];
  state.inventory.forEach(function (item, i) {
    const sx = 120 + i * (inv.slot + inv.gap);
    const sy = inv.y + 6;
    const selected = state.selected === item.id;
    ctx.fillStyle = selected ? '#4a3418' : '#241c14';
    INK.roundRect(ctx, sx, sy, inv.slot, 40, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? P.accent : P.inventoryEdge;
    ctx.lineWidth = selected ? 2 : 1;
    INK.roundRect(ctx, sx, sy, inv.slot, 40, 6);
    ctx.stroke();
    INK.drawItemIcon(ctx, item.icon, sx + 8, sy + 8, 24);
    ctx.fillStyle = P.text;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.name, sx + 38, sy + 25);
    INK._inventorySlots.push({ id: item.id, x: sx, y: sy, w: inv.slot, h: 40 });
  });
  // Objective reminder on the right of the strip.
  ctx.fillStyle = P.textDim;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(INK.objectiveText(state), INK.W - 24, inv.y + 32);
};

INK.objectiveText = function (state) {
  if (state.phase === 'ending') return 'Case closed.';
  if (state.memory.contradiction) return 'He confessed. The case is closed.';
  if (state.stubTaken) return 'Show the ticket stub to Mr. Finch.';
  if (state.drawerOpen) return 'Take the ticket stub from the drawer.';
  if (state.keyTaken) return 'The brass key fits the desk drawer.';
  if (state.compartmentOpen) return 'A key! It came from the clock.';
  if (state.memory.alibiAsked) return 'He swore “nine”. Wind the clock to nine.';
  if (state.inkMatched) return 'The letter was written here. Question him.';
  if (state.letterRead) return 'Examine the inkwell — compare the ink.';
  return 'Read the torn letter on the desk.';
};

// Tiny item icons, drawn in code.
INK.drawItemIcon = function (ctx, icon, x, y, s) {
  const P = INK.PALETTE;
  if (icon === 'letter') {
    ctx.fillStyle = P.paper;
    ctx.fillRect(x, y + 2, s * 0.8, s * 0.8);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 8); ctx.lineTo(x + s * 0.8 - 3, y + 8);
    ctx.moveTo(x + 3, y + 13); ctx.lineTo(x + s * 0.8 - 3, y + 13);
    ctx.stroke();
  } else if (icon === 'watch') {
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + s / 2, y + s / 2, s * 0.38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = P.text;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + s / 2, y + s / 2);
    ctx.lineTo(x + s / 2, y + 4);
    ctx.moveTo(x + s / 2, y + s / 2);
    ctx.lineTo(x + s * 0.7, y + s / 2 + 4);
    ctx.stroke();
  } else if (icon === 'key') {
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x + 6, y + s / 2, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 11, y + s / 2);
    ctx.lineTo(x + s - 2, y + s / 2);
    ctx.moveTo(x + s - 6, y + s / 2);
    ctx.lineTo(x + s - 6, y + s / 2 + 6);
    ctx.stroke();
  } else if (icon === 'stub') {
    ctx.fillStyle = P.paper;
    ctx.fillRect(x, y + 4, s * 0.9, s * 0.6);
    ctx.fillStyle = '#6e1f1f';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('8:15', x + s * 0.45, y + s * 0.55);
  }
};

// Title screen and ending screen overlays.
INK.drawTitle = function (ctx, state) {
  const P = INK.PALETTE;
  ctx.fillStyle = 'rgba(12, 9, 7, 0.72)';
  ctx.fillRect(0, 0, INK.W, INK.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = P.accent;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('THE INKWELL ALIBI', INK.W / 2, 300);
  ctx.fillStyle = P.text;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('A 1920s detective point-and-click', INK.W / 2, 348);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = P.textDim;
  ctx.fillText('A nervous suspect. A torn letter. A clock stopped at seven.', INK.W / 2, 396);
  ctx.fillText('Click the scene to question, examine, and catch him in the lie.', INK.W / 2, 424);
  ctx.fillStyle = P.brass;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— CLICK TO BEGIN —', INK.W / 2, 500);
};

INK.drawEnding = function (ctx, state) {
  const P = INK.PALETTE;
  ctx.fillStyle = 'rgba(12, 9, 7, 0.78)';
  ctx.fillRect(0, 0, INK.W, INK.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = P.accent;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('CASE CLOSED', INK.W / 2, 250);
  ctx.fillStyle = P.text;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Mr. Finch confessed. The alibi was a lie.', INK.W / 2, 300);
  ctx.font = '18px Georgia, serif';
  state.endingLines.forEach(function (line, i) {
    ctx.fillStyle = i === 0 ? P.text : P.textDim;
    ctx.fillText(line, INK.W / 2, 360 + i * 32);
  });
  ctx.fillStyle = P.brass;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('— THE INKWELL ALIBI · CLICK TO PLAY AGAIN —', INK.W / 2, 560);
};

// The frame: scene, labels, dialogue, inventory, narration, overlays.
INK.draw = function (ctx, state, now) {
  const P = INK.PALETTE;
  ctx.clearRect(0, 0, INK.W, INK.H);
  INK.drawScene(ctx, state, now);
  INK.drawHotspotLabels(ctx, state);
  if (state.phase === 'play') INK.drawDialogue(ctx, state);
  INK.drawInventory(ctx, state);
  // Narration line, just above the inventory strip.
  if (state.narration && now < state.narrationUntil) {
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20, 14, 10, 0.8)';
    const w = ctx.measureText(state.narration).width + 24;
    INK.roundRect(ctx, INK.W / 2 - w / 2, 706, w, 30, 8);
    ctx.fill();
    ctx.fillStyle = P.text;
    ctx.fillText(state.narration, INK.W / 2, 726);
  }
  if (state.phase === 'title') INK.drawTitle(ctx, state);
  if (state.phase === 'ending') INK.drawEnding(ctx, state);
};
