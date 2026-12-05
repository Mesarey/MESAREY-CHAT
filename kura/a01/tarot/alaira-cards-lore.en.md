# Alaira Cards — Lore and System (v2, English)

> 78-card deck for KURA's **Cards** section (only the cards you "draw": Day and Month modes).
> The **Bird** and **Year** readings keep traditional tarot.
> Tarot is the **internal design guide**; users never see tarot names, symbolism or esoteric language.
> Final card texts live in `alaira-cards.en.json`.

---

## 1. The world

**Alaira** is a vast valley with four distinct regions that no one has ever fully explored.

Long ago, a mapmaker walked the valley from end to end. She didn't draw maps of roads (those change), but **maps of moments**: what it feels like to start, to get lost, to get tired, to come back. Each time she understood something, she painted it on a card and left it on the path for whoever came next. Over time, people started calling her Alaira too, just like the valley.

The cards don't predict anything. They are **notes from someone who's been there**: "this is what helped me at this point, try it." That's why every card ends with a small move you can try.

**The Traveler** is the user: a faceless silhouette who could be anyone. Each time they draw a card, they find a note from Alaira right at the spot on the path where they're standing.

### Tone
- Like a calm video game (Journey, Alto's Odyssey, Animal Crossing): hints, not prophecies.
- Alaira speaks like a friend who's lived it: warm, concrete, never preachy.
- No destiny, energy, universe, karma, magic, omens or "this will happen".
- Every card is **observation + small action** (a few minutes or one concrete gesture).

---

## 2. Deck structure (tarot correspondence)

| Alaira | Tarot (internal guide) | Count | Role in the game |
|---|---|---|---|
| **Major cards** | Major Arcana | 22 | Moments that change how you play. Rare, special artwork. |
| **Path of Drive** — *The Ember Plains* | Wands (fire) | 14 | Goals, projects, initiative |
| **Path of Bonds** — *The Still Lake* | Cups (water) | 14 | Emotions and relationships |
| **Path of Clarity** — *The Windy Peaks* | Swords (air) | 14 | Ideas, decisions, communication |
| **Path of Grounding** — *The Fertile Valley* | Pentacles (earth) | 14 | Body, time, money, resources |

### Inside each path
| Position | Tarot | Meaning in Alaira |
|---|---|---|
| 1 (Origin) | Ace | A seed: something new appears |
| 2–10 (Stretches) | 2–10 | The story of the path, from starting to overflowing |
| Apprentice | Page | Someone starting out, full of curiosity |
| Messenger | Knight | Someone on the move, with haste or drive |
| Keeper | Queen | Someone who cares from within |
| Guide | King | Someone who leads from experience |

The four characters on each path are **valley dwellers** (animals or silhouettes), not royalty.

### The Major cards are "the Traveler's journey"
The 22 Major cards follow the Fool's arc in tarot: starting without knowing (The First Step) → learning your tools → choosing → falling and regrouping → getting your spark back → closing (Save Point). In the lore, they are the **famous places of the valley** that every traveler eventually visits.

---

## 3. Anatomy of a card (what the user sees)

```
┌──────────────────────────┐
│      [illustration]      │
│                          │
│   THE FIREFLY            │  ← name
│   Major card · XVII      │  ← label
│                          │
│ "Motivation comes back   │  ← Alaira's message
│  through something small │
│  that matters to you."   │
│                          │
│ ▸ Pick one thing you     │  ← today's move
│   truly care about and   │
│   give it some time.     │
└──────────────────────────┘
```

Behind the card: the **essence** plus one line of **lore** — what that place or character is in the valley.

**No reversed cards.** Instead, each card has a `caution` field (general advice, no prediction) and an `action_month` field (monthly practice). Both are used only in Month mode. See `day-and-month-content.en.md`.

---

## 4. Modes

- **Day** — 1 card. Shows `message` + `action`.
- **Month** — 3 cards, one per position:
  1. **What to take care of** → `message`
  2. **What to practice** → `action_month`
  3. **What to adjust** → `caution`

---

## 5. Visual identity

- **Major cards**: valley landscapes/places or an emblematic object (relic), with a gold border.
- **Drive**: amber and ember tones; recurring motifs: torches, pennants, campfires.
- **Bonds**: lake blues and greens; motifs: cups, boats, windows, lanterns on water.
- **Clarity**: mountain whites and grays; motifs: feathers, wind, paper, spyglasses.
- **Grounding**: greens and earth tones; motifs: seeds, chests, tools, stones.
- Characters: animals or **faceless** silhouettes. Never staring eyes, skulls, moons with faces, pentagrams or occult symbols.

---

## 6. The full deck

Source of truth: [alaira-cards.en.json](alaira-cards.en.json) (78 cards with `id`, `name`, `camino`, `rank`, `tarot_guide`, `essence`, `lore`, `message`, `action`, `action_month`, `caution`, `visual`).

### 22 Major cards

| # | Card | Guide | Essence |
|---|---|---|---|
| 0 | The First Step | The Fool | Starting without having it all figured out |
| I | The Workbench | The Magician | Using what you already have |
| II | The Owl | The High Priestess | Observing before deciding |
| III | The Garden | The Empress | Caring for what grows |
| IV | The Guardian | The Emperor | Setting order and limits |
| V | The Open Book | The Hierophant | Learning from those who know |
| VI | The Bridge | The Lovers | Choosing by your values |
| VII | The Cheetah | The Chariot | Directing your drive |
| VIII | The White Leopard | Strength | Calm firmness |
| IX | The Lantern | The Hermit | Room to think |
| X | The Detour | Wheel of Fortune | Adapting to change |
| XI | The Scale | Justice | Deciding with clear criteria |
| XII | The Pause | The Hanged Man | Changing perspective |
| XIII | The Molt | Death | Closing a chapter |
| XIV | The Blend | Temperance | A sustainable rhythm |
| XV | Autopilot | The Devil | Breaking a habit |
| XVI | Plan B | The Tower | Regrouping after the unexpected |
| XVII | The Firefly | The Star | Getting your spark back |
| XVIII | The Fog | The Moon | Handling uncertainty |
| XIX | The Clearing | The Sun | Enjoying the good |
| XX | The Bell | Judgement | Coming back with what you learned |
| XXI | Save Point | The World | Closing and recognizing progress |

### 56 path cards

| Rank | Drive (Wands) | Bonds (Cups) | Clarity (Swords) | Grounding (Pentacles) |
|---|---|---|---|---|
| Origin | The Spark | The Opening | The Feather | The Seed |
| 2 | Two Routes | The Meeting | The Crossroads | Two Hands |
| 3 | The Lookout | The Shared Table | The Thorn | The Workshop |
| 4 | The Campfire | The Window | Pause Mode | The Chest |
| 5 | The Crossing | The Spilled Cup | The Echo | The Shelter |
| 6 | The Banner | The Memory | The Boat | The Exchange |
| 7 | The Wall | The Reflections | The Shortcut | The Harvest Check |
| 8 | The Arrow | The Farewell | The Knot | The Craft |
| 9 | The Final Stretch | The Treat | The Night Watch | A Space of Your Own |
| 10 | The Full Backpack | The Lit House | The Last Draft | The Foundations |
| Apprentice | The Explorer | The Note | The Magnifier | The Apprentice |
| Messenger | The Runner | The Invitation | The Wind | The Steady Step |
| Keeper | The Torch | The Listener | The Editor | The Host |
| Guide | The Captain | The Anchor | The Judgment Call | The Reserve |
