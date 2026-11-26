---
id: eduardo-barista-field-notes-2026
title: Barista Field Notes and Empirical Dial-In Heuristics for Brazilian Specialty Coffees
author: Eduardo (Coffee Domain and Infrastructure Lead)
date: 2026-11-16
version: 1.0.0
category: field-heuristics
status: verified
originFocus:
  - Cerrado Mineiro
  - Sul de Minas
  - Alta Mogiana
targetDrippers:
  - Melitta 102
  - Hario V60
  - Koar
targetGrinders:
  - Kingrinder K6
  - Timemore C2
  - Timemore C3
  - Comandante C40
---

# Barista Field Notes: Dial-In Heuristics and Practical Extraction Physics

## 1. Overview and Bench Calibration Philosophy
These notes document empirical observations from over 350 bench extractions with Brazilian specialty coffees (84-88 SCA points, predominantly Natural and Pulped Natural processing from Cerrado Mineiro, Sul de Minas, and Alta Mogiana). The objective is to anchor the Dial-In Coach with field-tested heuristics that bridge physical equations (Darcy's Law, Lockhart Extraction Yield) with domestic and commercial coffee preparation realities.

## 2. Melitta 102 Early Pull Bypass Mechanism
- Phenomenon: The domestic Melitta 102 cone features a restrictive single micro-orifice that causes slurry stagnation once fine particles migrate to the filter paper bottom. After 2 minutes and 30 seconds of brew time, filtration rate drops exponentially, yielding over-extracted, astringent, and chlorogenic heavy compounds (harsh bitterness and dry tongue coating).
- Empirical Heuristic: For domestic supermarket and commercial pre-ground coffees brewed in Melitta 102, apply an Early Pull Bypass: remove the dripper from the server at 2 minutes and 30 seconds to 2 minutes and 45 seconds, discarding the final 20-30mL of muddy liquid.
- Quantitative Result: Extraction yield drops from an over-extracted 22.8% to a balanced 19.5% with marked elimination of astringent aftertaste, without requiring any grinder adjustment.

## 3. Thermal Management for Brazilian Natural Process Coffees
- Phenomenon: Brazilian naturally processed coffees exhibit lower cell wall density and higher surface sugar concentration compared to high-altitude African washed coffees. Brewing with boiling water (96C to 98C) causes thermal scorching of soluble monosaccharides and pyrolytic defect notes.
- Temperature Guidelines:
  - Light-Medium Brazilian Roasts (Sul de Minas and Mogiana): Optimal strike water temperature is 91C to 93C.
  - Medium-Dark Roasts (Cerrado Mineiro): Optimal strike water temperature is 88C to 90C.
  - Post-Boil Rest Rule: Domestic kettles should rest for 45 to 60 seconds off the flame before the bloom pour.

## 4. Empirical Grinder Click Calibrations
Standardized benchmark settings for 18g to 20g doses (1:15 to 1:16 brew ratios):
- Kingrinder K6 (16 microns per click):
  - Hario V60: 85 to 95 clicks (target drawdown: 2:45 to 3:00).
  - Koar 16-Rib: 90 to 100 clicks (target drawdown: 2:30 to 2:45).
  - Melitta 102: 100 to 110 clicks (target drawdown: 2:30 to 2:45 with bypass).
- Timemore C2 / C3 (approx 25 microns per click):
  - Hario V60: 14 to 16 clicks.
  - Koar 16-Rib: 16 to 18 clicks.
  - Melitta 102: 18 to 20 clicks.
- Comandante C40 (30 microns per click):
  - Hario V60: 22 to 24 clicks.
  - Koar 16-Rib: 24 to 26 clicks.
  - Melitta 102: 26 to 28 clicks.

## 5. Pour Dynamics, Kettle Spout Height and Bed Turbulence
- Invariant: Pour spout height must not exceed 8cm from the slurry surface. Excess height (> 12cm) imparts kinetic energy that forces fines deep into the filter bed pores, triggering premature drawdown stall.
- Agitation Regime: Bloom pour requires a 3x coffee mass water addition (e.g. 60g water for 20g coffee) with gentle 5-second spiral swirl, followed by a 45-second static pause to release entrapped carbon dioxide. Subsequent pours must maintain a continuous laminar stream without splashing.

## 6. Cold and Iced Filter Brew Ratio Optimization
- Recipe Invariant: When brewing directly over ice (Flash Chilled / Japanese Iced Filter), adopt a 1:12 overall brew ratio with a 40/60 ice-to-hot-water split.
- Example: For 20g of specialty coffee, place 96g of dense ice cubes in the decanter and brew with 144g of hot water (92C) across 3 equal pours. The rapid temperature drop locks volatile floral aromatics and fruit esters.
