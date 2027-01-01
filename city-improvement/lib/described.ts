import { Air, Land, Naval } from '../../unit/Types';
import { Economics } from '../../science/Advances';
import { Gold, Production } from '../../city/Yields';
import BuildingEntry from '../BuildingEntry';
import { EffectDescription } from '@civ-clone/core-rule/Description';
import { Airport, Aqueduct, Palace } from '../CityImprovements';
import { smallWonderTable } from '../../wonder/smallWonderTable';

/** The units each kind of building trains, and mends. */
export const trained = { land: Land, sea: Naval, air: Air };

type Fields = { type: string; [field: string]: unknown };

const when = (applies: unknown, ...fields: Fields[]): Fields[] =>
  applies ? fields : [];

/**
 * What `entry` does that no rule of its own says, as the rules describe it for the Civilopedia. What its yields, its
 *  culture, its content citizens and the like come to is said by the rules that add them.
 */
export const describedBuilding = (entry: BuildingEntry): EffectDescription[] =>
  [
    ...when(entry.building === Palace, { type: 'relocates' }),
    // A Great Wonder is the world's only one, and a small one its player's.
    ...when(smallWonderTable.includes(entry), { type: 'one_each' }),
    ...when(entry.centre && entry.building !== Palace, {
      type: 'second_centre',
    }),
    ...when(entry.veterans, {
      type: 'heals',
      unit: trained[entry.veterans!],
    }),
    ...when(entry.veterans, {
      type: 'upgrades_here',
      unit: trained[entry.veterans!],
    }),
    ...when(entry.building === Airport, { type: 'airlifts' }),
    ...when(entry.growthStore, {
      type: 'growth_store',
      value: entry.growthStore! / 100,
    }),
    ...when(entry.growsPast, {
      type: 'size_limit',
      value: entry.growsPast,
      // A town by fresh water grows without one (`growthLimit`).
      ...(entry.building === Aqueduct ? { unless: 'fresh_water' } : {}),
    }),
    ...when(entry.growsByTwo, { type: 'grows_by_two' }),
    ...when(entry.lessCorruption, { type: 'less_corruption' }),
    ...when(entry.resistsPropaganda, { type: 'resists_propaganda' }),
    ...when(entry.warWearinessPercent, {
      type: 'war_weariness_percent',
      value: entry.warWearinessPercent! / 100,
    }),
    ...when(entry.warWearinessEverywhere, {
      type: 'war_weariness',
      value: entry.warWearinessEverywhere,
      scope: 'player',
    }),
    ...when(entry.trade, { type: 'trade_link', by: entry.trade }),
    ...when(entry.bombardDefence, {
      type: 'bombard_defence',
      value: entry.bombardDefence,
      by: 'land',
      ...(entry.townOnly ? { where: 'town' } : {}),
    }),
    ...when(entry.navalDefence, {
      type: 'bombard_defence',
      value: entry.navalDefence,
      by: 'sea',
    }),
    ...when(entry.airDefence, {
      type: 'shoots_aircraft',
      value: entry.airDefence,
    }),
    ...when(entry.grants, {
      type: 'acts_as',
      improvement: entry.grants,
      scope: 'continent',
    }),
    ...when(entry.doubles, {
      type: 'content_multiplier',
      value: 2,
      inCitiesWith: [entry.doubles],
      scope: 'player',
    }),
    ...when(entry.tourism, { type: 'tourism' }),
    ...when(entry.safeAtSea, { type: 'safe_at_sea' }),
    ...when(entry.freeAdvances, {
      type: 'free_advances',
      value: entry.freeAdvances,
    }),
    ...when(entry.doubleAgainstBarbarians, { type: 'double_barbarians' }),
    ...when(entry.halvesUpgrades, { type: 'halves_upgrades' }),
    ...when(entry.paysTradeUpkeep, { type: 'pays_trade_upkeep' }),
    ...when(entry.diplomaticVictory, { type: 'diplomatic_victory' }),
    ...when(entry.nuclearWeapons, { type: 'nuclear_weapons', scope: 'world' }),
    ...when(entry.spaceship, { type: 'spaceship' }),
    ...when(entry.spies, { type: 'spies' }),
    ...when(entry.moreLeaders, { type: 'more_leaders' }),
    ...when(
      entry.makesArmies,
      { type: 'makes_armies' },
      { type: 'stronger_armies' }
    ),
    ...when(entry.largerArmies, { type: 'larger_armies' }),
    ...when(entry.healsInEnemyLand, { type: 'heals_in_enemy_land' }),
    ...when(entry.missileDefencePercent, {
      type: 'missile_defence',
      value: entry.missileDefencePercent! / 100,
    }),
  ].map((fields) => ({ ...fields, subject: entry.building }));

/** What Wealth turns shields into, `before` and `after` Economics: so many shields for a gold. */
export const describedWealth = (
  Wealth: Function,
  before: number,
  after: number
): EffectDescription[] =>
  [
    { value: before, until: Economics },
    { value: after, from: Economics },
  ].map((rate) => ({
    type: 'wealth',
    subject: Wealth,
    yield: Production,
    into: Gold,
    ...rate,
  }));

export default describedBuilding;
