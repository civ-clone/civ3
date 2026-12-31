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

- How computer players meet and talk (`diplomacy`) is Civilization's, with its numbers. So are where a civilization
  starts (`world/Rules/Player/pick-start-tile`) and a leader's personality (`civilization/registerPersonality`), but for
  what each leader favours.
- A nuclear weapon kills every unit near where it goes off, not some of them. Nobody can build a Helicopter, which would
  carry troops. Aircraft don't scout, or strike at one thing rather than another.
- In battle: units that hide whose they are, armies that pillage without losing their turn, and units resting on land that
  breeds disease who fall ill.
- In cities: Policemen and Civil Engineers, and unhappiness at war with one's own people, or beyond a city's size.
- On the map: airfields, radar towers, outposts and barricades. Computer players found no colonies.
- A person's choice of the advance that comes free, and a person's own vote in the United Nations.

## Working on it

```sh
node tools/write-workspace.js
pnpm install --ignore-scripts --config.block-exotic-subdeps=false --config.strict-dep-builds=false
npm run build
npm test
```

The compiled `.js` and `.d.ts` files are committed, as the game installs the package from this repository.
