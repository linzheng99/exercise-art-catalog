# 第 2 批动作插画

这批新增 8 段透明循环 GIF。前 6 个动作沿用已有封面，哑铃平板卧推和坐姿绳索划船使用各自动图的关键姿势作为新封面。

| 动作 | 封面 | 循环动图 |
| --- | --- | --- |
| 标准俯卧撑 | [PNG](push-up-cover.png) | [GIF](push-up-loop.gif) |
| 杠铃前蹲 | [PNG](front-squat-cover.png) | [GIF](front-squat-loop.gif) |
| 站姿哑铃弯举 | [PNG](dumbbell-curl-cover.png) | [GIF](dumbbell-curl-loop.gif) |
| 站姿哑铃侧平举 | [PNG](dumbbell-lateral-raise-cover.png) | [GIF](dumbbell-lateral-raise-loop.gif) |
| 俯身双哑铃划船 | [PNG](bent-over-dumbbell-row-cover.png) | [GIF](bent-over-dumbbell-row-loop.gif) |
| 正握宽距高位下拉 | [PNG](lat-pulldown-cover.png) | [GIF](lat-pulldown-loop.gif) |
| 哑铃平板卧推 | [PNG](fedb-dumbbell-bench-press-cover.png) | [GIF](fedb-dumbbell-bench-press-loop.gif) |
| 坐姿绳索划船 | [PNG](fedb-seated-cable-rows-cover.png) | [GIF](fedb-seated-cable-rows-loop.gif) |

每段动图由内置 ImageGen 绘制 6 个关键姿势，往返播放 10 帧，约 1.84 秒一轮。哑铃平板卧推采用脚侧机位，以便同时看清两侧哑铃的升降。

## 共用提示词

```text
Create an original transparent-background 3D exercise animation sprite sheet (one PNG). Exactly SIX fully isolated frames, tightly arranged in a regular 3-column × 2-row grid of equally sized square cells, in reading order. Each cell repeats the same camera, fixed ground coordinates relative to its cell, identical scale, figure, pose orientation and objects. Leave substantial transparent margin on every edge of each cell. Each entry is one full-body pose only. A professional anatomically credible matte light-gray adult athletic mannequin, blank smooth face, short charcoal exercise shorts, bare feet, soft studio lighting, neutral dark-gray sporting equipment, anatomically localized clean vivid orange muscle overlay. True transparent alpha everywhere around the subject and gear, no floor, cast shadows, panel backgrounds, captions, grid lines, borders, logos, letters, numerals, gradients behind the subject, arrows, or extra objects. Use the six cells for the outward half-cycle: 0%, 20%, 40%, 60%, 80%, 100%, monotonic with successive clearly distinguishable poses. Keep camera projection fixed, no zoom or alternate angles.
```

### push-up

```text
Standard floor push-up. Side three-quarter view from slightly above, head left and toes right. Palms and toes stay in the exact same positions all six frames, wrists close to underneath shoulders, heel-to-head straight plank without hip or neck bend. At pose 1 elbows are fully extended. In poses 2 through 6 lower the rigid body symmetrically toward the floor, elbows bending at roughly 45° away from the ribs. At pose 6 chest almost touches the ground, forearms roughly vertical, and toes still grounded. Orange pectoralis major on chest. Show both forearms and full body in each cell.
```

### front-squat

```text
Barbell FRONT squat, all poses use clean front rack. Show a clear almost side-on three-quarter view with a slight front angle to see elbows and both legs. One straight dark barbell holding a disc on each side, rests across the FRONT deltoids at collarbone level in every pose. Both elbows point forwards and stay high, hands sit on bar beside shoulders. Identical small charcoal plates on either end. Keep both feet anchored and knees tracking toes throughout. 1 stand tall, 2 small knee bend, 3 quarter squat, 4 half-way down, 5 close to depth, 6 deep enough for thighs approximately parallel with heels down. Torso fairly upright. Orange quadriceps only. Don't represent any pose as a back squat.
```

### dumbbell-curl

```text
Standing bilateral dumbbell biceps curl, front three-quarter view. One identical small charcoal hex dumbbell in each supinated hand, palms face forwards/upwards, bilateral synchronous. Both feet and torso stay fixed, shoulder-to-elbow segment vertical at sides, upper arm never swings. Begin with elbows extended, dumbbells beside front of thighs; curl through 25°, 45°, 65°, 90°, to about 125° of elbow flexion, dumbbells beside shoulders (don't curl backward past shoulders). Upper arm front has orange biceps only, gray forearms. Show both dumbbells fully in every cell.
```

