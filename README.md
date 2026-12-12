# Bully Lighting Merger

A load-order-based XML merging tool specifically built for **Bully: Scholarship Edition** to manage and override light placements cleanly.

## Why This Tool Exists

When multiple mods modify lighting XML data, copying them over each other usually forces you to pick only one mod or manually untangle conflicting light entries. This tool lets you stack mods in a clear **load order** so higher-priority entries override lower-priority ones predictably.

### Tested / Example Mod Combination

This merger is especially useful when combining mods that touch lighting data, such as:

- [**1% Better Project**](https://nexusmods.com/bullyscholarshipedition/mods/148)
- [**Beta Boys Dorm 2nd Floor - Extended**](https://nexusmods.com/bullyscholarshipedition/mods/306)

## Workflow Overview

1. **Decompile** the target `.dat` file into `.xml` using `gsa_info_tool.exe` (keep a backup of your original files).
2. **Load & Order** your base/reference XML (`vanilla_lights.xml` or base data) and mod XMLs in the web merger, arranging load order from lowest to highest priority.
3. **Merge & Export** the resulting XML.
4. **Compile** the merged `.xml` back into `.dat` using `gsa_info_tool.exe` and place it in your Bully: Scholarship Edition setup.

## Usage

1. Open the **Bully Lighting Merger** web app.
2. Add your XML sources and arrange their **load order** according to which mod should win on overlapping light placements.
3. Run the merge and download the output XML.
4. Recompile the XML into `.dat` before launching the game.

## Compiling & Decompiling

`gsa_info_tool.exe` is located inside the `bin/` folder and handles converting `.dat` files to `.xml` (decompile) and back from `.xml` to `.dat` (compile).

- **Decompile (`.dat` → `.xml`):** Run `gsa_info_tool.exe` to extract editable XML data from your target `.dat` file.
- **Compile (`.xml` → `.dat`):** Once the merged XML is exported from the web tool, compile it back into a `.dat` file using `gsa_info_tool.exe`.

## Notes & Safety

- **Scholarship Edition only:** Tested and structured around Bully: Scholarship Edition lighting data.
- **Always back up** your original game files before replacing anything.
- Browser-based merging handles the XML layer; `.dat` ↔ `.xml` conversion still requires `gsa_info_tool.exe`.

## Credits & License

- **1% Better Project** — [SimonBestia](https://simonbestia.github.io)
- **Beta Boys Dorm 2nd Floor - Extended** — [RBS ID, myself](https://youtube.com/@rbsid); continuing and expanding [work originally started by **Cautious**](https://youtube.com/watch?v=eWqNxDWXlZc)
- Licensed under the terms in `LICENSE`.
