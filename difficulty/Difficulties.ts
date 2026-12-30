import Difficulty from '@civ-clone/core-difficulty/Difficulty';

// Civilization III's eight levels, in their order. Chieftain, Warlord and Emperor sit where the shared
//  `base-difficulty-*` levels do; the rest are Civ3's own, and its Deity is two places above theirs.
export { Chieftain } from '@civ-clone/base-difficulty-chieftain/Chieftain';
export { Warlord } from '@civ-clone/base-difficulty-warlord/Warlord';
export { Emperor } from '@civ-clone/base-difficulty-emperor/Emperor';

export class Regent extends Difficulty {
  static level(): number {
    return 2;
  }
}

export class Monarch extends Difficulty {
  static level(): number {
    return 3;
  }
}

export class Demigod extends Difficulty {
  static level(): number {
    return 5;
  }
}

export class Deity extends Difficulty {
  static level(): number {
    return 6;
  }
}

export class Sid extends Difficulty {
  static level(): number {
    return 7;
  }
}
