# Metal hardware CAD library

Compare bracket sizes in a layout before requesting a detailed product drawing. This collection includes five editable profiles, dimensioned DXF files, STEP solids, OpenSCAD source and a local preview. Dimensions are in millimeters.

[Download the full library](https://github.com/Bolzuno/hardware-cad-library/archive/refs/heads/main.zip) · [View the dimension table](catalog.csv)

![Hardware CAD preview with orthographic and isometric views](preview.png)

## Choose a reference

| Layout | Nominal XY | 2D | 3D | Editable |
| --- | --- | --- | --- | --- |
| Shelf bracket | 150 × 150 mm | [DXF](shelf-150.dxf) | [STEP](shelf-150.step) | [SCAD](shelf-150.scad) |
| Shelf bracket | 200 × 200 mm | [DXF](shelf-200.dxf) | [STEP](shelf-200.step) | [SCAD](shelf-200.scad) |
| Shelf bracket | 250 × 250 mm | [DXF](shelf-250.dxf) | [STEP](shelf-250.step) | [SCAD](shelf-250.scad) |
| Closet support envelope | 309 × 248 mm | [DXF](closet-309.dxf) | [STEP](closet-309.step) | [SCAD](closet-309.scad) |
| Gate corner envelope | 7.9 × 7.9 in | [DXF](gate-7_9.dxf) | [STEP](gate-7_9.step) | [SCAD](gate-7_9.scad) |

**Planning geometry only.** No manufacturing tolerances, hole centers, fastener details, travel limits, test data or approved production drawings are provided. Use the files to discuss dimensions and placement. Obtain an approved drawing and installation instructions before fabrication, drilling or load evaluation.

### What the dimensions mean

- [Shelf brackets](https://bolzuno.com/decorative-shelf-brackets.html?utm_source=github&utm_medium=referral&utm_campaign=hardware_tools&utm_content=shelf_cad) have equal nominal arms. The plain L uses an **illustrative** wall of 4 mm and extrusion of 30 mm. Decorative details are omitted.
- [Closet bracket](https://bolzuno.com/closet-shelf-rod-bracket.html?utm_source=github&utm_medium=referral&utm_campaign=hardware_tools&utm_content=closet_cad) uses the overall reference depth and height as a rectangular envelope. The 30 mm extrusion is illustrative. It does not describe the seat, travel or usable clearance.
- [Gate hardware](https://bolzuno.com/wood-gate-hardware-kit.html?utm_source=github&utm_medium=referral&utm_campaign=hardware_tools&utm_content=gate_cad) uses two nominal 7.9 in legs and 3 mm thickness. 200.66 mm is a unit conversion of the stated nominal value. The triangle is simplified.

## Open or customize

1. Extract the ZIP and open `index.html`. Select a reference. Inspect the XY profile and an isometric view of the extrusion along Z.
2. Change the dimensions. Download your own DXF or OpenSCAD file. The STEP link is available for unchanged references only.
3. For ASCII DXF R12, import **one drawing unit as 1 mm**. Use `REFERENCE` for the outline. Toggle the `DIMENSIONS` and `NOTES` layers or turn annotations off before exporting. Check one known span after importing.

## Regeneration and checks

OpenSCAD files are parametric. To regenerate the files in this repository, start in an unmodified checkout. The commands below overwrite the generated reference files. Node.js 20+ handles DXF, OpenSCAD and CSV. Python 3.12 and Open CASCADE through cadquery-ocp-novtk are only needed for STEP.

```sh
node generate.cjs
uv run --python 3.12 --with cadquery-ocp-novtk==8.0.1.2 python step_export.py
node --test test.cjs
```

The STEP script reads the solids back and checks shape validity, extents and volume. The tests compare the reference exports with the generator output. Keep dimension sources and assumptions together when contributing.

[MIT license](LICENSE) · [Brand notice](NOTICE.md) · [Contributing](CONTRIBUTING.md)
