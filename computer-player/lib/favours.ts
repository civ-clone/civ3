import { Air, Land, Naval } from '../../unit/Types';
import BuildingEntry from '../../city-improvement/BuildingEntry';
import { BuildPreference } from '../../civilization/civilizationTable';
import { Explorer, Scout, Settlers, Workers } from '../../unit/Units';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitEntry, unitTable } from '../../unit/unitTable';
import { buildingTable } from '../../city-improvement/buildingTable';
import { isCapitalization } from '@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules';

const is = (Type: Function, UnitType: typeof Unit): boolean =>
    Object.prototype.isPrototypeOf.call(Type, UnitType),
  has = (...values: (number | undefined)[]): boolean =>
    values.some((value) => (value ?? 0) > 0);

const ofUnit = (entry: UnitEntry): BuildPreference[] => {
  const { attack, defence, unit } = entry;

  if (unit === Settlers) {
    return ['settlers'];
  }

  if (unit === Workers) {
    return ['workers'];
  }

  if (unit === Scout || unit === Explorer) {
    return ['exploration'];
  }

  if (is(Naval, unit)) {
    return ['naval'];
  }

  if (is(Air, unit)) {
    return ['air'];
  }

  if (!is(Land, unit)) {
    return [];
  }

  // Guns mostly can't attack at all, and the Radar Artillery hardly.
  if (entry.bombard !== undefined && !has(attack)) {
    return ['artillery'];
  }

  // One that is as good at each is either.
  return [
    ...(has(attack) && attack >= defence ? (['offence'] as const) : []),
    ...(has(defence) && defence >= attack ? (['defence'] as const) : []),
  ];
};

const ofBuilding = (entry: BuildingEntry): BuildPreference[] => [
  ...(has(entry.growthStore, entry.growsPast) || entry.waterYield === 'food'
    ? (['growth'] as const)
    : []),
  ...(has(entry.shieldPercent) || entry.waterYield === 'shields'
    ? (['production'] as const)
    : []),
  ...(has(entry.content, entry.warWearinessPercent)
    ? (['happiness'] as const)
    : []),
  ...(has(entry.researchPercent) ? (['science'] as const) : []),
  ...(has(entry.taxPercent) ||
  entry.waterYield === 'commerce' ||
  entry.trade !== undefined
    ? (['trade'] as const)
    : []),
  ...(has(entry.culture) ? (['culture'] as const) : []),
];

const favoured = new Map<object, BuildPreference[]>([
  ...unitTable.map(
    (entry) => [entry.unit, ofUnit(entry)] as [object, BuildPreference[]]
  ),
  ...buildingTable.map(
    (entry) =>
      [entry.building, ofBuilding(entry)] as [object, BuildPreference[]]
  ),
]);

/** What whoever builds `item`, a unit or a building but no Wonder, is taken to favour. */
export const favouredBy = (item: object): BuildPreference[] =>
  isCapitalization(item) ? ['wealth'] : favoured.get(item) ?? [];

export default favouredBy;
