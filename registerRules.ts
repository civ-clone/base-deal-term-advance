import Advance from '@civ-clone/core-science/Advance';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import TermCarriedOut from '@civ-clone/core-deal/Rules/TermCarriedOut';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import { choosing, termIs } from '@civ-clone/core-deal/criteria';
import Game from '@civ-clone/core-game/Game';
import AdvanceTerm from './AdvanceTerm';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/** An advance as a term in `game`: which may be given, and learning it. */
export const register = (game: Game): void => {
  game.classes.register(AdvanceTerm);

  // What `from` knows and `to` lacks, in the order `from` learnt it. A player with no research has nothing to give
  //  and can't be given any (`getByPlayer` throws).
  const given = (from: Player, to: Player): (typeof Advance)[] => {
    const [theirs] = game.playerResearch.getBy('player', from),
      [ours] = game.playerResearch.getBy('player', to);

    if (theirs === undefined || ours === undefined) {
      return [];
    }

    return theirs
      .complete()
      .map((advance: Advance) => advance.sourceClass<typeof Advance>())
      .filter(
        (AdvanceType) => !AdvanceType.repeatable && !ours.completed(AdvanceType)
      );
  };

  game.rules.register(
    new TermChoices(
      'base-deal-term-advance:choices',
      choosing(AdvanceTerm),
      new Effect((from: Player, to: Player): Term[] =>
        given(from, to).map(
          (AdvanceType) => new AdvanceTerm(from, to, AdvanceType)
        )
      )
    ),
    new TermValid(
      'base-deal-term-advance:valid',
      termIs(AdvanceTerm),
      new Effect((term: Term): boolean =>
        given(term.from(), term.to()).includes((term as AdvanceTerm).advance())
      )
    ),
    new TermCarriedOut(
      'base-deal-term-advance:carried-out',
      termIs(AdvanceTerm),
      new Effect((term: Term): void =>
        game.playerResearch
          .getByPlayer(term.to())
          .addAdvance((term as AdvanceTerm).advance())
      )
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
