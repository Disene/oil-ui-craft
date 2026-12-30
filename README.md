English · [中文](README.zh-CN.md)

# Oil UI Craft

An MIT-licensed fork of [Oil UI](https://github.com/oil-oil/oil-ui), preserving upstream design exploration, comparison, screenshot/recording and review workflows. **Not official Oil UI Pro**, with no private Pro source or claim of one-to-one equivalence.

This checkout pairs upstream `0.38.0` with `craft-ux.13`. The installation command below tracks merged `main`.

**In your project**, start with [SKILL.md](SKILL.md). For new work, choose [composition and motion](references/craft-direction.md) around the user's main task. For a redesign, reproduce a failed interaction first. Keep existing controls or adapt the [standalone native and searchable pickers](references/craft-components.md#项目里复用选择器). Try cancelling a replacement and check both the displayed label and the [actual form value](references/engineering-acceptance.md#可见文字与表单值).

Open the [interactive gallery](examples/index.html) locally. Try [finding a book](examples/craft-bookshop/new.html), [correcting a delivery](examples/craft-bookshop/edit.html) and [moving keyboard focus through a reading list](examples/craft-states/index.html). Craft adds [product-specific design decisions](references/craft-direction.md), [visual refinement](references/craft-polish.md) and [browser checks](references/tools.md#craft-细节检查) to the bundled [Oil UX](skills/oil-ux/SKILL.md) workflow. Using Oil image credits requires authorization for the current task.

## [Say the goal in one word](references/goal-directives.md)

Not sure how to describe it? Add a goal word and the part you want changed after the Skill name, for example `/oil-ui simplify the settings page`:

| Goal | What it does |
| --- | --- |
| `improve` | Keeps the current style and fixes alignment, spacing, and hierarchy |
| `simplify` | Removes extra borders, decoration, and repeated information without dropping features |
| `craft` | Replaces the template look with stronger type, tighter color, and refined details |
| `explore` | Shows three different directions so you can pick one |
| `unify` | Finds where pages disagree on colors, corners, and components, and proposes one standard |
| `mobile` | Fixes the phone layout and leaves desktop alone |
| `review` | Lists problems without changing any code |

Send only the Skill name to see this menu.

## Available work

- Task-scoped existing-product, workbench, interaction and bounded review guidance.
- **19 original patterns**: six spatial card compositions and thirteen interactive studies with real local state changes.
- An interactive light study combining SVG, Canvas and WebGL, with adjustable parameters, pause, reduced motion and a CSS fallback.
- Optional [Oil Motion Effect](skills/oil-motion-effect/SKILL.md) companion from upstream, with CSS-first motion patterns, focused browser checks, and spring timing for gestures that need it. The main Skill links to the bundled files.
- A keyboard-playable matching game with six original plant illustrations, three difficulty levels, pause, win, loss and restart states.
- Optional filename/metadata-blinded screenshot packets and evidence-linked review validation. The tool **does not call a model or certify reviewer independence**.
- Optional browser journeys, conservative evidence summaries and a guard against replacing this fork with an upstream in-place update.

[Example index](examples/index.html) · [Component reference](references/craft-components.md) · [Effects and game](references/craft-effects-games.md) · [Validation](docs/VALIDATION.md)

All demo content is synthetic. No remote assets, model calls, payments or real account writes. Adapt only the relevant pattern to a project's existing design system and business contracts.

## Installation and updates

```sh
npx skills add Disene/oil-ui-craft
```

The Skill remains named `oil-ui`; avoid simultaneously enabling duplicate installations. Review upstream changes inside this fork before updating installed copies. The retained updater refuses the official CLI's `--update` when fork metadata is present.

## Verification

Python 3.10+; Playwright and an approved Chromium installation are optional test dependencies. Do not bypass browser or organizational policies.

```sh
python -m unittest discover -s tests -p 'test_craft*.py' -v
python -m unittest discover -s tests -p 'test_fork_update.py' -v
python -m unittest discover -s tests -p 'test_review_packet.py' -v
```

Set `CHROME_PATH` to a local Chromium executable if needed. For a quick check from the repository root, use `node scripts/shoot.mjs examples/craft-bookshop/edit.html --size 320x844,1280x800 --craft-check --steps "key Tab; key Tab; key Tab; key Tab" --out shots`. Review the screenshots alongside the hints about narrow selections, inconsistent surfaces, frames, wrapping and focus clearance. [Browser evidence and limitations](docs/VALIDATION.md) · [Public references](docs/PRO-REFERENCES.md)

## Attribution

The upstream engine and methods remain credited to [oil-oil/oil-ui](https://github.com/oil-oil/oil-ui). Public capability references: [upstream comparison](https://github.com/oil-oil/oil-ui/blob/main/README.zh-CN.md#开源版和-pro) and [official introduction](https://ui.oiloil.org/intro/). New workbench categories, components, effects and game examples are independent implementations, not copies of proprietary Pro assets.

[MIT license](LICENSE); upstream copyright notice is preserved.
