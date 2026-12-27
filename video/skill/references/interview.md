# The interview

Do the homework first, then ask everything in **one message**. People answer a short list with guesses in it; they ignore a form. Use whatever question tool you have, or plain text. Leave out anything you already know for certain.

## Ask

1. **The mark.** "Is this your logo file? Is there a simple one-colour version?" An SVG or a PNG with a clear background is best. If the mark must always keep its own colours, set `mark.keepColor`.
2. **What it does, in things.** "Finish this: people use us to ___, ___ and ___." You want short nouns and verbs for `words`, not positioning.
3. **How you talk.** "Send two or three lines you are proud of, or a post that sounded like you." Real sentences go in `lines` as written, with their capitals and full stops.
4. **Your world.** "If I walked into the room where someone is using this, what is on the table? What did they use before you existed?" This is the most useful answer in the whole interview. Ask a follow-up if it comes back abstract.
5. **Taste.** "Name a brand, a record sleeve, a shop or a poster you love the look of. And one thing you never want to see." What they hate is often clearer than what they love. Put it in `avoid` and in your own notes.
6. **Four quick ones, a or b:** loud or quiet? playful or serious? packed or clean? made by hand or made by machine?
7. **Where it is going.** X or a site: `wide`. Instagram feed: `feed` or `square`. Stories, Reels, TikTok: `tall`.

## Turn answers into settings

| They say | You set |
|---|---|
| loud / quiet | `dials.loud` 0.9 / 0.1. Loud opens up many hues and big type |
| playful / serious | `dials.play` 0.9 / 0.1. Playful brings stars, pixels, flowers |
| packed / clean | `dials.clean` 0.1 / 0.9 |
| by hand / by machine | `dials.hand` 0.9 / 0.1. Hand brings crayon, cut paper, rough prints |
| "only our colours" | `fix: { "stance": "house" }` |
| "black and white mostly" | `fix: { "stance": "ink" }` |
| "no retro computer stuff" | `avoid: ["glyph", "dither"]` |
| "no phones, it is not an app" | `avoid: ["phone-list", "phone-chat", "window"]` |
| a brand they love | name to yourself *why* it works (few colours, big type, rough print) and set for that. Never copy its marks, layouts or pictures |

Middle values are fine and are the default. Do not push every dial to an end.

## If they have almost nothing

No logo: offer to use the first letter or a simple shape as a stand-in, and say it is one. One colour is enough; the dealer builds the rest. No copy: write three plain lines, show them, and get a yes before they go in a film with the brand's name on it.
