// The Inkwell Alibi — staged shots.
// One clear job: render a deterministic scene for a screenshot. The URL
// params ?shot=start|play|solved|clue and ?seed=N stage the game the same
// way every time, so the screenshots are real renders of the game's own code.
//
//   start  — the title screen over the dimmed office.
//   play   — mid-game: the suspect talking, two objects in the pockets, every
//            hotspot labelled, the clue chain half-solved. This is the cover.
//   clue   — the torn letter examined up close, ink stain and all.
//   solved — the case closed: drawer open, stub in the pockets, confession.

INK.parseShot = function () {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get('shot') || '',
    seed: parseInt(params.get('seed') || '1', 10) || 1,
  };
};

// Stage a state for the requested shot. Returns the state to render.
INK.stageShot = function (state, shot) {
  state.shotFrozen = true; // freeze the rain: the same drops every render
  state.shotLabels = false;
  if (shot === 'start') {
    state.phase = 'title';
    return state;
  }
  if (shot === 'play') {
    state.phase = 'play';
    state.letterRead = true;
    state.inkMatched = true;
    INK.remember(state, 'alibiAsked');
    INK.remember(state, 'letterShown');
    state.clockHour = INK.ALIBI_HOUR;
    state.shotLabels = true; // every hotspot labelled, for the cover
    INK.say(state, 'Mr. Finch',
      'Nine o’clock, I left the theatre. The curtain fell, I walked home through the rain. Half of Row C saw me. Ask them, not me.',
      INK.QUESTIONS);
    return state;
  }
  if (shot === 'clue') {
    state.phase = 'play';
    state.letterRead = true;
    state.inkMatched = true;
    INK.say(state, 'Detective Marlowe',
      'The stain on the letter’s edge is the same deep blue-black as this inkwell. The letter was written at this desk. In this ink.',
      null);
    return state;
  }
  if (shot === 'solved') {
    state.phase = 'play';
    state.letterRead = true;
    state.inkMatched = true;
    INK.remember(state, 'alibiAsked');
    INK.remember(state, 'letterShown');
    state.clockHour = INK.ALIBI_HOUR;
    state.compartmentOpen = true;
    state.keyTaken = true;
    state.drawerOpen = true;
    state.stubTaken = true;
    INK.addItem(state, { id: 'key', name: 'Brass key', icon: 'key' });
    INK.addItem(state, { id: 'stub', name: 'Ticket stub 8:15', icon: 'stub' });
    INK.remember(state, 'contradiction');
    // The confession, staged as the ending screen itself.
    INK.closeCase(state);
    return state;
  }
  return state;
};
