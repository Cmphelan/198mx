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
| Lean into turns | Left and Right | Pad left and right | Stick or pad |
| Lean back: wheelie | Down | Pad down | Stick or pad down |
| Lean forward | Up | Pad up | Stick or pad up |
| Preload for the big jumps | Hold Down before the ramp, then quickly Up on the face | Same on the pad | Same on the stick |
| Backflip | Down in the air | Pad down in the air | Down in the air |
| Trick | F and an arrow in the air, let go before you land | Kick and the pad | X and the stick |
| Kick a rider next to you | F | Kick | X |
| Back to track, camera, sound, pause | R, C, M, P | Buttons at the top | Y for camera, Start to pause |

W, A, S and D work like the arrows. **Learn the controls** on the menu opens a short training track that teaches each one.

On an iPhone or iPad, open the play link in Safari, tap Share, then Add to Home Screen, and start it from the new icon to play full screen.

Earn money for the bike shop with race prizes and by landing tricks, wheelies and kicks. Colours are free. Money and upgrades are saved in the browser that you play in.

## Run it locally

Serve the folder and open the address it prints:

    npx http-server .

The page loads three.js and two fonts from public CDNs, so it needs an internet connection.

## Files

- `index.html`: the whole game
- `logo.svg`: the logo
- `icon-180.png`, `icon-512.png`, `manifest.webmanifest`: the tab and home screen icon
