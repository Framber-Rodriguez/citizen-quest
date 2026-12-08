# Updating the answers

Most of the 128 answers never change. A few depend on **who is in office**, so they need a
check after every election. This page lists what to update and where.

## Answers that change with elections

| Question | What it asks | Where the answer lives |
| --- | --- | --- |
| 23 | One of your state's U.S. senators | `js/data/states.js` → `senators` / `senators27` |
| 29 | Your U.S. representative | Typed in by the learner (it depends on the street address) |
| 61 | Your governor | `js/data/states.js` → `governor` / `governor27` |
| 62 | Your state capital | `js/data/states.js` → `capital` |
| 30 | Speaker of the House | `js/data/civics.js` (today) and `NEXT_SPEAKER` in `js/officials.js` (from January 3, 2027) |
| 38–39 | President, Vice President | `js/data/civics.js` |
| 57 | Chief Justice | `js/data/civics.js` |

## How date switching works

The app already knows the results of the November 2026 elections:

- `senators27` takes over on `SENATE_CHANGE` (January 3, 2027).
- `governor27: [name, "YYYY-MM-DD"]` takes over on that state's inauguration day.
- `note27: [english, spanish]` shows a short note on the senator question.

After the change dates pass, move the new names into `senators` / `governor` and delete the
`…27` fields. Then update `DATA_CHECKED` at the top of `states.js`.

## Before you push

```
node scripts/check-data.mjs
```

It checks that every question has an answer, three wrong choices and Spanish text, that every
state, D.C. and territory has all four state answers, that sample ZIP codes map to the right
state, and that the English sentences only use words from the official USCIS lists. GitHub
runs the same check on every push.

Also bump `VERSION` in `sw.js` so phones that saved the app download the new files.

## Sources

- USCIS 2025 civics test: <https://www.uscis.gov/citizenship/find-study-materials-and-resources>
- Senators: <https://www.senate.gov/senators/>
- Governors: <https://www.nga.org/governors/>
- Representatives: <https://www.house.gov/representatives/find-your-representative>
