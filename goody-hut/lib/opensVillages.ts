import Air from '@civ-clone/base-unit-type-air/Air';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/** Whether a village gives a unit that moves there anything: to barbarians, and to aircraft, it doesn't. */
export const opensVillages = (unit: Unit): boolean =>
  !isBarbarian(unit.player()) && !(unit instanceof Air);

export default opensVillages;
