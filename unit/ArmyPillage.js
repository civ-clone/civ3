"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArmyPillage = void 0;
const Pillage_1 = require("@civ-clone/base-unit-action-pillage/Pillage");
const PendingEffect_1 = require("@civ-clone/core-pending-effect/PendingEffect");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/** An army pillages at once, and goes on its way. */
class ArmyPillage extends Pillage_1.default {
    perform(...args) {
        const [target] = args;
        Pillage_1.default.complete(this, target === undefined
            ? undefined
            : new PendingEffect_1.default('civ3-unit:army-pillage', this.unit(), {
                [Pillage_1.TARGET]: typeof target === 'string'
                    ? target
                    : (0, DataObject_1.typeNameOf)(target.sourceClass()),
            }));
    }
}
exports.ArmyPillage = ArmyPillage;
exports.default = ArmyPillage;
//# sourceMappingURL=ArmyPillage.js.map