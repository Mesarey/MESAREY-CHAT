# Alaira Cards — Day and Month Content (v2, English)

Data source: `alaira-cards.en.json` (78 cards).
This document defines **which text from each card is used** in the daily card and the monthly reading.

---

## 0. Voice rules

1. **Warm, close and clear.** Like a friend who's been there.
2. **Short sentences.** One idea per sentence. ~20 words max.
3. **Never states facts about the reader.** Not "something hurt you", but "if something hurt you…". The card suggests; it doesn't guess.
4. **Never predicts.** Banned: destiny, energy, universe, sign, omen, "this will happen", "this month you will…".
5. **Gender-neutral.** Use "they" and neutral wording.
6. **Doable actions.** Something that takes minutes or one concrete gesture.
7. **No guilt.** Avoid "should" and "must". Prefer "try", "pick", "give yourself".
8. **Plain, friendly English.** Easy to read for non-native speakers.
9. **Never use** the words *tarot*, *arcana*, *destiny* or *reversed*.

---

## 1. Daily Card (1 card)

| Part of the card | Field | Example (The Firefly) |
|---|---|---|
| Name | `name` | The Firefly |
| Label | label table | Major card |
| Reading | `message` | Motivation comes back through something small that matters to you. |
| Today's move | `action` | Pick one thing you truly care about and give it some time today. |
| Behind the card | `essence` + `lore` | **Getting your spark back.** On the darkest nights in the valley, fireflies light the way. |

The Day **does not use** `caution` or `action_month`.

### Path labels
| `camino` | Label | Color |
|---|---|---|
| mayor | Major card | gold |
| impulso | Path of Drive | amber |
| vinculo | Path of Bonds | lake blue |
| claridad | Path of Clarity | cloud gray |
| base | Path of Grounding | earth green |

---

## 2. Monthly Reading (3 cards)

Each position uses **a different field** from its card:

| Position | Title | Field | Meaning |
|---|---|---|---|
| 1 | **What to take care of** | `message` | An idea to keep in mind |
| 2 | **What to practice** | `action_month` | A habit for the whole month |
| 3 | **What to adjust** | `caution` | Advice to avoid going to extremes |

### Your month in one line

> **Your focus for {month}:** {action_month of card 2}
> *Along with you: {name_1}, {name_2} and {name_3}.*

### Example
Cards: **The Full Backpack · The Craft · The Fog**

1. **What to take care of** — The Full Backpack
   Carrying everything isn't always the best way to get there.
2. **What to practice** — The Craft
   Practice the same skill several times a week.
3. **What to adjust** — The Fog
   An assumption clears up faster by asking than by imagining.

**Your focus for December:** Practice the same skill several times a week.
*Along with you: The Full Backpack, The Craft and The Fog.*

---

## 3. Internal-only fields
- `tarot_guide`: design reference, never shown.
- `visual`: illustration brief, never shown as text.
