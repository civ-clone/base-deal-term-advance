"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdvanceTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/** An advance, which the other player learns as the deal is made. */
class AdvanceTerm extends Term_1.default {
    constructor(from, to, AdvanceType) {
        super(from, to);
        this._advance = AdvanceType;
        this.addKey('advance');
    }
    advance() {
        return this._advance;
    }
    /** A deal may have several, each a different advance. */
    isSameAs(other) {
        return other instanceof AdvanceTerm && other.advance() === this._advance;
    }
}
exports.AdvanceTerm = AdvanceTerm;
exports.default = AdvanceTerm;
//# sourceMappingURL=AdvanceTerm.js.map