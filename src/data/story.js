// ---------------------------------------------------------------
// STORY CONTENT
// Every scene of THE LAST SHIFT lives in this file.
//
// HOW A SCENE WORKS
//   id          unique name of the scene
//   chapter     1, 2 or 3
//   decision    which of the 12 decisions this is
//   time        clock shown at the top of the screen
//   title       big cinematic title
//   backdrop    which background to draw (see components/Backdrop.jsx)
//   narration   (state) => [paragraphs]   — can change with the state
//   dialogue    (state) => [{ speaker, line }]
//   choices     list of choices (see below)
//   next        id of the next scene ('__ending' after the last one)
//
// HOW A CHOICE WORKS
//   label        text on the button (string or (state) => string)
//   tags         ['help'] marks a responsible "ask for help / handoff" option
//   show         (state) => true/false   hide the choice completely
//   enabled      (state) => true/false   show it, but locked
//   lockedText   why it is locked
//   effects      { exhaustion, trust, energy, judgment } changes (or a function)
//   flags        remembered facts, e.g. { help: 1 } adds 1 to "help"
//   consequence  (state) => [paragraphs]  shown right after choosing
//   journal      short line for the decision journal
//
// To add a scene: copy one, give it a new id, and point the
// previous scene's "next" at it. Run "npm test" to check it.
// ---------------------------------------------------------------

import {
  isAlert,
  isTired,
  isExhausted,
  isTrustHigh,
  isTrustLow,
  isJudgmentLow,
  isEnergyLow,
  chose,
  flag,
  approacher,
} from '../game/conditions.js';

export const FIRST_SCENE_ID = 'c1_waiting';
export const CRITICAL_SCENE_ID = 'event_critical';

const HELP = ['help'];

// Small helper: add extra lines only when a condition is true.
const when = (condition, ...lines) => (condition ? lines : []);

