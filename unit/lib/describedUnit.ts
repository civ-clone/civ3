import { EffectDescription } from '@civ-clone/core-rule/Description';
import { CruiseMissile, Helicopter } from '../Units';
import { Air, Land } from '../Types';
import { UnitAbility, UnitEntry } from '../unitTable';
import Submerged from '@civ-clone/base-unit-trait-submerged/Submerged';
import { traitsOf } from '../Rules/Unit/traits';

/** Said by the rule that has them fire on whoever passes (`Rules/Unit/zoneShots`), and not by the unit. */
const saidElsewhere: UnitAbility[] = ['controlsZone'];

type Fields = { type: string; [field: string]: string | number | undefined };

/** What `entry`'s unit can do beyond its numbers, and what it can't, as its rules describe it for the Civilopedia. */
export const describedUnit = (entry: UnitEntry): EffectDescription[] => {
  const {
    abilities = [],
    airDefence,
    bombard,
    extraHitPoints,
    nuclearRange,
    operationalRange,
    population,
    unit,
  } = entry;

  return (
    [
      // A rate of 0 is no shots at all, in defence either. An aircraft's range is that of its missions.
      ...(bombard === undefined || bombard.rate === 0
        ? []
        : bombard.range === 0 && !(unit.prototype instanceof Air)
        ? [{ type: 'bombards_in_defence', value: bombard.strength }]
        : [
            {
              type: 'bombards',
              value: bombard.strength,
              range: bombard.range || operationalRange,
              rate: bombard.rate,
            },
          ]),
      ...(airDefence === undefined
        ? []
        : [{ type: 'shoots_aircraft', value: airDefence / 10 }]),
      ...(operationalRange === undefined
        ? []
        : [
            {
              // Paratroopers' is how far they drop, and a Helicopter's how far it takes somebody.
              type:
                unit.prototype instanceof Land
                  ? 'drops'
                  : unit === Helicopter
                  ? 'lifts'
                  : 'flies_missions',
              value: operationalRange,
            },
          ]),
      ...(nuclearRange === undefined
        ? []
        : [
            // No number for one that reaches the whole world: a page can't be sent an infinite one.
            Number.isFinite(nuclearRange)
              ? { type: 'nuclear_strike', value: nuclearRange }
              : { type: 'nuclear_strike', reach: 'world' },
          ]),
      ...(unit === CruiseMissile ? [{ type: 'used_up' }] : []),
      ...(traitsOf(entry).includes(Submerged) ? [{ type: 'submerged' }] : []),
      ...(extraHitPoints === undefined
        ? []
        : [{ type: 'extra_hit_points', value: extraHitPoints }]),
      ...(population === undefined
        ? []
        : [{ type: 'takes_citizens', value: population }]),
      ...abilities
        .filter((ability) => !saidElsewhere.includes(ability))
        .map((ability) => ({ type: 'unit_ability', ability })),
    ] as Fields[]
  ).map((fields) => ({ ...fields, subject: unit }));
};

export default describedUnit;
