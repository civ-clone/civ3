import {
  Chieftain,
  Deity,
  Demigod,
  Emperor,
  Monarch,
  Regent,
  Sid,
  Warlord,
} from './Difficulties';
import { Game, defaultGame } from '@civ-clone/core-game';

export const register = (game: Game): void =>
  game.availableDifficulties.register(
    Chieftain,
    Warlord,
    Regent,
    Monarch,
    Emperor,
    Demigod,
    Deity,
    Sid
  );

register(defaultGame);

export default register;
