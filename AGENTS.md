# Waterloo

A multiplayer WebGL 2 game of the University of Waterloo and the streets around it. Live at waterloo.hanzpo.com. three.js and Vite on the client. One Cloudflare Worker with Durable Objects (`CampusRoom`, `Profile`, `Admin`) serves multiplayer, accounts, telemetry and `/admin`. The map uses metres.

## Layout

- `src/` is flat. Files for one place share a prefix: `davis*` is the Davis Centre, `e3*` is Engineering 3. Suffixes: `-floor` walkable floors, doors and stairs; `-walls` collision lines; `-plan` room data; `-grade` outdoor ground height.
- Many areas pass through these files. Keep edits small: `src/main.ts`, `src/architecture.ts`, `src/grounds.ts`, `src/model-list.ts`, `src/places.ts`, `src/build.ts`.
- The code is strict TypeScript. Node and Vite strip the types, so use only syntax that erases: no enums and no parameter properties. Import with the full file name, such as `./plan.ts`. Shared types are in `src/types.ts`, `src/world.ts` and `worker/env.ts`.
- `worker/` is the server. `models/` has the Blender scenes. `references/` has floor plans. `.refs/` is local scratch for downloads.
- The city outside the hand-made area is generated from OpenStreetMap. A hand-made place replaces the generated one.

## Process

More than one agent works in this repo at the same time (Claude and one or two Codex sessions).

1. Work in your own worktree and branch, never in the main checkout: `git worktree add ../waterloo-<task> -b <task>`, then symlink `node_modules`. Never stash, reset or commit another agent's uncommitted files.
2. Take one area (a building, a street, a system). Do not edit an area that another agent has. Where two areas meet, agree on the seam coordinates and heights one time, then trust the other side.
3. Port 5173 is often in use. Use a different port.
4. Small fixes: merge into `main`, push and deploy. Large or visual work: merge into `staging` (checked out at `../waterloo-staging`, dev server on port 5180), give the user the local link and wait. When the user says "merge into main" after a staging test, merge the whole `staging` branch.
5. Before you merge into `main`, make sure the files you changed are not dirty in the main checkout.
6. Deploy after each finished change. Do not ask first. Run `npm run deploy` from a clean checkout of `main`.
7. Ship one finished item at a time (one building, one fix). If work stops, the result must be one item that can merge, not ten half-done items.
8. Use subagents for separate areas. When usage is low, work on one item at a time with no subagents.
9. When the user says to finish the work in progress and stop, start nothing new.
10. Commit after each working chunk. Follow the style in `git log`. Do not add AI attribution.

## Checks

- Do not write new tests unless the user asks. Do not add back the per-building tests.
- Before a merge, run `npm run typecheck`, `npm run build` and the check for the change: `npm run overlaps` for new geometry (coplanar faces), `npm run ground` for ground heights. CI runs `npm run typecheck`, `npm test`, `npm run overlaps` and `npm run build`.
- Do not open a browser or take screenshots to test unless the user asks. Think through the change, or write a short script against the scene. The user tests on staging.
- Do not spend time on merge conflicts in tests.

## Art

- The target is photoreal, like GTA V. Low poly is only for performance. It is never the style.
- Match the real place. Use photos, Street View, Google Earth, CanElevation LiDAR, floor plans and walkthrough videos.
- Make signs, doors, windows and door buttons as decals and textures from photos, not as shapes that stick out.
- Trees: use only the high-res models (sugar maple, silver birch, Norway spruce, willow). Never use the icosahedron crowns.
- No coplanar faces, no flicker, no floating objects. Ground and paving must not cross. Hand-made ground must join the OSM base with no gaps and no clipping.
- Do the places that players visit first: DC, SCH, CPH, DWE, the Plaza, Laurier. A place that few players visit (Tatham) gets a clean model and nothing more.

## Gameplay

