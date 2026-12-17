---
title: "heyloggy: what a server can see"
order: 2
date: "November 2026"
status: "Finished"
context: "Security class final project, pair programmed with Luca Maiolo"
stack: ["Python", "Flask", "Supabase", "Vercel", "Leaflet"]
repo: "https://github.com/LucaMaiolo/very-very-very-safe-100-percent"
sketch: trailcam
caption: "fig. 2: a trail camera, it logs whoever walks past"
# TODO: your own words on why this one matters to you.
marginNote: "finished, deployed and demoed to the class"
---

## Observations

An IP logger and link redirector that shows what any web server learns about its visitors. Each link shows a
notice of what gets recorded, logs the visit, then forwards you on; a private dashboard groups
visits by device on a map. Built for class, with consent, and taken down after grading.

## Field notes

- Links point to an allowlist of destinations, so it can't be abused as an open redirect.
- An admin page lets owners to view all of the data along with an easy way to create new redirect, allowing for an entertaining and interactive demo when presented in class.
