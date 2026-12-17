<div align="center">

<img src="favicon.svg" width="72" alt="Mechanism Notebook logo">

# Mechanism Notebook

**Pick a compound. Pour in a reagent. Watch the electrons move.**

An interactive organic chemistry sandbox that runs in your browser: no install, no sign-up, one HTML file.

[**Open the notebook →**](https://mechanism-notebook.pages.dev/)

<br>

<img src="docs/demo.gif" width="820" alt="Aniline reacting with NaNO₂ and HCl at warm temperature, giving phenol, with the electron pushes played step by step">

<sub>Aniline + NaNO₂ + HCl, warm: the diazonium ion forms, then loses N₂ to give phenol.</sub>

</div>

---

## Why this exists

I started with no background in organic chemistry, and I kept running into the same wall: it felt like something you had to memorise. So I built a place where I could just *try things* and see what happens. It helped me more than I expected. Poking around in the flask is how I finally started to see why reactions go the way they do.

I made this for myself first. If it helps other students feel a little less lost in OC, that would make me really happy.

---

## What you can do

**1. Choose a compound.**
Browse a large library of compounds across families (alkanes, alkenes and alkynes, haloalkanes, alcohols and ethers, carbonyls, acid derivatives, amines, organometallics, aromatics, phenols and diazonium salts, and more). Pick a family, pick a carbon count, and the structure and IUPAC name update instantly.

**2. Add reagents.**
Mix from a wide range of reagents: acids and halogens, bases and nucleophiles, reductants, oxidants, and so on. There is a search box if you already know what you want (try `BH3` or `NaOH`).

**3. Set the conditions.**
Choose a solvent (water, alcohol, dry ether, or acetone/DMSO), slide the temperature from 0–5 °C up to hot, and switch light (hν) on or off. Conditions change the outcome, just like at the bench.

**4. Watch the mechanism.**
When something happens, you get:

- a **3D molecule** you can drag to rotate and zoom
- **curly arrows** showing each electron push
- a **reaction coordinate slider** to scrub through the mechanism (or just press Play)
- an **energy profile** that follows along as you move
- a plain-language note for every stage

When *nothing* happens, the notebook tells you why. That is often the most useful part.

**5. Collect named reactions.**
Aldol, Cannizzaro, Sandmeyer, Hofmann, Wittig, Friedel–Crafts and many more are discovered by actually finding them in the flask. Your progress is saved in your browser.

---

## A quick tour

```
┌─────────────────────────────────────────────────────────────┐
│  Mechanism Notebook                     [ Named reactions ] │
├──────────────────────┬──────────────────────────────────────┤
│  1. Compound         │   Flask  ·  what formed  ·  why      │
│  2. Reagents         │   Electron pushes, step by step      │
│  3. Conditions       ├──────────────────────────────────────┤
│     solvent          │   3D molecule      │  Energy profile │
│     temperature      │   with curly       │  and notes for  │
│     light            │   arrows           │  the current    │
│                      │   ◀ ▶ Play ━━●━━   │  stage          │
└──────────────────────┴──────────────────────────────────────┘
```

On a phone, this becomes two panes, **Mix** and **Watch**, with a switcher at the bottom.

### Controls

| Action | How |
| --- | --- |
| Rotate the molecule | Drag |
| Pan and zoom | Two fingers, or the **+ / −** buttons |
| Previous / next stage | `←` / `→` or the **Step** buttons |
| Expand the viewer | **⤢ Focus** (`Esc` to close) |
| Attack the other face | **Attack other face** button, when it appears |

---

## Scope

Built around the **JEE Advanced** organic syllabus, and honestly no further than that. If a reaction is far outside that syllabus, it is probably not in here. That is by design: a smaller notebook that is right beats a bigger one that bluffs.

---

## Under the hood

No build step, no framework, no dependencies. It is a single `index.html` with plain JavaScript, split into small modules:

| Module | Job |
| --- | --- |
| `Struct2D` | Turns a SMILES-style string into a laid-out 2D structure (SVG) |
| `MechGraph` | The electron-pushing graph and frame compilers |
| `MechCatalog` | Mechanism templates and builders |
| `MechGeometry` | A final geometry check on every frame |
| `ChemData` | Compounds, reagents, conditions, named reactions |
| `MixEngine` | Decides what reacts, and explains what doesn't |
| `CurlyArrow` / `ChargeGlyph` | Draws arrows, charges, and radicals |
| `MechViewer` | The 3D viewer and energy profile |
| `FlaskView` | The flask, with liquid tints and precipitates |
| `NotebookApp` | State, history, and saved progress |

The only outside request is Google Fonts (Caveat and IBM Plex Sans).

### Run it locally

```bash
git clone https://github.com/<your-username>/Mechanism-Notebook.git
cd Mechanism-Notebook
# Open index.html in a browser, or serve it:
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

### Deploy

It is hosted on Cloudflare Pages. Any static host works, since there is nothing to build: point it at this folder.

---

## A note on accuracy

This is a learning tool, not a reference. Mechanisms are simplified to what a student needs to see, and a few outcomes are deliberately stylised (for example, the 0–5 °C setting also stands in for DIBAL-H at −78 °C). If something looks wrong, please open an issue. I would genuinely like to know.

<!-- ✍️ YOUR PART (optional): a line or two about how you built this (e.g. "vibe-coded over many long sessions with AI help"). Being upfront about it is very human. -->

---

## Contributing

Spotted a wrong mechanism, a missing reagent, or a confusing explanation? Open an issue or a pull request. Corrections from people who know the syllabus are especially welcome.

## License

[MIT](LICENSE). Use it, remix it, teach with it.

---

<div align="center">

Made with curiosity, a lot of tea, and a stubborn wish to *see* the electrons.

</div>
