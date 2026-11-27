# Password Strength Lab

A browser-based password analyzer built with **HTML5, CSS3 and vanilla JavaScript** (no libraries).

**Live demo:** https://priyanshamulani2096-bit.github.io/password-strength-lab/

## Features
- Live entropy estimate as you type
- Cracking-time estimates for online, offline fast-hash and GPU-cluster attackers
- Detects common passwords, keyboard/alphabet runs, repeated characters and predictable year endings
- Improvement tips
- Secure password generator using `crypto.getRandomValues` (rejection sampling to avoid modulo bias)
- Responsive layout, light/dark theme, accessible (ARIA live regions, focus styles, reduced-motion support)

## Tech
- **HTML5:** semantic structure, ARIA attributes
- **CSS3:** custom properties, Grid, Flexbox, media queries (`prefers-color-scheme`, `prefers-reduced-motion`)
- **JavaScript (ES5+):** DOM manipulation, event handling, Clipboard API, Web Crypto API

## Privacy
Everything runs client-side. No password is stored or sent anywhere.

## Run locally
Open `index.html` in any modern browser.
