# 198MX

![198MX logo](logo.svg)

An original 3D motocross racing game for the browser. Race dirt bikes or quads against Bandito Buritto and six other rivals on three tracks: Copper Canyon, Pine Hollow and Arena Night. Hit big jumps, do tricks, kick rivals off their bikes and spend your prize money in the bike shop.

## Play

**[Play it in your browser](https://cmphelan.github.io/198mx/)**, on a phone, tablet or computer. On a phone, turn it sideways for the best view.

## Controls

| Action | Keyboard | iPhone and iPad | Controller |
| --- | --- | --- | --- |
| Gas | Shift | Gas | Right trigger or A |
| Brake | Space | Brake | Left trigger or B |
| Lean into turns | Left and Right | Stick left and right | Stick or pad |
| Lean back: wheelie (too long and you tip over) | Down | Stick down | Stick or pad down |
| Lean forward | Up | Stick up | Stick or pad up |
| Preload for the big jumps | Hold Down before the ramp, then let go on the face. Pressing Up there jumps higher | Same on the stick | Same on the stick |
| Scrub: lower and faster over a jump | Hold Left or Right as you ride up the jump (or tap Q or E) | Hold the stick left or right as you ride up the jump (or swipe with either thumb) | Stick left or right, or bumpers |
| Backflip | Down in the air | Stick down in the air | Down in the air |
| Trick | F and an arrow in the air, let go before you land | Kick and the stick | X and the stick |
| Kick a rider next to you | F | Kick | X |
| Back to track, camera, sound, pause | R, C, M, P | Pause button, top right | Y for camera, Start to pause |

W, A, S and D work like the arrows. **How to ride** on the menu lists the controls and has a short training track that teaches each one.

On an iPhone or iPad, tap the pause button, then **Move and resize**, to drag the controls where you like and change their size.

For full screen on an iPhone, open the play link in Safari, tap Share, then **Add to Home Screen**, leave **Open as Web App** on, and start the game from its new icon. The Home Screen app keeps its own save, separate from Safari's.

Earn money for the bike shop with race prizes and by landing tricks, wheelies and kicks. Colours are free. Money and upgrades are saved in the browser that you play in.

## Race friends

Up to six people can race, each on their own device. On the **Race** tab pick **Race friends**. One person taps **Start a race** and gets an eight-character code that lasts until the game is closed. The others type it in or open the link, and the host lets each person in or turns them away. Friends see a nickname from a built-in list, never typed text. Bots fill the other places on the eight-rider grid, and everyone can kick everyone.

The devices find each other through free public Nostr relays (the message is encrypted with the code), then talk directly over WebRTC. There is no server and no account. Google's and Cloudflare's public STUN servers help them connect. On some strict networks a direct connection is not possible; the same Wi-Fi is the safest choice. The player who starts the race runs the pack, and each device runs its own rider.

## Build your own track

Open **Track builder** on the menu. It is a 3D view in three steps:

1. **Shape**: start from a ready-made loop, drag the white dots to bend it, and drag a blue dot to add a bend. Pinch to zoom.
2. **Jumps**: move the marker along the track with a swipe or the arrows, then tap a jump to drop it in.
3. **Scenery**: pick desert, forest or stadium, the laps and the name.

Tap **Ride it** to race it against the pack. Tracks are saved in the browser.

## Excitebike mode

**Excitebike** on the menu switches the whole game to a retro side view with its own pixel art, sound, five tracks and track builder. Up and Down change lanes, Left and Right lean back and forward, Shift is gas, Space is turbo (it heats the engine) and F kicks. On a phone, use the stick and the Gas, Turbo and Kick buttons. Blue arrows on the track cool the engine.

## Run it locally

Serve the folder and open the address it prints:

    npx http-server .

The page loads three.js and two fonts from public CDNs, so it needs an internet connection.

## Files

- `index.html`: the 3D game and its track builder
- `excitebike.js`: the retro side-view mode
- `model/`: the rider, rocks, crowd and track pictures (`rider.bin` and `rocks.bin` are simple packed meshes)
- `net.js`: built networking code, loaded only for Race friends. It is [Trystero](https://github.com/dmotz/trystero) 0.27.1 (MIT) with the small wrapper in `net-src.js`. Rebuild: `npx esbuild net-src.js --bundle --minify --format=esm --target=safari16 --outfile=net.js` after `npm i @trystero-p2p/nostr@0.27.1`
- `logo.svg`: the logo
- `icon-180.png`, `icon-512.png`, `manifest.webmanifest`: the tab and home screen icon

## Photo textures

The ground, rock, bark and sky pictures in `tex/` are made from CC0 (public domain) photos by [Poly Haven](https://polyhaven.com/): sandstone_cracks, forrest_ground_03, rock_05, aerial_grass_rock, bark_brown_02, muddy_tracks, cliff_side and kloofendal_48d_partly_cloudy_puresky. The rocks in `model/` are scans from Poly Haven (namaqualand_boulder_02 and namaqualand_boulders_01, CC0). The rider and the crowd in `model/` are made in Blender from [MakeHuman](http://www.makehumancommunity.org/) bodies, clothes and hair (CC0); the gear, helmet and boots are our own. Everything else is made in code.

When you publish a change, also change `VER` in `index.html`. Open games compare it and load the new version by themselves from the menu.