export const SCENES = {
  // =============================================================
  // CHAPTER 1 — THE BEGINNING
  // =============================================================
  c1_waiting: {
    id: 'c1_waiting',
    chapter: 1,
    decision: 1,
    time: '11:47 PM',
    title: 'The Waiting Room',
    backdrop: 'waiting',
    narration: () => [
      "It's 11:47 PM. You've just arrived at the hospital for another overnight shift. This is your third consecutive night working.",
      'The fluorescent lights hum above you. The emergency room is already filling up.',
      "You tell yourself it's going to be another normal night.",
      'Several patients are waiting. Some sit very still, eyes on the doors. Others shift in their chairs, growing more uncomfortable by the minute. Charge Nurse Amara Cole meets you at the desk, tablet already in hand.',
    ],
    dialogue: () => [{ speaker: 'Amara', line: "Board's filling up fast tonight. Which situation do you want to look at first?" }],
    choices: [
      {
        id: 'review_urgent',
        label: 'Review the most urgent case with Amara.',
        effects: { exhaustion: 4, judgment: 5, trust: 5 },
        flags: { careful: 1, team: 1 },
        consequence: () => [
          'Amara walks you through the board, sharp and efficient. Two names are flagged. You read them together, out loud, and agree on an order.',
          "She gives you a short nod. Nurses remember the doctors who ask before they act.",
        ],
        journal: 'Started the night by reviewing the most urgent case together with Amara.',
      },
      {
        id: 'ask_senior',
        label: 'Ask Dr. Reyes to help prioritize the patients.',
        tags: HELP,
        effects: { exhaustion: 2, judgment: 6, trust: 3 },
        flags: { help: 1 },
        consequence: () => [
          'Dr. Helen Reyes, the senior attending, looks up from her screen with mild surprise — then pulls a chair over.',
          'Five minutes later the board makes sense. "Good instinct," she says, already moving on. "Most people wait until they\'re drowning to ask."',
        ],
        journal: 'Asked Dr. Reyes to help prioritize from the very start.',
      },
      {
        id: 'list_yourself',
        label: 'Go through the waiting list yourself.',
        effects: { exhaustion: 7, energy: -4, judgment: 2 },
        flags: { solo: 1 },
        consequence: () => [
          'You take the tablet from Amara and read every entry, top to bottom. You are thorough. You are also slow.',
          'Twenty minutes pass. When you look up, three more names have appeared on the board, and Amara has stopped waiting for you.',
        ],
        journal: 'Read the whole waiting list alone instead of sharing the load.',
      },
      {
        id: 'collect_thoughts',
        label: 'Take a moment to collect your thoughts.',
        effects: { exhaustion: -3, energy: 3, judgment: 3, trust: -2 },
        consequence: () => [
          'You close your eyes for ninety seconds. One slow breath in. One out. The noise of the department settles into something you can sort.',
          'Amara taps her pen against the tablet, not quite impatient. But when you open your eyes, the board looks clearer than it did a minute ago.',
        ],
        journal: 'Paused to steady yourself before diving in.',
      },
    ],
    next: 'c1_patients',
  },

  c1_patients: {
    id: 'c1_patients',
    chapter: 1,
    decision: 2,
    time: '12:31 AM',
    title: 'Two Serious Patients',
    backdrop: 'bays',
    narration: (s) => [
      'Two curtains, two emergencies.',
      'In Bay 3, a man in his sixties with a serious lung condition is working hard for every breath. In Bay 7, a young woman lies curled away from the light, a severe migraine pressing behind her eyes.',
      ...when(chose(s, 'c1_waiting', 'review_urgent'), 'Because you went through the board with Amara, you already know both names — and so does she.'),
      ...when(chose(s, 'c1_waiting', 'list_yourself'), 'You recognize both names from the list you read alone. Nobody else on the team knows what you know.'),
      ...when(chose(s, 'c1_waiting', 'ask_senior'), 'Dr. Reyes is two bays down. She glances over, as if expecting you to call.'),
      'Daniel, the other resident on tonight, is finishing up nearby. The team is waiting for you to set the pace.',
    ],
    dialogue: () => [{ speaker: 'Amara', line: 'Both of them need someone now. How do you want to run this?' }],
    choices: [
      {
        id: 'coordinate',
        label: 'Coordinate with the team to prioritize care.',
        effects: { exhaustion: 5, trust: 8, judgment: 4 },
        flags: { team: 1 },
        consequence: () => [
          'You gather Amara, Daniel and the respiratory therapist in the gap between the curtains. Thirty seconds. Clear roles. Everyone moves.',
          'Bay 3 stabilizes. Bay 7 gets the dark, quiet room she needs. Nobody had to guess what you were thinking.',
        ],
        journal: 'Pulled the team together to prioritize both patients.',
      },
      {
        id: 'senior_both',
        label: 'Ask Dr. Reyes to review both situations.',
        tags: HELP,
        effects: (s) => ({ exhaustion: 3, judgment: 6, trust: chose(s, 'c1_waiting', 'ask_senior') ? 6 : 2 }),
        flags: { help: 1 },
        consequence: (s) => [
          'Dr. Reyes reviews both cases with you, quickly confirming your plan and adjusting one detail you had missed.',
          chose(s, 'c1_waiting', 'ask_senior')
            ? '"Twice in an hour," she says. "Good. That\'s exactly how this is supposed to work."'
            : '"Solid plan," she says. "Next time, trust it a little faster."',
        ],
        journal: 'Had Dr. Reyes review both serious cases.',
      },
      {
        id: 'manage_both',
        label: 'Try to manage both situations without assistance.',
        effects: { exhaustion: 12, energy: -8, judgment: -6, trust: -4 },
        flags: { solo: 1 },
        consequence: () => [
          'You move between Bay 3 and Bay 7 and back again, holding both plans in your head at once.',
          'It works — barely. Amara has to remind you about the second set of orders. You tell yourself that\'s normal. Your pulse says otherwise.',
        ],
        journal: 'Handled two serious patients alone.',
      },
      {
        id: 'delegate',
        label: 'Ask Daniel to take responsibility for one case.',
        tags: HELP,
        effects: { exhaustion: 4, trust: 6, judgment: 2 },
        flags: { help: 1, team: 1 },
        consequence: () => [
          'Daniel takes Bay 7 without hesitating. "Got it. Go."',
          'Splitting the load means each patient gets someone\'s full attention. You catch his eye across the department later, and he gives you a thumbs-up.',
        ],
        journal: 'Trusted Daniel with one of the two serious cases.',
      },
    ],
    next: 'c1_staffroom',
  },

  c1_staffroom: {
    id: 'c1_staffroom',
    chapter: 1,
    decision: 3,
    time: '1:18 AM',
    title: 'A Conversation With a Coworker',
    backdrop: 'staffroom',
    narration: (s) => [
      'The staff room smells of burnt coffee and microwave popcorn someone made hours ago. The light over the sink flickers every few seconds.',
      'Daniel is sitting at the table, stirring a cup of tea he isn\'t drinking.',
      ...when(chose(s, 'c1_patients', 'delegate'), 'He raises the cup at you. "Bay 7 is resting. Thanks for trusting me with her."'),
      ...when(chose(s, 'c1_patients', 'manage_both'), 'He watched you run between both bays earlier. He doesn\'t mention it. Not yet.'),
      ...when(!isAlert(s), 'You notice you\'re reading the same notice on the fridge for the third time.'),
    ],
    dialogue: () => [{ speaker: 'Daniel', line: "How are you holding up? You've been working a lot lately." }],
    choices: [
      {
        id: 'personal',
        label: 'Talk about your personal life.',
        enabled: (s) => isAlert(s),
        lockedText: "You don't have the energy for small talk right now.",
        effects: { trust: 8, exhaustion: -2, energy: 2 },
        consequence: () => [
          'You tell him you missed your sister\'s birthday dinner last weekend because of a swapped shift. He laughs, then winces — he missed his dad\'s retirement party in the spring.',
          'For five minutes, the hospital feels very far away. It\'s the first time tonight you\'ve felt like a person instead of a pager.',
        ],
        journal: 'Opened up to Daniel about life outside the hospital.',
      },
      {
        id: 'stress',
        label: 'Discuss how stressful work has been.',
        tags: HELP,
        effects: { trust: 7, exhaustion: -2 },
        flags: { honest: 1 },
        consequence: () => [
          '"Honestly? It\'s been a lot. Three nights in a row. I keep thinking I\'ll catch up on sleep and then I don\'t."',
          'Daniel nods slowly. "Yeah. Same. Thanks for saying it out loud. Most people won\'t." Something between you relaxes.',
        ],
        journal: 'Told Daniel honestly how stressful work has been.',
      },
      {
        id: 'fine',
        label: "Tell him you're completely fine.",
        effects: { trust: -3, exhaustion: 1 },
        flags: { deflect: 1 },
        consequence: () => [
          '"I\'m fine. Completely fine. It\'s just another night."',
          'Daniel studies you for a beat longer than is comfortable. "Sure. Okay." He goes back to his tea. The conversation ends there.',
        ],
        journal: 'Told Daniel you were completely fine.',
      },
      {
        id: 'avoid',
        label: 'Avoid the conversation and get some water.',
        effects: { trust: -7, energy: 3 },
        flags: { dismiss: 1 },
        consequence: () => [
          'You make a vague noise, turn to the sink, and fill a cup of water. You drink it slowly, facing the wall.',
          'When you turn around, Daniel is already gone. The water helped. The silence didn\'t.',
        ],
        journal: 'Avoided Daniel\'s question and walked away.',
      },
    ],
    next: 'c1_vending',
  },

  c1_vending: {
    id: 'c1_vending',
    chapter: 1,
    decision: 4,
    time: '1:52 AM',
    title: 'The Vending Machine',
    helpOptional: true, // a solo moment: no one to ask here, but water and food are the responsible picks
    backdrop: 'vending',
    narration: (s) => [
      'At the end of the east corridor, the vending machine glows like a small, humming shrine.',
      'The shift is far from over, and the first heaviness is settling behind your eyes. You haven\'t sat down properly since you arrived.',
      ...when(isEnergyLow(s), 'Your hands are slightly unsteady as you count the coins.'),
      'You stand in front of the glass longer than you mean to.',
    ],
    dialogue: () => [],
    choices: [
      {
        id: 'drink',
        label: 'Choose a caffeinated drink.',
        detail: 'A quick lift.',
        effects: { energy: 15, exhaustion: 1 },
        flags: { caffeine: true },
        consequence: () => [
          'The can is cold and sharp. Within minutes your thoughts speed up.',
          'It helps — for now. But caffeine borrows energy from later. It doesn\'t pay back the sleep you owe, and it never replaces rest.',
        ],
        journal: 'Bought a caffeinated drink for a quick lift.',
      },
      {
        id: 'water',
        label: 'Buy a bottle of water.',
        effects: { energy: 5, exhaustion: -3, judgment: 2 },
        consequence: () => [
          'You finish half the bottle standing right there. You hadn\'t realized how thirsty you were.',
          'It isn\'t dramatic. But your headache loosens, and the corridor stops swaying slightly at the edges.',
        ],
        journal: 'Chose water and drank it.',
      },
      {
        id: 'food',
        label: 'Get something to eat.',
        effects: { energy: 12, exhaustion: -2, judgment: 1 },
        consequence: () => [
          'Crackers, a granola bar, an apple that has seen better days. You eat it all, standing up.',
          'Real fuel. It won\'t carry you through the whole night, but it gives your body something to work with.',
        ],
        journal: 'Stopped to eat something.',
      },
      {
        id: 'leave',
        label: 'Leave the vending machine and return to work.',
        effects: { energy: -3, exhaustion: 2 },
        flags: { skippedFuel: true },
        consequence: () => [
          'You turn away from the glow. There isn\'t time. There\'s never time.',
          'Your stomach reminds you of that decision for the next hour.',
        ],
        journal: 'Skipped food and water to get back to work.',
      },
    ],
    next: 'c2_first_warning',
  },

  // =============================================================
  // CHAPTER 2 — THE DECLINE
  // =============================================================
  c2_first_warning: {
    id: 'c2_first_warning',
    chapter: 2,
    decision: 5,
    time: '2:36 AM',
    title: 'The First Warning',
    backdrop: 'workstation',
    onEnter: (s) => (s.flags.caffeine ? { effects: { energy: -12 }, flags: { caffeineCrash: true } } : null),
    narration: (s) => [
      "It's now 2:36 AM. You've been staring at the computer screen for several minutes.",
      ...when(s.flags.caffeine, 'The drink from earlier has worn off. Your hands feel jittery and empty at the same time.'),
      ...when(isTrustLow(s), 'Daniel hovers at the far end of the corridor for a long moment before he decides to walk over.'),
      ...when(!isTrustLow(s), 'Daniel approaches your desk.'),
      ...when(isExhausted(s), 'The cursor blinks. You realize you don\'t remember opening this window.'),
    ],
    dialogue: (s) => [
      {
        speaker: 'Daniel',
        line: isTrustLow(s)
          ? "I know you don't want to hear it from me. But you seem distracted tonight. Are you sure you're okay?"
          : "You seem distracted tonight. Are you sure you're okay?",
      },
    ],
    choices: [
      {
        id: 'admit',
        label: "Admit that you're struggling.",
        tags: HELP,
        effects: { trust: 10, exhaustion: -4 },
        flags: { honest: 1 },
        consequence: () => [
          '"Not really. I\'m struggling a bit tonight."',
          'The words feel heavier than they should. But Daniel doesn\'t flinch. "Okay. Thank you for telling me. We\'ll keep an eye on it together." Saying it out loud takes some of the weight off.',
        ],
        journal: 'Admitted to Daniel that you were struggling.',
      },
      {
        id: 'long_night',
        label: "Tell him you're just having a long night.",
        effects: { trust: -2, exhaustion: 2 },
        flags: { ignoredWarnings: 1, deflect: 1 },
        consequence: () => [
          '"Just a long night. You know how it is."',
          '"Yeah," Daniel says. "I do." He doesn\'t sound convinced. He leaves a cup of water by your keyboard and walks away.',
        ],
        journal: 'Brushed off the first warning as "just a long night."',
      },
      {
        id: 'defensive',
        label: 'Become defensive and tell him to leave you alone.',
        effects: { trust: -14, exhaustion: 3 },
        flags: { dismiss: 1, ignoredWarnings: 1 },
        consequence: () => [
          '"I\'m working. Can you just leave me alone?"',
          'It comes out sharper than you meant. Daniel lifts his hands and steps back. Two nurses at the station go quiet. Nobody looks at you for a while.',
        ],
        journal: 'Snapped at Daniel and told him to leave you alone.',
      },
      {
        id: 'workload',
        label: 'Ask him to help you review your workload.',
        tags: HELP,
        effects: (s) =>
          isTrustHigh(s) ? { exhaustion: -8, trust: 6, judgment: 6 } : { exhaustion: -3, trust: 5, judgment: 5 },
        flags: { help: 1, team: 1 },
        consequence: (s) =>
          isTrustHigh(s)
            ? [
                'You turn the screen toward him. He reads your list, then quietly takes two names off it. "These two are mine now. No arguments."',
                'Because you\'ve been straight with each other all night, he doesn\'t need convincing. The list suddenly looks survivable.',
              ]
            : [
                'You turn the screen toward him and walk him through your list. Saying it out loud, you spot a task you\'d forgotten entirely.',
                'Daniel takes one patient off your hands. "Ask me again if it piles up," he says.',
              ],
        journal: 'Asked Daniel to help review your workload.',
      },
    ],
    next: 'c2_unfamiliar',
  },

  c2_unfamiliar: {
    id: 'c2_unfamiliar',
    chapter: 2,
    decision: 6,
    time: '3:04 AM',
    title: 'The Unfamiliar Name',
    backdrop: 'records',
    narration: (s) => [
      "You open a patient's file, but something doesn't look familiar. You read the information again.",
      'For a moment, you forget what you were looking for.',
      'The name at the top reads MARIAN HOLLINS. You were sure you were looking for MARION HOLLIS. Bay 9. Or was it Bay 12?',
      ...when(isJudgmentLow(s), 'The letters slide around on the screen. You\'ve read the same line three times, and it still won\'t settle.'),
      ...when(isTired(s), 'A small, tired voice suggests that it\'s probably fine. You could just sign it and move on.'),
    ],
    dialogue: () => [],
    choices: [
      {
        id: 'review',
        label: 'Review the information carefully.',
        enabled: (s) => !isExhausted(s),
        lockedText: "Your eyes won't hold the line long enough to do this alone.",
        effects: (s) => (isAlert(s) ? { judgment: 10, exhaustion: 2 } : { judgment: 8, exhaustion: 3 }),
        flags: { careful: 1 },
        consequence: (s) => [
          'You slow down. Name. Date of birth. Bay number. You check each one against the board, out loud, under your breath.',
          isJudgmentLow(s)
            ? 'Two patients with almost identical names. You had the wrong chart open. You only caught it because you forced yourself to check every line.'
            : 'Two patients with almost identical names. You had the wrong chart open. You close it, open the right one, and feel the floor come back under your feet.',
        ],
        journal: 'Slowed down and caught a near mix-up between two similar names.',
      },
      {
        id: 'double_check',
        label: (s) => (isTrustLow(s) ? 'Ask Amara to double-check with you.' : 'Ask a coworker to double-check with you.'),
        tags: HELP,
        effects: (s) => (isTrustLow(s) ? { judgment: 7, trust: 1, exhaustion: 1 } : { judgment: 7, trust: 4, exhaustion: 1 }),
        flags: { help: 1, team: 1 },
        consequence: (s) =>
          isTrustLow(s)
            ? [
                'Daniel is nearby, but he doesn\'t look up. You ask Amara instead.',
                'She reads it with you, finger on the screen. "Hollis, Bay 9. Hollins, Bay 12. Different people." She\'s polite. She\'s not warm.',
              ]
            : [
                'Daniel leans over your shoulder. "Hollis is Bay 9. Hollins is Bay 12. Easy to mix up at this hour."',
                'He says it like it\'s nothing. It isn\'t nothing. A second pair of eyes just did exactly what it\'s for.',
              ],
        journal: 'Asked a coworker to double-check a confusing chart.',
      },
      {
        id: 'clarify',
        label: 'Pause and clarify what needs attention.',
        show: (s) => !isTired(s),
        effects: { judgment: 6, exhaustion: -1 },
        flags: { careful: 1 },
        consequence: () => [
          'You take your hands off the keyboard. What were you actually trying to do? You write it on a sticky note: Bay 9 — Hollis — check results.',
          'With the task named, the confusion dissolves. You find the right chart in seconds.',
        ],
        journal: 'Stopped to clarify exactly what needed attention.',
      },
      {
        id: 'skim',
        label: "Skim it and sign — you're probably right.",
        show: (s) => isTired(s),
        effects: { judgment: -12, exhaustion: 1, trust: -6 },
        flags: { nearMiss: 1, rushed: true },
        consequence: () => [
          'You scroll, sign, close. Done.',
          'Twenty minutes later Amara appears at your elbow, holding a printout. "This was the wrong Hollis." She caught it before anything happened. Her voice is very calm. That\'s worse.',
        ],
        journal: 'Rushed and signed the wrong chart — Amara caught it in time.',
      },
      {
        id: 'senior',
        label: 'Ask a senior doctor for assistance.',
        tags: HELP,
        effects: { judgment: 8, exhaustion: 1, trust: 2 },
        flags: { help: 1, seniorAware: true },
        consequence: () => [
          'Dr. Reyes walks over, reads the screen, and points. "Two Hollises tonight. I\'ll have the board flagged so nobody else trips on it."',
          'She looks at you a moment longer than she needs to. "How long have you been on?" You tell her. She doesn\'t say anything. She remembers it.',
        ],
        journal: 'Asked Dr. Reyes for help with a confusing chart.',
      },
    ],
    next: 'c2_argument',
  },

  c2_argument: {
    id: 'c2_argument',
    chapter: 2,
    decision: 7,
    time: '3:41 AM',
    title: 'The Argument',
    backdrop: 'corridor',
    narration: (s) => [
      'The corridor lights have been dimmed for the night shift. Half of them buzz. One of them stutters.',
      "Daniel approaches you again. He's noticed that you've become increasingly impatient with everyone around you.",
      ...when(flag(s, 'nearMiss') > 0, 'Amara told him about the chart. You can see it on his face.'),
      ...when(isTrustLow(s), 'He stops a few steps further away than he used to.'),
      ...when(isTrustHigh(s), 'His voice is low. He is not here to fight.'),
    ],
    dialogue: (s) => [
      {
        speaker: 'Daniel',
        line: isTrustLow(s)
          ? "I'm trying to help you, but you keep shutting everyone out. I'm running out of ways to ask."
          : "I'm trying to help you, but you keep shutting everyone out.",
      },
    ],
    choices: [
      {
        id: 'apologize',
        label: 'Apologize and listen.',
        tags: HELP,
        effects: (s) => (isTrustHigh(s) ? { trust: 12, exhaustion: -7 } : { trust: 12, exhaustion: -2 }),
        flags: { honest: 1 },
        consequence: (s) => [
          '"You\'re right. I\'m sorry. I\'ve been short with everyone. I\'m listening."',
          isTrustHigh(s)
            ? 'Daniel exhales. "Okay. Then let me take Bays 4 and 11 for the next hour. You\'ve carried enough." He means it. He\'s already walking toward them.'
            : 'Daniel exhales, and some tension leaves his shoulders. "Okay. That\'s all I wanted. We\'re on the same team here."',
        ],
        journal: 'Apologized to Daniel and listened.',
      },
      {
        id: 'explain',
        label: "Explain why you're frustrated.",
        enabled: (s) => !isExhausted(s),
        lockedText: "The words are there, but you can't line them up in the right order.",
        effects: { trust: 6, exhaustion: -1 },
        flags: { honest: 1 },
        consequence: () => [
          '"It\'s not you. It\'s three nights in a row, and the feeling that if I stop, everything falls apart."',
          'Daniel is quiet for a moment. "It won\'t fall apart. That\'s what the rest of us are for." He doesn\'t fix it. But he understands it now.',
        ],
        journal: 'Explained your frustration to Daniel honestly.',
      },
      {
        id: 'no_help',
        label: "Tell him you don't need his help.",
        effects: { trust: -12 },
        flags: { dismiss: 1, solo: 1, ignoredWarnings: 1 },
        consequence: () => [
          '"I don\'t need your help, Daniel. I need you to do your own job."',
          'He nods once, slowly. "Got it." He doesn\'t argue. He just stops trying. You feel the space where his help used to be.',
        ],
        journal: 'Told Daniel you didn\'t need his help.',
      },
      {
        id: 'walk_away',
        label: 'Walk away without responding.',
        effects: { trust: -15, exhaustion: 2 },
        flags: { dismiss: 1, ignoredWarnings: 1 },
        consequence: () => [
          'You turn and walk down the corridor without a word. Your footsteps sound very loud.',
          'Behind you, Daniel says your name once. Then nothing.',
        ],
        journal: 'Walked away from Daniel without a word.',
      },
    ],
    next: 'c2_break',
  },

  c2_break: {
    id: 'c2_break',
    chapter: 2,
    decision: 8,
    time: '4:12 AM',
    title: 'The Second Break',
    backdrop: 'breakroom',
    narration: (s) => [
      'You finally have a moment to yourself. Your shift is far from over.',
      "You look at the clock and realize how long you've been working.",
      ...when(s.flags.skippedFuel, "You haven't eaten anything since you arrived. Your body has noticed, even if you haven't."),
      ...when(isEnergyLow(s), 'Your arms feel heavy. Standing up from this chair already seems like a project.'),
      ...when(isExhausted(s), 'Somewhere a monitor alarm sounds, and for a terrible second you can\'t tell if it\'s real.'),
    ],
    dialogue: (s) => (isTrustHigh(s) ? [{ speaker: 'Daniel', line: "Go. Sit down properly. I'll cover — I mean it." }] : []),
    choices: [
      {
        id: 'proper_break',
        label: 'Take a proper break.',
        tags: HELP,
        effects: { exhaustion: -18, energy: 12, judgment: 6 },
        flags: { rest: 1 },
        consequence: () => [
          'You go to the on-call room, set an alarm for twenty minutes, and lie down in the dark.',
          'You don\'t fully sleep. But your heartbeat slows, the noise in your head drops to a murmur, and when the alarm sounds you feel like someone you recognize.',
        ],
        journal: 'Took a proper twenty-minute break.',
      },
      {
        id: 'cover',
        label: 'Ask someone to temporarily cover your responsibilities.',
        tags: HELP,
        effects: (s) => {
          if (isTrustHigh(s)) return { exhaustion: -22, energy: 12, judgment: 8, trust: 3 };
          if (isTrustLow(s)) return { exhaustion: -10, energy: 6, judgment: 4, trust: 2 };
          return { exhaustion: -15, energy: 10, judgment: 6, trust: 3 };
        },
        flags: { help: 1, rest: 1 },
        consequence: (s) => {
          if (isTrustHigh(s))
            return [
              'Daniel takes your pager before you\'ve finished asking. "Thirty minutes. Don\'t come back early."',
              'You sleep — actually sleep — for twenty-five of them. You wake up clearer than you\'ve been all night.',
            ];
          if (isTrustLow(s))
            return [
              'Daniel says he\'s too busy. Amara agrees to cover, briefly. "Fifteen minutes. That\'s what I can do."',
              'Fifteen minutes isn\'t much. It\'s still more than nothing.',
            ];
          return [
            'Amara agrees to field your pages for twenty minutes. "Go. We\'ve got it."',
            'You rest with your eyes closed, and for once you trust that the department will still be standing when you open them.',
          ];
        },
        journal: 'Asked someone to cover so you could rest.',
      },
      {
        id: 'continue',
        label: 'Continue working.',
        effects: { exhaustion: 10, energy: -6, judgment: -6 },
        flags: { solo: 1 },
        consequence: () => [
          'You stand up. There are notes to finish and results to chase. Rest can wait.',
          'The notes take twice as long as they should. You correct the same sentence three times.',
        ],
        journal: 'Skipped your break and kept working.',
      },
      {
        id: 'sit_think',
        label: 'Sit quietly and think about the night so far.',
        effects: { exhaustion: -7, judgment: 6, energy: 2 },
        flags: { reflected: true },
        consequence: (s) => {
          const lines = ['You sit in the dim break room and let the night replay itself.'];
          if (flag(s, 'help') >= 2) lines.push('You notice that every time you asked for help, things went better. That\'s worth remembering.');
          else if (flag(s, 'solo') >= 2) lines.push('You notice a pattern: every time you tried to carry it alone, it cost you more than you expected.');
          if (flag(s, 'dismiss') >= 1) lines.push('You think about Daniel\'s face when you pushed him away. It sits badly with you.');
          if (flag(s, 'nearMiss') >= 1) lines.push('You think about the wrong chart. About how close it was.');
          lines.push('It isn\'t sleep. But it is a kind of clarity.');
          return lines;
        },
        journal: 'Sat quietly and took stock of the night.',
      },
    ],
    next: 'c3_final_warning',
  },

  // =============================================================
  // CHAPTER 3 — THE BREAKING POINT
  // =============================================================
  c3_final_warning: {
    id: 'c3_final_warning',
    chapter: 3,
    decision: 9,
    time: '4:51 AM',
    title: 'The Final Warning',
    backdrop: 'nightstation',
    narration: (s) => [
      "It's 4:51 AM. The hospital is quieter, but your mind feels anything but quiet.",
      ...(approacher(s) === 'Amara'
        ? [
            "Daniel doesn't come over this time. He has stopped trying.",
            "It's Amara who finds you instead, arms folded, standing between you and the board.",
          ]
        : ['Daniel approaches you one last time.']),
      ...when(isExhausted(s), 'Your vision has a faint grey edge to it now. Sounds arrive a half-second late.'),
      ...when(isAlert(s), 'For the first time in hours, your head feels clear.'),
    ],
    dialogue: (s) =>
      approacher(s) === 'Amara'
        ? [
            {
              speaker: 'Amara',
              line: "Daniel asked me to talk to you, since you won't hear it from him. You need to stop pretending everything is okay. Let someone help you.",
            },
          ]
        : [{ speaker: 'Daniel', line: 'You need to stop pretending everything is okay. Let someone help you.' }],
    choices: [
      {
        id: 'admit_exhausted',
        label: "Admit that you're exhausted.",
        tags: HELP,
        effects: { trust: 10, exhaustion: -3 },
        flags: { honest: 1 },
        consequence: (s) => [
          '"I\'m exhausted. I have been for hours. I\'m sorry I didn\'t say it sooner."',
          approacher(s) === 'Amara'
            ? 'Amara\'s arms unfold. "Thank you. That\'s the first true thing you\'ve said all night." She goes to find Daniel.'
            : 'Daniel puts a hand on your shoulder. "Thank you. Now we can actually do something about it."',
        ],
        journal: 'Admitted, finally and plainly, that you were exhausted.',
      },
      {
        id: 'arrange_handoff',
        label: (s) => `Ask ${approacher(s)} to help arrange a handoff.`,
        tags: HELP,
        effects: { trust: 6, exhaustion: -4 },
        flags: { help: 1, handoffPlanned: true },
        consequence: (s) => [
          '"Can you help me start handing things off? I don\'t think I should be carrying all of this until seven."',
          `${approacher(s)} is already pulling up the board. "Yes. Let's go through it together, one patient at a time."`,
        ],
        journal: 'Asked for help arranging a responsible handoff.',
      },
      {
        id: 'insist',
        label: 'Insist that you can finish the shift.',
        show: (s) => !isAlert(s),
        effects: { trust: -10, exhaustion: 4 },
        flags: { solo: 1, ignoredWarnings: 1, insisted: true },
        consequence: (s) => [
          '"I can finish the shift. Two more hours. I\'ve done worse."',
          approacher(s) === 'Amara'
            ? 'Amara looks at you for a long moment. "Okay. I\'ll write down that I asked." She walks away.'
            : 'Daniel\'s jaw tightens. "Okay. I tried." This time, he doesn\'t come back.',
        ],
        journal: 'Insisted you could finish the shift alone.',
      },
      {
        id: 'steady',
        label: (s) => `Tell ${approacher(s) === 'Amara' ? 'her' : 'him'} honestly that you've rested and feel steady.`,
        show: (s) => isAlert(s),
        effects: { trust: 5 },
        flags: { honest: 1 },
        consequence: (s) => [
          '"I mean it this time — I took care of myself tonight, and I feel steady. If that changes, you\'ll be the first to know."',
          `${approacher(s)} searches your face and finds nothing to argue with. "Deal. I'm holding you to that."`,
        ],
        journal: 'Told Daniel honestly that rest had helped — and promised to speak up.',
      },
      {
        id: 'speak_senior',
        label: 'Speak to the senior doctor.',
        tags: HELP,
        effects: { judgment: 4, exhaustion: -2, trust: 2 },
        flags: { help: 1, seniorInformed: true },
        consequence: (s) => [
          'You find Dr. Reyes in the corridor and tell her the truth: how long you\'ve been on, how hard it\'s getting.',
          s.flags.seniorAware
            ? '"I was wondering when you\'d tell me," she says. "I\'ll take the next arrival. You start getting your list in order."'
            : '"Thank you for telling me," she says. "That took more sense than pushing through. Let\'s rearrange things."',
        ],
        journal: 'Told Dr. Reyes honestly how you were doing.',
      },
    ],
    next: 'c3_unexpected',
  },

  c3_unexpected: {
    id: 'c3_unexpected',
    chapter: 3,
    decision: 10,
    time: '5:19 AM',
    title: 'The Unexpected Situation',
    backdrop: 'trauma',
    narration: (s) => [
      'A call comes in: three people from a road accident, all on their way. The department changes gear around you.',
      'The staff begin coordinating their responsibilities. You realize that you are struggling to keep track of everything happening around you.',
      ...when(s.flags.seniorInformed, 'Dr. Reyes is already at the doors, directing people. She catches your eye and gives a small nod.'),
      ...when(isTrustHigh(s), 'Daniel appears at your side. "I\'ve got your back if you want it."'),
      ...when(isTrustLow(s), 'People move around you, not toward you. Nobody asks what you need.'),
      ...when(isExhausted(s), 'The voices overlap into a single wall of sound. You can\'t tell which instruction is meant for you.'),
    ],
    dialogue: () => [{ speaker: 'Amara', line: 'Three incoming, five minutes out. Where do you want to be?' }],
    choices: [
      {
        id: 'senior_lead',
        label: 'Ask the senior doctor to take the lead.',
        tags: HELP,
        effects: { exhaustion: 3, judgment: 4, trust: 2 },
        flags: { help: 1 },
        consequence: (s) => [
          s.flags.seniorInformed
            ? 'Dr. Reyes was already planning to. "Good. Take the first bay with me, and stay where I can see you."'
            : '"Dr. Reyes, can you lead this one? I\'m not at my sharpest."',
          'She takes command calmly. With someone else holding the whole picture, you can do one job well instead of three badly.',
        ],
        journal: 'Asked Dr. Reyes to lead the incoming emergency.',
      },
      {
        id: 'team_daniel',
        label: 'Work with Daniel as a team.',
        enabled: (s) => !isTrustLow(s) && !isExhausted(s),
        lockedText: (s) =>
          isTrustLow(s)
            ? "Daniel has already paired up with someone else. He didn't look your way."
            : "You can't keep pace with him right now. You'd slow him down.",
        effects: (s) => (isTrustHigh(s) ? { trust: 8, exhaustion: 2, judgment: 3 } : { trust: 8, exhaustion: 5, judgment: 2 }),
        flags: { team: 1 },
        consequence: () => [
          'You and Daniel take the second patient together. He calls out what he sees; you confirm; he catches the one thing you miss.',
          'It\'s the smoothest twenty minutes of the night. You\'d forgotten what it felt like to not be alone in a room.',
        ],
        journal: 'Worked side by side with Daniel during the emergency.',
      },
      {
        id: 'need_takeover',
        label: (s) =>
          isTrustHigh(s) ? "Accept Daniel's offer to take over your patients." : 'Explain that you need someone to take over.',
        tags: HELP,
        effects: { exhaustion: -4, trust: 4 },
        flags: { help: 1, honest: 1, handoffPlanned: true },
        consequence: (s) => [
          isTrustHigh(s)
            ? '"Yes. Please. Take them." Daniel doesn\'t hesitate. He never did.'
            : '"I need someone to take over my patients. I\'m not safe to run this right now."',
          'Saying it costs you something. But the team absorbs it smoothly, and every patient still gets a doctor with a clear head.',
        ],
        journal: 'Told the team you needed someone to take over.',
      },
      {
        id: 'solo_manage',
        label: 'Attempt to manage everything independently.',
        effects: (s) =>
          isExhausted(s) || isJudgmentLow(s)
            ? { exhaustion: 14, judgment: -10, trust: -14 }
            : { exhaustion: 14, judgment: -10, trust: -6 },
        flags: (s) => (isExhausted(s) || isJudgmentLow(s) ? { solo: 1, nearMiss: 1 } : { solo: 1 }),
        consequence: (s) =>
          isExhausted(s) || isJudgmentLow(s)
            ? [
                'You try to hold all three patients in your head. You can\'t.',
                'You give an instruction meant for one bay to the wrong nurse. Dr. Reyes catches it mid-sentence and quietly takes over. Nobody is harmed — this time. Everybody saw.',
              ]
            : [
                'You move fast, calling out orders, bouncing between bays.',
                'You get through it. But you had to ask the same question twice, and the team ended up working around you rather than with you.',
              ],
        journal: 'Tried to handle the emergency entirely by yourself.',
      },
    ],
    next: 'c3_handoff',
  },

  c3_handoff: {
    id: 'c3_handoff',
    chapter: 3,
    decision: 11,
    time: '6:42 AM',
    title: 'The Handoff',
    backdrop: 'handoff',
    narration: (s) => [
      'The end of your shift is approaching. Grey light is starting to collect at the edges of the windows.',
      'You sit down with the incoming doctor, Dr. Sam Okafor — rested, coffee in hand, ready to listen.',
      ...when(s.flags.handoffPlanned, 'Because you started handing things over early, half your list is already organized and marked.'),
      ...when(isJudgmentLow(s), 'You look at your notes. Some of them are in handwriting you barely recognize as your own.'),
    ],
    dialogue: () => [{ speaker: 'Dr. Okafor', line: 'Walk me through it. What happened tonight, and what still needs attention?' }],
    choices: [
      {
        id: 'complete',
        label: 'Give a complete and honest handoff.',
        tags: HELP,
        enabled: (s) => !isJudgmentLow(s),
        lockedText: "There are gaps in your notes you can't fill from memory right now.",
        effects: { judgment: 4, trust: 5 },
        flags: { handoff: 'complete' },
        consequence: () => [
          'You go patient by patient: what happened, what\'s pending, what worries you. You include the near-miss with the Hollis charts.',
          'Okafor writes steadily. "This is a good handoff," she says. "I know exactly where to start."',
        ],
        journal: 'Gave a complete, honest handoff.',
      },
      {
        id: 'daniel_organize',
        label: 'Ask Daniel to help organize the information.',
        tags: HELP,
        enabled: (s) => !isTrustLow(s),
        lockedText: "Daniel is with a patient. He doesn't look up when you call his name.",
        effects: { trust: 6, judgment: 3 },
        flags: { handoff: 'assisted', team: 1 },
        consequence: () => [
          'Daniel pulls up a chair. Between your memory and his notes, the night reassembles itself in order.',
          'Okafor looks between the two of you. "You two work well together." Daniel grins. You find that you do, too.',
        ],
        journal: 'Organized the handoff together with Daniel.',
      },
      {
        id: 'verify',
        label: 'Admit that there are details you need to verify.',
        tags: HELP,
        effects: { judgment: 6, trust: 3 },
        flags: { handoff: 'verified', honest: 1 },
        consequence: () => [
          '"Honestly, there are a few things I\'m not sure about. Can we check them against the chart together?"',
          'Okafor nods. "Always better than guessing." It takes twelve extra minutes. Every one of them is worth it.',
        ],
        journal: 'Admitted gaps in your memory and verified them together.',
      },
      {
        id: 'leave_early',
        label: 'Leave without properly communicating everything.',
        effects: { trust: -15 },
        flags: { handoff: 'abandoned' },
        consequence: () => [
          '"It\'s all in the notes." You stand up before she can ask anything else.',
          'It isn\'t all in the notes. You both know it. Okafor watches you go, then picks up the phone to call Amara.',
        ],
        journal: 'Left without giving a proper handoff.',
      },
    ],
    next: 'c3_last',
  },

  c3_last: {
    id: 'c3_last',
    chapter: 3,
    decision: 12,
    time: '7:08 AM',
    title: 'The Last Decision',
    backdrop: 'dawn',
    narration: (s) => [
      'The sun begins to rise outside the hospital windows. You look around the emergency department.',
      'The night has changed you more than you expected.',
      ...when(isTrustLow(s), 'Daniel stands by the doors with his coat on. He almost leaves without saying anything. Almost.'),
      ...when(!isTrustLow(s), 'Daniel sits down beside you, two paper cups of tea in his hands. He passes you one.'),
    ],
    dialogue: (s) => [
      {
        speaker: 'Daniel',
        line: isTrustLow(s)
          ? 'One question before I go. If you could do tonight again, would you do anything differently?'
          : 'If you could do tonight again, would you do anything differently?',
      },
    ],
    choices: [
      {
        id: 'help_earlier',
        label: 'Recognize that you should have asked for help earlier.',
        tags: HELP,
        flags: { reflection: 'help_earlier' },
        consequence: () => ['"I\'d ask for help sooner. Before it got hard, not after."'],
        journal: 'Recognized you should have asked for help earlier.',
      },
      {
        id: 'teamwork',
        label: 'Realize that teamwork matters more than working alone.',
        flags: { reflection: 'teamwork' },
        consequence: () => ['"I\'d stop trying to do it alone. The team is the point."'],
        journal: 'Realized teamwork matters more than working alone.',
      },
      {
        id: 'push_through',
        label: 'Believe that you simply needed to push through.',
        flags: { reflection: 'push_through' },
        consequence: () => ['"No. I just needed to push through. That\'s the job."'],
        journal: 'Decided you simply needed to push through.',
      },
      {
        id: 'underestimated',
        label: 'Admit that you underestimated how exhausted you were.',
        flags: { reflection: 'underestimated', honest: 1 },
        consequence: () => ['"I didn\'t realize how tired I was. Not until it was almost too late."'],
        journal: 'Admitted you underestimated your own exhaustion.',
      },
    ],
    next: '__ending',
  },

  // =============================================================
  // CRITICAL EXHAUSTION EVENT (triggers when exhaustion >= 100)
  // =============================================================
  [CRITICAL_SCENE_ID]: {
    id: CRITICAL_SCENE_ID,
    chapter: null,
    decision: null,
    isEvent: true,
    time: (s) => SCENES[s.returnSceneId]?.time ?? '—',
    title: 'Critical: The Edge',
    backdrop: 'critical',
    narration: () => [
      'The floor tilts. Just slightly. Then a little more.',
      'The monitors around you blur into streaks of green light, and the sound of the department drains away as if someone has pulled a plug.',
      'You are sitting on the floor. You don\'t remember sitting down.',
      'Dr. Reyes is kneeling in front of you. Amara is holding a cup of water you didn\'t see her bring.',
    ],
    dialogue: () => [{ speaker: 'Dr. Reyes', line: "Look at me. You're done for a while. That's not a request." }],
    choices: [
      {
        id: 'accept_help',
        label: 'Let them help you sit down properly and rest.',
        tags: HELP,
        effects: { exhaustion: -25, energy: 10, judgment: -4, trust: 6 },
        flags: { critical: 1, help: 1, honest: 1 },
        consequence: () => [
          'You let them walk you to the on-call room. You don\'t argue. You don\'t have anything left to argue with.',
          'Forty minutes later you wake up, shaky but present. Dr. Reyes has redistributed your patients. "We\'ll talk about this later," she says. "Not as a punishment. As a plan."',
        ],
        journal: 'Collapsed from exhaustion — and accepted help.',
      },
      {
        id: 'wave_off',
        label: 'Wave them off and get back on your feet.',
        effects: { exhaustion: -10, judgment: -10, trust: -12 },
        flags: { critical: 1, solo: 1, ignoredWarnings: 1 },
        consequence: () => [
          '"I\'m fine. I just stood up too fast." You get to your feet, holding the counter.',
          'Nobody believes you. Dr. Reyes doesn\'t argue — she quietly reassigns two of your patients and writes something down.',
        ],
        journal: 'Collapsed from exhaustion — and refused to stop.',
      },
    ],
    next: '__return',
  },
};

export const SCENE_ORDER = [
  'c1_waiting',
  'c1_patients',
  'c1_staffroom',
  'c1_vending',
  'c2_first_warning',
  'c2_unfamiliar',
  'c2_argument',
  'c2_break',
  'c3_final_warning',
  'c3_unexpected',
  'c3_handoff',
  'c3_last',
];
