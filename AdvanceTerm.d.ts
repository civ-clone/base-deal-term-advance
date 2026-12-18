import Advance from '@civ-clone/core-science/Advance';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** An advance, which the other player learns as the deal is made. */
export declare class AdvanceTerm extends Term {
  private _advance;
  constructor(from: Player, to: Player, AdvanceType: typeof Advance);
  advance(): typeof Advance;
  /** A deal may have several, each a different advance. */
  isSameAs(other: Term): boolean;
}
export default AdvanceTerm;
