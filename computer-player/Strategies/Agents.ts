import {
  Caution,
  MissionEntry,
  MissionName,
  cautions,
  missionEntry,
} from '../../espionage/lib/missions';
import { RESERVE, RESERVE_PER_CITY } from '../Rules/Player/growth';
import { attitudeLevel, attitudeOf } from '../../diplomacy/lib/attitude';
import { atWar, power } from '../../diplomacy/lib/standing';
import { citiesFor, sendAgent } from '../../espionage/lib/orders';
import AfterTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../city/Yields';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { dependenciesOf } from '../../diplomacy/registerRules';
import isHuman from '../../difficulty/isHuman';
import { missionPrice } from '../../espionage/lib/price';
import { persuasion } from '../../espionage/lib/propaganda';

/** How often one that has a use for an agent sends one: once in this many turns, all told. */
export const TURNS_BETWEEN = 10;

/** How likely each citizen has to be to listen for a city to be worth trying to win over: as many as have to. */
export const LIKELY = 75;

/** How much of what it keeps back it dips into, on top of what the turn brought in. */
export const DIPS_INTO = 0.5;

type Plan = { mission: MissionEntry; city: City; caution: Caution };

/**
 * What a computer player does with some of the gold it keeps back: opens an embassy with everybody it can, one a turn, and
 *  now and then sends an agent against somebody it is at war with, or doesn't like and isn't weaker than, as one who is
 *  caught may bring a war. Ours, as how the original's decide isn't known.
 */
export class Agents extends Strategy {
  private _game: Game;

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      action instanceof AfterTurn &&
      !isHuman(action.player(), this._game.clients)
    );
  }

  attempt(action: PlayerAction): boolean {
    if (!this.handles(action)) {
      return false;
    }

    const game = this._game,
      player = action.player() as Player,
      spare =
        game.playerTreasuries.getByPlayerAndType(player, Gold).value() -
        (1 - DIPS_INTO) *
          (RESERVE + RESERVE_PER_CITY * game.cities.getByPlayer(player).length);

    if (spare <= 0) {
      return false;
    }

    const plan =
      this.embassy(player, spare) ??
      (game.rng() * TURNS_BETWEEN < 1 ? this.mission(player, spare) : null);

    return (
      plan !== null &&
      sendAgent(player, plan.mission.name, plan.city, plan.caution, game) !==
        null
    );
  }

  /** The cheapest embassy there is to open. */
  private embassy(player: Player, spare: number): Plan | null {
    const mission = missionEntry('embassy')!,
      [cheapest] = this._game.players
        .entries()
        .flatMap((rival) => citiesFor(mission, player, rival, this._game))
        .map((city) => ({ city, price: this.price(mission, city, player) }))
        .filter(({ price }) => price <= spare)
        .sort((a, b) => a.price - b.price);

    return cheapest === undefined
      ? null
      : { mission, city: cheapest.city, caution: 'immediately' };
  }

  /** The first thing there is to do, of what is worth most, against whoever it likes least. */
  private mission(player: Player, spare: number): Plan | null {
    const game = this._game,
      dependencies = dependenciesOf(game),
      feels = (rival: Player): number => attitudeOf(game, player, rival),
      rivals = game.players
        .entries()
        .filter(
          (rival) =>
            rival !== player &&
            (atWar(dependencies, player, rival) ||
              (['annoyed', 'furious'].includes(attitudeLevel(feels(rival))) &&
                power(dependencies, player) >= power(dependencies, rival)))
        )
        .sort((a, b) => feels(b) - feels(a)),
      // Whether it's worth doing in a city, for what is done in one that is picked.
      worth: [MissionName, (city: City) => boolean][] = [
        ['plant-spy', () => true],
        ['propaganda', (city) => persuasion(city, player, game) >= LIKELY],
        ['steal-technology', () => true],
        ['sabotage', (city) => this.isBuildingWonder(city)],
      ];

    for (const rival of rivals) {
      for (const [name, isWorthIt] of worth) {
        const mission = missionEntry(name)!,
          city = citiesFor(mission, player, rival, game).find(isWorthIt),
          // As careful as it can afford to be.
          caution =
            city &&
            [...cautions]
              .reverse()
              .find(
                (caution) => this.price(mission, city, player, caution) <= spare
              );

        if (city && caution) {
          return { mission, city, caution };
        }
      }
    }

    return null;
  }

  private isBuildingWonder(city: City): boolean {
    const item = this._game.cityBuilds.getByCity(city).building()?.item();

    return Object.prototype.isPrototypeOf.call(Wonder, item as object);
  }

  private price(
    mission: MissionEntry,
    city: City,
    player: Player,
    caution: Caution = 'immediately'
  ): number {
    return missionPrice(mission, city, player, caution, this._game);
  }
}

export default Agents;
