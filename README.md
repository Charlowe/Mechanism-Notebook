<div align="center">

<img src="favicon.svg" width="72" alt="Mechanism Notebook logo">

# Mechanism Notebook

**Pick a compound. Choose reagents. Watch what happens.**

An interactive organic chemistry sandbox that runs in your browser: no install, no sign-up, one HTML file. Yes.

[**Open the notebook right now →**](https://mechanism-notebook.pages.dev/)

<br>

<img src="docs/demo.gif" width="820" alt="Aniline reacting with NaNO₂ and HCl at warm temperature, giving phenol, with the electron pushes played step by step">

<sub>Aniline + NaNO₂ + HCl, warm: the diazonium ion forms, then loses N₂ to give phenol.</sub>

</div>

---

## Why this exists

I started with no background in organic chemistry, and I kept running into the same issue: it felt like something you had to memorise. I saw my friends memorising it, or saying it is hard to visualise. Like Organic Chemisty is perhaps the most visual based subject, that is taught on a 2D blackboard or paper, how is one suppose to understand its essence?. So I built a place where I could just *mix stuffs* and see what happens. It helped me more than I expected. Poking around in the flask is how I finally started to see why reactions go the way they do.

I made this for myself first. If it helps other students who feel a little less lost in OC and finally saves one from the curse of roting, then that in itself would make me happy.

---

## What you can do

**1. Choose a compound.**
There is a lot of compounds across families (alkanes, alkenes and alkynes, haloalkanes, alcohols and ethers, carbonyls, acid derivatives, amines, organometallics, aromatics, phenols and diazonium salts, and more). Oh you can choose carbon count too.

**2. Add reagents.**
Mix any reagents: acids and halogens, bases and nucleophiles, reductants, oxidants, and so on. There is a search box if you already know what you want (like search `BH3` or `NaOH` or my favourite 'NO2' and you know what can be made from it with Toluene).

**3. Set the conditions.**
Choose a solvent (water, alcohol, dry ether, or acetone/DMSO. By default it is 'Any' to save you headaches), slide the temperature from 0–5 °C up to hot, and switch light (hν) on or off. Conditions change the outcome.

**4. Watch the mechanism.**
When something happens, you get:

- a **3D molecule** you can drag to rotate and zoom
- **arrows** showing each electron push
- a **slider** to view over time the mechanism (or just press Play)
- an **energy profile** that goes up and down as you move
- a plain-language note for every stage

When *nothing* happens, the notebook tells you why. That is often the most useful part.

**5. Collect named reactions.**
Aldol, Cannizzaro, Sandmeyer, Hofmann, Wittig, Friedel–Crafts and many more are discovered by actually finding them in the flask. Your progress is saved in your browser.
There is an option to show all reactions and search, if you just want to view the mechanism for "one specific reaction".

---

### Controls

| Action | How (Phone) | How (PC) |
| --- | --- | --- |
| Rotate the molecule | Drag | Same |
| Pan and zoom | Two fingers, or the **+ / −** buttons | WASD, or **+ / -** buttons |
| Previous / next stage | `←` / `→` or the **Step** buttons | Same |
| Expand the viewer | **⤢ Focus** (Collapse to close) |  **⤢ Focus** (`Esc` or Collapse to close) |
| Attack the other face | **Attack other face** button, when it appears | Same |

---

## Scope

Built around the **JEE Advanced** organic syllabus, and honestly no further than that. If a reaction is far outside that syllabus, it is probably not in here. Honestly, OChem is too vast, and really it is not possible to model every single one out there, so JEE Adv (An elite college entrance examination in India) is a good point for many students.

---

## Under the hood (For coding nerds)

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

Just download `index.html` and open it in any browser

### Deploy

It is hosted on Cloudflare Pages.

---

## A note on accuracy

This is a learning tool, not really a reference. Mechanisms are simplified to what one "usually" needs, and a few outcomes are deliberately stylised (for example, the 0–5 °C setting also stands in for DIBAL-H at −78 °C). If something looks wrong, please open an issue. I would genuinely like to know, and fix it.

I made this on the day right before my Chemistry finals for grade 12, because I studied almost none for Organic, and it was seriously impossible for me to memorise so many reactions, so I just spammed Claude and Google AI studio and got a prototype working, and was actually able to learn Ethane -> Salicyclic Acid. Did it come? No. But then I decided to continue and now am spamming DeepSeek along the way to "perfect" it.

---

## Contributing

Spotted a wrong mechanism, a missing reagent, or a confusing explanation? Open an issue or a pull request. Corrections from people who know the syllabus are especially welcome, since, I myself am learning OChem right now.

## License

[MIT](LICENSE). Use it, remix it, teach with it.

---

<div align="center">

Made under pressure, and a stubborn wish to *NOT* memorise reactions.

</div>
