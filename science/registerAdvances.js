'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
const AdvanceRegistry_1 = require('@civ-clone/core-science/AdvanceRegistry');
const Advances_1 = require('./Advances');
const advanceTable_1 = require('./advanceTable');
AdvanceRegistry_1.instance.register(
  ...advanceTable_1.advanceTable.map(({ advance }) => advance),
  Advances_1.FutureTechnology
);
//# sourceMappingURL=registerAdvances.js.map
