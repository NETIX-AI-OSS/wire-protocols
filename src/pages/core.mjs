import { attr, esc, ICON, layout, metaOf } from '../kit.mjs';
import { SPECS } from '../content/index.mjs';
import { METER } from '../content/net-b.mjs';

export const PATHS = {
  driver: 'Native drivers',
  hardware: 'Hardware interfaces',
  converter: 'External conversion',
  network: 'Network services',
};

export function corePage() {
  const up = '../';
  const paths = Object.keys(PATHS);
  const entries = SPECS.filter((s) => s.netix).sort((a, b) =>
    paths.indexOf(a.netix.path) - paths.indexOf(b.netix.path) ||
    metaOf(a.slug).name.localeCompare(metaOf(b.slug).name, 'en'));
  const filters = Object.entries({ all: 'All', ...PATHS }).map(([id, label]) => {
    const count = entries.filter((s) => id === 'all' || s.netix.path === id).length;
    return `<button class="tab" type="button" data-tab="${id}" aria-pressed="${id === 'all'}">${label}<span class="tab-n">${count}</span></button>`;
  }).join('\n          ');
  const rows = entries.map(({ slug, netix }) => {
    const { name, url } = metaOf(slug);
    const { path, role, lead } = netix;
    const search = [name, PATHS[path], role, lead].join(' ').toLowerCase();
    return `
            <tr data-fam="${path}" data-search="${attr(search)}">
              <td><a href="${up}${url}/#netix">${esc(name)}${ICON.right}</a></td>
              <td>${esc(role)}</td>
              <td>${esc(lead)}</td>
            </tr>`;
  }).join('');

  const main = `      <header class="core-intro">
        <span class="over">Deployment guide</span>
        <h1>NETIX Core compatibility</h1>
        <p class="p">Each node serves one organisation. Drivers bring readings into the local station. Servers share selected points with other systems. Both can run without a cloud connection.</p>
        <p class="p">This guide covers Core 0.2.1 and labels newer edge builds where features differ. Check the installed licence, host interfaces and permissions.</p>
        <p class="p"><a href="#platform">How Core connects to the platform &#8595;</a></p>
      </header>

      <section class="compat" data-directory>
        <div class="compat-head">
          <h2 class="h2">Protocol support</h2>
          <label class="search">${ICON.search}
            <input type="search" aria-label="Filter protocols by name, role or connection" placeholder="Find a protocol or role">
          </label>
        </div>
        <div class="tabs" role="group" aria-label="Filter by connection">
          ${filters}
        </div>
        <div class="tablewrap">
          <table>
            <caption class="vh">NETIX Core roles and connection requirements by protocol</caption>
            <thead><tr><th scope="col">Protocol</th><th scope="col">Core role</th><th scope="col">Connection</th></tr></thead>
            <tbody>${rows}
            </tbody>
          </table>
          <p class="sm" data-empty hidden>No matching protocol in this group.</p>
        </div>
      </section>

      <section class="platform" id="platform">
        <h2>From a local point to the NETIX AI Platform</h2>
        <p class="p">A node can act as an MQTT gateway, link to Fleet over HTTPS or do both. The node opens each connection. Local histories, alarms and schedules keep running if the internet connection drops.</p>

        <h3 class="h3">Verify the reading locally</h3>
        <p class="p">On a network with discovery, browse devices and points before adding them to the station. Newer edge builds can scan a whole network, preview the results and add points as read-only with history collection. For a meter with a register map, check the decoded value against its display. A CSV file can also supply readings on sites that export data in batches.</p>

        <h3 class="h3">Commission the point</h3>
        <p class="p">Browse and sample station points before commissioning them as platform tags. The gateway presents an oBIX-style view even when the meter uses Modbus. Applying a gateway configuration changes export mappings. Field connections stay under local control.</p>
        <p class="p">To keep existing tags working when replacing a gateway, preserve the gateway ID, driver ID and exported point name. Core skips duplicate names within a driver. Disconnect the previous gateway before enabling its replacement with the same identity.</p>

        <h3 class="h3">Follow a reading over <a href="${up}mqtt/#netix">MQTT</a></h3>
        <p class="p">The optional gateway connection publishes mapped points directly to the configured broker. With the default topic root, a reading from meter-12 looks like this.</p>
        <div class="card sample">
          <span class="over">Topic</span>
          <code>${METER.topic}</code>
          <span class="over">Payload</span>
          <pre><code>${JSON.stringify(METER.payload, null, 2)}</code></pre>
        </div>
        <p class="p">A failed reading carries <code>quality: "bad"</code> and <code>value: null</code>. The platform skips that sample. During an outage a bounded queue holds readings for replay, so use the sample timestamp when ordering data.</p>

        <h3 class="h3">Verify a gateway command</h3>
        <p class="p">To write or release a value, the station point must allow writes, its export must permit gateway control and the priority must be allowed. Find the matching <code>cmd_id</code> on the driver’s <code>cmd_ack</code> topic. If <code>outcome.ok</code> is true but <code>outcome.verified</code> is false, Core accepted the command but could not verify it in the field. Check the equipment feedback.</p>

        <h3 class="h3">Link Fleet over <a href="${up}https/#netix">HTTPS</a></h3>
        <p class="p">An eligible node can link to Fleet during gateway enrolment or later. Fleet supports node reports, configuration backups and live watches. The node polls for remote requests and enforces local permissions and approvals. Supported hosts can also receive signed software rollouts. Enrolment alone grants no equipment control.</p>
      </section>`;

  return layout({
    title: 'NETIX Core compatibility',
    description: 'Find NETIX Core drivers, servers and hardware interfaces. See how MQTT gateway commissioning and the HTTPS Fleet link work.',
    canonical: 'netix-core/', nav: 'core', up, main,
  });
}
