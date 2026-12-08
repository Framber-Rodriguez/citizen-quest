# Connecting Firebase (free)

Citizen Quest uses Firebase for two optional things:

1. **Anonymous usage counts**: how many devices use the app, from which states, and how many
   quizzes, practice interviews and English rounds are finished. No names, emails or ZIP codes.
2. **Sign in with Google**: learners who want to can save their progress and continue on
   another device. You can see the list of accounts in the Firebase console.

Everything fits in Firebase's free **Spark** plan. The Spark plan has no credit card and cannot
charge you. If a limit is ever reached, that feature pauses until the next day.

Until `js/firebase-config.js` is filled in, both features are switched off and the app works
exactly as before.

## Steps (about 10 minutes)

1. Go to <https://console.firebase.google.com> and sign in with your Google account.
2. **Create a project** named `citizen-quest`. When it asks about Google Analytics, you can
   turn it off (the app has its own anonymous counts).
3. On the project home page, click the **web icon `</>`** ("Add app"). Nickname:
   `Citizen Quest web`. Do **not** check "Firebase Hosting". Click **Register app**.
4. Firebase shows a `firebaseConfig` block. Copy these four values into
   `js/firebase-config.js` (or send them to the person helping you):
   `apiKey`, `authDomain`, `projectId`, `appId`. They are not secret.
5. In the left menu, open **Build → Authentication → Get started**.
   - **Sign-in method** tab → **Google** → turn on **Enable**, pick your support email → **Save**.
   - **Settings** tab → **Authorized domains** → **Add domain** → `framber-rodriguez.github.io`.
6. Open **Build → Firestore Database → Create database**.
   - Location: `nam5 (United States)`.
   - Start in **production mode**.
7. In Firestore, open the **Rules** tab. Replace everything with the contents of
   [`firestore.rules`](../firestore.rules) and click **Publish**.

## Where to see your numbers

| What | Where |
| --- | --- |
| People who signed in (name, email, sign-up date, last sign-in) | Firebase console → Authentication → **Users** |
| Devices, states, finished practice (live) | The app's **Community** page: <https://framber-rodriguez.github.io/citizen-quest/#stats> |
| The raw data | Firebase console → Firestore Database → **Data** (`visitors`, `events`, `users`) |

For a presentation, the Community page is the easiest to show: it lists total devices, active
devices in the last 30 days, 7 days and 24 hours, finished quizzes and interviews, and the top
states.

## Notes

- A "device" is one phone or computer. One person using two devices counts twice, and clearing
  the browser's data counts as a new device.
- Learners can turn off anonymous counts in **My state & settings**.
- The rules in `firestore.rules` only allow the exact anonymous fields to be written, and only let
  a signed-in learner read their own progress.
- To delete a learner's account when asked: Authentication → Users → ⋮ → Delete account, then
  delete their document in Firestore → `users`.