### dumbbell-lateral-raise

```text
Standing bilateral dumbbell lateral raise, near-front view. Two identical small dark-gray hex dumbbells, exactly one held in each hand. Identical fixed planted feet and torso all poses. Both arms arc outward in sync in the scapular plane with slight fixed bend at elbows. Start arms down with the dumbbells near the outer thighs, then progressively raise to 16°, 34°, 51°, 70°, and finish at 90° at shoulder height. End arms nearly straight with slight bend, dumbbells stay outward by wrists, elbows roughly level with wrists, never overhead. Vivid orange only on lateral shoulder deltoids.
```

### bent-over-dumbbell-row

```text
Bilateral bent-over dumbbell row, from rear three-quarter with enough side view to see the trajectory of both dumbbells. Maintain a hip hinge with rigid torso held 35° above horizontal, slightly bent knees and same planted feet. Exactly two matching dark gray hex dumbbells, one in each hand in neutral grip. In the first cell both arms extend down beneath shoulders. In steps 2–6 both arms draw the dumbbells back and up along the sides, upper arms travel near the ribs. Final elbows just behind back line, dumbbells next to lower ribs. Clearly highlight the latissimus dorsi on both sides of the back in orange. Torso, head and camera stay fixed.
```

### lat-pulldown

```text
Wide overhand grip lat pulldown, three-quarter rear view. One correctly configured minimalist charcoal cable machine with fixed seat, thigh pads, single vertical tower in FRONT of the figure and a high overhead pulley, with an attached taut thin cable coming down from the overhead pulley to the midpoint of one continuous straight wide pulldown bar. Figure always seats with thighs under pads and feet on floor, slight fixed backward torso tilt, face towards tower. Use an angle that clearly shows bar and taut cable path on front side of head. Identical wide overhand grip. Start arms nearly straight overhead, then steadily bend elbows and pull bar down in front of the face to top of the chest at last pose, elbows go down/out. Never pull behind the neck. Orange lats on upper/mid lateral back. Camera and machine geometry unchanged.
```

### fedb-dumbbell-bench-press

```text
Educational 3D exercise catalog sprite sheet for a symmetric two-dumbbell chest press. Transparent alpha background. EXACT same near-FOOT-END camera in all images, almost centered in front of the athlete's feet pointing towards the head, slightly elevated seeing the chest and both symmetric arms. This near-symmetric angle MUST show two dumbbells moving to the same height at the same time. Make three columns, two rows of equal cells, one whole figure and simple flat dark bench per cell, generous clear gutters. The same white-gray matte faceless anatomical adult mannequin in charcoal shorts lies face up on the bench, bare feet anchored to both sides. Highlight ONLY orange pectoralis major. Exactly two independent identical small dark hex dumbbells, one gripped in each hand. They always stay exactly equal in elevation, like two sides of the same reflection. SIX strictly rising heights from bottom to top. Frame 1 both dumbbells at upper-chest level to either side of the chest, both elbows bent about 90 degrees, forearms vertical. Frame 2 both weights 20 percent up. Frame 3 both weights 40 percent up. Frame 4 both weights 60 percent up. Frame 5 both weights 80 percent up. Frame 6 both elbows almost straight, both dumbbells aligned over chest with a clear gap. Arms extend simultaneously in every phase, no one-arm or alternating press. Wrist above its elbow. Head, body, legs, and bench stationary. Full subject and equipment and both weights visible, no floor, scenery, text, arrows or card.
```

### fedb-seated-cable-rows

```text
Seated cable row, three-quarter side rear view, face to left. Fixed simple cable row machine, one low front pulley where a single taut dark gray cable leads to the central apex of a short close-grip V handle. Both hands on the two sides of this V handle, one hand each in neutral grip, feet braced on stationary foot plates with knees slightly flexed. Show the cable connection and hands clearly. Fixed camera and machine geometry and torso upright throughout. At first arms extend forward, then gradually draw the V handle toward the torso with elbows bending close to sides; at final position handle meets abdomen, elbows just behind ribs. Orange on mid back (rhomboids and middle trapezius), subtle localized symmetrical patch. Legs and torso stay steady.
```
