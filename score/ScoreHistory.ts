import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** What each part of `player`'s score has come to over the turns they have played, added together. */
export class ScoreHistory extends DataObject {
  private _player: Player;
  private _totals: { [term: string]: number } = {};
  private _turns: number = 0;

  constructor(player: Player) {
    super();

    this._player = player;

    this.addKey('player', 'totals', 'turns');
  }

  /** The average of `term` over the turns so far, or `null` before there are any. */
  average(term: string): number | null {
    return this._turns === 0
      ? null
      : Math.floor((this._totals[term] ?? 0) / this._turns);
  }

  player(): Player {
    return this._player;
  }

  /** Adds a turn. */
  record(terms: { [term: string]: number }): void {
    this._turns++;
    this._totals = Object.fromEntries(
      Object.entries(terms).map(([term, value]) => [
        term,
        (this._totals[term] ?? 0) + value,
      ])
    );
  }

  totals(): { [term: string]: number } {
    return { ...this._totals };
  }

  turns(): number {
    return this._turns;
  }
}

export class ScoreHistoryRegistry extends EntityRegistry<ScoreHistory> {
  private _byPlayer = this.index(
    (history: ScoreHistory): Player => history.player()
  );

  constructor() {
    super(ScoreHistory);
  }

  getByPlayer(player: Player): ScoreHistory | null {
    return this._byPlayer.get(player)[0] ?? null;
  }

  /** `player`'s, made the first time it is asked for: only to add to, as one made is saved. */
  forPlayer(player: Player): ScoreHistory {
    const existing = this.getByPlayer(player);

    if (existing !== null) {
      return existing;
    }

    const history = new ScoreHistory(player);

    this.register(history);

    return history;
  }
}

/** Every civilization's scores so far, saved with the game. */
export const scoreHistories = defineExtension('civ3-score:history', {
  create: () => new ScoreHistoryRegistry(),
  disposition: 'state',
});

export default ScoreHistory;
