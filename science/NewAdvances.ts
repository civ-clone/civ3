import Advance from '@civ-clone/core-science/Advance';

// The advances Civilization III has that neither Civilization nor Civilization II does.

export class Ecology extends Advance {}
export class Education extends Advance {}
export class Fascism extends Advance {
  // There is a government of the same name, and a save tells classes apart by this.
  static readonly type = 'FascismAdvance';
}
export class Fission extends Advance {}
export class FreeArtistry extends Advance {}
export class Genetics extends Advance {}
export class IntegratedDefense extends Advance {}
export class Ironclads extends Advance {}
export class Literature extends Advance {}
export class MilitaryTradition extends Advance {}
export class MotorizedTransportation extends Advance {}
export class MusicTheory extends Advance {}
export class Nationalism extends Advance {}
export class PrintingPress extends Advance {}
export class ReplaceableParts extends Advance {}
export class Satellites extends Advance {}
export class ScientificMethod extends Advance {}
export class SmartWeapons extends Advance {}
export class SteamPower extends Advance {}
export class SyntheticFibers extends Advance {}
