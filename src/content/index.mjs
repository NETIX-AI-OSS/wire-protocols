import { BOARD } from './board.mjs';
import { FIELD } from './field.mjs';
import { BAS } from './bas.mjs';
import { BACNET_SC } from './bacnet-sc.mjs';
import { SERVICES } from './services.mjs';
import { OPENADR } from './openadr.mjs';
import { AUTO } from './auto.mjs';
import { NET_A } from './net-a.mjs';
import { SNMP } from './snmp.mjs';
import { NET_B } from './net-b.mjs';

export const SPECS = [
  ...BOARD, ...FIELD, ...BAS, BACNET_SC, ...SERVICES, OPENADR,
  ...AUTO, ...NET_A, SNMP, ...NET_B,
];
