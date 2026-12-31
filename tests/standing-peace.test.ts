import {
  Attack,
  SneakAttack,
  SneakCaptureCity,
  SneakMove,
  SneakPillage,
} from '../unit/Actions';
import { STANDING_PEACE } from '../unit/AdditionalData/peace';
import { expect } from 'chai';
import '../unit/registerAdditionalData';
import { defaultGame } from '@civ-clone/core-game';

describe('orders that break the peace', (): void => {
  it('should say it is one nobody need have signed', (): void => {
    const told = (Action: any): unknown[] =>
      defaultGame.additionalData
        .getByType(Action)
        .filter((data) => data.key() === 'treaty')
        .map((data) => data.data(null as any));

    [SneakAttack, SneakCaptureCity, SneakMove, SneakPillage].forEach((Action) =>
      expect(told(Action), Action.name).to.eql([STANDING_PEACE])
    );
    // Attacking somebody they are at war with ends nothing.
    expect(told(Attack)).to.eql([]);
  });
});
