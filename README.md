# 198MX

![198MX logo](logo.svg)

An original 3D motocross racing game for the browser. Race dirt bikes or quads against Bandito Buritto and six other rivals on three tracks: Copper Canyon, Pine Hollow and Arena Night. Hit big jumps, do tricks, kick rivals off their bikes and spend your prize money in the bike shop.

## Play

**[Play it in your browser](https://cmphelan.github.io/roost-riders/)**, on a phone, tablet or computer. On a phone, turn it sideways for the best view.

## Controls

| Action | Keyboard | iPhone and iPad | Controller |
| --- | --- | --- | --- |
| Gas | Space | Gas | Right trigger or A |
| Brake | Shift | Brake | Left trigger or B |
| Lean into turns | Left and Right | Stick left and right | Stick or pad |
| Lean back: wheelie (too long and you tip over) | Down | Stick down | Stick or pad down |
| Lean forward | Up | Stick up | Stick or pad up |
| Preload for the big jumps | Hold Down before the ramp, then quickly Up on the face | Same on the stick | Same on the stick |
| Backflip | Down in the air | Stick down in the air | Down in the air |
| Trick | F and an arrow in the air, let go before you land | Kick and the stick | X and the stick |
| Kick a rider next to you | F | Kick | X |
| Back to track, camera, sound, pause | R, C, M, P | Pause button, top right | Y for camera, Start to pause |

W, A, S and D work like the arrows. **Learn the controls** on the menu opens a short training track that teaches each one.

On an iPhone or iPad, tap the pause button, then **Move and resize**, to drag the controls where you like and change their size.

For full screen on an iPhone, open the play link in Safari, tap Share, then **Add to Home Screen**, leave **Open as Web App** on, and start the game from its new icon. The Home Screen app keeps its own save, separate from Safari's.

Earn money for the bike shop with race prizes and by landing tricks, wheelies and kicks. Colours are free. Money and upgrades are saved in the browser that you play in.

## Build your own track

On the Race menu, under **Your tracks**, tap **Build a track**. Drag the dots to shape the loop, tap the track to add jumps, and pick desert, forest or stadium scenery. Tracks are saved in the browser.

## Excitebike mode

**Excitebike** on the menu switches the whole game to a retro side view with its own pixel art, sound, five tracks and track builder. Up and Down change lanes, Left and Right lean back and forward, Space is gas, Shift is turbo (it heats the engine) and F kicks. On a phone, use the stick and the Gas, Turbo and Kick buttons. Blue arrows on the track cool the engine.

## Run it locally

Serve the folder and open the address it prints:

    npx http-server .

The page loads three.js and two fonts from public CDNs, so it needs an internet connection.

## Files

- `index.html`: the 3D game and its track builder
- `excitebike.js`: the retro side-view mode
- `logo.svg`: the logo
- `icon-180.png`, `icon-512.png`, `manifest.webmanifest`: the tab and home screen icon
