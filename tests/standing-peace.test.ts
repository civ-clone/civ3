import {
  Attack,
  SneakAttack,
  SneakCaptureCity,
  SneakMove,
  SneakPillage,
} from '../unit/Actions';
import { Peace } from '../diplomacy/Declarations';
import { STANDING_PEACE } from '../unit/AdditionalData/peace';
import { expect } from 'chai';
import registerAdditionalData from '../unit/registerAdditionalData';
import { setUp } from './lib/game';

describe('orders that break the peace', (): void => {
  it('should say it is one nobody signed, until the two have ended a war', async (): Promise<void> => {
    const { game, player, enemy } = await setUp(),
      told = (Action: any): unknown[] =>
        game.additionalData
          .getByType(Action)
          .filter((data) => data.key() === 'treaty')
          .map((data) =>
            data.data({
              enemy: () => enemy,
              unit: () => ({ player: () => player }),
            } as any)
          ),
      breaking = [SneakAttack, SneakCaptureCity, SneakMove, SneakPillage],
      makePeace = (): void =>
        game.interactions.register(new Peace(player, enemy, game.rules));

    registerAdditionalData(game);

    // The peace they met in, which the war they are at ended.
    expect(
      game.interactions
        .getByPlayers(player, enemy)
        .filter((interaction) => interaction instanceof Peace).length
    ).to.equal(1);
    breaking.forEach((Action) =>
      expect(told(Action), Action.name).to.eql([STANDING_PEACE])
    );

    makePeace();
    breaking.forEach((Action) =>
      expect(told(Action), Action.name).to.eql([null])
    );

    // Attacking somebody they are at war with ends nothing.
    expect(told(Attack)).to.eql([]);
  });
});
