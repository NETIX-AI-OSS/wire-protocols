// RFC 3416 §4.2 (operations), RFC 3417 §3 (UDP), RFC 2863 §6 (IF-MIB).
export const SNMP = {
  slug: 'SNMP',
  expand: 'Simple Network Management Protocol — a way to query, configure and monitor networked equipment.',
  oneLine: 'A switch has many ports and one management address. A poller can ask about a single interface, walk the whole table or listen for a link failure between polls.',
  facts: [
    ['Roles', 'Manager and agent'],
    ['Address', 'Object identifier (OID)'],
    ['Typical requests', 'UDP 161'],
    ['Notifications', 'UDP 162'],
    ['Encoding', 'ASN.1 BER'],
  ],
  diagram: {
    title: 'Which interface is down?',
    sub: 'A manager walks one column of the switch’s interface table. The switch has two interfaces with indexes 2 and 7. Follow the suffix of each returned object identifier.',
    steps: [
      { label: 'Pick a column', caption: 'The IF-MIB defines ifOperStatus as the operating state of an interface. Its numeric identifier names the column. Each instance adds an interface index.' },
      { label: 'Get the first row', caption: 'GetNext asks for the next accessible identifier in numeric order. Starting at the column itself finds index 2. The response includes the identifier and its value, up(1).' },
      { label: 'Follow the result', caption: 'The manager sends the returned identifier back in another GetNext. The agent skips straight to index 7 and reports down(2). Indexes can have gaps.' },
      { label: 'Stop at the boundary', caption: 'The next reply is ifLastChange.2. Its prefix belongs to a different column, so the walk is complete. The manager can now check the administrative state of interface 7 to see if someone disabled it.' },
    ],
    svg: `<svg class="dgm" viewBox="0 0 1000 360" width="100%" role="img" aria-hidden="true">
      <g class="dstep" data-layer="1">
        <rect x="40" y="24" width="460" height="300" rx="10" fill="var(--dg-surface)" stroke="var(--dg-line)"/>
        <text x="66" y="57" class="dlab-b">Manager</text>
        <text x="66" y="80" class="dlab">Walk ifOperStatus &#183; 1.3.6.1.2.1.2.2.1.8</text>
        <text x="614" y="57" class="dlab-b">Agent &#183; interface table in OID order</text>
        <text x="614" y="80" class="dlab-s">Column</text>
        <text x="775" y="80" class="dlab-s">Index</text>
        <text x="873" y="80" class="dlab-s">Value</text>
        <rect x="594" y="96" width="366" height="134" rx="8" fill="var(--brand-100)" stroke="var(--brand-600)"/>
        <path d="M594 163H960 M754 96V230 M849 96V230" stroke="var(--dg-line)"/>
        <text x="614" y="134" class="dlab">ifOperStatus</text>
        <text x="614" y="201" class="dlab">ifOperStatus</text>
        <text x="614" y="278" class="dlab">ifLastChange</text>
      </g>
      <g class="dstep" data-layer="2">
        <text x="66" y="123" class="dlab-s">GetNext(ifOperStatus)</text>
        <text x="66" y="144" class="dlab-b" fill="var(--dg-a)">ifOperStatus.2 = up(1)</text>
        <path d="M470 119H592 M582 114L592 119L582 124 M592 141H470 M480 136L470 141L480 146" class="dwire" stroke="var(--dg-a)"/>
        <text x="775" y="134" class="dlab-b">.2</text>
        <text x="873" y="134" class="dlab-b">up(1)</text>
      </g>
      <g class="dstep" data-layer="3">
        <text x="66" y="190" class="dlab-s">GetNext(ifOperStatus.2)</text>
        <text x="66" y="211" class="dlab-b" fill="var(--dg-d)">ifOperStatus.7 = down(2)</text>
        <path d="M470 186H592 M582 181L592 186L582 191 M592 208H470 M480 203L470 208L480 213" class="dwire" stroke="var(--dg-d)"/>
        <text x="775" y="201" class="dlab-b">.7</text>
        <text x="873" y="201" class="dlab-b">down(2)</text>
      </g>
      <g class="dstep" data-layer="4">
        <text x="66" y="260" class="dlab-s">GetNext(ifOperStatus.7)</text>
        <text x="66" y="281" class="dlab-b">ifLastChange.2 = 0</text>
        <text x="66" y="303" class="dlab-s">Stop &#183; outside the requested column</text>
        <path d="M470 256H592 M582 251L592 256L582 261 M592 278H470 M480 273L470 278L480 283" class="dwire" stroke="var(--dg-line)"/>
        <text x="775" y="278" class="dlab-b">.2</text>
        <text x="873" y="278" class="dlab-b">0</text>
      </g>
    </svg>`,
  },
  how: [
    { h: 'A name for each variable', p: 'A management information base (MIB) defines names, types and meanings. The agent sends numeric identifiers on the wire. A scalar such as sysUpTime has one instance, sysUpTime.0. A column has an instance for each row.' },
    { h: 'Reading a known value takes one request', p: 'Once the manager knows the instance it can use Get. For discovery, GetNext advances one object at a time. GetBulk in SNMPv2c and v3 can return several successors in one response.' },
    { h: 'A notification can beat the poll', p: 'An agent can send a trap as soon as a link fails. A trap has no protocol acknowledgement. An Inform asks the receiver for a response. Keep polling to reconcile the current state after missed events.' },
  ],
  netix: {
    path: 'driver',
    role: 'Manager and trap receiver',
    lead: 'NETIX Core can poll SNMP v1, v2c and v3 agents and receive traps and informs.',
    points: [
      'Walk the relevant subtree and bind a point to the full instance OID. Verify the decoded type and scale against the device MIB.',
      'Configure the notification receiver and alarm mapping separately from polling. Test that a device event reaches the intended alarm.',
      'Use Set only for writable points backed by writable objects. Confirm the agent grants the required access and check the value it returns on the next read.',
    ],
  },
  gotchas: [
    { t: 'A missing suffix changes the request', p: 'A Get for a column without an index cannot identify a row. Check the exact instance returned by the walk.' },
    { t: 'Indexes can change', p: 'After a restart or hardware change, compare interface names and aliases with the saved index mapping.' },
    { t: 'Counter resets look like traffic spikes', p: 'Check the counter discontinuity time and agent uptime before deriving a rate from two samples.' },
    { t: 'A walk shows only accessible objects', p: 'Check the manager’s access view and SNMP context before concluding that a device lacks a particular object.' },
  ],
};
