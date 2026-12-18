/**
 * Content for the About and Beyond code pages of the journal (and the plain
 * view). Bracketed text is a placeholder for Jaden to fill in; everything
 * else comes from what Jaden has shared. Don't invent facts here.
 */

export const about = {
  intro: [
    "I am a 20-year-old student at John Abbott College, finishing up Computer Science. I love working on fun and meaningful projects that I can get really invested in and passionate about.",
    "I graduate in the winter of 2027, and from there I hope to keep learning wherever I may end up. I've always had an interest in computers and creating, and I think computer science is the perfect combination of the two, allowing us to create amazing things.",
  ],
  photoCaption: "more photos from the trail soon",
  photo: { src: "/media/me.jpg", alt: "Portrait of Jaden Mayoff" },
  /** Skills written as field notes: a label and a short note. */
  skills: [
    { label: "Languages", note: "C#, JS, Python and Kotlin" },
    { label: "Frameworks & tools", note: ".NET Core, React, GitHub" },
    { label: "Practices", note: "[testing, Git, agile, accessibility]" },
    {
      label: "Currently learning",
      note: "Game and application development",
    },
  ],
  /** "Next up" box on the About page. */
  nextUp:
    "Finishing up my studies at John Abbott College and starting my stage next semester at Syvra in Montreal.",
};

export interface BeyondItem {
  title: string;
  note: string;
  /** Short handwritten aside. */
  aside?: string;
}

/** Beyond code: one journal spread. Kept as a list so more spreads could be added later. */
export const beyond: {
  heading: string;
  label: string;
  items: BeyondItem[];
  caption: string;
  /** Optional photo on the right-hand page, e.g. { src: '/media/dogs.jpg', alt: '…' }. */
  photo?: { src: string; alt: string };
}[] = [
  {
    heading: "Life beyond code",
    label: "BEYOND CODE",
    caption: "fig. a: field tracks and the acoustic",
    items: [
      {
        title: "My pets",
        note: "I have two great golden retrievers, along with two cats and a snake. My pets are very important in my life. I have also been volunteering regularly at a horse rescue for over 13 years, where there was a horse very special to me.",
        //aside: "",
      },
      {
        title: "Nature",
        note: "Along with my pets, nature is also very important to me. I love being able to go out hiking and exploring in nature every chance I get. My gym course this past semester let me go on walks in the forest almost every class. In that class we made nature journals, which is where I got the inspiration for this portfolio.",
      },
      {
        title: "Music",
        note: "I also love music, priding myself on my minutes listened on Spotify. I have also been learning the guitar, which has been a lot of fun.",
      },
      {
        title: "The gym",
        note: "I have been regularly going to the gym since the summer of 2025. I find it a great place to push myself, and it improves so many aspects of life.",
      },
      {
        title: "Games",
        note: "I've played video games most of my life, such as Minecraft, Rainbow Six Siege and The Last of Us. Through them I've had great moments and even greater bonds.",
      },
      {
        title: "Volunteering at A Horse Tale Rescue",
        note: "In 2013 my family visited a horse rescue named A Horse Tale Rescue. Ever since then, I have been volunteering there regularly, some months and years more than others. I've learned so much through my years of volunteering and it will always be special to me.",
      },
    ],
  },
];
