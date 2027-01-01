import {
  Agent,
  Caution,
  CHANCE_IF_UNSEEN,
  CHANCE_TO_PLANT,
  MissionEntry,
  MissionName,
  cautions,
  chanceOfGettingAway,
  missionEntry,
  missionTable,
} from './missions';
import { Contact } from '../../diplomacy/Interactions';
import { atWar } from '../../diplomacy/lib/standing';
import { hasVeteranSpies, spyOf, watchFor } from './agents';
import { isEnough, isImmune, wonOver } from './propaganda';
import { TURNS_SWAYED, cityStrains } from '../../city-orders/CityStrain';
import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import Embassy from '@civ-clone/base-unit-action-establish-embassy/Embassy';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../city/Yields';
import PlantedSpy from '../Records/PlantedSpy';
import Player from '@civ-clone/core-player/Player';
import { Revolt } from '@civ-clone/base-territory/Revolt';
import SpiesWatchedFor from '../Records/SpiesWatchedFor';
import { Writing } from '../../science/Advances';
import { canGainCity } from '@civ-clone/core-city/lib/canGainCity';
import { capitalOf } from '../../culture/lib/flips';
import { declareWar } from '../../diplomacy/lib/declareWar';
import { dependenciesOf } from '../../diplomacy/registerRules';
import { hasOwnEmbassy } from '@civ-clone/base-diplomacy/lib/embassy';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../difficulty/isHuman';
import { missionPrice } from './price';
import { notePlans } from './plans';
import { playerHas } from '../../city-improvement/lib/buildings';
import { remember } from '../../diplomacy/lib/attitude';
import { smallWonderTable } from '../../wonder/smallWonderTable';
import { IntelligenceAgency } from '../../wonder/SmallWonders';
import wouldGoToWar from '../../diplomacy/lib/wouldGoToWar';

const agency = smallWonderTable.find(
  ({ building }) => building === IntelligenceAgency
)!;

/** How a mission went. */
export interface MissionOutcome {
  mission: MissionName;
  city: City;
  succeeded: boolean;
  /** Whether the agent was caught, so whoever it was sent against knows of it. */
  caught: boolean;
  gold: number;
  /** What was stolen. */
  advance?: typeof Advance;
  /** Whether it was taken as an act of war. */
  war?: boolean;
}

const goldOf = (player: Player, { playerTreasuries }: Game) =>
  playerTreasuries.getByPlayerAndType(player, Gold);

const haveMet = (player: Player, other: Player, { interactions }: Game) =>
  interactions
    .getByPlayers(player, other)
    .some((interaction) => interaction instanceof Contact);

const advancesToSteal = (
  player: Player,
  rival: Player,
  { playerResearch }: Game
): (typeof Advance)[] => {
  const theirs = playerResearch.getByPlayer(rival);

  return playerResearch
    .getByPlayer(player)
    .available()
    .filter(
      (advance: typeof Advance) =>
        !advance.repeatable && theirs.completed(advance)
    );
};

/**
 * Who `player` has to send against `rival`: a spy, if one is planted, war or no war, or else a diplomat, where there is an
 *  embassy that a war hasn't closed.
 */
export const agentAgainst = (
  player: Player,
  rival: Player,
  game: Game
): Agent | null =>
  spyOf(player, rival, game) !== null
    ? 'spy'
    : hasOwnEmbassy(
        { interactionRegistry: game.interactions },
        player,
        rival
      ) && !atWar(dependenciesOf(game), player, rival)
    ? 'diplomat'
    : null;

/** Whether `player` has a use for `mission` in `city`, of all it could be sent to. */
const isOfUse = (
  { name }: MissionEntry,
  city: City,
  player: Player,
  game: Game
): boolean => {
  const rival = city.player();

  switch (name) {
    case 'plant-spy':
      return (
        playerHas(player, agency, game) !== null &&
        watchFor(player, rival, game) === null
      );
    case 'steal-technology':
      return advancesToSteal(player, rival, game).length > 0;
    case 'propaganda':
      return !isImmune(rival, game) && canGainCity(city, player, game.rules);
    case 'sabotage':
      return game.cityBuilds.getByCity(city).progress().value() > 0;
    default:
      return true;
  }
};

/** Where `player` can have `mission` done against `rival`: the cities it knows of, or the capital. None if it can't be. */
export const citiesFor = (
  mission: MissionEntry,
  player: Player,
  rival: Player,
  game: Game
): City[] => {
  const capital = capitalOf(rival, game);

  if (
    player === rival ||
    isBarbarian(player) ||
    isBarbarian(rival) ||
    capital === null ||
    // Embassies, spies and gold all outlive a defeat.
    !game.players.includes(player) ||
    !game.players.includes(rival) ||
    !haveMet(player, rival, game)
  ) {
    return [];
  }

  if (mission.name === 'embassy') {
    return !hasOwnEmbassy(
      { interactionRegistry: game.interactions },
      player,
      rival
    ) &&
      !atWar(dependenciesOf(game), player, rival) &&
      game.playerResearch.getByPlayer(player).completed(Writing)
      ? [capital]
      : [];
  }

  const agent = agentAgainst(player, rival, game);

  if (agent === null || !mission.by.includes(agent)) {
    return [];
  }

  const known = game.playerWorlds.getByPlayer(player);

  return (
    mission.inCity
      ? game.cities
          .getByPlayer(rival)
          .filter((city) => !city.destroyed() && known.includes(city.tile()))
      : [capital]
  ).filter((city) => isOfUse(mission, city, player, game));
};

/** Whether `player` can have anything at all done against `rival`. */
export const canSendAgent = (
  player: Player,
  rival: Player,
  game: Game
): boolean =>
  missionTable.some(
    (mission) => citiesFor(mission, player, rival, game).length > 0
  );

