<p align="center"><img src="icons/icon-192.png" width="96" alt=""></p>

<h1 align="center">Citizen Quest</h1>

<p align="center">
  Free practice for the U.S. citizenship test, in English and Spanish.<br>
  Created by <b>Framber Rodriguez</b><br>
  <b><a href="https://framber-rodriguez.github.io/citizen-quest/">Open the app →</a></b>
</p>

---

Citizen Quest helps people get ready for the naturalization interview. It is made for
beginners: short answers, easy words, read-aloud, and game-style practice. It works on
phones and computers, and it can be added to the home screen and used offline.

> **Not an official government site.** Citizen Quest is an independent study tool. It is not
> affiliated with USCIS or any government agency. Always check
> [uscis.gov](https://www.uscis.gov/citizenship) for official information.

## What's inside

The app is organized in three parts: **Study**, **Practice** and **You**. The home page shows a
step-by-step study path, how ready you are in each topic, and your state's answers.

| | |
| --- | --- |
| **Flashcards** | All 128 questions of the 2025 civics test, each with an "in easy words" explanation |
| **Quiz game** | Four colored answers, a timer and points |
| **Practice interview** | Works like the real test: up to 20 questions, 12 right to pass, 9 wrong ends it |
| **English test** | 34 reading questions and 34 writing sentences built only from the official USCIS word lists. Tap a word to hear it, read to the app with the microphone (where supported), or write what you hear and get word-by-word feedback |
| **Study guide** | Every question and answer on one page, searchable and printable |
| **About** | Sources, privacy, disclaimer and how to report a mistake |
| **Community** | How many people use the app: devices, active users, top states, finished practice (anonymous) |
| **Save progress** | Optional sign-in with Google to keep progress on any device |
| **My state** | Enter a ZIP code and the state questions (senators, governor, capital, representative) change to your answers |

### Answers for your state

Four questions depend on where you live. The learner types a ZIP code (or picks a state), and the
app fills in the answers for all 50 states, Washington, D.C., and the 5 territories, including the
special USCIS answers for D.C. and the territories (for example, "D.C. does not have a governor").
The app also knows the winners of the 2026 elections and switches to them on the day they take
office. Some states also show a local fact on related history questions.

The ZIP code is looked up **on the device**. Nothing is sent to a server, and progress is saved
only in the browser.

## Project layout

```
index.html              page shell (header, navigation, footer)
css/app.css             all styles (light and dark mode, phone and desktop)
js/
  main.js               start-up, router, header, welcome dialog
  store.js              saved progress and settings (localStorage)
  cloud.js              Firebase: optional Google sign-in and anonymous usage counts
  account.js            the "Save your progress" card
  firebase-config.js    Firebase project settings (empty = cloud features off)
  ui.js                 helpers: translation, speech, sounds, confetti, icons
  officials.js          turns the learner's state into answers for questions 23, 29, 61, 62
  card.js               the question card shared by all study modes
  data/
    civics.js           the 128 questions, answers, easy explanations and Spanish
    states.js           senators, governors and capitals for every state and territory
    zip.js              ZIP code → state
    english.js          reading and writing sentences, USCIS word lists
  views/                one file per screen (home, cards, guide, quiz, english, interview, state, about, more)
icons/                  app icons
scripts/
  check-data.mjs        checks all the data (runs on every push)
  serve.mjs             small local web server
  make-icons.mjs        draws the PNG icons
docs/UPDATING.md        how to update answers after an election
sw.js                   offline support
manifest.webmanifest    "Add to Home Screen" settings
```

There is no build step and nothing to install: it is plain HTML, CSS and JavaScript modules.

## Run it on your computer

You need [Node.js](https://nodejs.org).

```
node scripts/serve.mjs
```

Then open <http://localhost:8080>.

## Usage numbers and sign-in (Firebase, free)

The app can count how many devices use it and let learners sign in with Google to save progress.
Both use Firebase's free plan and are optional for learners. Setup: [docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md).
Access rules: [firestore.rules](firestore.rules). What is collected is listed on the app's About → Privacy page.

## Keep the answers up to date

Officials change after elections. See [docs/UPDATING.md](docs/UPDATING.md). Found a mistake?
[Report it](https://github.com/Framber-Rodriguez/citizen-quest/issues/new/choose). See also [CONTRIBUTING.md](CONTRIBUTING.md) and the [CHANGELOG](CHANGELOG.md).

## Creator

Citizen Quest was created by **Framber Rodriguez** as a personal project to help immigrants
across the United States prepare for the citizenship test.

## License

[MIT](LICENSE) © 2026 Framber Rodriguez
