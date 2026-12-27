# Image manifest: GreenSTEM V3.1

Version 1, 27 December 2026. For the product owner, who arranges the images. The product already runs without them.

**Needed by 30 December** to leave time for the full regression test before the freeze. If only some arrive, use this order: hero, connect-1 to connect-3, create-1 to create-3, fairness-1 to fairness-3, access-1 to access-3, measure-1 to measure-3, instruments.

## How to use this file

1. Make the character sheet first (below). Give it, and `hero.jpg`, as reference images for every later prompt.
2. For each image, paste the **style block**, then the characters it names, then the scene.
3. Send JPG or PNG files with the exact names below, at the sizes below or larger. They will be cropped, compressed to under 400 KB each and stored inside the product, so they work offline.
4. Tell us which tool made them and when. That goes in the register at the end.

## Style block (paste first, every time)

> Photorealistic editorial photograph for a national science education campaign. Malaysian national secondary school. Natural cinematic daylight, soft shadows, 35 mm lens, shallow depth of field, realistic skin and fabric, true human proportions, candid expressions. Restrained colour grading: deep forest green, muted teal, warm wood, pale grey. Calm, premium, institutional. No readable text, no logos, no brand names, no flags, no watermark.

**Avoid (negative prompt):** illustration, cartoon, 3D render, plastic skin, extra fingers, distorted hands, futuristic holograms, glowing interfaces, lens flare, oversaturated colour, staged smiling at the camera, laboratory hazards, mercury thermometers, students looking at the sun.

## Characters (keep identical in every image)

| Name in prompts | Description |
|---|---|
| Cikgu | Malay woman, mid-thirties, dusty-rose headscarf, thin round glasses, mauve floral baju kurung. Warm and attentive. She is the teacher in the present homepage photograph |
| Aiman | Malay boy, 14, short black hair, slim |
| Mei Ling | Chinese Malaysian girl, 14, straight black ponytail |
| Kavin | Indian Malaysian boy, 14, short wavy black hair, glasses |
| Nurul | Malay girl, 14, white headscarf |
| Engineer | Man, forties, short greying hair, pale blue shirt, dark trousers, plain lanyard |

**Uniform:** boys wear a white short-sleeved shirt and **olive-green** trousers; girls wear a white baju kurung top with a **light turquoise-blue** long skirt, or a turquoise pinafore over a white shirt. Black shoes. *Please confirm this. The present homepage photograph shows navy trousers and all-white baju kurung, which a school audience may notice, so a new `hero.jpg` is recommended.*

**Setting:** cream walls with green trim, louvre windows, wooden laboratory benches, covered walkways, tropical garden. **Model classroom:** brown cardboard, shoebox size, one window, removable roof.

The characters are invented. Do not use a real student's or teacher's photograph as a reference.

## Images

### `hero.jpg`

- **Prompt:** style block + characters (Cikgu) + "Cikgu and four students test two cardboard model classrooms on a table in a shaded school courtyard. One model has a dark roof, one a pale roof. A student reads a thermometer fixed inside a model; another writes on a clipboard. Two-storey Malaysian school block with louvre windows and a covered walkway behind. All faces and the models stand in the right-hand two thirds; the left third is soft greenery."
- **Aspect ratio and size:** 2:1, 2400 × 1200 pixels
- **Continuity:** Sets the look for every other image. Uniforms must be right first here.
- **Used in:** Homepage and showcase opening and closing
- **Motion:** Slow drift

### `create-1.jpg`

- **Prompt:** style block + characters (Cikgu) + "Cikgu sits at a tidy staff-room desk in the early morning, planning on an open laptop, pen in hand, a printed curriculum folder and a small cardboard model classroom beside her. The laptop is seen from behind, so its screen is not visible. Window light from the left."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Same teacher, clothes and glasses as hero.
- **Used in:** Showcase, Create
- **Motion:** Drift in

### `create-2.jpg`

- **Prompt:** style block + characters (Cikgu) + "Cikgu stands at the front of a Science classroom, checking a stack of printed worksheets in her hands. A projector screen behind her shows a simple soft-focus diagram of a house with arrows, with no readable words. Materials for a model classroom are set out in trays."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Same classroom as create-3 and measure-1.
- **Used in:** Showcase, Create
- **Motion:** Crossfade, drift out

### `create-3.jpg`

