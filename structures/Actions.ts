import { Airfield, Outpost, RadarTower } from './Structures';
import Action from '@civ-clone/core-unit/Action';
import Structure from './Structure';

/** Workers put up a structure where they stand, and are used up. */
export abstract class BuildStructure extends Action {
  abstract structure(): typeof Structure;

  perform(): void {
    const workers = this.unit(),
      Type = this.structure();

    new Type(this.from(), workers.player(), this.ruleRegistry());
    workers.destroy();
  }
}

export class BuildAirfield extends BuildStructure {
  structure(): typeof Structure {
    return Airfield;
  }
}

export class BuildOutpost extends BuildStructure {
  structure(): typeof Structure {
    return Outpost;
  }
}

export class BuildRadarTower extends BuildStructure {
  structure(): typeof Structure {
    return RadarTower;
  }
}
