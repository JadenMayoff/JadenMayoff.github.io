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
  photo: { src: '/media/me.jpg', alt: 'Portrait of Jaden Mayoff' },
  /** Skills written as field notes: a label and a short note. */
  skills: [
    { label: 'Languages', note: '[e.g. the languages you use most]' },
    { label: 'Frameworks & tools', note: '[frameworks, libraries, tools]' },
    { label: 'Practices', note: '[testing, Git, agile, accessibility…]' },
    { label: 'Currently learning', note: '[something you are learning right now]' },
  ],
  /** "Next up" box on the About page. */
  nextUp: 'Starting my stage next semester at Syvra in Montreal. [What you will be working on there.]',
};

export interface BeyondItem {
  title: string;
  note: string;
  /** Short handwritten aside. */
  aside?: string;
}

/** Beyond code: one journal spread. Kept as a list so more spreads could be added later. */
export const beyond: { heading: string; label: string; items: BeyondItem[]; caption: string }[] = [
  {
    heading: 'Life beyond code',
    label: 'BEYOND CODE',
    caption: 'fig. a: field tracks and the acoustic',
    items: [
      {
        title: 'Two golden retrievers',
        note: '[A line or two about your goldens: their names, what they are like.]',
        aside: 'usually asleep on the couch',
      },
      { title: 'A horse', note: '[A line or two about your horse and what you do together.]' },
      { title: 'Nature', note: '[Forests, lakes, hiking… what you like to do outside.]' },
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