- **Prompt:** style block + characters (Aiman, Mei Ling) + "Aiman and Mei Ling build a cardboard model classroom at a school laboratory bench. One tapes a folded card shade above a small window while the other holds the box steady. Blunt-ended scissors, ruler and white tape on the bench. Close, eye-level view with concentrated faces."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Same two students as measure-3. The model is brown cardboard, about shoebox size.
- **Used in:** Showcase, Create; homepage, Create
- **Motion:** Crossfade, drift in

### `create-4.jpg`

- **Prompt:** style block + characters (Kavin, Nurul) + "Nurul and Kavin compare two identical cardboard model classrooms side by side in open sunlight on a school table. A red alcohol thermometer goes through a small hole in each. Nurul reads one at eye level; Kavin holds a stopwatch and clipboard. Nobody looks at the sun."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Both models are the same size and face the same way: a fair test. One differs only in its roof.
- **Used in:** Showcase, Create; homepage
- **Motion:** Crossfade, drift out

### `access-1.jpg`

- **Prompt:** style block + "Product-style view of an open Forest-green protective equipment case on a clean laboratory bench. Grey foam holds a handheld thermal imaging camera, a small multichannel data logger with coiled probe cables, a cup anemometer and a light meter. One gloved hand checks a probe. Soft side light, shallow depth of field."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Same case in access-2. All instruments unbranded and matt charcoal.
- **Used in:** Showcase, Access; homepage, Access
- **Motion:** Crossfade, drift in

### `access-2.jpg`

- **Prompt:** style block + characters (Cikgu) + "A delivery officer in a plain polo shirt hands the closed Forest-green case to Cikgu at the entrance of a Malaysian school. A plain white van is parked behind, out of focus. Morning light, friendly and professional."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** No logo or words on the van, shirt or case.
- **Used in:** Showcase, Access
- **Motion:** Crossfade, drift out

### `access-3.jpg`

- **Prompt:** style block + characters (Mei Ling, Kavin) + "Mei Ling points a handheld thermal imaging camera at the roof of a cardboard model classroom. Its small screen shows a plausible heat picture in orange and blue, of the model only. Kavin watches a data logger with thin probes leading into the model. Science laboratory, louvre windows."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** The camera points at the model, never at a person.
- **Used in:** Showcase, Access; homepage, Access
- **Motion:** Crossfade, drift in

### `connect-1.jpg`

- **Prompt:** style block + characters (Cikgu) + "Cikgu makes a telephone call in the staff room, notebook open with a pen in hand, listening with interest. A cardboard model classroom stands on her desk. Soft daylight."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Same desk as create-1.
- **Used in:** Showcase, Connect
- **Motion:** Crossfade, drift in

### `connect-2.jpg`

- **Prompt:** style block + characters (Cikgu, Engineer) + "A building engineer, a man in his forties in a pale blue shirt and dark trousers with a plain lanyard and a rolled drawing under his arm, is greeted at the school entrance by Cikgu with her hand on her heart, not a handshake. Two students stand beside her, smiling."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** No organisation's name, logo or uniform anywhere. Introduces the engineer.
- **Used in:** Showcase, Connect
- **Motion:** Crossfade, drift out

### `connect-3.jpg`

- **Prompt:** style block + characters (Cikgu, Nurul, Engineer) + "The engineer leans over a cardboard model classroom with four students around a laboratory bench. He points at the roof with an open, questioning look while Nurul explains a hand-drawn temperature graph. Cikgu watches from the side. The students are doing the talking."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Same engineer and clothes as connect-2.
- **Used in:** Showcase, Connect; homepage, Connect
- **Motion:** Crossfade, drift in

### `measure-1.jpg`

- **Prompt:** style block + characters (Aiman, Nurul) + "Nurul and Aiman present to their class beside a projected line graph with two rising lines and no readable words. Aiman holds the cardboard model. Classmates listen, seen from behind."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Same classroom as create-2.
- **Used in:** Showcase, Measure; homepage, Measure
- **Motion:** Crossfade, drift in

### `measure-2.jpg`

- **Prompt:** style block + characters (Cikgu) + "Cikgu sits beside a bench reviewing a student's handwritten worksheet and graph, making a small note with a pen. Several worksheets are spread out, softly out of focus so that no name or mark can be read."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** No readable student name or score.
- **Used in:** Showcase, Measure
- **Motion:** Crossfade, drift out

### `measure-3.jpg`

- **Prompt:** style block + characters (Cikgu, Aiman, Mei Ling) + "Aiman and Mei Ling improve their cardboard model: they raise a card shade above the roof with small spacers, leaving an air gap. The earlier version lies beside it. Cikgu smiles in the background."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Same model as create-3, now with a second roof layer.
- **Used in:** Showcase, Measure
- **Motion:** Crossfade, drift in

