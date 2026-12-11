window.VoxelTextures = (function () {
  const THREE = window.THREE;

  function makeCanvas(fn) {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 16;
    fn(c.getContext("2d"));
    return c;
  }

  function noise(ctx, cols, x0 = 0, y0 = 0, w = 16, h = 16) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const idx = Math.floor((((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) + 1) % 1 * cols.length);
        ctx.fillStyle = cols[idx];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function oreTex(speckColor) {
    return makeCanvas((ctx) => {
      noise(ctx, ["#84878c", "#787b80", "#909399", "#6d7075"]);
      ctx.fillStyle = speckColor;
      [[3, 3], [4, 4], [10, 3], [11, 4], [6, 9], [7, 10], [11, 11], [3, 12]].forEach(([x, y]) => {
        ctx.fillRect(x, y, 2, 2);
      });
    });
  }

  function toolIcon(headColor, shape) {
    return makeCanvas((ctx) => {
      ctx.fillStyle = "#8a5a32";
      for (let i = 3; i <= 11; i++) ctx.fillRect(i, 15 - i, 2, 2);
      ctx.fillStyle = headColor;
      if (shape === "pick") {
        ctx.fillRect(4, 2, 9, 2);
        ctx.fillRect(11, 4, 2, 5);
        ctx.fillRect(3, 3, 2, 2);
      } else if (shape === "axe") {
        ctx.fillRect(7, 2, 6, 6);
        ctx.fillRect(9, 8, 3, 2);
      } else if (shape === "hoe") {
        ctx.fillRect(5, 2, 8, 2);
        ctx.fillRect(11, 4, 2, 3);
      } else if (shape === "sword") {
        for (let i = 5; i <= 13; i++) ctx.fillRect(i, 15 - i, 2, 2);
        ctx.fillStyle = "#5c3a1e";
        ctx.fillRect(4, 9, 5, 2);
      }
    });
  }

  function eggIcon(baseCol, spotCol) {
    return makeCanvas((ctx) => {
      ctx.fillStyle = baseCol;
      ctx.fillRect(5, 2, 6, 12);
      ctx.fillRect(4, 4, 8, 9);
      ctx.fillRect(3, 6, 10, 5);
      ctx.fillStyle = spotCol;
      ctx.fillRect(5, 5, 2, 2);
      ctx.fillRect(9, 7, 2, 3);
      ctx.fillRect(6, 10, 2, 2);
    });
  }

  const C = {
    grassTop: makeCanvas((ctx) => noise(ctx, ["#5aa832", "#4f9a2b", "#64b53b", "#488f25"])),
    dirt: makeCanvas((ctx) => noise(ctx, ["#865c3b", "#7a5233", "#916542", "#6e482b"])),
    grassSide: makeCanvas((ctx) => {
      noise(ctx, ["#865c3b", "#7a5233", "#916542"]);
      noise(ctx, ["#5aa832", "#4f9a2b", "#64b53b"], 0, 0, 16, 4);
    }),
    stone: makeCanvas((ctx) => noise(ctx, ["#8a8d91", "#7c7f85", "#96999e", "#6f7278"])),
    cobble: makeCanvas((ctx) => {
      noise(ctx, ["#7d8085", "#686b70", "#919499", "#5b5e63"]);
      ctx.fillStyle = "#484a4f";
      ctx.fillRect(0, 5, 16, 1);
      ctx.fillRect(0, 11, 16, 1);
      ctx.fillRect(6, 0, 1, 6);
      ctx.fillRect(11, 6, 1, 6);
    }),
    wood: makeCanvas((ctx) => {
      noise(ctx, ["#6e4c2e", "#5e3f24", "#7a5636"]);
      for (let x = 2; x < 16; x += 4) { ctx.fillStyle = "#4a3019"; ctx.fillRect(x, 0, 1, 16); }
    }),
    woodTop: makeCanvas((ctx) => {
      ctx.fillStyle = "#6e4c2e"; ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "#b89060"; ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = "#946f43"; ctx.fillRect(5, 5, 6, 6);
    }),
    planks: makeCanvas((ctx) => {
      noise(ctx, ["#b88c56", "#ab804c", "#c2965e"]);
      ctx.fillStyle = "#7a5932";
      [3, 7, 11, 15].forEach((y) => ctx.fillRect(0, y, 16, 1));
    }),
    leaves: makeCanvas((ctx) => noise(ctx, ["#2f7d32", "#256628", "#3a913d", "#1e5420"])),
    fruit_leaves: makeCanvas((ctx) => {
      noise(ctx, ["#2f7d32", "#256628", "#3a913d"]);
      ctx.fillStyle = "#e11d48";
      ctx.fillRect(3, 4, 3, 3);
      ctx.fillRect(10, 9, 3, 3);
      ctx.fillStyle = "#fda4af";
      ctx.fillRect(4, 5, 1, 1);
      ctx.fillRect(11, 10, 1, 1);
    }),
    sand: makeCanvas((ctx) => noise(ctx, ["#e3d598", "#d9ca8b", "#ebe0a7"])),
    brick: makeCanvas((ctx) => {
      ctx.fillStyle = "#c9c4ba"; ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "#a84432";
      for (let r = 0; r < 4; r++) {
        ctx.fillRect(0, r * 4, 16, 3);
        ctx.fillStyle = "#c9c4ba";
        for (let x = (r % 2) * 4; x < 16; x += 8) ctx.fillRect(x, r * 4, 1, 3);
        ctx.fillStyle = "#a84432";
      }
    }),
    glass: makeCanvas((ctx) => {
      ctx.fillStyle = "rgba(180,235,255,0.35)"; ctx.fillRect(0, 0, 16, 16);
      ctx.strokeStyle = "#dff7ff"; ctx.strokeRect(0.5, 0.5, 15, 15);
      ctx.fillStyle = "#fff"; ctx.fillRect(3, 3, 2, 2);
    }),
    window: makeCanvas((ctx) => {
      ctx.fillStyle = "#7a5330"; ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "rgba(175,232,255,0.65)";
      ctx.fillRect(2, 2, 5, 5); ctx.fillRect(9, 2, 5, 5);
      ctx.fillRect(2, 9, 5, 5); ctx.fillRect(9, 9, 5, 5);
    }),
    door: makeCanvas((ctx) => {
      noise(ctx, ["#8f6036", "#7d522c"]);
      ctx.strokeStyle = "#4d3118"; ctx.strokeRect(1.5, 1.5, 13, 13);
      ctx.fillStyle = "#fde047"; ctx.fillRect(11, 8, 2, 2);
    }),
    bed: makeCanvas((ctx) => {
      ctx.fillStyle = "#dc2626"; ctx.fillRect(0, 4, 16, 12);
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, 16, 5);
      ctx.fillStyle = "#7a5330"; ctx.fillRect(0, 14, 16, 2);
    }),
    chest: makeCanvas((ctx) => {
      noise(ctx, ["#a66f38", "#8f5d2d"]);
      ctx.strokeStyle = "#3d2610"; ctx.strokeRect(0.5, 0.5, 15, 15);
      ctx.fillStyle = "#1f2937"; ctx.fillRect(0, 6, 16, 2);
      ctx.fillStyle = "#facc15"; ctx.fillRect(6, 5, 4, 4);
    }),
    craft_table: makeCanvas((ctx) => {
      noise(ctx, ["#b88c56", "#9e7544"]);
      ctx.strokeStyle = "#4a3019"; ctx.strokeRect(0.5, 0.5, 15, 15);
      ctx.fillStyle = "#4a3019";
      ctx.fillRect(5, 0, 1, 16); ctx.fillRect(10, 0, 1, 16);
      ctx.fillRect(0, 5, 16, 1); ctx.fillRect(0, 10, 16, 1);
    }),
    torch: makeCanvas((ctx) => {
      noise(ctx, ["#fde047", "#facc15", "#fef08a"]);
      ctx.strokeStyle = "#ca8a04"; ctx.strokeRect(0.5, 0.5, 15, 15);
    }),
    coal_ore: oreTex("#18181b"),
    iron_ore: oreTex("#d6b59c"),
    gold_ore: oreTex("#facc15"),
    diamond_ore: oreTex("#38bdf8"),
    emerald_ore: oreTex("#22c55e"),
    melon_block: makeCanvas((ctx) => {
      noise(ctx, ["#4d9e2a", "#3d8220"]);
      ctx.fillStyle = "#225413";
      for (let x = 2; x < 16; x += 4) ctx.fillRect(x, 0, 1, 16);
    }),
    carrot_crop: makeCanvas((ctx) => {
      noise(ctx, ["#6e482b", "#5c3b22"]);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(3, 2, 2, 6); ctx.fillRect(10, 3, 2, 6);
      ctx.fillStyle = "#f97316";
      ctx.fillRect(3, 8, 3, 5); ctx.fillRect(10, 9, 3, 5);
    }),
    stick: makeCanvas((ctx) => { ctx.fillStyle = "#8a5a32"; for (let i = 3; i < 13; i++) ctx.fillRect(i, 15 - i, 2, 2); }),
    coal: makeCanvas((ctx) => { ctx.fillStyle = "#27272a"; ctx.fillRect(4, 4, 8, 8); ctx.fillStyle = "#52525b"; ctx.fillRect(5, 5, 3, 3); }),
    iron_ingot: makeCanvas((ctx) => { ctx.fillStyle = "#d4d4d8"; ctx.fillRect(3, 6, 10, 5); ctx.fillStyle = "#fff"; ctx.fillRect(4, 6, 8, 2); }),
    gold_ingot: makeCanvas((ctx) => { ctx.fillStyle = "#eab308"; ctx.fillRect(3, 6, 10, 5); ctx.fillStyle = "#fef08a"; ctx.fillRect(4, 6, 8, 2); }),
    diamond: makeCanvas((ctx) => { ctx.fillStyle = "#38bdf8"; ctx.fillRect(5, 3, 6, 10); ctx.fillRect(3, 5, 10, 6); ctx.fillStyle = "#e0f2fe"; ctx.fillRect(5, 5, 3, 3); }),
    emerald: makeCanvas((ctx) => { ctx.fillStyle = "#22c55e"; ctx.fillRect(5, 3, 6, 10); ctx.fillRect(4, 4, 8, 8); ctx.fillStyle = "#bbf7d0"; ctx.fillRect(6, 5, 2, 4); }),
    wood_pickaxe: toolIcon("#a67c52", "pick"),
    stone_pickaxe: toolIcon("#9ca3af", "pick"),
    iron_pickaxe: toolIcon("#e5e7eb", "pick"),
    diamond_pickaxe: toolIcon("#38bdf8", "pick"),
    wood_axe: toolIcon("#a67c52", "axe"),
    iron_axe: toolIcon("#e5e7eb", "axe"),
    wood_hoe: toolIcon("#a67c52", "hoe"),
    wood_sword: toolIcon("#a67c52", "sword"),
    stone_sword: toolIcon("#9ca3af", "sword"),
    iron_sword: toolIcon("#e5e7eb", "sword"),
    diamond_sword: toolIcon("#38bdf8", "sword"),
    apple: makeCanvas((ctx) => { ctx.fillStyle = "#dc2626"; ctx.fillRect(4, 5, 8, 8); ctx.fillStyle = "#22c55e"; ctx.fillRect(7, 2, 3, 3); }),
    melon_slice: makeCanvas((ctx) => { ctx.fillStyle = "#22c55e"; ctx.fillRect(3, 10, 10, 3); ctx.fillStyle = "#ef4444"; ctx.fillRect(4, 5, 8, 5); ctx.fillStyle = "#18181b"; ctx.fillRect(6, 7, 1, 1); ctx.fillRect(9, 7, 1, 1); }),
    carrot: makeCanvas((ctx) => { ctx.fillStyle = "#f97316"; ctx.fillRect(4, 6, 7, 7); ctx.fillStyle = "#22c55e"; ctx.fillRect(9, 2, 4, 4); }),
    bread: makeCanvas((ctx) => { ctx.fillStyle = "#d97706"; ctx.fillRect(2, 6, 12, 6); ctx.fillStyle = "#fde68a"; ctx.fillRect(4, 7, 8, 2); }),
    meat: makeCanvas((ctx) => { ctx.fillStyle = "#991b1b"; ctx.fillRect(3, 5, 10, 7); ctx.fillStyle = "#fca5a5"; ctx.fillRect(5, 6, 5, 3); }),
    chicken_egg: eggIcon("#f8fafc", "#e2e8f0"),
    egg_pig: eggIcon("#f9a8d4", "#db2777"),
    egg_cow: eggIcon("#78350f", "#f8fafc"),
    egg_horse: eggIcon("#92400e", "#fde68a"),
    egg_rabbit: eggIcon("#d6d3d1", "#78716c"),
    egg_cat: eggIcon("#fb923c", "#fff7ed"),
    egg_wolf: eggIcon("#cbd5e1", "#475569"),
    egg_chicken: eggIcon("#ffffff", "#ef4444"),
    egg_villager: eggIcon("#7c2d12", "#22c55e"),
    egg_golem: eggIcon("#e2e8f0", "#64748b"),
    egg_zombie: eggIcon("#16a34a", "#1d4ed8"),
    egg_spider: eggIcon("#27272a", "#dc2626"),
    egg_skeleton: eggIcon("#e4e4e7", "#52525b")
  };

  function toTex(canvas) {
    const t = new THREE.CanvasTexture(canvas);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function mat(key, extra = {}) {
    return new THREE.MeshLambertMaterial({ map: toTex(C[key] || C.stone), ...extra });
  }

  const blockMaterials = {
    grass: [mat("grassSide"), mat("grassSide"), mat("grassTop"), mat("dirt"), mat("grassSide"), mat("grassSide")],
    dirt: mat("dirt"),
    stone: mat("stone"),
    cobble: mat("cobble"),
    wood: [mat("wood"), mat("wood"), mat("woodTop"), mat("woodTop"), mat("wood"), mat("wood")],
    planks: mat("planks"),
    leaves: mat("leaves"),
    fruit_leaves: mat("fruit_leaves"),
    sand: mat("sand"),
    brick: mat("brick"),
    glass: mat("glass", { transparent: true, opacity: 0.72 }),
    window: mat("window", { transparent: true, opacity: 0.88 }),
    door: mat("door"),
    bed: mat("bed"),
    chest: mat("chest"),
    craft_table: mat("craft_table"),
    torch: mat("torch", { emissive: 0xaa8800 }),
    coal_ore: mat("coal_ore"),
    iron_ore: mat("iron_ore"),
    gold_ore: mat("gold_ore"),
    diamond_ore: mat("diamond_ore"),
    emerald_ore: mat("emerald_ore"),
    melon_block: mat("melon_block"),
    carrot_crop: mat("carrot_crop")
  };

  function getIconCanvas(id) {
    if (id === "grass") return C.grassSide;
    return C[id] || C.stone;
  }

  function getBlockMaterial(id) {
    return blockMaterials[id] || blockMaterials.stone;
  }

  return { getIconCanvas, getBlockMaterial };
})();