/** The chance, in percent, that a mission does what it is for; `null` where that depends on more than the agent. */
export const chanceOfSuccess = (
  mission: MissionEntry,
  player: Player,
  rival: Player,
  caution: Caution,
  game: Game
): number | null =>
  mission.name === 'propaganda'
    ? null
    : mission.name === 'plant-spy'
    ? CHANCE_TO_PLANT
    : mission.risky
    ? (chanceOfGettingAway(
        agentAgainst(player, rival, game) ?? 'diplomat',
        hasVeteranSpies(player, game),
        caution
      ) *
        CHANCE_IF_UNSEEN) /
      100
    : 100;

/** What is done, by an agent that wasn't caught. Whether it came to anything, and what was stolen. */
const carryOut = (
  mission: MissionName,
  city: City,
  player: Player,
  game: Game
): { succeeded: boolean; advance?: typeof Advance } => {
  const rival = city.player(),
    records = [game.rules, game.turn] as const;

  switch (mission) {
    case 'embassy':
      game.interactions.register(new Embassy(player, rival, ...records));
      // It's there, so it can be seen, and sent to.
      if (!game.playerWorlds.getByPlayer(player).includes(city.tile())) {
        game.playerWorlds.getByPlayer(player).register(city.tile());
      }
      break;

    case 'plant-spy':
      game.interactions.register(new PlantedSpy(player, rival, ...records));
      break;

    case 'steal-technology': {
      const advances = advancesToSteal(player, rival, game),
        advance = advances[Math.floor(game.rng() * advances.length)];

      game.playerResearch.getByPlayer(player).addAdvance(advance);

      return { succeeded: true, advance };
    }

    case 'steal-map': {
      const map = game.playerWorlds.getByPlayer(player);

      map.register(
        ...game.playerWorlds
          .getByPlayer(rival)
          .tiles()
          .map((playerTile) => playerTile.tile())
          .filter((tile) => !map.includes(tile))
      );
      break;
    }

    case 'steal-plans':
      notePlans(player, rival, game);
      break;

    case 'sabotage': {
      const progress = game.cityBuilds.getByCity(city).progress();

      progress.set(Math.floor(progress.value() / 2));
      break;
    }

    case 'propaganda': {
      const citizens = wonOver(city, player, game),
        succeeded = isEnough(citizens, city, game);

      if (succeeded) {
        city.capture(player, new Revolt());
      } else if (citizens > 0) {
        game.extension(cityStrains).forCity(city).sway(citizens, TURNS_SWAYED);
      }

      return { succeeded };
    }

    case 'expose-spy': {
      const spy = spyOf(rival, player, game);

      if (spy !== null) {
        game.interactions.unregister(spy);
      }

      return { succeeded: spy !== null };
    }
  }

  return { succeeded: true };
};

/** An agent of `player`'s is caught: `rival` thinks the worse of them, and may go to war over it. Whether it does. */
const caughtBy = (rival: Player, player: Player, game: Game): boolean => {
  const spy = spyOf(player, rival, game),
    dependencies = dependenciesOf(game);

  if (spy !== null) {
    game.interactions.unregister(spy);
  }

  remember(game, rival, player, 'agent-caught', 4);
  remember(game, rival, player, 'agents-ever-caught', 1);

  if (
    isHuman(rival, game.clients) ||
    atWar(dependencies, rival, player) ||
    !wouldGoToWar(dependencies, rival, player)
  ) {
    return false;
  }

  declareWar(dependencies, rival, player);

  return true;
};

/**
 * Has `player`'s agent carry out a mission in `city`, and pays for it. Everything is checked here, whoever asks: `null` if
 *  there is no such mission to be had there, or not the gold for it. All but whose turn it is, as for any other order: that's
 *  for whoever takes them. Its event says all of how it went, for the one who sent the agent: the rival only knows of one
 *  that was `caught`.
 */
export const sendAgent = (
  player: Player,
  name: MissionName,
  city: City,
  caution: Caution,
  game: Game
): MissionOutcome | null => {
  if (!(city instanceof City) || !cautions.includes(caution)) {
    return null;
  }

  const mission = missionEntry(name),
    rival = city.player();

  if (
    mission === null ||
    !citiesFor(mission, player, rival, game).includes(city)
  ) {
    return null;
  }

  const gold = missionPrice(mission, city, player, caution, game),
    treasury = goldOf(player, game);

  // Not `<`, which nothing that isn't a number is.
  if (!(treasury.value() >= gold)) {
    return null;
  }

  const agent = agentAgainst(player, rival, game) ?? 'diplomat',
    // The study has nobody who is caught succeed, where the manual has the two apart.
    caught =
      mission.name === 'plant-spy'
        ? game.rng() * 100 >= CHANCE_TO_PLANT
        : mission.risky === true &&
          game.rng() * 100 >=
            chanceOfGettingAway(agent, hasVeteranSpies(player, game), caution);

  treasury.subtract(gold);

  const done =
      !caught && (!mission.risky || game.rng() * 100 < CHANCE_IF_UNSEEN)
        ? carryOut(mission.name, city, player, game)
        : { succeeded: false },
    outcome: MissionOutcome = {
      mission: mission.name,
      city,
      caught,
      gold,
      ...done,
    };

  if (caught) {
    if (mission.name === 'plant-spy') {
      game.interactions.register(
        new SpiesWatchedFor(player, rival, game.rules, game.turn)
      );
    }

    outcome.war = caughtBy(rival, player, game);
  }

  game.engine.emit('player:agent-sent', player, rival, outcome);

  return outcome;
};

export default sendAgent;
