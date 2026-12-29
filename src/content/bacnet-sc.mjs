// ASHRAE 135-2016 Addendum bj, §§ YY.5–7 (Annex AB in Standard 135-2020).
export const BACNET_SC = {
  slug: 'BACnetSC',
  expand: 'BACnet Secure Connect carries BACnet messages over secure WebSockets. A hub connects devices across IP subnets.',
  oneLine: 'A workstation sends one Who-Is and two controllers on different subnets hear it. Each controller has already opened a connection to the same hub. That gives the hub a route to both, even when the IP routers block broadcasts.',
  facts: [
    ['Standard', 'ASHRAE 135, Annex AB'],
    ['Transport', 'WebSocket over TLS'],
    ['Peer identity', 'X.509 certificates'],
    ['Link address', '6-byte virtual MAC'],
    ['Topology', 'Hub and spoke'],
  ],
  diagram: {
    title: 'One discovery request takes two paths',
    sub: 'Read from top to bottom. The controllers are already connected. Follow the workstation as it joins, looks for devices and reads a single sensor.',
    steps: [
      { label: 'Authenticate', caption: 'The workstation opens a TCP connection to the hub. Each peer checks the other’s certificate during the TLS handshake. They then open a WebSocket using the hub.bsc.bacnet.org subprotocol.' },
      { label: 'Join the network', caption: 'The workstation sends a Connect-Request with its virtual MAC address (VMAC) and device UUID. The hub checks the request and returns Connect-Accept. It now knows which connection leads to A.' },
      { label: 'Broadcast Who-Is', caption: 'A sends one Who-Is to the broadcast VMAC. The hub forwards a copy to every other connected node. B and C both receive it. Their I-Am replies let A associate device instances with addresses.' },
      { label: 'Read one value', caption: 'A asks B for the present value of an analog input. The hub looks up B’s VMAC and forwards just one copy. B returns the reading through the hub. C sees none of this exchange.' },
    ],
    svg: `<svg class="dgm" viewBox="0 0 1000 426" width="100%" role="img" aria-hidden="true">
      <g class="dstep" data-layer="1">
        <g fill="var(--dg-surface)" stroke="var(--dg-line)">
          <rect x="34" y="16" width="168" height="50" rx="8"/>
          <rect x="612" y="16" width="168" height="50" rx="8"/>
          <rect x="798" y="16" width="168" height="50" rx="8"/>
        </g>
        <rect x="360" y="16" width="168" height="50" rx="8" fill="var(--brand-600)"/>
        <g text-anchor="middle">
          <text x="118" y="37" class="dlab-b">Workstation A</text>
          <text x="118" y="54" class="dlab-s">joining</text>
          <text x="444" y="45" class="dlab-b" fill="var(--brand-on)">BACnet/SC hub</text>
          <text x="696" y="37" class="dlab-b">Controller B</text>
          <text x="696" y="54" class="dlab-s">connected</text>
          <text x="882" y="37" class="dlab-b">Controller C</text>
          <text x="882" y="54" class="dlab-s">connected</text>
        </g>
        <path d="M118 66V408 M444 66V408 M696 66V408 M882 66V408" stroke="var(--dg-line)" stroke-dasharray="4 4"/>
        <text x="281" y="94" class="dlab-b" text-anchor="middle">Mutual TLS and WebSocket upgrade</text>
        <path d="M118 105H444 M126 100L118 105L126 110 M436 100L444 105L436 110" class="dwire" stroke="var(--dg-a)"/>
      </g>
      <g class="dstep" data-layer="2">
        <text x="281" y="136" class="dlab" text-anchor="middle">Connect-Request &#183; VMAC A, UUID</text>
        <text x="281" y="169" class="dlab" text-anchor="middle">Connect-Accept</text>
        <path d="M118 146H444 M436 141L444 146L436 151 M444 179H118 M126 174L118 179L126 184" class="dwire" stroke="var(--dg-a)"/>
      </g>
      <g class="dstep" data-layer="3">
        <text x="281" y="217" class="dlab-b" text-anchor="middle">Who-Is &#183; FF:FF:FF:FF:FF:FF</text>
        <text x="570" y="232" class="dlab" text-anchor="middle">Copy to B</text>
        <text x="570" y="264" class="dlab" text-anchor="middle">Copy to C</text>
        <path d="M118 227H444 M436 222L444 227L436 232 M444 227V274 M444 242H696 M688 237L696 242L688 247 M444 274H882 M874 269L882 274L874 279" class="dwire" stroke="var(--dg-d)"/>
        <text x="281" y="269" class="dlab-s" text-anchor="middle">I-Am replies omitted</text>
      </g>
      <g class="dstep" data-layer="4">
        <text x="281" y="316" class="dlab-b" text-anchor="middle">ReadProperty &#183; destination B</text>
        <text x="570" y="332" class="dlab" text-anchor="middle">Analog Input 1 &#183; Present_Value</text>
        <path d="M118 326H444 M436 321L444 326L436 331 M444 326V342H696 M688 337L696 342L688 347" class="dwire" stroke="var(--dg-b)"/>
        <text x="570" y="368" class="dlab" text-anchor="middle">ReadProperty-ACK</text>
        <text x="281" y="384" class="dlab-b" text-anchor="middle">Present_Value = 21.4</text>
        <path d="M696 378H444 M452 373L444 378L452 383 M444 378V394H118 M126 389L118 394L126 399" class="dwire" stroke="var(--dg-b)"/>
        <rect x="799" y="328" width="166" height="34" rx="6" fill="var(--dg-panel)" stroke="var(--dg-line)"/>
        <text x="882" y="349" class="dlab" text-anchor="middle">No copy to C</text>
      </g>
    </svg>`,
  },
  how: [
    { h: 'The hub makes the broadcast', p: 'The six bytes set to FF identify a local broadcast on the BACnet/SC network. The hub sends each copy down a separate encrypted connection. An IP packet capture shows ordinary TCP traffic between each node and the hub.' },
    { h: 'Addresses serve different purposes', p: 'The hub’s WebSocket URL tells a node where to connect. The VMAC tells the hub where to forward a frame. The BACnet device instance identifies the device to the application, and the object identifier picks out a particular sensor or actuator.' },
    { h: 'A direct path is optional', p: 'Two nodes that support direct connections can open a separate secure WebSocket for unicast traffic. They keep their hub connections for broadcasts. A configured failover hub gives nodes another place to connect if the primary becomes unavailable.' },
  ],
  netix: {
    path: 'driver',
    role: 'Node and hub',
    lead: 'Join a BACnet/SC network as a node or host a hub on Core’s BACnet server.',
    points: [
      'Configure the primary hub and optional failover hub with secure WebSocket URLs. Check the active connection and certificate expiry before discovery.',
      'Once connected, Core can discover devices, read and write properties, and subscribe to changes of value.',
      'When hosting a hub, register each remote node’s certificate fingerprint, VMAC and UUID together. Update the fingerprint when replacing the certificate.',
    ],
  },
  gotchas: [
    { t: 'A WebSocket can open before the join fails', p: 'Check for Connect-Accept. A duplicate VMAC can cause the hub to reject a node even after TLS succeeds.' },
    { t: 'Check both clocks', p: 'A clock set too early can make a newly issued certificate appear invalid. Check the validity dates at both ends.' },
    { t: 'A proxy can interrupt a quiet connection', p: 'If disconnects repeat at a fixed interval, compare the proxy’s idle timeout with the BACnet/SC heartbeat interval.' },
    { t: 'Trace the whole route', p: 'A BACnet router can forward traffic onto a conventional BACnet/IP or MS/TP segment. The secure WebSocket ends at the router, so assess that segment separately.' },
  ],
};
