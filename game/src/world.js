// The Inkwell Alibi — world.
// One clear job: what happens when the player clicks something. The clue
// chain runs on the story, never on combining everything with everything:
// the alibi gives the hour, the hour opens the clock, the clock hides the
// key, the key opens the drawer, the drawer holds the contradiction.

// A click on a hotspot. `now` is the animation clock, in milliseconds.
INK.clickHotspot = function (state, id, now) {
  if (state.phase !== 'play') return;
  if (state.dialogue) return; // finish the conversation first
  if (id === 'suspect') {
    // With the stub in hand, questioning him becomes the confrontation.
    if (state.stubTaken && !state.memory.contradiction) { INK.showStub(state); return; }
    INK.talkToSuspect(state); return;
  }
  if (id === 'clock') { INK.windClock(state, now); return; }
  if (id === 'drawer') { INK.tryDrawer(state, now); return; }
  if (id === 'letter') { INK.examineLetter(state, now); return; }
  if (id === 'inkwell') { INK.examineInkwell(state, now); return; }
  if (id === 'window') { INK.examineWindow(state, now); return; }
};

// Opening the conversation: the suspect greets, then offers questions.
INK.talkToSuspect = function (state) {
  INK.sfx('talk');
  const m = state.memory;
  if (m.confessed) {
    INK.say(state, 'Mr. Finch', 'Take me in, detective. I have said all I am going to say.');
    return;
  }
  if (m.alibiAskedCount > 0 || m.letterShownCount > 0) {
    INK.say(state, 'Mr. Finch', 'Again, detective? Very well. Ask — but I have already told you everything I intend to.', INK.QUESTIONS);
    return;
  }
  INK.say(state, INK.DIALOGUE.suspectGreeting.speaker, INK.DIALOGUE.suspectGreeting.text, INK.QUESTIONS);
};

// Answering one of the three questions, then offering the rest again.
INK.askQuestion = function (state, topic) {
  const answer = INK.answerQuestion(state, topic);
  INK.sfx('talk');
  const m = state.memory;
  const options = m.contradiction ? null : INK.QUESTIONS;
  INK.say(state, answer.speaker, answer.text, options);
  if (m.contradiction && topic === 'alibi') {
    // The contradiction has already broken him; the confession follows.
    setTimeout(function () { INK.confess(state); }, 900);
  }
};

// The torn letter: reading it is the first link in the chain. The text is
// captured before the flag flips, so the first read shows the full letter.
INK.examineLetter = function (state, now) {
  INK.sfx('paper');
  const first = !state.letterRead;
  const text = INK.examineText(state, 'letter');
  state.letterRead = true;
  INK.say(state, 'Detective Marlowe', text, null);
  if (first && state.inkMatched) INK.narrate(state, 'The letter and the inkwell match. Someone wrote this here.', now);
};

// The inkwell: only after the letter is read does the match mean anything.
// The match line is captured before the flag flips, or the player would
// never see the revelation itself.
INK.examineInkwell = function (state, now) {
  INK.sfx('tap');
  if (state.letterRead && !state.inkMatched) {
    const text = INK.examineText(state, 'inkwell');
    state.inkMatched = true;
    INK.say(state, 'Detective Marlowe', text, null);
    INK.narrate(state, 'Clue: the letter was written in this office, in this ink.', now);
    return;
  }
  INK.say(state, 'Detective Marlowe', INK.examineText(state, 'inkwell'), null);
};

// The window: the marquee across the street quietly disagrees with the alibi.
INK.examineWindow = function (state, now) {
  INK.sfx('rain');
  INK.remember(state, 'windowSeen');
  INK.say(state, 'Detective Marlowe', INK.examineText(state, 'window'), null);
  if (state.memory.alibiAsked) INK.narrate(state, 'Curtain at eight. He said nine. Remember that.', now);
};

// The desk clock: each click winds it one hour forward. At the alibi hour —
// but only once the suspect has sworn to nine — the hidden compartment opens.
INK.windClock = function (state, now) {
  INK.sfx('tick');
  state.clockHour = (state.clockHour % 12) + 1;
  state.clockWound = true;
  if (state.clockHour === INK.ALIBI_HOUR && state.memory.alibiAsked && !state.compartmentOpen) {
    state.compartmentOpen = true;
    INK.sfx('chime');
    INK.addItem(state, { id: 'key', name: 'Brass key', icon: 'key' });
    state.keyTaken = true;
    INK.say(state, 'Detective Marlowe', INK.clockHint(state), null);
    INK.narrate(state, 'A brass key! It fits the desk drawer.', now);
    return;
  }
  INK.say(state, 'Detective Marlowe', INK.clockHint(state), null);
};

// The drawer: locked until the brass key from the clock is in hand.
INK.tryDrawer = function (state, now) {
  if (state.drawerOpen) {
    if (!state.stubTaken) { INK.takeStub(state, now); return; }
    INK.say(state, 'Detective Marlowe', INK.examineText(state, 'drawer'), null);
    return;
  }
  if (!state.keyTaken) {
    INK.sfx('locked');
    INK.say(state, 'Detective Marlowe', INK.examineText(state, 'drawer'), null);
    INK.narrate(state, 'Locked. The key is somewhere in this office.', now);
    return;
  }
  INK.sfx('drawer');
  state.drawerOpen = true;
  INK.say(state, 'Detective Marlowe', 'The brass key turns. Inside the drawer, beneath a stack of unpaid bills: a theatre ticket stub. Grand Bijou, Row C — stamped 8:15.', null);
  INK.narrate(state, 'A ticket stub, stamped 8:15. Take it.', now);
};

// The stub is the contradiction. Taking it is the second-to-last link.
INK.takeStub = function (state, now) {
  INK.sfx('paper');
  state.stubTaken = true;
  INK.addItem(state, { id: 'stub', name: 'Ticket stub 8:15', icon: 'stub' });
  INK.say(state, 'Detective Marlowe', 'Grand Bijou, Row C, 8:15. He swore he stayed until nine. This stub says he left at a quarter past eight. Time to show it to Mr. Finch.', null);
  INK.narrate(state, 'Show the stub to the suspect. Click him while it is selected — or just click him.', now);
};

// Showing the stub to the suspect breaks the alibi and closes the case.
INK.showStub = function (state) {
  INK.sfx('gasp');
  INK.remember(state, 'contradiction');
  const line = INK.contradictionText();
  INK.say(state, line.speaker, line.text, null);
  setTimeout(function () { INK.confess(state); }, 1200);
};

// The confession: the suspect breaks, the case closes, the ending appears.
INK.confess = function (state) {
  if (state.phase !== 'play') return;
  INK.sfx('sting');
  INK.closeCase(state);
};

// Clicking an inventory item selects it (click again to put it down).
INK.clickInventory = function (state, id, now) {
  if (state.phase !== 'play') return;
  state.selected = state.selected === id ? null : id;
  INK.sfx('tap');
  if (id === 'letter' && state.selected === 'letter') {
    INK.examineLetter(state, now);
  } else if (id === 'stub' && state.selected === 'stub') {
    INK.narrate(state, 'Grand Bijou, Row C, 8:15. His alibi is a lie.', now);
  } else if (id === 'watch' && state.selected === 'watch') {
    INK.narrate(state, 'My pocket watch: half past nine. The rain has not stopped once.', now);
  } else if (id === 'key' && state.selected === 'key') {
    INK.narrate(state, 'A small brass key, hidden inside the desk clock. It fits the drawer.', now);
  }
};
