"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TermCarriedOut_1 = require("@civ-clone/core-deal/Rules/TermCarriedOut");
const TermChoices_1 = require("@civ-clone/core-deal/Rules/TermChoices");
const TermValid_1 = require("@civ-clone/core-deal/Rules/TermValid");
const criteria_1 = require("@civ-clone/core-deal/criteria");
const AdvanceTerm_1 = require("./AdvanceTerm");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/** An advance as a term in `game`: which may be given, and learning it. */
const register = (game) => {
    game.classes.register(AdvanceTerm_1.default);
    // What `from` knows and `to` lacks, in the order `from` learnt it. A player with no research has nothing to give
    //  and can't be given any (`getByPlayer` throws).
    const given = (from, to) => {
        const [theirs] = game.playerResearch.getBy('player', from), [ours] = game.playerResearch.getBy('player', to);
        if (theirs === undefined || ours === undefined) {
            return [];
        }
        return theirs
            .complete()
            .map((advance) => advance.sourceClass())
            .filter((AdvanceType) => !AdvanceType.repeatable && !ours.completed(AdvanceType));
    };
    game.rules.register(new TermChoices_1.default('base-deal-term-advance:choices', (0, criteria_1.choosing)(AdvanceTerm_1.default), new Effect_1.default((from, to) => given(from, to).map((AdvanceType) => new AdvanceTerm_1.default(from, to, AdvanceType)))), new TermValid_1.default('base-deal-term-advance:valid', (0, criteria_1.termIs)(AdvanceTerm_1.default), new Effect_1.default((term) => given(term.from(), term.to()).includes(term.advance()))), new TermCarriedOut_1.default('base-deal-term-advance:carried-out', (0, criteria_1.termIs)(AdvanceTerm_1.default), new Effect_1.default((term) => game.playerResearch
        .getByPlayer(term.to())
        .addAdvance(term.advance()))));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map