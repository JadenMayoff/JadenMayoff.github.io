/**
 * Content for the About and Beyond code pages of the journal (and the plain
 * view). Bracketed text is a placeholder for Jaden to fill in; everything
 * else comes from what Jaden has shared. Don't invent facts here.
 */

export const about = {
  intro: [
    "[A short intro in your own words: who you are, what you're studying, and what kind of work you enjoy.]",
    '[One or two sentences on your background: where you study, when you graduate, what got you into computer science.]',
  ],
  photoCaption: '[a caption for your photo]',
  /** Skills written as field notes: a label and a short note. */
  skills: [
    { label: 'Languages', note: '[e.g. the languages you use most]' },
    { label: 'Frameworks & tools', note: '[frameworks, libraries, tools]' },
    { label: 'Practices', note: '[testing, Git, agile, accessibility…]' },
    { label: 'Currently learning', note: '[something you are learning right now]' },
  ],
  /** "Next up" box on the About page. */
  nextUp: 'Starting my stage next semester at [company]. [What you will be working on there.]',
};

export interface BeyondItem {
  title: string;
  note: string;
  /** Short handwritten aside. */
  aside?: string;
}

/** Beyond code, split over two journal spreads. */
export const beyond: { heading: string; label: string; items: BeyondItem[]; sketch: 'paw' | 'guitar'; caption: string }[] = [
  {
    heading: 'Outdoors & animals',
    label: 'BEYOND CODE · I',
    sketch: 'paw',
    caption: 'fig. a: field tracks, two goldens and a horse',
    items: [
      {
        title: 'Two golden retrievers',
        note: '[A line or two about your goldens: their names, what they are like.]',
        aside: 'usually asleep on the couch',
      },
      { title: 'A horse', note: '[A line or two about your horse and what you do together.]' },
      { title: 'Nature', note: '[Forests, lakes, hiking… what you like to do outside.]' },
    ],
  },
  {
    heading: 'Music, training & play',
    label: 'BEYOND CODE · II',
    sketch: 'guitar',
    caption: 'fig. b: the acoustic, still learning',
    items: [
      { title: 'Acoustic guitar', note: "I'm learning to play acoustic guitar. [What you are practising right now.]" },
      { title: 'The gym', note: '[What training means to you: routine, discipline, goals.]' },
      {
        title: 'Games',
        note: 'Minecraft, Rainbow Six Siege and The Last of Us. [What you enjoy about them.]',
      },
      { title: 'Community', note: '[Any volunteering or community involvement. Remove this item if none.]' },
    ],
  },
];
