---
title: "Oathbreaker"
order: 3
date: "December 2026"
status: "Finished"
context: "Game Programming final project, John Abbott College (with Christopher Cardoza)"
stack: ["JavaScript", "HTML Canvas", "JSDoc", "itch.io"]
repo: "https://github.com/JadenMayoff/Oathbreaker"
demo: "https://jadenmayoff.itch.io/oathbreaker"
demoLabel: "Play it on itch.io"
sketch: oath
caption: "fig. 3: a sword in the earth, an oath left behind"
marginNote: "block just as the blow lands"
media:
  - video: '/media/oathbreaker/highlights.mp4'
    alt: 'Highlights from a full playthrough of Oathbreaker, from the title screen to the golem fight and victory'
    caption: 'highlights'
  - images:
      - { src: '/media/oathbreaker/title.webp', alt: 'The Oathbreaker title screen, two knights on either side of the menu' }
    caption: 'the title screen'
  - images:
      - { src: '/media/oathbreaker/how-to-play.webp', alt: 'The How to Play screen listing the controls and the goal' }
    caption: 'how to play'
  - images:
      - { src: '/media/oathbreaker/wave3-slash.webp', alt: 'Wave 3: the knight slashes through an enemy while souls rise from a fallen foe' }
    caption: 'wave 3'
  - images:
      - { src: '/media/oathbreaker/wave5-parry.webp', alt: 'Wave 5: a parried enemy bursts into flame next to the knight' }
    caption: 'a parry in wave 5'
  - images:
      - { src: '/media/oathbreaker/soul-shrine.webp', alt: 'The Soul Shrine menu, spending souls on max health, attack damage, heavy cooldown and flasks' }
    caption: 'the soul shrine'
  - images:
      - { src: '/media/oathbreaker/boss-phase1.webp', alt: 'The golem boss towering over the knight in the courtyard, phase 1' }
    caption: 'the golem, phase 1'
  - images:
      - { src: '/media/oathbreaker/boss-flame.webp', alt: 'The golem erupting in flame during phase 3' }
    caption: 'phase 3 flames'
  - images:
      - { src: '/media/oathbreaker/victory.webp', alt: 'The Victory screen: the courtyard is yours' }
    caption: 'victory'
---

## Observations

A 2.5D top-down souls-like. Hold a castle courtyard through five waves, spend the souls
enemies drop on upgrades between waves, then take down a golem with three phases.

## Field notes

- Built the light attack combo and the heavy attack with its cooldown.
- Built blocking and parrying: a well-timed block staggers the attacker for double damage.
- Also made the game feel, menus, HUD and most of the sound.
