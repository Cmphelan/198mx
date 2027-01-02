# 198MX

![198MX logo](logo.svg)

An original 3D motocross racing game for the browser. Race dirt bikes or quads against Bandito Buritto and six other rivals on nine tracks, five outdoor and four supercross, over 1, 2, 3, 5, 7 or 10 laps. Hit big jumps, do tricks, kick rivals off their bikes, and go for the win.

## Play

**[Play it in your browser](https://cmphelan.github.io/198mx/)**, on a phone, tablet or computer. On a phone, turn it sideways for the best view.

## Controls

| Action | Keyboard | iPhone and iPad | Controller |
| --- | --- | --- | --- |
| Gas | Shift | Gas | Right trigger or A |
| Brake | Space | Brake | Left trigger or B |
| Lean into turns | Left and Right | Stick left and right | Stick or pad |
| Power slide | Left or Right and Space at the same moment, hold both, then gas to drive out | Stick sideways and Brake together | Stick and left trigger together |
| Lean back: wheelie (too long and you tip over) | Down | Stick down | Stick or pad down |
| Lean forward | Up | Stick up | Stick or pad up |
| Preload | Hold Down before a jump. The longer you hold, the bigger the jump. A green bar is a full preload | Same on the stick | Same on the stick |
| Speed on the jumps | Every jump has a right speed. Too slow lands short, too fast lands past the downslope and costs you some speed | Same | Same |
| Big whip | Left or Right as you leave the ramp, hold it | Stick sideways as you leave the ramp, hold it | Same on the stick |
| Turndown (flat sideways) | Left or Right once you are in the air, hold it | Stick sideways once you are in the air, hold it | Same on the stick |
| Backflip | Keep holding Down in the air, or press it again, let go when almost round | Hold the stick down in the air, let go when level | Down in the air |
| Front flip | Hold Up in the air, let go when level | Hold the stick up in the air, let go when level | Up in the air |
| Trick | F and an arrow in the air, let go before you land | Kick and the stick | X and the stick |
| Kick a rider next to you | F | Kick | X |
| Back to track, camera, sound, pause | R, C, M, P | Pause button, top right | Y for camera, Start to pause |

W, A, S and D work like the arrows. **How to ride** on the menu lists the controls and has a short training track that teaches each one.

On an iPhone or iPad, tap the pause button, then **Move and resize**, to drag the controls where you like and change their size.

For full screen on an iPhone, open the play link in Safari, tap Share, then **Add to Home Screen**, leave **Open as Web App** on, and start the game from its new icon. The Home Screen app keeps its own save, separate from Safari's.

There are no points: the first rider over the line wins, and a championship goes to the fastest total time over three rounds. All bikes and quads ride the same, and **My bike** changes how yours looks. Wins and best times are saved in the browser that you play in.

## Multiplayer

On the **Race** tab pick **Multiplayer**, then choose how to race. On a phone or tablet, multiplayer only opens from the Home Screen icon, because a browser tab can forget who you are.

### Race ghosts

There are two brand new tracks every week, one motocross and one supercross, the same for everybody. Each has its own leaderboard, and both start fresh every Monday. Pick a track and ride one lap. The game records your best lap of the week on each, and next time a see-through copy of it rides with you. Ghosts can't be kicked and don't get in the way. Bots race around you too (choose 0, 1, 3, 5 or 7 before you start): you can kick them, and they can kick you when they are right beside you. A kick only knocks a rider off when you are right up against them. From a little further away they wobble, and a second kick soon after finishes it. Only real riders count on the leaderboard. **Last week** shows who won.

Race ghosts opens with a code that the owner of this game gives to people they know. Everyone who is in shares one leaderboard, which shows each rider's best lap for the week, and you can race up to three ghosts at once, whether or not those friends are online.

Rider names, bike colours, lap times and recorded laps are stored in an online database (Supabase). There is no account, email or password, and the code is checked by the database, not by the page. Use a nickname. **Leave** deletes everything of yours. Only the owner can remove people or change the code. Only this week's and last week's lap times are kept.

To run a leaderboard of your own, make a Supabase project, put an entry code in `server/leaderboard.sql`, run it there, and put the project's address and publishable key in `LB` in `index.html`. The result of the script shows an owner code. Type that one in the game to become the owner.

### Race live

Up to six people can race, each on their own device. One person taps **Start a race** and gets an eight-character code that lasts until the game is closed. The others type it in or open the link, and the host lets each person in or turns them away. Friends see the rider name you type, so use a nickname. Names are checked and cut to 16 plain characters. The host picks the track and the number of laps. Bots fill the other places on the eight-rider grid, and everyone can kick everyone.

The devices find each other through free public Nostr relays (the message is encrypted with the code), then talk directly over WebRTC. Live races need no game server and no account. Google's and Cloudflare's public STUN servers help them connect. On some strict networks a direct connection is not possible; the same Wi-Fi is the safest choice. The player who starts the race runs the pack, and each device runs its own rider.

## Build your own track

Open **Track builder** on the menu. It is a 3D view in three steps:

1. **Shape**: start from a ready-made loop, drag the white dots to bend it, and drag a blue dot to add a bend. Pinch to zoom.
2. **Jumps**: move the marker along the track with a swipe or the arrows, then tap a jump to drop it in.
3. **Scenery**: pick desert, forest or stadium, and the name.

Tap **Ride it** to race it against the pack. Tracks are saved in the browser.

## Excitebike mode

**Excitebike** on the menu switches the whole game to a retro side view with its own pixel art, sound, five tracks and track builder. Up and Down change lanes, Left and Right lean back and forward, Shift is gas, Space is turbo (it heats the engine) and F kicks. On a phone, use the stick and the Gas, Turbo and Kick buttons. Blue arrows on the track cool the engine.

## Run it locally

Serve the folder and open the address it prints:

    npx http-server .

The page loads three.js and two fonts from public CDNs, so it needs an internet connection.

## Files

- `index.html`: the 3D game and its track builder
- `weeks.js`: the weekly tracks, two lists with one line per week (one motocross and one supercross each week). Add lines at the end of both for more weeks
- `excitebike.js`: the retro side-view mode
- `sound/`: the recorded bike engine and the code that plays it
- `server/leaderboard.sql`: the online leaderboard's database
- `model/`: the rider, rocks, crowd and track pictures (`rider.bin` and `rocks.bin` are simple packed meshes)
- `net.js`: built networking code, loaded only for live races. It is [Trystero](https://github.com/dmotz/trystero) 0.27.1 (MIT) with the small wrapper in `net-src.js`. Rebuild: `npx esbuild net-src.js --bundle --minify --format=esm --target=safari16 --outfile=net.js` after `npm i @trystero-p2p/nostr@0.27.1`
- `logo.svg`: the logo
- `icon-180.png`, `icon-512.png`, `manifest.webmanifest`: the tab and home screen icon

## Photo textures

The bike engine is cut from [Single Cylinder Motorcycle](https://freesound.org/people/richwise/sounds/361407/) by richwise (CC0, public domain), a four-stroke dirt bike. The menu music is played by the game itself.

The ground, rock, bark and sky pictures in `tex/` are made from CC0 (public domain) photos by [Poly Haven](https://polyhaven.com/): sandstone_cracks, forrest_ground_03, rock_05, aerial_grass_rock, bark_brown_02, muddy_tracks, cliff_side and kloofendal_48d_partly_cloudy_puresky. The rocks in `model/` are scans from Poly Haven (namaqualand_boulder_02 and namaqualand_boulders_01, CC0). The rider and the crowd in `model/` are made in Blender from [MakeHuman](http://www.makehumancommunity.org/) bodies, clothes and hair (CC0); the gear, helmet and boots are our own. Everything else is made in code.

When you publish a change, also change `VER` in `index.html`. Open games compare it and load the new version by themselves from the menu.
