// OpenADR Alliance, DR Program Guide, Annex D (payloads)
// https://www.openadr.org/assets/openadr_drprogramguide_v1.0.pdf#page=72
// SMUD, OpenADR Implementation Design Guide, §2.7.1 (pull exchange)
// https://www.openadr.org/assets/SMUD%20OpenADR%20Implementation%20Design%20Guide%20v2_0%20Final%2008-04-2023.pdf#page=13
export const OPENADR = {
  slug: 'OpenADR',
  expand: 'Open Automated Demand Response — the 2.0b profile lets a utility or aggregator send a timed request to change electricity use.',
  oneLine: 'A utility expects a peak at 14:00. The building agrees at noon to help. OpenADR carries that agreement, and the building decides which loads can wait.',
  facts: [
    ['Standard', 'IEC 62746-10-1'],
    ['Profile', 'OpenADR 2.0b'],
    ['Encoding', 'XML'],
    ['Roles', 'VTN and VEN'],
    ['Exchange shown', 'HTTPS pull'],
  ],
  diagram: {
    title: 'Agree at noon, pause charging at 14:00',
    sub: 'The dashed arrows are replies to HTTPS requests from the building. The timetable shows how the building acts on one event. All times are UTC.',
    steps: [
      { label: 'Poll', caption: 'At noon the building’s Virtual End Node (VEN) sends oadrPoll to the utility’s Virtual Top Node (VTN). The VEN has already registered and includes its ID in the request.' },
      { label: 'Read the event', caption: 'The VTN returns oadrDistributeEvent. Event E7 calls for SIMPLE level 2 from 14:00 to 15:00. The event asks the building to confirm whether it will participate.' },
      { label: 'Opt in', caption: 'The VEN sends oadrCreatedEvent with optIn for E7, modification 0. A building that cannot participate can answer optOut. Both decisions identify the revision the building saw.' },
      { label: 'Confirm', caption: 'The VTN acknowledges the decision with oadrResponse. The chargers keep running while the VEN continues to poll for changes or cancellation.' },
      { label: 'Act locally', caption: 'At 14:00 the local schedule pauses flexible charging. At 15:00 the usual schedule resumes. Another building could meet the same request by drawing on a battery.' },
    ],
    svg: `<svg class="dgm" viewBox="0 0 1000 420" width="100%" role="img" aria-hidden="true">
      <g class="dstep" data-layer="1">
        <rect x="62" y="16" width="236" height="46" rx="8" fill="var(--dg-surface)" stroke="var(--dg-a)"/>
        <rect x="702" y="16" width="236" height="46" rx="8" fill="var(--dg-surface)" stroke="var(--dg-d)"/>
        <text x="180" y="43" class="dlab-b" text-anchor="middle">Building &#183; VEN</text>
        <text x="820" y="43" class="dlab-b" text-anchor="middle">Utility &#183; VTN</text>
        <path d="M180,62 V268 M820,62 V268" stroke="var(--dg-line)" stroke-width="2" stroke-dasharray="4 4"/>
        <text x="500" y="43" class="dlab-s" text-anchor="middle">12:00 UTC</text>
        <text x="500" y="87" class="dlab-b" text-anchor="middle">oadrPoll</text>
        <path d="M180,98 H818 M807,92 L818,98 L807,104" class="dwire" stroke="var(--dg-a)"/>
      </g>
      <g class="dstep" data-layer="2">
        <text x="500" y="137" class="dlab-b" text-anchor="middle">oadrDistributeEvent &#183; E7 &#183; SIMPLE level 2 &#183; 14:00 to 15:00</text>
        <path d="M820,148 H182" class="dwire" stroke="var(--dg-d)" stroke-dasharray="6 5"/>
        <path d="M193,142 L182,148 L193,154" class="dwire" stroke="var(--dg-d)"/>
      </g>
      <g class="dstep" data-layer="3">
        <text x="500" y="187" class="dlab-b" text-anchor="middle">oadrCreatedEvent &#183; E7 &#183; modification 0 &#183; optIn</text>
        <path d="M180,198 H818 M807,192 L818,198 L807,204" class="dwire" stroke="var(--dg-a)"/>
      </g>
      <g class="dstep" data-layer="4">
        <text x="500" y="237" class="dlab-b" text-anchor="middle">oadrResponse &#183; decision received</text>
        <path d="M820,248 H182" class="dwire" stroke="var(--dg-d)" stroke-dasharray="6 5"/>
        <path d="M193,242 L182,248 L193,254" class="dwire" stroke="var(--dg-d)"/>
      </g>
      <g class="dstep" data-layer="5">
        <text x="140" y="303" class="dlab-b">Local charging schedule</text>
        <rect x="140" y="321" width="720" height="44" rx="7" fill="var(--dg-surface)" stroke="var(--dg-line)"/>
        <rect x="320" y="321" width="360" height="44" fill="var(--brand-100)" stroke="var(--brand-600)"/>
        <g class="dlab-b" text-anchor="middle">
          <text x="230" y="347">Charging</text>
          <text x="500" y="347" fill="var(--text-primary)">E7 active &#183; charging paused</text>
          <text x="770" y="347">Charging</text>
        </g>
        <path d="M140,365 v9 M320,365 v9 M680,365 v9 M860,365 v9" stroke="var(--dg-line)" stroke-width="2"/>
        <g class="dlab-s" text-anchor="middle">
          <text x="140" y="392">13:30</text>
          <text x="320" y="392">14:00</text>
          <text x="680" y="392">15:00</text>
          <text x="860" y="392">15:30</text>
        </g>
      </g>
    </svg>`,
  },
  how: [
    { h: 'The building starts both exchanges', p: 'In pull mode the VEN opens the connection. The utility delivers an event in its reply to a poll, then the VEN opens a second exchange to send its decision. A site firewall can allow both exchanges without accepting inbound connections from the utility.' },
    { h: 'One event can carry several intervals', p: 'An event defines a window. Inside it, a signal can change from one interval to the next. A SIMPLE signal uses levels, so the site needs a rule for each level. A price signal carries a different meaning and needs its own units and response strategy.' },
    { h: 'A meter answers a different question', p: 'An opt-in records intent. To see what happened, the operator can request a report from the measurements the VEN offers. If the chargers were already idle, the building might accept the event and still show no drop in demand.' },
  ],
  netix: {
    path: 'driver',
    role: 'Pull-mode VEN',
    lead: 'NETIX Core acts as an OpenADR 2.0b VEN. It registers with a VTN, polls for events and exposes the event signal, timing and status as station points.',
    points: [
      'Use the programme’s HTTPS endpoint and client certificate. Core supports pull mode and does not implement push delivery or XML signatures.',
      'An operator can opt in or out. A configured schedule override applies during an active, accepted event and releases on completion, cancellation or opt-out.',
      'Map the measurements the programme needs to report points. Core can register those reports and send the requested telemetry to the VTN.',
    ],
  },
  gotchas: [
    { t: 'Level 2 has no power unit', p: 'A SIMPLE level of 2 means high. Check the programme rules before mapping that level to a load reduction in kilowatts.' },
    { t: 'An event can move', p: 'Track eventID and modificationNumber together. A newer revision can change the start time. Replace the old timer so the building acts only once.' },
    { t: 'Check the clock at both ends', p: 'Compare the event’s UTC start and duration with the controller clock. Convert to local time once for display, especially across daylight saving changes.' },
    { t: 'Test cancellation', p: 'Cancel a trial event while it is active. Confirm that the local override clears and the schedule for the current time takes over.' },
  ],
};
