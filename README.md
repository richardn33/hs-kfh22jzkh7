# Handspeak

Speak with your hands: one hand shapes the vowels and the breath, the other makes the consonants.

Open it at https://richardn33.github.io/hs-kfh22jzkh7/

## Trial data

With each person's permission, Handspeak sends anonymous practice data: which moves are tried, how long they take,
whether they get the tick, which tips came up, hand measurements as numbers, and "How easy was that?" answers.
It never sends video, pictures, sound recordings or names. Each person gets a random ID instead.

Until a Google Form is connected, nothing leaves the phone: the data waits on the device (up to 500 rows) and is
sent once the form is set up.

### Connecting the Google Form

1. Make a blank form at forms.google.com. Add one question, type "Paragraph", called `data`.
2. In Settings, turn off collecting email addresses and turn off "Limit to 1 response".
3. In Responses, choose "Link to Sheets" so every row lands in a spreadsheet.
4. From the three-dot menu choose "Get pre-filled link", type `x` in the answer, press "Get link" and copy it.
5. Put the form address and the `entry.` number from that link into `CONFIG` at the top of `hs-log.js`.

Each row in the sheet is one event, written as JSON: `consent`, `measured`, `voice`, `item_done`, `item_skipped`,
`lesson_done`, `try_open`, `try_done`, `try_gaveup`, `rating`, `comment`, `taught`, `session`, `poem_line`,
`poem_done`, `poem_restart`.
