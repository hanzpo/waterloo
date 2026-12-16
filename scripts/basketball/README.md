# Basketball motion

Run `npm run basketball` and open [the PAC practice court](http://127.0.0.1:5191). Practice is local. You control the player with the ball, and a pass transfers control to the person catching it. Practice resets after the first floor bounce of a shot. To play for rebounds, join a game on a court in Waterloo. Use **Moves** for repeat playback, slow motion, mirroring and scrubbing. Drag to orbit and scroll to zoom.

| Action | Keys |
| --- | --- |
| Start or relax the dribble | J |
| Walk the ball up | M |
| Size up or protect the ball | Y, N |
| Pick up a live dribble | U |
| Chest, bounce or overhead pass | F, B, O |
| Jump shot | Hold Space and release at the gold mark |
| Bank shot | Hold Shift and Space, then release Space at the mark |
| Pull-up, layup or dunk | I, L, K |
| Crossover, between the legs, behind the back | C, X, V |
| Front to back or inside crossover | Z, H |
| Attack, cut left or cut right | W, A, D |
| Spin left or right | Q, E |
| Hesitate, fake or pivot | S, G, T |
| Pause or reset | P, R |

Practice starts with a relaxed dribble. After a catch, the receiver holds the ball in triple threat. A dribble or drive starts from there on input. Picking up an active dribble leaves the player with a pass or a jump shot. Walking covers two strides toward the hoop, shortened near the basket.

`src/basketball.js` runs the practice possession in court-local metres. Supply two starting points, the rim centre and the unit vector pointing from the court to the backboard. Bind the two poses to the actors with `library.bind`. The controller works without the viewer or a WebGL renderer. Pickup uses the same motion pack in `src/basketball-view.js`. The Worker reads only the timing, travel and contact data in `worker/basketball-tracks.json`. Baking regenerates both files.

For automatic pressure, pass an array of opponents’ positions as `defenders` and update them in court-local metres. Do not include the passing partner. The controller sizes up inside 3 m and protects the ball inside 1.55 m. The defender must back off beyond 1.85 m and 3.35 m to unwind those changes. A user command takes priority over an automatic stance change. Practice has two teammates and no opponent, so J, Y and N let you try the three stances directly.

The committed motion pack runs on the game's student skeleton. Source video, the CMU archive and the detector stay out of the client. The pack starts with the little-endian byte offset of the sample data and a padded JSON index. Each frame stores the hip and ball centres in millimetres and local joint quaternions as signed 16-bit components in XYZW order. Forward is +Z. Mirror playback swaps the limbs, reflects the whole path and preserves the clock.

## Comparing live possessions

Run `npm run basketball:record`, then `npm run basketball` and open [Motion review](http://127.0.0.1:5191/review.html). The recorder sends identical inputs through two versions of the pickup Worker and client at 60 Hz with 20 Hz snapshots. The first version defaults to `c7b14c9e`. To compare with another basketball revision, run `npm run basketball:record -- <revision>`. The second version reads the working tree. Record again after editing either engine or rebaking the pack.

Drag to orbit both cameras together, scroll to zoom, press Space to pause and use the arrow keys to step one frame. The labels show the clip and court speed. **Show reference** adds the corresponding local recording if available. **Choose film** opens a file locally. The offset shifts the reference clock in seconds. The recordings and pose data in `.replays` stay out of Git and the game build.

## Rebuilding the pack

Use the repository root. Keep local source files under `.refs`. See [the asset credits](../../public/credits.md) for the authors, source links and licences.

1. Put the [CMU ASF/AMC archive](https://mocap.cs.cmu.edu/allasfamc.zip) at `.refs/cmu/allasfamc.zip`, or put the two ASF skeletons and the AMC files named by `runs` in that directory. The loader checks for individual files first. The archive reader needs `unzip`.
2. Put the five Creative Commons drill videos in `.refs/film` at 720p with their original frame rates. Use the YouTube ID as the filename. Obtain the shooting examples from the paper's supplementary materials.

```sh
mkdir -p .refs/film
for id in IPZ92KCs-6E 15ppuGJR4pM now1shR3YWg XyedloCdzoE I63mA-CDbVY; do
  yt-dlp --no-playlist --match-filter 'license*="Creative Commons"' \
    -f 'bv[height<=720][ext=mp4]/b[height<=720][ext=mp4]' \
    -o '.refs/film/%(id)s.%(ext)s' "https://www.youtube.com/watch?v=$id"
done
for i in 1 2 3 4 5 6 7 8 9; do
  curl -fsSL "https://journals.plos.org/plosone/article/file?type=supplementary&id=10.1371/journal.pone.0128885.s00$i" -o ".refs/film/s$i.mp4"
done
```

3. Run the pose detector and bake the tracked poses. MediaPipe downloads its heavy landmark model on first use.

```sh
uv venv .refs/bball --python 3.12
uv pip install --python .refs/bball/bin/python mediapipe==0.10.21 'numpy<2' scipy opencv-contrib-python==4.11.0.86
.refs/bball/bin/python scripts/basketball/capture.py
.refs/bball/bin/python scripts/basketball/filter.py
node scripts/basketball/bake.mjs
```

Pass individual take names to `capture.py` to retrack only those recordings. Rerun the filter after changing a recording. Changes to `takes.mjs`, grip constraints or foot planting only require a rebake.

## Timing and contact

`takes.mjs` records zero-based frame numbers on each source clock. Positive dribble contacts are right-handed and negative contacts are left-handed. Extra beats outside the cut carry the bounce through a clip boundary. The pack uses seconds for playback events. Ball flight after a pass or shot is computed from the destination, so the same motion can serve different court positions.

The stationary dribbles combine each side of the two-ball drill with same-hand CMU 102 dribbles, the lead step from 102_20 and the weight shift from 102_29. The free arm follows the student's idle and stroll recordings in open space. Under pressure it uses the start of the catch and the guard from the pivot. Practice selects a different sequence at each loop. Moves plays every sequence of the selected stance in order.

`locomotion.mjs` aligns the dribble contacts with the student's sprint cycle. Open runs and drives share one stride clock. The lower driving posture uses 102_13 and 102_14 with the ankles anchored to the original stride. The two spins use 102_11 and 102_15. On a change of pace the client continues sampling the outgoing dribble through the blend, keeping the floor contact in sync. The receiver's animation follows the pass clock.

The palm slows the ball into each apex and pushes it back out. The free part of each bounce uses gravity. The bake solves both parts to meet the recorded contact times and stores hand contact intervals and floor impact speeds. Inputs wait for the hand without accelerating the clip. Court audio uses the impact speeds to vary each bounce.

The overhead pass recording supplies the stride for all three passes, synced to each release. CMU 102_30 supplies the lower body where the far leg is hidden. The receiver uses the catch from S1, then pivots on the inside foot to face the basket. The set shot continues that recording with the dip from S9. The arms recover to a guard from 102_29 after the follow-through. Travel is estimated in metres and adjusted to fit the game rig. The dunk stretches the airborne section to reach the rim at the game's scale.

In practice the timing window narrows with distance. On time describes the release, so a shot can still miss. Each jumper or pull-up samples lateral and depth errors once. Early releases bias the shot short and late releases bias it long. The simulated ball has to go through the hoop to score. Moves uses a centred aim for repeatable playback.
