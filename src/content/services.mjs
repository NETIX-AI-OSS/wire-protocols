const SVG = (h, body) => `<svg class="dgm" viewBox="0 0 1000 ${h}" width="100%" role="img" aria-hidden="true">${body}</svg>`;

export const SERVICES = [
/* oBIX · https://docs.oasis-open.org/obix/obix/v1.1/obix-v1.1.html §§5, 12–14 */
{
  slug: 'OBIX',
  expand: 'Open Building Information Exchange — a common object model for building controls, shown here over HTTP.',
  oneLine: 'A fan starts. The temperature stays steady. An oBIX client watching both can learn what happened from a reply that mentions only the fan.',
  facts: [
    ['Specification', 'OASIS oBIX 1.1'],
    ['Entry point', 'Lobby'],
    ['Address', 'Object URI'],
    ['Interactions', 'Read, write, invoke'],
    ['Change tracking', 'Leased watch'],
  ],
  diagram: {
    title: 'Two points on a watch, one change in the reply',
    sub: 'Follow a client polling an air handler. Each column shows what came back from the server. The point addresses are examples.',
    steps: [
      { label: 'Make a watch', caption: 'Read the lobby and follow its link to the watch service. Invoke make. The server returns a new watch with its own address and a lease that limits how long it can sit idle.' },
      { label: 'Add both points', caption: 'Pass the fan and temperature addresses to add. The reply gives the client a starting value for each point. The fan is off and the temperature is 21 °C.' },
      { label: 'Poll for changes', caption: 'The fan starts. On the next pollChanges the server returns the fan with a value of true. The temperature is absent from this reply, so the client keeps the 21 °C it already has.' },
      { label: 'Refresh all', caption: 'If the client loses a reply, it can call pollRefresh on the same active watch. Both values come back, establishing a fresh starting point for the next pollChanges.' },
    ],
    svg: SVG(278, `
      <g class="dstep" data-layer="1">
        <text x="30" y="27" class="dlab-b">Find the watch service</text>
        <rect x="30" y="48" width="190" height="42" rx="7" fill="var(--dg-surface)" stroke="var(--dg-line)"/>
        <text x="125" y="73" class="dlab-b" text-anchor="middle">Lobby</text>
        <path d="M125 90 V126 m-5 -6 l5 6 5 -6" class="dwire" stroke="var(--dg-a)"/>
        <text x="137" y="112" class="dlab-s" fill="var(--dg-a)">href</text>
        <rect x="30" y="128" width="190" height="42" rx="7" fill="var(--dg-surface)" stroke="var(--dg-line)"/>
        <text x="125" y="153" class="dlab-b" text-anchor="middle">WatchService</text>
        <path d="M125 170 V206 m-5 -6 l5 6 5 -6" class="dwire" stroke="var(--dg-a)"/>
        <text x="137" y="192" class="dlab-s" fill="var(--dg-a)">make</text>
        <rect x="30" y="208" width="190" height="42" rx="7" fill="var(--brand-100)" stroke="var(--dg-a)"/>
        <text x="125" y="233" class="dlab-b" text-anchor="middle" fill="var(--brand-600)">Watch 7</text>
      </g>

      <g class="dstep" data-layer="2">
        <path d="M220 229 H266 m-6 -5 l6 5 -6 5" class="dwire" stroke="var(--dg-a)"/>
        <text x="270" y="27" class="dlab-b">add</text>
        <rect x="270" y="48" width="204" height="122" rx="7" fill="var(--dg-surface)" stroke="var(--dg-line)"/>
        <path d="M270 109 H474" stroke="var(--dg-line)"/>
        <text x="285" y="72" class="dlab-s" fill="var(--text-secondary)">/ahu/fan/</text>
        <text x="285" y="94" class="dlab-b">false</text>
        <text x="285" y="133" class="dlab-s" fill="var(--text-secondary)">/ahu/temp/</text>
        <text x="285" y="155" class="dlab-b">21 °C</text>
        <rect x="270" y="208" width="204" height="42" rx="7" fill="var(--brand-100)"/>
        <text x="372" y="233" class="dlab-b" text-anchor="middle" fill="var(--brand-600)">2 initial values</text>
      </g>

      <g class="dstep" data-layer="3">
        <path d="M474 229 H514 m-6 -5 l6 5 -6 5" class="dwire" stroke="var(--dg-a)"/>
        <text x="518" y="27" class="dlab-b">pollChanges</text>
        <rect x="518" y="48" width="204" height="61" rx="7" fill="var(--status-ok-tint)" stroke="var(--dg-b)"/>
        <text x="533" y="72" class="dlab-s" fill="var(--status-ok-on-tint)">/ahu/fan/</text>
        <text x="533" y="94" class="dlab-b" fill="var(--status-ok-on-tint)">true</text>
        <rect x="518" y="117" width="204" height="53" rx="7" fill="none" stroke="var(--dg-line)" stroke-dasharray="5 4"/>
        <text x="620" y="148" class="dlab" text-anchor="middle">Temperature omitted</text>
        <rect x="518" y="208" width="204" height="42" rx="7" fill="var(--status-ok-tint)"/>
        <text x="620" y="233" class="dlab-b" text-anchor="middle" fill="var(--status-ok-on-tint)">1 changed value</text>
      </g>

      <g class="dstep" data-layer="4">
        <path d="M722 229 H762 m-6 -5 l6 5 -6 5" class="dwire" stroke="var(--dg-a)"/>
        <text x="766" y="27" class="dlab-b">pollRefresh</text>
        <rect x="766" y="48" width="204" height="122" rx="7" fill="var(--dg-surface)" stroke="var(--dg-line)"/>
        <path d="M766 109 H970" stroke="var(--dg-line)"/>
        <text x="781" y="72" class="dlab-s" fill="var(--text-secondary)">/ahu/fan/</text>
        <text x="781" y="94" class="dlab-b">true</text>
        <text x="781" y="133" class="dlab-s" fill="var(--text-secondary)">/ahu/temp/</text>
        <text x="781" y="155" class="dlab-b">21 °C</text>
        <rect x="766" y="208" width="204" height="42" rx="7" fill="var(--brand-100)"/>
        <text x="868" y="233" class="dlab-b" text-anchor="middle" fill="var(--brand-600)">2 current values</text>
      </g>`),
  },
  how: [
    { h: 'Start with the lobby', p: 'The lobby is the entry point an installer gives you. It links to services and can also link to a tree of equipment. Follow each reference using its href. The server chooses the paths, so two stations can expose the same model under entirely different URLs.' },
    { h: 'Read the contract and the status', p: 'In XML a real element tells you the value is a number. The obix:Point contract tells you it represents a control point. Its unit can tell you the scale, and its status can tell you the sensor has failed even while the last number still looks plausible.' },
    { h: 'Choose between current state and history', p: 'A watch keeps a local view up to date. A fan could start and stop between two polls, leaving its final state exactly where it started. To reconstruct a run, query a recorded history and check that its sampling policy captured both transitions.' },
  ],
  netix: {
    path: 'driver',
    role: 'Client and server',
    lead: 'Read an existing oBIX station or serve local data to another client.',
    points: [
      'Use the remote lobby to browse equipment and learn points, including from a Niagara station during migration. If a watch fails, Core can fall back to batch or individual reads while it retries.',
      'Enable history sync to backfill selected remote histories and continue pulling new samples into the local station.',
      'The oBIX server exposes station data as XML, including points, histories, alarms and a watch service. Check access rights before testing a writable point.',
    ],
  },
  gotchas: [
    { t: 'A missing value can be normal', p: 'Merge a successful change reply into the previous values. Clearing every omitted point makes a steady sensor disappear.' },
    { t: 'Match by href', p: 'A watch can return objects in a different order. Match the exact URI you submitted, including any trailing slash.' },
    { t: 'Inspect each result', p: 'One invalid address can return an error alongside valid readings. Report the failed point even when the rest of the request worked.' },
    { t: 'A watch can expire', p: 'Poll within the lease the server granted. If the watch is gone after an outage, create another and add the points again.' },
  ],
},

/* Haystack · https://project-haystack.org/doc/docHaystack/HttpApi and /Ops */
{
  slug: 'Haystack',
  expand: 'Project Haystack HTTP API — exchange tagged records, current readings and time series as grids.',
  oneLine: 'One controller calls a sensor SAT. Another calls it AI_17. A client can find both by asking for the tags that describe what they measure.',
  facts: [
    ['Model', 'Tagged records'],
    ['Identity', 'Ref'],
    ['Transport', 'HTTP / HTTPS'],
    ['Grid formats', 'Zinc or JSON'],
    ['Live updates', 'Polled watches'],
  ],
  diagram: {
    title: 'From three point names to one temperature history',
    sub: 'These are selected tags and columns from an example station. The filter tests for all four markers. A setpoint shares the unit and still drops out.',
    steps: [
      { label: 'Inspect the tags', caption: 'SAT and AI_17 both measure air temperature. SAT_SP is the target. Its sp tag marks a setpoint where the two measurements carry sensor.' },
      { label: 'Filter with read', caption: 'Send the read operation a filter that requires point, air, temp and sensor. Two records match, even though only one display name hints at a temperature.' },
      { label: 'Check the grid', caption: 'Each matching record has a Ref in the id column. Read curStatus alongside curVal. The last value for @b is stale, so a dashboard should flag it.' },
      { label: 'Fetch the history', caption: 'Point @a has the his marker. Send its Ref and the range yesterday to hisRead. The response pairs timestamps with values for that point in its own time zone.' },
    ],
    svg: SVG(312, `
      <g class="dstep" data-layer="1">
        <text x="24" y="29" class="dlab-b">Point records</text>
        <rect x="24" y="60" width="250" height="62" rx="7" fill="var(--dg-surface)" stroke="var(--dg-line)"/>
        <text x="38" y="84" class="dlab-b">SAT</text>
        <text x="259" y="84" class="dlab-s" text-anchor="end" fill="var(--dg-a)">@a</text>
        <text x="38" y="105" class="dlab-s" fill="var(--text-secondary)">point air temp sensor cur his</text>
        <rect x="24" y="139" width="250" height="62" rx="7" fill="var(--dg-surface)" stroke="var(--dg-line)"/>
        <text x="38" y="163" class="dlab-b">SAT_SP</text>
        <text x="259" y="163" class="dlab-s" text-anchor="end" fill="var(--dg-a)">@sp</text>
        <text x="38" y="184" class="dlab-s" fill="var(--text-secondary)">point air temp sp cur</text>
        <rect x="24" y="218" width="250" height="62" rx="7" fill="var(--dg-surface)" stroke="var(--dg-line)"/>
        <text x="38" y="242" class="dlab-b">AI_17</text>
        <text x="259" y="242" class="dlab-s" text-anchor="end" fill="var(--dg-a)">@b</text>
        <text x="38" y="263" class="dlab-s" fill="var(--text-secondary)">point air temp sensor cur</text>
      </g>

      <g class="dstep" data-layer="2">
        <text x="310" y="29" class="dlab-b">read filter</text>
        <path d="M274 91 H310 M274 249 H310" class="dwire" stroke="var(--dg-a)"/>
        <path d="M274 170 H308 M292 164 l10 12 M292 176 l10 -12" class="dwire" stroke="var(--dg-d)"/>
        <path d="M310 60 H466 L486 120 V220 L466 280 H310 Z" fill="var(--brand-100)" stroke="var(--dg-a)"/>
        <text x="328" y="95" class="dlab-b" fill="var(--brand-600)">Match all four</text>
        <g class="dlab-s" fill="var(--text-primary)">
          <text x="328" y="129">point</text>
          <text x="328" y="153">and air</text>
          <text x="328" y="177">and temp</text>
          <text x="328" y="201">and sensor</text>
        </g>
        <text x="328" y="250" class="dlab" fill="var(--dg-d)">SAT_SP lacks sensor</text>
      </g>

      <g class="dstep" data-layer="3">
        <path d="M486 137 H514 m-6 -5 l6 5 -6 5 M486 204 H514 m-6 -5 l6 5 -6 5" class="dwire" stroke="var(--dg-a)"/>
        <text x="518" y="29" class="dlab-b">Result grid</text>
        <rect x="518" y="60" width="205" height="178" rx="7" fill="var(--dg-surface)" stroke="var(--dg-line)"/>
        <path d="M518 102 H723 M518 170 H723" stroke="var(--dg-line)"/>
        <g class="dlab-s" fill="var(--text-secondary)">
          <text x="532" y="85">id</text>
          <text x="582" y="85">curVal</text>
          <text x="651" y="85">curStatus</text>
        </g>
        <text x="532" y="141" class="dlab-b">@a</text>
        <text x="582" y="141" class="dlab">16 °C</text>
        <text x="651" y="141" class="dlab-b" fill="var(--status-ok-on-tint)">ok</text>
        <text x="532" y="208" class="dlab-b">@b</text>
        <text x="582" y="208" class="dlab">18 °C</text>
        <text x="651" y="208" class="dlab-b" fill="var(--dg-d)">stale</text>
        <text x="518" y="269" class="dlab">2 records, 1 fresh reading</text>
      </g>

      <g class="dstep" data-layer="4">
        <path d="M723 137 H740 V81 H755 m-6 -5 l6 5 -6 5" class="dwire" stroke="var(--dg-a)"/>
        <text x="759" y="29" class="dlab-b">hisRead</text>
        <rect x="759" y="60" width="217" height="42" rx="7" fill="var(--brand-100)"/>
        <text x="867" y="85" class="dlab-s" text-anchor="middle" fill="var(--brand-600)">@a, "yesterday"</text>
        <path d="M800 133 V238 H962 M800 148 H962 M800 214 H962" fill="none" stroke="var(--dg-line)"/>
        <text x="788" y="152" text-anchor="end" class="dlab">18 °C</text>
        <text x="788" y="218" text-anchor="end" class="dlab">16 °C</text>
        <path d="M808 148 L844 181 L880 214 L916 181 L952 214" class="dwire" stroke="var(--dg-a)"/>
        <g fill="var(--dg-a)">
          <circle cx="808" cy="148" r="4"/>
          <circle cx="844" cy="181" r="4"/>
          <circle cx="880" cy="214" r="4"/>
          <circle cx="916" cy="181" r="4"/>
          <circle cx="952" cy="214" r="4"/>
        </g>
        <g class="dlab-s" text-anchor="middle" fill="var(--text-secondary)">
          <text x="808" y="258">00:00</text>
          <text x="880" y="258">10:00</text>
          <text x="952" y="258">20:00</text>
        </g>
      </g>`),
  },
  how: [
    { h: 'Tags describe the equipment', p: 'A marker such as sensor classifies a record by its presence. A tag such as equipRef carries a value, in this case a reference to the equipment the point belongs to. Follow it to distinguish two matching sensors on different air handlers.' },
    { h: 'Grids carry the question and the answer', p: 'Each operation has a URL under the server’s API base. A read request can be a grid with a single filter cell. The server answers with a grid of matching records. Zinc and Haystack JSON preserve types such as references, timestamps and numbers with units.' },
    { h: 'Use the same Ref for the next request', p: 'After discovery, a client can pass the returned ids to watchSub and poll the resulting watch with watchPoll. For a trend chart it can use hisRead on a point marked his. A history has timestamps for each sample, while read returns the last known state.' },
  ],
  netix: {
    path: 'driver',
    role: 'Client and server',
    lead: 'Discover sites and equipment on a configured Haystack 4 server or share tagged station data with Haystack clients.',
    points: [
      'Browse sites and equipment to learn points from nHaystack, SkySpark or another Core station. Confirm the API base for the intended project.',
      'The client supports batched reads, watches and history imports. On writable points it can write and relinquish a value at a chosen priority.',
      'On the server, configure which records to export. Check the tags and equipment references in a read response before connecting a dashboard.',
    ],
  },
  gotchas: [
    { t: 'Names can repeat', p: 'Use the id Ref for subsequent requests to the same server. A display name can change or appear on several records.' },
    { t: 'A successful HTTP response can carry an error', p: 'Check the grid metadata for err or incomplete before treating the rows as a complete result.' },
    { t: 'Missing tags hide points', p: 'A filter requiring sensor skips a measurement that someone forgot to tag. Inspect the record by id when a known point goes missing.' },
    { t: 'Midnight depends on the point', p: 'A calendar range such as yesterday follows the history’s time zone. Check the returned bounds before combining sites.' },
  ],
},
];
