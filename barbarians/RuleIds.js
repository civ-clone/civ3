"use strict";
// The ids of this area's rules that another package may name. Imported, a rename breaks the other package's build.
Object.defineProperty(exports, "__esModule", { value: true });
exports.STRENGTH_RULE = exports.RAIDERS_ONLY_RULE = void 0;
/** A barbarian city builds raiders and nothing else. */
exports.RAIDERS_ONLY_RULE = 'civ3-barbarians:city/build/raiders-only';
/** A person's units are stronger against barbarians, by the level. */
exports.STRENGTH_RULE = 'civ3-barbarians:unit/strength/against-barbarians';
//# sourceMappingURL=RuleIds.js.map