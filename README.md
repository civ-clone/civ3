# civ3

Civilization III's rules (the Conquests edition) for [civ-clone](https://github.com/civ-clone), as one package.

**An early version.** The game doesn't offer it to players yet.

Each folder is an area of the rules (`city`, `unit`, `science`, `world`…), and each registers its own when the package
is loaded. A rule's id starts with its area, as `civ3-unit:…`. What Civilization III shares with Civilization and
Civilization II comes from the `base-` packages all three use, so a folder here holds only what is particular to
Civilization III.

The numbers are read from the game's own rules file by
[civ3-asset-extractor](https://github.com/civ-clone/civ3-asset-extractor). None of the game's text or pictures are here.

## What isn't Civilization III's yet

- How computer players meet and talk (`diplomacy`) is Civilization's, with its numbers. On top of that, neither side
  opens talks for the first 5 turns of a war, and a computer player keeps a peace it signed for 20 turns, but for a pact
  that calls on it. Where Civilization's would go to war, it has to be strong enough to take them on as well: from 0.8
  times as strong as them if it's annoyed to 1.5 if it's gracious, and however weak if it's furious. An alliance takes
  it to war whatever its strength. After 20 turns two of them make peace unless one would carry on, for which it has to
  be twice as strong, or an alliance or a pact asks one to. How the game decides isn't known: these are my numbers
  (`diplomacy/lib/war`), after what players report. Also Civilization's is a leader's personality
  (`civilization/registerPersonality`), but for what each leader favours.
- How good a site is for a civilization to start on (`world/lib/siteValue`) is my own reckoning, as the game's isn't
  known. Civilizations of one culture always start near each other, which is a choice in the game.
- A nuclear weapon kills every unit near where it goes off, not some of them.
- A forest that's cleared leaves what it was planted on, with its shield if it had one. One that was always there leaves
  Plains, as the manual says, or Tundra if that's all the open land beside it: the game's maps say what's under each, and
  ours don't.
- An army that pillages a treaty partner's land, and so breaks the treaty, takes as long over it as any other unit.
- Computer players build no airfields or outposts, and a Fortress, then a Barricade, only where they have a guard on a
  colony (`computer-player/Strategies/Barricades`). At war they fly those who attack to an Airport at least 12 tiles
  nearer the enemy (`computer-player/Strategies/Airlifts`, my own figure), but drop none, and their aircraft don't
  scout. At war, they put up Radar Towers beside their cities within 8 tiles of an enemy's, one at a time
  (`computer-player/Strategies/RadarTowers`), which are my own figures. They found colonies on what they lack
  (`computer-player/Strategies/Colonists`), one at a time, 3 to 8 tiles from their cities, which are my own figures.
  They send each a guard (`computer-player/Strategies/ColonyGuards`), one at a time, from a city on the same land within
  12 tiles that has enough others to hold it, and give one up for 30 turns if nobody gets there in as many: my own
  figures too.
- Whoever founded the United Nations is asked whether to hold an election. It's held on the next turn, not at once, so that
  everybody else can be asked for their vote. They may hold another 11 turns later, or 20 if they would rather not, which
  is one player's report. A computer player always holds it. Once the founder is out of the game, it's for whoever has the
  city. A person who loads a game saved with the question of their vote open has none that turn, and one saved with the
  question of holding an election open is asked again at the start of their next.
- A submarine at sea, and what it carries, is seen only by whoever has a unit that detects it with it in sight
  (`base-unit-seen`). In a city it's in port, for anybody to see. One nobody has found isn't fired on, doesn't stop a
  city working its tile, and isn't met. But a ship ordered onto its tile can only attack it, or break the peace by
  doing so, which gives it away, as players report of the game; and a nuclear blast that reaches it is an act of war
  against its owner, seen or not. At war, one found or not cuts trade by sea past it. Computer players fire only on
  those they've found, but know where they all are when they move.
- A mutual protection pact is called on by an attack on its holder's own land, wherever the war began. The game's manual
  only says "attacked"; players report that a declaration of war isn't enough, and most that a battle elsewhere isn't.
  Pillaging alone doesn't either. A computer player called on makes no peace of its own while the pact runs.
- A military alliance takes both its members to war as it's signed, and each of them breaks their own peace to do it. It's
  broken by whoever makes peace first, though the other side asked for it, as the manual has it, and by whoever stops
  paying for it. A computer player in one makes no peace of its own with the enemy while it runs.
- A resource is lent for as long as the two capitals are joined and its lender still has it. When that stops, it ends with
  nobody blamed for it, where the game is said to blame the lender. What a luxury or a strategic resource is worth
  (`resources/lib/worth`) is my own reckoning, from what players say of the prices they were asked.
- An embargo is on new trade in luxuries and strategic resources, both ways. What was lent before it was signed goes on
  until its turns are up, which nobody has said either way of the game. Somebody who breaks one off is trusted less by
  everybody, as with any deal, but leaders bear no other grudge for it.
- A right of passage, a military alliance or a mutual protection pact only ends when war is declared if `base-agreement-ends-at-war` is loaded, as it is with the Deals
  add-on, the only place any of them can be agreed.

## Working on it

```sh
node tools/write-workspace.js
pnpm install --ignore-scripts --config.block-exotic-subdeps=false --config.strict-dep-builds=false
npm run build
npm test
```

The compiled `.js` and `.d.ts` files are committed, as the game installs the package from this repository.
