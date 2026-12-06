// The Inkwell Alibi — dialogue.
// One clear job: every line anyone says, and how the suspect's answers change
// with what he remembers. He was questioned before; he notices repeats, and
// he sweats when the evidence stacks up against him.

INK.DIALOGUE = {
  intro: {
    speaker: 'Detective Marlowe',
    text: 'Rain on the window, a cold lamp, and a nervous man across my desk. Mr. Finch says he was at the theatre all evening. The torn letter on my desk says otherwise — I just have to prove it.',
  },
  suspectGreeting: {
    speaker: 'Mr. Finch',
    text: 'I already told the constable everything, detective. I was at the Grand Bijou until nine. Ask me anything — I have nothing to hide. (His fingers drum on the desk.)',
  },
};

// The suspect's answers. Each question reads the memory and answers
// differently the second time, after the letter, or after the contradiction.
INK.answerQuestion = function (state, topic) {
  const m = state.memory;
  if (topic === 'alibi') {
    INK.remember(state, 'alibiAsked');
    if (m.contradiction) {
      return { speaker: 'Mr. Finch', text: 'All right — all right! I left at a quarter past eight. I never went back inside. You have the stub, you have me. Just… write it down and be done with it.' };
    }
    if (m.alibiAskedCount > 1) {
      return { speaker: 'Mr. Finch', text: 'I have told you twice now, detective. The theatre. Until nine. Asking it again will not change the hour.' };
    }
    if (m.letterShown) {
      return { speaker: 'Mr. Finch', text: 'Nine o’clock. I was at the theatre until nine — you heard me. Why are you looking at that letter like that? I never wrote any letter!' };
    }
    return { speaker: 'Mr. Finch', text: 'Nine o’clock, I left the theatre. The curtain fell, I walked home through the rain. Half of Row C saw me. Ask them, not me.' };
  }
  if (topic === 'letter') {
    INK.remember(state, 'letterShown');
    if (m.letterShownCount > 1) {
      return { speaker: 'Mr. Finch', text: 'Put that letter away. I have seen it twice now and my answer is the same: I did not write it. It proves nothing about me.' };
    }
    if (!state.letterRead) {
      return { speaker: 'Mr. Finch', text: 'What letter? That scrap on your desk? I have never seen it. You detectives and your scraps of paper…' };
    }
    if (m.inkMatched) {
      return { speaker: 'Mr. Finch', text: '(He goes pale.) That letter… it says “meet me at nine”. Written in this office — in your ink. I… I don’t know how it got here. I swear I don’t.' };
    }
    return { speaker: 'Mr. Finch', text: 'A torn letter. Anyone could have written it. What does it prove? Nothing, that is what. Unless you can tie it to me — and you cannot.' };
  }
  if (topic === 'ink') {
    INK.remember(state, 'inkAccused');
    if (m.inkMatched) {
      return { speaker: 'Mr. Finch', text: '(He hides his cuffs under the desk.) That stain is old. A week old. From my own desk, not yours. You cannot prove the ink is yours.' };
    }
    if (m.inkAccused) {
      return { speaker: 'Mr. Finch', text: 'My cuffs again? Detective, I spilled ink at my own desk days ago. Ink is ink. It proves nothing.' };
    }
    return { speaker: 'Mr. Finch', text: 'My cuffs? I… I write a great deal, detective. A man’s cuffs get stained. It means nothing. Nothing at all.' };
  }
  return { speaker: 'Mr. Finch', text: 'I have nothing more to say about that.' };
};

// Narration lines for examining things, with memory-aware variants.
INK.examineText = function (state, id) {
  const m = state.memory;
  if (id === 'letter') {
    if (!state.letterRead) {
      return 'The letter is torn in half. What remains reads: “— meet me at nine, and bring the key. The ink is still wet.” It was written recently. In this room.';
    }
    return '“Meet me at nine, and bring the key.” Whoever tore it wanted the other half gone.';
  }
  if (id === 'inkwell') {
    if (!state.letterRead) return 'A brass inkwell, half full. A dark stain rings its base — someone writes here often, and carelessly.';
    if (!state.inkMatched) return 'The stain on the letter’s edge is the same deep blue-black as this inkwell. The letter was written at this desk. In this ink.';
    return 'The inkwell sits where it always has. The stain on the letter matches it exactly.';
  }
  if (id === 'window') {
    if (!m.windowSeen) return 'Rain hammers the glass. Across the street the Grand Bijou’s marquee glows: tonight’s curtain was eight o’clock — not nine.';
    return 'The Grand Bijou across the street. Curtain at eight. The suspect said he stayed until nine.';
  }
  if (id === 'clock') {
    if (!state.clockWound) return 'A small brass desk clock, stopped at seven. Its key is wound from the side. Someone stopped it deliberately — or forgot it.';
    return 'The clock ticks again, wound to ' + state.clockHour + ' o’clock. ' + (state.clockHour === INK.ALIBI_HOUR ? 'Nine. The alibi hour.' : 'Not the alibi hour — yet.');
  }
  if (id === 'drawer') {
    if (state.drawerOpen) return 'The drawer hangs open. Inside: a theatre ticket stub, and nothing else. It was worth locking.';
    return 'The desk drawer is locked. A brass keyhole, small and old. The key is somewhere in this office.';
  }
  if (id === 'suspect') return 'Mr. Finch will not meet my eyes. His fingers drum. He is waiting for me to ask the wrong question.';
  return '';
};

// What the suspect says when the player shows him the ticket stub.
INK.contradictionText = function () {
  return {
    speaker: 'Mr. Finch',
    text: '(He stares at the stub.) 8:15. The Grand Bijou, Row C, 8:15. …All right. All right, detective. I left at a quarter past eight. The letter was mine. I wrote it here, in your ink, and tore it when I lost my nerve. Take me in.',
  };
};

INK.clockHint = function (state) {
  if (state.clockHour === INK.ALIBI_HOUR && !state.memory.alibiAsked) {
    return 'Nine o’clock. Nothing happens. Perhaps the hour only matters once someone has sworn to it.';
  }
  if (state.clockHour === INK.ALIBI_HOUR) {
    return 'Nine o’clock — the alibi hour. Something clicks inside the clock. A hidden compartment springs open: a small brass key!';
  }
  return 'The clock ticks forward to ' + state.clockHour + ' o’clock.';
};
