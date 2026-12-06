// The Inkwell Alibi — input.
// One clear job: turn mouse and keyboard into game actions. Hover changes the
// cursor over anything usable; clicks answer at once; the keyboard mirrors
// the mouse for the dialogue (1/2/3 ask, Esc closes).

INK.attachInput = function (canvas, state, onFrame) {
  // Canvas position -> game coordinates (the canvas is scaled to fit).
  function toGame(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (INK.W / rect.width),
      y: (ev.clientY - rect.top) * (INK.H / rect.height),
    };
  }

  function hotspotAt(p) {
    if (state.phase !== 'play' || state.dialogue) return null;
    for (let i = INK.HOTSPOTS.length - 1; i >= 0; i--) {
      if (INK.pointIn(p.x, p.y, INK.HOTSPOTS[i])) return INK.HOTSPOTS[i].id;
    }
    return null;
  }

  canvas.addEventListener('mousemove', function (ev) {
    const p = toGame(ev);
    const id = hotspotAt(p);
    state.hover = id;
    let cursor = 'default';
    if (id) cursor = 'pointer';
    if (state.dialogue) {
      for (const opt of INK._dialogueOptions) {
        if (INK.pointIn(p.x, p.y, opt)) cursor = 'pointer';
      }
    }
    for (const slot of INK._inventorySlots) {
      if (INK.pointIn(p.x, p.y, slot)) cursor = 'pointer';
    }
    canvas.style.cursor = cursor;
  });

  canvas.addEventListener('click', function (ev) {
    INK.ensureAudio();
    const p = toGame(ev);
    const now = performance.now();
    // Title and ending screens: any click moves on.
    if (state.phase === 'title') {
      INK.sfx('click');
      state.phase = 'play';
      INK.say(state, INK.DIALOGUE.intro.speaker, INK.DIALOGUE.intro.text, null);
      onFrame();
      return;
    }
    if (state.phase === 'ending') {
      INK.sfx('click');
      const seed = state.seed;
      const fresh = INK.newState(seed + 1);
      INK.seedRain(fresh);
      fresh.phase = 'play';
      Object.assign(state, fresh);
      onFrame();
      return;
    }
    // Dialogue options first: the three questions.
    if (state.dialogue && state.dialogue.options) {
      for (const opt of INK._dialogueOptions) {
        if (INK.pointIn(p.x, p.y, opt)) {
          INK.askQuestion(state, opt.id);
          onFrame();
          return;
        }
      }
    }
    // A dialogue box without options closes on click.
    if (state.dialogue) {
      INK.sfx('click');
      INK.closeDialogue(state);
      onFrame();
      return;
    }
    // Inventory slots.
    for (const slot of INK._inventorySlots) {
      if (INK.pointIn(p.x, p.y, slot)) {
        INK.clickInventory(state, slot.id, now);
        onFrame();
        return;
      }
    }
    // Hotspots.
    const id = hotspotAt(p);
    if (id) {
      INK.clickHotspot(state, id, now);
      onFrame();
      return;
    }
    // Clicking empty scene space just clears a selection.
    if (state.selected) {
      state.selected = null;
      onFrame();
    }
  });

  window.addEventListener('keydown', function (ev) {
    if (state.phase !== 'play') return;
    const now = performance.now();
    if (ev.key === 'Escape' && state.dialogue) {
      INK.closeDialogue(state);
      onFrame();
      return;
    }
    if (state.dialogue && state.dialogue.options) {
      const idx = ['1', '2', '3'].indexOf(ev.key);
      if (idx >= 0 && idx < state.dialogue.options.length) {
        INK.askQuestion(state, state.dialogue.options[idx].id);
        onFrame();
      }
    }
    if (ev.key === 'i' || ev.key === 'I') {
      INK.narrate(state, 'Pockets: ' + state.inventory.map(function (it) { return it.name; }).join(', ') + '.', now);
      onFrame();
    }
  });
};
