import Advance from '@civ-clone/core-science/Advance';
import AdvanceTerm from '../AdvanceTerm';
import Deal from '@civ-clone/core-deal/Deal';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import OpenTerm from '@civ-clone/core-deal/OpenTerm';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Term from '@civ-clone/core-deal/Term';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import TermPicked from '@civ-clone/core-deal/Rules/TermPicked';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { checkDeal, settle } from '@civ-clone/core-deal/settle';
import { choicesOf } from '@civ-clone/core-deal/terms';
import { expect } from 'chai';
import register from '../registerRules';

class Fire extends Advance {}
class Sail extends Advance {}
class Steam extends Advance {}
class FutureThing extends Advance {
  static repeatable = true;
}

const setUp = (...known: (typeof Advance)[][]) => {
  const game = new Game(),
    players = known.map((advances) => {
      const player = new Player(game.rules),
        research = new PlayerResearch(player, game.advances, game.rules);

      advances.forEach((AdvanceType) => research.addAdvance(AdvanceType));
      game.playerResearch.register(research);

      return player;
    }),
    [a, b] = players;

  register(game);
  game.rules.register(new TermInRules(new Effect((): boolean => true)));

  return {
    a,
    b,
    game,
    knows: (player: Player) =>
      game.playerResearch
        .getByPlayer(player)
        .complete()
        .map((advance) => advance.sourceClass()),
    offers: (from: Player, to: Player) =>
      choicesOf(from, to, AdvanceTerm, game.rules).map((term) =>
        (term as AdvanceTerm).advance()
      ),
  };
};

describe('AdvanceTerm', (): void => {
  it('teaches the other player, and its giver still knows it', async (): Promise<void> => {
    const { a, b, game, knows } = setUp([Fire], [Sail]);

    await carryOut(new Deal(a, b, new AdvanceTerm(a, b, Fire)), game.rules);

    expect(knows(a)).eql([Fire]);
    expect(knows(b)).eql([Sail, Fire]);
  });

  it('offers what its giver knows and the other lacks, in the order learnt', (): void => {
    const { a, b, offers } = setUp([Steam, Fire, Sail], [Fire]);

    expect(offers(a, b)).eql([Steam, Sail]);
    expect(offers(b, a)).eql([]);
  });

  it('never offers or takes one that can be discovered again', (): void => {
    const { a, b, game, offers } = setUp([FutureThing], []);

    expect(offers(a, b)).eql([]);
    expect(
      checkDeal(new Deal(a, b, new AdvanceTerm(a, b, FutureThing)), game.rules)!
        .reason
    ).equal('invalid');
  });

  it('can’t be one its giver doesn’t know, or the other does', (): void => {
    const { a, b, game } = setUp([Fire, Sail], [Sail]),
      reason = (AdvanceType: typeof Advance) =>
        checkDeal(
          new Deal(a, b, new AdvanceTerm(a, b, AdvanceType)),
          game.rules
        )?.reason;

    expect(reason(Fire)).undefined;
    expect(reason(Sail)).equal('invalid');
    expect(reason(Steam)).equal('invalid');
  });

  it('may be on a deal several times, each a different advance', (): void => {
    const { a, b, game } = setUp([Fire, Sail], []),
      reason = (...advances: (typeof Advance)[]) =>
        checkDeal(
          new Deal(a, b, ...advances.map((one) => new AdvanceTerm(a, b, one))),
          game.rules
        )?.reason;

    expect(reason(Fire, Sail)).undefined;
    expect(reason(Fire, Fire)).equal('repeated');
  });

  it('is exchanged, each side picking what it gets', async (): Promise<void> => {
    const { a, b, game, knows } = setUp([Fire, Sail], [Steam]);

    game.rules.register(
      new TermPicked(
        new Effect(
          (term: OpenTerm, choices: Term[]): Term => choices[choices.length - 1]
        )
      )
    );

    await carryOut(
      (await settle(
        new Deal(
          a,
          b,
          new OpenTerm(a, b, [AdvanceTerm], b),
          new OpenTerm(b, a, [AdvanceTerm], a)
        ),
        game.rules
      )) as Deal,
      game.rules
    );

    expect(knows(a)).eql([Fire, Sail, Steam]);
    expect(knows(b)).eql([Steam, Sail]);
  });

  it('can’t be given by, or to, a player with no research', (): void => {
    const { a, game, offers } = setUp([Fire], []),
      stranger = new Player(game.rules);

    expect(offers(a, stranger)).eql([]);
    expect(offers(stranger, a)).eql([]);
  });

  it('is known to a saved game', (): void => {
    expect(setUp([], []).game.classes.get('AdvanceTerm')).equal(AdvanceTerm);
  });
});
