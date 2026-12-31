import WorldSize from '@civ-clone/core-world-generator/WorldSize';
import { instance as worldSizeRegistryInstance } from '@civ-clone/core-world-generator/WorldSizeRegistry';
import { worldSizes } from './lib/worldSize';

// The rules file's sizes, each as many tiles as `worldSizes` has it, counted across (half as many as the game's own
//  doubled count) and down. A game may have as many civilizations as the largest is meant for.
const dimensions: [key: string, width: number, height: number][] = [
  ['tiny', 30, 60],
  ['small', 40, 80],
  ['normal', 50, 100],
  ['large', 65, 130],
  ['huge', 80, 160],
];

export const MOST_PLAYERS = 16;

const players = { minPlayers: 2, maxPlayers: MOST_PLAYERS };

export const newGameSizes = (): WorldSize[] =>
  dimensions.map(
    ([key, width, height], index) =>
      new WorldSize(key, width, height, {
        topologyId: 'staggered-iso',
        ...players,
        players: worldSizes[index].civilizations,
        earth: false,
      })
  );

export const customLimits = Object.freeze({
  topologyId: 'staggered-iso',
  minWidth: 16,
  maxWidth: 128,
  minHeight: 16,
  maxHeight: 256,
  minArea: 1000,
  maxArea: 16000,
  ...players,
  players: 8,
});

export const register = (registry = worldSizeRegistryInstance): void => {
  registry.register(
    ...newGameSizes().filter((size) => registry.getByKey(size.key()) === null)
  );
  registry.setCustomLimits(customLimits);
};
