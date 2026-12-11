# Bloom · Bengaluru field test

An original neighborhood exploration prototype built in React, Three.js / React Three Fiber, Express and Socket.IO. Find urban spirits within a 50 m collection radius, save friendships to your field journal, and unlock your garden after three discoveries. There are no Pokémon assets, names or battle mechanics.

## Local preview

Node 22.12+ recommended.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Register with an explorer name, age (13–100) and one of three avatars. WASD / arrow keys or on-screen controls move your avatar in indoor explore mode. Drag to orbit, scroll / pinch to zoom, use the crosshair to recenter. Real GPS is opt-in and available on HTTPS or localhost, within 2.5 km of the prototype origin: 12.9569 N, 77.6387 E, around Domlur / Inner Ring Road, Bengaluru. The displayed play area is approximately 1.3 km across.

For multiplayer, create another explorer in an incognito window or another device connected to the same server. Tabs sharing a browser profile share the token; only one connection per explorer is allowed. Age is stored privately on the server and is omitted from player messages and profile responses. Names, avatars and game positions are shared with connected players.

## Geography and Google Maps

**The main low fidelity city has an approximate street layout and procedural buildings. It is NOT a geographically surveyed Google/Cesium city, and real building data is not included.** World locations and GPS use a local metric projection anchored at the above coordinates. Collectibles are at fixed offsets from that origin; their real pedestrian accessibility has not been surveyed. Use indoor mode for prototype testing.

The Google map panel opens a real Google Maps embed at the explorer's coordinates. In Settings, optionally add a Google Maps JavaScript browser key (billing and API enabled, with HTTP referrer and API restrictions) to use an interactive Google map. This key stays in browser localStorage and must be treated as a public, domain-restricted browser key. Google's API map does not replace the Three.js scene. True geo-aligned city buildings / Google 3D Tiles or Cesium integration remains a subsequent implementation step requiring a provider credential and appropriate attribution/licensing.

Browsers with WebGL2 render the Three.js city. A projected SVG compatibility view is supplied when WebGL is unavailable. The QA cloud browser disables WebGL; compatibility gameplay is browser-tested, but full hardware rendering and physical GPS walking remain unverified.

## Data and prototype boundaries

Registration creates an anonymous bearer-token profile, not a password/email account. Tokens are stored in localStorage. There is no account recovery, age verification, password login or production identity system. Seed and collection updates and proximity checks run on the server, but movement is client-reported and can be spoofed. No anti-cheat, traffic-aware routing, real-time chat, or location background tracking is implemented. Local data defaults to `/tmp/bloom-data/profiles.json`; set DATA_DIR for durable storage. Do not run several app instances against the same JSON file. Public deployment should add rate limiting, production identity and privacy controls as needed.

The prototype garden unlocks after 3 friendships and is stored on the current browser. Seeds are awarded once per spirit per explorer. All spirits can be discovered by each player individually; presence is shared live.

## Checks

```sh
npm test
npm run test:integration
npm run build
```

## GitHub and Render

Deploy this repository as a Render **Node web service**, never a static site or GitHub Pages. Registration, profile saving and Socket.IO multiplayer require `server/index.js` on the same origin as the frontend.

Build: `npm ci && npm run build`; start: `npm start`; health: `/api/health`. `render.yaml` uses a free Singapore service. Free services can sleep and their local profiles can reset after restart or redeploy; export no sensitive data into the repository. For durable profiles, use a paid service with a persistent DATA_DIR disk or a database in a later deployment.

The client validates API responses and displays a retry message for empty, malformed or failed responses. The API returns JSON for invalid requests and unknown API routes, rather than the frontend app shell.