### `fairness-1.jpg`

- **Prompt:** style block + "A bright, connected Science classroom in a Malaysian town school. Students work in groups with one laptop each group and a projector at the front."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Well equipped but ordinary, not futuristic.
- **Used in:** Showcase, Fairness
- **Motion:** Still, then crossfade

### `fairness-2.jpg`

- **Prompt:** style block + "A well-kept two-storey Malaysian secondary school among green hills after rain. Painted walls, neat garden, solar panels on the roof, students in clean uniforms walking and talking along the covered walkway."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** Dignified and well maintained. Never poor, broken, muddy or pitiable.
- **Used in:** Showcase, Fairness
- **Motion:** Slow pull back

### `fairness-3.jpg`

- **Prompt:** style block + characters (Cikgu) + "In that hillside school, Cikgu and four students continue the same model-classroom investigation with a laptop, printed worksheets and thermometers. Confident, absorbed faces. Hills through the louvre windows."
- **Aspect ratio and size:** 3:2, 1800 × 1200 pixels
- **Continuity:** The learning looks exactly as good as in fairness-1.
- **Used in:** Showcase, Fairness
- **Motion:** Drift in

### `instrument-camera.jpg`

- **Prompt:** style block + "Studio product photograph of an unbranded handheld thermal imaging camera, pistol grip, matt charcoal, its small screen showing a soft orange-to-blue heat picture of a roof edge."
- **Aspect ratio and size:** 1:1, 1200 × 1200 pixels
- **Continuity:** The five instruments share one light, angle and background: pale Mist grey, #F5F7FA.
- **Used in:** Access, equipment cards
- **Motion:** None

### `instrument-loggers.jpg`

- **Prompt:** style block + "Studio product photograph of an unbranded multichannel temperature data logger, matt charcoal, with four thin probe cables neatly coiled and a small screen showing four rising lines."
- **Aspect ratio and size:** 1:1, 1200 × 1200 pixels
- **Continuity:** As above.
- **Used in:** Access, equipment cards
- **Motion:** None

### `instrument-sensors.jpg`

- **Prompt:** style block + "Studio product photograph of an unbranded small digital temperature and humidity sensor with a simple display showing two numbers."
- **Aspect ratio and size:** 1:1, 1200 × 1200 pixels
- **Continuity:** As above.
- **Used in:** Access, equipment cards
- **Motion:** None

### `instrument-anemometer.jpg`

- **Prompt:** style block + "Studio product photograph of an unbranded handheld anemometer with a small vane or three cups above a compact charcoal body."
- **Aspect ratio and size:** 1:1, 1200 × 1200 pixels
- **Continuity:** As above.
- **Used in:** Access, equipment cards
- **Motion:** None

### `instrument-lightMeter.jpg`

- **Prompt:** style block + "Studio product photograph of an unbranded light meter: a small charcoal body with a white dome light sensor on a short cable."
- **Aspect ratio and size:** 1:1, 1200 × 1200 pixels
- **Continuity:** As above.
- **Used in:** Access, equipment cards
- **Motion:** None

## What must be true of every image

- It is an original AI-generated illustration, and the product says so beside it: "AI-generated illustration. Not a real event."
- It shows no real person, organisation, school name, badge or partner.
- It is never used as evidence that GreenSTEM has been carried out.
- The equipment and the test are scientifically plausible. A Science teacher should check `create-4`, `access-3` and `fairness-3`.
- Motion is a slow drift and a crossfade between still images. It is never described as a recording.

## Stand-ins in use now

These four came with earlier versions. They are photorealistic, AI-generated and labelled, and each carries its own true caption.

| Stand-in | Takes the place of | Why it should be replaced |
|---|---|---|
| `hero-aktiviti-sains.jpg` | `hero.jpg` | Uniform colours; shows a water activity, not the model classrooms |
| `murid-ukur-suhu.jpg` | `create-4.jpg` | Hands only, no model |
| `kit-urusetia.jpg` | `access-1.jpg` | Basic thermometers and stopwatches, not specialist instruments |
| `perbincangan-kumpulan.jpg` | `measure-1.jpg` | A discussion, not a presentation |

Until an image arrives, its frame is left out of the sequence. Where a sequence has no image at all, the screen shows the caption in words.

## Register (completed when images are added)

| File | Made with | Date | Supplied by | Checked for science and uniform |
|---|---|---|---|---|
| The four stand-ins | Not recorded in this repository | Before 10 December 2026 | Owner | Not checked |
