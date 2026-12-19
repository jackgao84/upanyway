/**
 * Quick answers for "What actually happened?" (required, but quick: tap one or type a line). Plain
 * facts in her voice, for all three ways it can go.
 */
export const HAPPENED_CHIPS: readonly string[] = [
  'I did it, and it was fine',
  'My voice wobbled, but I said it',
  'Nobody minded at all',
  'It was over really fast',
  'Someone helped me',
  'I did part of it',
  'It didn’t go how I planned',
  'People smiled',
  'I was shaky, then OK',
  'I forgot what to say, then remembered',
  // A slip in the middle isn't the end of it.
  'I slipped up, and I kept going',
  // So the chips never suggest that it always went fine.
  'It was still scary, and I did it anyway',
]

/**
 * Quick answers for "What would you tell a friend who did that?" (optional, after a slip): kind, plain
 * words she might say to a friend, so she can try them on for herself. Never "be brave" or "don't be
 * scared": the fear is allowed.
 */
export const FRIEND_CHIPS: readonly string[] = [
  'Slips happen to everyone',
  'You kept going, and that counts',
  'It was still worth doing',
  'Nobody remembers the slip for long',
  'I’d still want to watch you again',
]
