import Link from 'next/link'

const GAME_COPY: Record<string, { title: string; intro: string; bullets: string[]; btn?: string } > = {
  tapone: {
    title: 'Tap One – How to play',
    intro: 'Tap exactly when your category glows to chain perfect hits and build your streak.',
    bullets: [
      'Watch the 4 categories. Only your assigned one counts.',
      'Tap only while your category is highlighted.',
      'Each round speeds up slightly. A miss breaks the streak.',
      'Score rewards precision and long streaks.'
    ],
  },
  connections: {
    title: 'Connections – How to play',
    intro: 'Find 4 hidden groups of 4 cards linked by a theme (origin, guild, trait…).',
    bullets: [
      'Select four cards that share the same hidden theme.',
      'You have limited mistakes—choose carefully.',
      'Some cards may fit multiple themes; deduce the strongest link.',
      'Finish faster for a better time.'
    ],
  },
  grid: {
    title: 'Memory Cards – How to play',
    intro: 'Flip cards and memorize their positions to match all pairs.',
    bullets: [
      'Each pair can be the same character or share guild/origin/abilities.',
      'Flip two at a time: matched pairs stay revealed.',
      'Finish with the lowest time and moves for a better score.'
    ],
  },
  'anime-grid': {
    title: 'Solo Leveling Tic Tac Toe – How to play',
    intro: 'Place characters so every tile satisfies the row and column constraints.',
    bullets: [
      'Each axis shows constraints (guild, origin, abilities, class, power).',
      'A placement must satisfy both intersecting constraints.',
      'Solve the full board; faster time ranks higher.'
    ],
  },
  wordle: {
    title: 'Anime Wordle – How to play',
    intro: 'Guess the character in a few tries. Hints show attribute matches.',
    bullets: [
      'Type a character and submit to see feedback.',
      'Use hints across guild, origin, class, abilities and power.',
      'Narrow down logically to find the target.'
    ],
  },
  'higher-lower': {
    title: 'Higher or Lower – How to play',
    intro: 'Decide if the next power rating is higher or lower than the current one.',
    bullets: [
      'Look at the current power rating displayed.',
      'Predict the next card: higher or lower?',
      'Build the longest streak; one mistake ends the run.'
    ],
  },
  SoloLevelingdle: {
    title: 'SoloLevelingdle – How to play',
    intro: 'Deduce the target character using feedback on attributes.',
    bullets: [
      'Each guess reveals matches/mismatches for guild, origin, class, abilities, power.',
      'Use the clues to quickly zero-in on the target.'
    ],
  },
  'crew-quiz': {
    title: 'Guild Quiz – How to play',
    intro: 'Type every guild/origin member before the timer ends your run.',
    bullets: [
      'Enter names; correct ones auto-complete and score.',
      'Time bonuses/penalties keep the pace intense.',
      'Clear all members to finish.'
    ],
  },
  impostor: {
    title: 'Impostor – How to play',
    intro: 'Identify the odd character out that breaks the hidden theme.',
    bullets: [
      'Study the set and find the one that does not belong.',
      'Themes may involve guild, origin, class, abilities, or traits.',
      'Correct picks raise your streak; a mistake resets it.'
    ],
  },
};

export default function GameAboutPage({ params }: { params: { game: string } }) {
  const game = params.game;
  const info = GAME_COPY[game] || {
    title: 'How to play',
    intro: 'Read these quick rules, then jump into the game.',
    bullets: [ 'Have fun and aim for a new personal best!' ],
  };
  const playHref = `/games/${game}`;

  return (
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-10 max-w-4xl">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="order-2 md:order-1">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">{info.title}</h1>
            <div className="rounded-2xl border border-emerald-700/50 bg-black/50 backdrop-blur-sm shadow-lg p-5 md:p-6">
              <p className="text-emerald-100/90 mb-4">{info.intro}</p>
              <ul className="space-y-2 text-sm text-emerald-100 list-disc pl-5">
                {info.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              <div className="mt-5 flex gap-3">
                <Link href={playHref} className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">
                  PLAY NOW
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
