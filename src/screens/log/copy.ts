/**
 * Words on the log flow (#/log, #/log/did/:id), the ideas screen and Plans (#/plans). Narrator copy
 * states no morals and never counts, dates or nags; anything the goat says lives in
 * content/goatLines.ts. Apostrophes are curly (’) as everywhere else on screen.
 */
import { SETUP_COPY } from '../../content/copy'

export const LOG_COPY = {
  back: 'Back',
  toCamp: 'Back to camp',
  toPlans: 'Back to Something real',
  next: 'Next',
  /** Pressure scale hint under both weather questions. */
  tapWeather: '0 is no pressure at all. 10 is huge.',
  what: {
    q: 'What’s the brave thing?',
    label: 'The brave thing',
    placeholder: 'Type it here…',
    pick: 'Pick an idea',
  },
  ideas: {
    title: 'Pick an idea',
    /** ALWAYS at the top of the ideas screen (the brief: brave vs dangerous). */
    brave: SETUP_COPY.brave.title,
    care: SETUP_COPY.brave.care,
    jump: 'Jump to a group of ideas',
    extra: 'Extra ideas',
    oopsTag: 'Oops',
    /** No cards to show (a grown-up hid them all). */
    none: { title: 'No idea cards right now', text: 'Go back and type your brave thing in your own words.' },
  },
  /** Showing a project (Decision 106): who for, smallest first; each fills in the words below it. */
  who: {
    q: 'Who will you show?',
    hint: 'Tap one, or change the words. It doesn’t have to be finished.',
    label: 'What I’ll show',
    home: 'Someone at home',
    friend: 'A friend',
    few: 'A few people',
    text: {
      home: (thing: string) => `Show someone at home: ${thing}`,
      friend: (thing: string) => `Show a friend: ${thing}`,
      few: (thing: string) => `Show a few people: ${thing}`,
    },
  },
  forecast: {
    q: 'How much pressure is on this one?',
    label: 'How much pressure is on this one? 0 to 10',
  },
  /** Optional, before: how finished it feels. A number she picks, read back on her stone only. */
  howFinished: {
    q: 'How finished does it feel?',
    hint: 'Only if you want to. 0 is just started, 10 is all done.',
    label: 'How finished does it feel? 0 to 10',
    /** Asked after she has done it. */
    qDid: 'How finished did it feel?',
    labelDid: 'How finished did it feel? 0 to 10',
  },
  willNotice: {
    q: 'If you slip, will anyone notice?',
    hint: 'Only if you want to. Make a guess, and you can check afterwards.',
    nobody: 'Nobody will notice',
    someone: 'Someone might notice',
    everyone: 'Everyone will notice',
    unsure: 'I’m not sure',
  },
  worry: {
    q: 'Which part will be hardest?',
    hint: 'Only if you want to. One line is plenty.',
    label: 'The hardest part',
    placeholder: 'Probably…',
  },
  when: {
    q: 'Have you done it yet?',
    later: 'I’ll do it later',
    laterHint: 'It waits in your Plans.',
    did: 'I already did it!',
    didHint: 'Tell me how it went.',
  },
  really: {
    q: 'How much pressure was there, really?',
    label: 'How much pressure was there, really? 0 to 10',
  },
  happened: {
    q: 'What actually happened?',
    hint: 'Tap one, or write your own.',
    label: 'What happened',
    placeholder: 'Type what happened…',
  },
  outcome: {
    q: 'How did it go?',
    nailed: 'Nailed it',
    wobbly: 'Wobbly, but I did it',
    flopped: 'Flopped — and I’m still here',
  },
  /** Optional, after: every answer is as good as the others (someone noticing is fine too). */
  noticed: {
    q: 'Did anyone notice a slip?',
    hint: 'Only if you want to.',
    nobody: 'Nobody noticed',
    someone: 'Someone noticed',
    none: 'There wasn’t a slip',
    unsure: 'I’m not sure',
  },
  friend: {
    q: 'What would you tell a friend who did that?',
    hint: 'Only if you want to. Tap one, or write your own.',
    label: 'What I would tell a friend',
    placeholder: 'I would say…',
  },
  learned: {
    q: 'What would you change next time?',
    hint: 'If you like. Tap one, or write your own.',
    label: 'What I’d change next time',
    placeholder: 'Type it here…',
    /** Only after "Flopped — and I'm still here": her flop is framed in the museum too. */
    flop: 'It gets its own frame in the Hall of Flops too.',
    done: 'Add my stone',
  },
  ticket: {
    forecast: 'Forecast',
    really: 'Really',
    weather: (label: string, n: number) => `${label}, ${n}`,
  },
  savePlan: 'Save it for later',
  saved: 'Saved to your Plans.',
} as const

export const PLANS_COPY = {
  title: 'Something real',
  working: 'Working on',
  workingEmpty: 'A project is something you keep coming back to: a song, a dance, a swim stroke.',
  start: 'Start a project',
  next: (words: string) => `Next go: ${words}`,
  plans: 'Plans',
  plansEmpty: 'Nothing waiting. A brave thing you save for later goes here.',
  toCamp: 'Back to camp',
  newPlan: 'Log a brave thing',
  did: 'I did it!',
  notToday: 'Not today',
  smaller: 'Make it smaller',
  smallerTag: 'A smaller step',
  oopsTag: 'Oops Mission',
  forecastShort: 'Forecast',
  forecastLabel: (label: string, n: number) => `Forecast: ${label}, ${n}`,
  offer: {
    q: 'Make it smaller?',
    yes: 'Make it smaller',
    no: 'Not now',
  },
  /**
   * A plan's "No more changes after…" day (v6): the day she stops changing it and just practises it.
   * Her own choice, never a deadline: nothing happens on the day but the words.
   */
  lock: {
    set: 'Pick a no-more-changes day',
    change: 'Change the day',
    before: (day: string) => `No more changes after ${day}. Then I just practise.`,
    after: 'No more changes now. I just practise it.',
    title: 'No more changes after…',
    text: 'Pick a day. After it, you stop changing this and just practise it the way it is.',
    label: 'The day',
    save: 'Save the day',
    remove: 'Take the day off',
    cancel: 'Not now',
  },
  sheet: {
    title: 'Make it smaller',
    sub: 'Pick a smaller step. Your first plan stays too.',
    ownQ: 'What’s a smaller step?',
    ownLabel: 'My smaller step',
    ownPlaceholder: 'Type a smaller step…',
    forecastQ: 'How much pressure is on this step?',
    forecastLabel: 'How much pressure is on this step? 0 to 10',
    back: 'Back',
    next: 'Next',
  },
} as const
