import BuildingEntry from '../../city-improvement/BuildingEntry';
import { BuildPreference } from '../../civilization/civilizationTable';
import { UnitEntry, UnitJob, unitTable } from '../../unit/unitTable';
import { buildingTable } from '../../city-improvement/buildingTable';
import { isCapitalization } from '@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules';

const has = (...values: (number | undefined)[]): boolean =>
  values.some((value) => (value ?? 0) > 0);

const sorts: { [job in UnitJob]?: BuildPreference } = {
  offence: 'offence',
  defence: 'defence',
  artillery: 'artillery',
  exploration: 'exploration',
  cruiseMissile: 'artillery',
  bombing: 'air',
  airSuperiority: 'air',
  warship: 'naval',
  airlift: 'air',
  transport: 'naval',
  carrier: 'naval',
  missileCarrier: 'naval',
  workers: 'workers',
  settlers: 'settlers',
};

const ofUnit = ({ jobs }: UnitEntry): BuildPreference[] => [
  ...new Set((jobs ?? []).flatMap((job) => sorts[job] ?? [])),
];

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
