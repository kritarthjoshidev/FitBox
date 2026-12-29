# FitBox Pune — 3D Meal Bowl Showcase

**Pune Ka Healthy Scene**

A boutique 3D showcase website for **FitBox Pune**, inspired by the scroll-driven choreography of `uniq-burger-3d-website-showcase` and completely crafted around FitBox Pune's warm terracotta, ivory, espresso, and muted gold identity.

> **Note:** The source repository (`uniq-burger-3d-website-showcase`) only ships documentation and screenshots without source code, so this project implements the full interactive **React + Vite + TypeScript + Tailwind + React Three Fiber + Three.js + GSAP ScrollTrigger + Lenis** experience cleanly inside this repository.

## Brand System

- **Background:** Warm Ivory `#FAF7F0`
- **Primary Accent:** Burnt Terracotta `#C85A32`
- **Primary Text / Dark Surface:** Deep Espresso Charcoal `#1F1A17`
- **Secondary Accent:** Muted Gold `#D4A359`
- **Typography:** `Plus Jakarta Sans` (Bold/ExtraBold) & `DM Sans` (Regular/Medium)
- **USPs:** 100% Pure Veg • Protein Rich • Zero Maida • Homemade with Love

## Weekly Menu (Monday–Saturday)

1. **Monday — Chana Paneer Bowl:** Boiled chana, paneer cubes, fresh garden veggies & tangy dressing.
2. **Tuesday — Paneer Power Bowl:** Spiced paneer, sprouts, sweet corn & nutrient-rich greens.
3. **Wednesday — Fresh Fruit Bowl:** Freshly cut seasonal fruits, berries & mixed seeds.
4. **Thursday — Quinoa Veggie Bowl:** Protein-rich quinoa, chickpeas, roasted veggies & herbs.
5. **Friday — Chocolate Oats Bowl:** Cocoa-infused rolled oats, fresh banana & seeds.
6. **Saturday — Chia Pudding Bowl:** Nutritious chia seeds in milk, topped with seasonal fruits.

## Custom Assets (Drop-In Ready)

- **3D Model:** Drop your exported Blender file at `public/fitbox-bowl.glb`. Until it is present, the site smoothly renders a 6-layer procedural Three.js kraft meal bowl that morphs colors by day and explodes/assembles on scroll with zero console errors.
- **Logo:** Drop a transparent PNG at `public/logo.png` to override the crisp inline SVG monogram + `FITBOX` wordmark automatically.
- **Seal:** Uses `public/fitbox-seal.png` in the brand promise section.
- **WhatsApp Number:** Update `WHATSAPP_NUMBER` in `src/data/menu.ts` with your real business number (`91XXXXXXXXXX`).

## Local Development

```powershell
cd e:\project\fitbox-pune
npm.cmd install
npm.cmd run dev
```

## Production Build

```powershell
npm.cmd run build
```
