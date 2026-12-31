import Advance from '@civ-clone/core-science/Advance';
import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** How many turns `player` has been learning what they are learning now. */
export class ResearchTime extends DataObject {
  private _player: Player;
  /** By its class's name, which a save keeps. */
  private _subject: string | null = null;
  private _turns: number = 0;

  constructor(player: Player) {
    super();

    this._player = player;

    this.addKey('player', 'subject', 'turns');
  }

  /** Counts a turn. */
  pass(): void {
    this._turns++;
  }

  player(): Player {
    return this._player;
  }

  /** Begins on `subject`, at no turns: whether it's a different one from before. */
  start(subject: typeof Advance): boolean {
    if (this._subject === subject.name) {
      return false;
    }

    this._subject = subject.name;
    this._turns = 0;

    return true;
  }

  /** Ends it, so the same subject taken up again (a repeatable one) starts from nothing. */
  stop(): void {
    this._subject = null;
    this._turns = 0;
  }

  subject(): string | null {
    return this._subject;
  }

  turns(): number {
    return this._turns;
  }
}

export class ResearchTimeRegistry extends EntityRegistry<ResearchTime> {
  private _byPlayer = this.index((time: ResearchTime): Player => time.player());

  constructor() {
    super(ResearchTime);
  }

  /** `player`'s, made the first time it is asked for. */
  getByPlayer(player: Player): ResearchTime {
    const [existing] = this._byPlayer.get(player);

    if (existing !== undefined) {
      return existing;
    }

    const time = new ResearchTime(player);

    this.register(time);

    return time;
  }
}

/** How long each player has been learning what they are learning, saved with the game. */
export const researchTime = defineExtension('civ3-science:research-time', {
  create: () => new ResearchTimeRegistry(),
  disposition: 'state',
});

export default ResearchTime;
