// The Inkwell Alibi — boot.
// One clear job: wire the canvas, the state and the loop together, then get
// out of the way. The game runs at the canvas's own 1280x800 and scales to
// the window; the loop redraws every frame so rain falls and hover answers.

(function () {
  const params = INK.parseShot();
  const state = INK.newState(params.seed);
  INK.seedRain(state);
  // Exposed for playtesting (automation may read the state, never writes it).
  window.__inkwell = state;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const scale = Math.min(window.innerWidth / INK.W, window.innerHeight / INK.H);
    canvas.style.width = Math.floor(INK.W * scale) + 'px';
    canvas.style.height = Math.floor(INK.H * scale) + 'px';
  }
  window.addEventListener('resize', fitCanvas);
  fitCanvas();

  // A staged shot renders once, frozen, for the screenshot; live play loops.
  if (params.shot) {
    INK.stageShot(state, params.shot);
    INK.draw(ctx, state, 0);
    document.title = 'The Inkwell Alibi — ' + params.shot;
    return;
  }

  let last = 0;
  function frame(now) {
    if (now - last >= 1000 / 30) {
      INK.draw(ctx, state, now);
      last = now;
    }
    requestAnimationFrame(frame);
  }

  INK.attachInput(canvas, state, function () {
    INK.draw(ctx, state, performance.now());
  });
  requestAnimationFrame(frame);
})();
