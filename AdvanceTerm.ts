import Advance from '@civ-clone/core-science/Advance';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/** An advance, which the other player learns as the deal is made. */
export class AdvanceTerm extends Term {
  private _advance: typeof Advance;

  constructor(from: Player, to: Player, AdvanceType: typeof Advance) {
    super(from, to);

    this._advance = AdvanceType;

    this.addKey('advance');
  }

  advance(): typeof Advance {
    return this._advance;
  }

  /** A deal may have several, each a different advance. */
  isSameAs(other: Term): boolean {
    return other instanceof AdvanceTerm && other.advance() === this._advance;
  }
}

export default AdvanceTerm;