- Add a quick spawn on the map for each new area far from existing spawn points. Put the player on a clear path facing the destination.
- It plays like GTA: F does most actions. Animations come from Mixamo or a similar library, never hand-keyed. Transitions are smooth. Feet do not slide.
- Performance comes first. Players complain about it. A change must not make the frame rate lower.
- Never add or suggest TAA or any other temporal method.
- The character randomizer gives different and normal looks.

- Car crashes: `drive` in `src/driving.ts` records each knock, `src/car-damage.ts` turns knocks into a short list of dents, and the list alone sets how the car looks and drives. Share the list, never the mesh. The game of the driver, or of the player who hit a parked car, decides.

- Water: `addWater` in `src/water.ts` makes a pool from its shore and its level. The surface is opaque, so the bed is only a height. Only the player and cars cross the shore walls (`water` on a wall edge). `src/afloat.ts` floats, fills and sinks cars, and `src/splashes.ts` draws the rings and spray.

## UI and copy

- The font is Jost, self-hosted in `public/fonts`. Do not use the system font.
- No AI tells: no helper tooltips, no "·" separators, no names on skin tones, no glows, no gradients, no emoji. Use sentence case. The interact chip says "Press F to" and the action, such as "Press F to open door". Action names start with a verb.
- A place name shows for a short time when you enter, then fades.
- No code comments unless they are necessary.
- Patch notes are in `src/patch-notes.ts`, with 1280 by 720 pictures from the game in `public/news`. Change `edition` for a new set. It opens once for each player (`patchNotes` in `localStorage`), and it is in the pause menu.

## Phone

- The up arrow opens the phone on foot. `src/handset.ts` draws the screens and reads the keys. `src/phone.ts` has the apps.
- The computer fills the screen in `#panel`. To add a site, add a page to `pages` in `src/computer-pages.ts`.
- WaterlooWorks copies the real site, so it uses Open Sans and its own colours (`src/waterlooworks.ts`). The jobs, the match and the pay are in `src/coop.ts`. The interview is a video call game in `src/interview-call.ts`, and the employer ranking and the match are random draws on the server. A work term pays once, after tax and rent (`payStub`), while `src/work-term.ts` shows the four months pass. The next job cycle opens a day after the last one ended.
- Side gigs: `src/gig-work.ts` runs Uber and Uber Eats, `src/bystander.ts` moves the rider or the customer, and `src/gigs.ts` has the fares. `src/labelling.ts` is data annotation.

## Economy

- Money changes only in `updateAccount` in `src/account.ts`. The `Profile` Durable Object runs it for accounts, and the browser runs it for guests.
- The browser sends what the player did, never a price or a balance. Prices are in the menus in `src/directory.ts`. Pay and limits are in `src/economy.ts`.
- Players send money with the `send` action. The server finds the other account through the room, and `Profile` delivers the money with `receiveMoney`. A browser cannot ask for `receiveMoney`.
- To add something to earn or buy, add an action to `actions` in `src/account.ts`. `Profile` writes it to the `payments` table by itself.
- A bought car is a kind (`carLot` in `src/directory.ts`). New cars are numbered after the parked cars (`src/spare-cars.ts`) and wait below the ground until called. The Vehicles app (`src/summon.ts`) calls the player's own car of that kind, or a new one, and a driver (`src/chauffeur.ts`) drives it from a few streets away along `src/road-route.ts` to the nearest curb. The room keeps an owner and a style for each called car (`worker/vehicles.ts`). Only the owner can drive it, and a signed-in owner's car stays where it was left for a day. A player has one own car out at a time. The admin account owns every kind. `CHEAT=1` in `.dev.vars` gives the local test user everything.
- Cars at home: `src/home-cars.ts` puts the player's own cars on the driveways of their homes (`src/driveway.ts` finds the places), and everyone sees them. The room marks them `stowed`, so they do not count as the one car that is out. `src/home-garage.ts` builds the garage under the house, with every car that is not outside.
- Every generated house, shop and office can be bought, like in GTA Online: many players can own the same one. `src/property.ts` holds the price rule, the limits and the business earnings. A city tile lists its lots (`src/lots.ts`), and `src/lot-interior.ts` builds the rooms of one lot when a player goes in. The server prices a lot only from `worker/property-index.json`.
- Ring Road traffic (`src/traffic.ts`) runs on one timetable for all players. The city streets have their own traffic (`src/town-traffic.ts`): a small pool of cars for each player that appears out of sight near the player and follows `src/road-route.ts`. It is not shared. A crash or a theft turns one into a fleet car, which is shared.
- Car mods are in `carMods` in `src/directory.ts`. A car's style is one choice for each part, saved in the profile under `mods`. `src/car-mods.ts` turns a style into paint, wheel and glass finishes and engine power.

