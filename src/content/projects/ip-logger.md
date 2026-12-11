---
title: 'IP Logger: what a server can see'
order: 2
date: 'November 2026'
status: 'Finished'
context: 'Security class final project, pair programmed with Luca Maiolo'
stack: ['Python', 'Flask', 'Supabase (Postgres)', 'Vercel', 'Leaflet']
repo: 'https://github.com/LucaMaiolo/very-very-very-safe-100-percent'
sketch: pinecone
caption: 'fig. 2: a pinecone, scales shut tight'
# TODO: your own words on why this one matters to you.
marginNote: 'finished, deployed and demoed to the class'
---

## Observations

A link redirector built to show what any web server learns about a visitor. A short link shows a
notice of exactly what is recorded, logs the IP, approximate location, browser and a few coarse
details, then forwards the visitor on. A password-protected dashboard groups visits by device
and maps them. Built for class only, with consent, and taken down after grading.

## Field notes

- Short links map to an allowlist of destinations instead of taking any URL, so it can't be used as an open redirect.
- Logged values are escaped so a visitor's headers can't inject code into the dashboard.
- [What you'd do differently next time]
