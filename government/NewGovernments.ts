import Government from '@civ-clone/core-government/Government';

// The two governments Civilization III has that neither Civilization nor Civilization II does. An advance has each name
//  too, so each saves under a name of its own.

export class Fascism extends Government {
  static readonly type: string = 'FascismGovernment';
}

export class Feudalism extends Government {
  static readonly type: string = 'FeudalismGovernment';
}