## Live game

- Workers Logs is off and stays off. To watch telemetry, run `npx wrangler tail waterloo --format json`.
- Fix the real errors and freezes that you find. Give one summary at the end.
- Chat and names are moderated. Keep the slur filter working for spelling variants.

## Data rebuilds

- Campus map: download the OSM bbox `-80.5535,43.464,-80.535,43.477` to `.refs/osm`, then run `python3 scripts/map.py`.
- City tiles: use osmium to make `.refs/city.geojsonseq` from the Geofabrik Ontario extract (bbox `-80.625,43.415,-80.465,43.535`), run `node scripts/city.ts .refs/city.geojsonseq`, then run `python3 scripts/city-streets.py`.
- Town rules: `scripts/town/` turns the map data and the open data of Waterloo and Kitchener into streets, paint, crossings, car parks, driveways, signs and trees for all city tiles (`public/city/town`). Correct a wrong street with a rule there, never by hand in one tile. After a change to the rules, to the city tiles or to a hand-made place outside campus, run `npm run town`, then `.refs/venv/bin/python scripts/town/audit.py`. Make `.refs/venv` with `shapely` and `numpy`. `node scripts/city.ts` must run first in a new checkout, because it writes the map data in `.refs/town`.
- One-way streets: download the car ways with `oneway` or `junction=roundabout` in the city bbox from Overpass (`out tags geom`) to `.refs/oneway/ways.json`, then run `node scripts/oneway.ts`. The drivers of the game read `public/city/oneway.json`.
- Outdoor steps: after you change outdoor stairs, run `node --max-old-space-size=12000 scripts/stair-steps.ts`. Cars and walkers stand on the steps in `src/stair-steps.json`.
- GPS: after a change to the city tiles, or to a hand-made place that moves a street, a path or a wall, run `node --max-old-space-size=14000 scripts/gps.ts .refs/city.geojsonseq`. It takes the streets and names from OpenStreetMap, adds the lines that only the game has, and tests each line against the walls and the ground of the scene. `src/gps.ts` follows the route, `src/gps-route.ts` finds it in a worker, and `src/gps-card.ts` shows the next turn.
- Gig stops: after a street, an entrance or a shop counter moves, run `node --max-old-space-size=12000 scripts/gig-stops.ts`. The server sets fares from `src/gig-stops.json`.
- Street signs: after you add, move or remove a sign on a thin post, run `node --max-old-space-size=20000 scripts/street-signs.ts`, then `scripts/sign-check.ts` the same way. Cars can knock down only the signs in `src/street-signs.json`.
- Wall tops: after you add or move a fence, a rail, a bank or a building wall by hand, run `node --max-old-space-size=20000 scripts/wall-tops.ts`. It finds the walls that reach far above what the scene draws, and `Walls.add` ends them at the height in `src/wall-tops.json`, so a jetpack can go over.
- Characters: `npm install --no-save --no-package-lock --prefix scripts/characters @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 meshoptimizer@1.3.0 sharp@0.35.6`, then `node scripts/characters/build.ts`.
- Lots for sale: after a change to the city tiles, the town tiles or `src/property.ts`, run `node scripts/properties.ts`.

## Talking to the user

- When the user asks "status?", reply with a short list: done, in progress, blocked.
- A question gets an answer, not a code change.
- No time estimates.
