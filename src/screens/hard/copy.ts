/**
 * Words on Something hard (#/hard…; Decision 107). They must hold whatever she wrote, so nothing here
 * guesses what it was, cheers her on, or tells her how to feel. They must also be true: who can see it,
 * and that nobody is told.
 */
export const HARD_COPY = {
  title: 'Something hard',
  back: 'Back to camp',
  intro: 'Write down anything that’s hard. It doesn’t need to sound good, and you don’t have to fix it.',
  write: 'Write something',
  carryOn: 'Carry on writing',
  /** Under it: words she hasn't decided about are still in memory. */
  stillHere: 'Your words are still here. Open them to keep them or let them go.',
  kept: 'Kept',
  written: (when: string) => (when ? `Written ${when}` : 'Written down'),
  cantRead: 'This page can’t look for kept words right now. Try again later.',
  who: {
    title: 'Who can see it?',
    text: (device: string) =>
      `What you keep stays on this ${device}. It isn’t in the grown-ups’ pages or the game’s backups. Someone using this ${device} could still open this page. If the ${device} is lost or wiped, or the game is deleted or started over, it’s gone.`,
  },
  /** On every page of Something hard. */
  safe: 'Nobody is told what you write here. You can tell a grown-up you trust about anything, big or small. Please tell one if someone is hurting you, you feel like hurting yourself, or you don’t feel safe, even if you were told to keep it secret. Do the same if it’s happening to someone else. If they don’t help, tell another one.',
  test: 'Test mode: nothing written here is stored, and your climber’s own pages stay hidden.',
  writing: {
    q: 'What’s hard?',
    hint: 'Any words will do. You choose what happens to them after.',
    label: 'What’s hard',
    placeholder: 'Type it here…',
    next: 'Done writing',
    back: 'Back',
  },
  choose: {
    q: 'What do you want to do with it?',
    keep: 'Keep it',
    keepNote: (device: string) => `On this ${device}. Someone else who uses it could read it.`,
    testNote: 'Test mode: forgotten when the game closes.',
    show: 'Show a grown-up',
    showNote: 'You pick how to start.',
    letGo: 'Let it go',
    letGoNote: 'The words are deleted.',
    back: 'Back to your words',
    cantKeep: 'That couldn’t be kept. Your words are still here.',
  },
  letGo: {
    title: 'Let it go?',
    text: 'The words are deleted and can’t come back.',
    yes: 'Let it go',
    no: 'Not yet',
    cant: 'That didn’t work. Your words are still here.',
  },
  read: {
    back: 'Back to Something hard',
  },
  show: {
    q: 'How do you want to start?',
    hint: (device: string) => `Pick one, then hand over the ${device}.`,
    back: 'Back',
    /** `words`: her words are on the card too. */
    openers: [
      { text: 'Please just listen first.', words: true },
      { text: 'Please read this. It’s hard to say out loud.', words: true },
      { text: 'I need help with this.', words: true },
      { text: 'Can we talk? I’ll tell you myself.', words: false },
    ],
    withWords: 'With what you wrote',
    noWords: 'Without what you wrote',
    grownup: 'For the grown-up',
    grownupText:
      'Start with “Thank you for telling me.” Listen to the end before you answer, then ask what would help. If you need to tell someone else, say who and why. If someone is being hurt, might hurt themselves or isn’t safe, get help today.',
    done: 'Done',
    /** After any card: her words are on the next page, and the grown-up may still be holding the iPad. */
    returned: {
      q: (device: string) => `Is the ${device} back with you?`,
      hint: 'If you’re the grown-up, please hand it back now.',
      yes: 'Yes, it’s me',
    },
  },
} as const
