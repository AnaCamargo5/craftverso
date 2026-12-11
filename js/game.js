(function () {
  const THREE = window.THREE;
  const { SKINS, ITEMS, byId: ITEM_BY_ID, RECIPES } = window.GameItems;
  const { getIconCanvas, getBlockMaterial } = window.VoxelTextures;
  const { createHumanoidMesh, createMobMesh, MOB_STATS } = window.VoxelEntities;
  const AudioFX = window.VoxelAudio;

  const container = document.getElementById("game-container");
  const menuOverlay = document.getElementById("menu-overlay");
  const crosshair = document.getElementById("crosshair");
  const topHud = document.getElementById("top-hud");
  const bottomHud = document.getElementById("bottom-hud");
  const coordsDisplay = document.getElementById("coords-display");
  const modeDisplay = document.getElementById("mode-display");
  const timeDisplay = document.getElementById("time-display");
  const roomDisplay = document.getElementById("room-display");
  const heartsBar = document.getElementById("hearts-bar");
  const hungerBar = document.getElementById("hunger-bar");
  const selectedItemName = document.getElementById("selected-item-name");
  const hotbarEl = document.getElementById("hotbar");
  const toastEl = document.getElementById("toast-msg");

  const modeSurvivalBtn = document.getElementById("mode-survival-btn");
  const modeCreativeBtn = document.getElementById("mode-creative-btn");
  const playerNameInput = document.getElementById("player-name-input");
  const playSingleBtn = document.getElementById("play-single-btn");
  const newWorldBtn = document.getElementById("new-world-btn");
  const roomCodeInput = document.getElementById("room-code-input");
  const createMpBtn = document.getElementById("create-mp-btn");
  const joinMpBtn = document.getElementById("join-mp-btn");
  const mpStatus = document.getElementById("mp-status");

  const skinPreviewBox = document.getElementById("skin-preview-3d");
  const skinNameDisplay = document.getElementById("skin-name-display");
  const skinCounter = document.getElementById("skin-counter");
  const prevSkinBtn = document.getElementById("prev-skin-btn");
  const nextSkinBtn = document.getElementById("next-skin-btn");

  const invModal = document.getElementById("inventory-modal");
  const closeInvBtn = document.getElementById("close-inv-btn");
  const creativeTabs = document.getElementById("creative-tabs");
  const invGrid = document.getElementById("inv-grid");
  const invGridTitle = document.getElementById("inv-grid-title");
  const craftingSection = document.getElementById("crafting-section");
  const craftingList = document.getElementById("crafting-list");

  const chestModal = document.getElementById("chest-modal");
  const chestGrid = document.getElementById("chest-grid");
  const closeChestBtn = document.getElementById("close-chest-btn");
  const takeAllChestBtn = document.getElementById("take-all-chest-btn");

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2600);
  }

  // --- Preview 3D do Personagem no Menu ---
  let selectedSkinIdx = 0;
  const pScene = new THREE.Scene();
  const pCam = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
  pCam.position.set(0, 1.15, 3.6);
  pCam.lookAt(0, 0.95, 0);
  const pRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  skinPreviewBox.appendChild(pRenderer.domElement);
  pScene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.3));
  let previewMesh = null;

  function updateSkinPreview() {
    const skin = SKINS[selectedSkinIdx];
    skinNameDisplay.textContent = skin.name;
    skinCounter.textContent = `${selectedSkinIdx + 1} / ${SKINS.length}`;
    if (previewMesh) pScene.remove(previewMesh);
    previewMesh = createHumanoidMesh(skin);
    previewMesh.rotation.y = Math.PI;
    pScene.add(previewMesh);
    if (localPlayerMesh) {
      scene.remove(localPlayerMesh);
      localPlayerMesh = createHumanoidMesh(skin);
      localPlayerMesh.visible = thirdPerson;
      scene.add(localPlayerMesh);
    }
  }

  prevSkinBtn.addEventListener("click", () => {
    selectedSkinIdx = (selectedSkinIdx - 1 + SKINS.length) % SKINS.length;
    updateSkinPreview();
  });
  nextSkinBtn.addEventListener("click", () => {
    selectedSkinIdx = (selectedSkinIdx + 1) % SKINS.length;
    updateSkinPreview();
  });

  // --- Cena 3D Principal ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x78c8ff);
  scene.fog = new THREE.Fog(0x78c8ff, 34, 92);

  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 140);
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({ antialias: false });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
  scene.add(ambientLight);
  const sunLight = new THREE.DirectionalLight(0xfff8e7, 0.85);
  sunLight.position.set(45, 70, 30);
  scene.add(sunLight);

  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82 });
  for (let i = 0; i < 22; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(7 + (i % 4) * 3, 1.5, 5 + (i % 3) * 2), cloudMat);
    c.position.set((Math.random() - 0.5) * 140, 28 + (i % 3) * 2, (Math.random() - 0.5) * 140);
    cloudsGroup.add(c);
  }
  scene.add(cloudsGroup);

  const highlightMesh = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01, 1.01, 1.01)),
    new THREE.LineBasicMaterial({ color: 0x000000 })
  );
  highlightMesh.visible = false;
  scene.add(highlightMesh);

  // --- Estado do Jogo ---
  let gameMode = "survival";
  let isPlaying = false;
  let isNight = false;
  let dayTime = 0.2; // 0..1 ciclo automatico (0.0-0.5 dia, 0.5-1.0 noite)
  let wasNightCycle = false;
  let thirdPerson = false;
  let activeCreativeCat = "blocks";
  let openChestKey = null;
  let currentSeed = Math.floor(Math.random() * 999999);

  const player = {
    pos: new THREE.Vector3(0, 10, 6),
    spawn: new THREE.Vector3(0, 10, 6),
    vel: new THREE.Vector3(0, 0, 0),
    yaw: 0,
    pitch: 0,
    onGround: false,
    flyMode: false,
    crouching: false,
    hp: 20,
    hunger: 20,
    height: 1.68,
    radius: 0.32
  };

  let localPlayerMesh = createHumanoidMesh(SKINS[0]);
  localPlayerMesh.visible = false;
  scene.add(localPlayerMesh);

  // Inventario e Hotbar
  const inventory = {}; // itemId -> qty
  const hotbar = ["grass", "planks", "cobble", "glass", "door", "wood_pickaxe", "wood_sword", "apple", "egg_pig"];
  let selectedSlot = 0;

  function resetInventoryForMode() {
    Object.keys(inventory).forEach((k) => delete inventory[k]);
    if (gameMode === "creative") {
      hotbar.splice(0, 9, "grass", "planks", "cobble", "window", "door", "bed", "chest", "diamond_sword", "egg_pig");
      player.flyMode = false;
      modeDisplay.textContent = "Criativo (F = Voar | E = Todos Itens)";
    } else {
      // No sobrevivencia o jogador precisa coletar! Comeca so com 1 maca e 1 picareta de madeira
      inventory.wood_pickaxe = 1;
      inventory.apple = 2;
      hotbar.splice(0, 9, "wood_pickaxe", "apple", null, null, null, null, null, null, null);
      player.flyMode = false;
      modeDisplay.textContent = "Sobrevivencia (E = Inventario & Criar)";
    }
    player.hp = 20;
    player.hunger = 20;
    updateHudBars();
    updateHotbarUI();
  }

  function addItem(itemId, qty = 1) {
    if (!itemId || !ITEM_BY_ID[itemId]) return;
    inventory[itemId] = (inventory[itemId] || 0) + qty;
    if (!hotbar.includes(itemId)) {
      const empty = hotbar.indexOf(null);
      if (empty >= 0) hotbar[empty] = itemId;
    }
    updateHotbarUI();
  }

  function consumeItem(itemId, qty = 1) {
    if (gameMode === "creative") return true;
    if ((inventory[itemId] || 0) < qty) return false;
    inventory[itemId] -= qty;
    if (inventory[itemId] <= 0) {
      delete inventory[itemId];
      const idx = hotbar.indexOf(itemId);
      if (idx >= 0) hotbar[idx] = null;
    }
    updateHotbarUI();
    return true;
  }

  function updateHudBars() {
    const fullH = Math.ceil(player.hp / 2);
    heartsBar.textContent = gameMode === "creative" ? "Modo Criativo" : "❤️".repeat(Math.max(0, fullH));
    const fullF = Math.ceil(player.hunger / 2);
    hungerBar.textContent = gameMode === "creative" ? "" : "🍗".repeat(Math.max(0, fullF));
  }

  function updateHotbarUI() {
    hotbarEl.innerHTML = "";
    for (let i = 0; i < 9; i++) {
      const id = hotbar[i];
      const slot = document.createElement("div");
      slot.className = `hotbar-slot ${i === selectedSlot ? "active" : ""}`;
      const num = document.createElement("span");
      num.className = "slot-num";
      num.textContent = String(i + 1);
      slot.appendChild(num);
      if (id && ITEM_BY_ID[id]) {
        const c = document.createElement("canvas");
        c.width = 16; c.height = 16;
        c.getContext("2d").drawImage(getIconCanvas(id), 0, 0);
        slot.appendChild(c);
        if (gameMode === "survival" && inventory[id]) {
          const q = document.createElement("span");
          q.className = "slot-qty";
          q.textContent = String(inventory[id]);
          slot.appendChild(q);
        }
      }
      hotbarEl.appendChild(slot);
    }
    const curId = hotbar[selectedSlot];
    selectedItemName.textContent = curId && ITEM_BY_ID[curId] ? ITEM_BY_ID[curId].name : "Mao Vazia";
  }

  // --- Mundo Voxel Grande (80x80) com Vilas, Cavernas e Plantacoes ---
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const worldData = new Map();
  const blockMeshes = new Map();
  const chestContents = new Map();
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const mobsGroup = new THREE.Group();
  scene.add(mobsGroup);
  const mobs = [];

  function keyOf(x, y, z) { return `${x},${y},${z}`; }
  function hasBlock(x, y, z) { return worldData.has(keyOf(x, y, z)); }
  function isOpaque(x, y, z) {
    const t = worldData.get(keyOf(x, y, z));
    return Boolean(t && t !== "glass" && t !== "window" && t !== "door");
  }
  function shouldRender(x, y, z) {
    return !isOpaque(x + 1, y, z) || !isOpaque(x - 1, y, z) || !isOpaque(x, y + 1, z) ||
           !isOpaque(x, y - 1, z) || !isOpaque(x, y, z + 1) || !isOpaque(x, y, z - 1);
  }

  function syncBlockMesh(x, y, z) {
    const k = keyOf(x, y, z);
    const id = worldData.get(k);
    const existing = blockMeshes.get(k);
    if (!id) {
      if (existing) { worldGroup.remove(existing); blockMeshes.delete(k); }
      return;
    }
    const vis = shouldRender(x, y, z);
    if (vis && !existing) {
      const m = new THREE.Mesh(boxGeo, getBlockMaterial(id));
      m.position.set(x, y, z);
      m.userData = { x, y, z };
      worldGroup.add(m);
      blockMeshes.set(k, m);
    } else if (!vis && existing) {
      worldGroup.remove(existing);
      blockMeshes.delete(k);
    }
  }

  function setBlock(x, y, z, id, updateNeighbors = true, emitNet = false) {
    const k = keyOf(x, y, z);
    if (id) worldData.set(k, id);
    else worldData.delete(k);
    if (updateNeighbors) {
      syncBlockMesh(x, y, z);
      syncBlockMesh(x + 1, y, z); syncBlockMesh(x - 1, y, z);
      syncBlockMesh(x, y + 1, z); syncBlockMesh(x, y - 1, z);
      syncBlockMesh(x, y, z + 1); syncBlockMesh(x, y, z - 1);
    }
    if (emitNet && socket && activeRoomCode) {
      socket.emit("world:block", { x, y, z, typeId: id || null });
    }
  }

  function seededRand(seedVal) {
    let s = seedVal % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function surfaceYAt(x, z) {
    for (let y = 24; y >= 1; y--) {
      if (hasBlock(x, y, z)) return y + 1;
    }
    return 8;
  }

  function spawnMob(type, x, y, z) {
    const stats = MOB_STATS[type];
    if (!stats) return;
    const mesh = createMobMesh(type);
    mesh.position.set(x, y, z);
    mesh.userData = { mobType: type };
    mobsGroup.add(mesh);
    mobs.push({
      type,
      mesh,
      hp: stats.hp,
      hostile: Boolean(stats.hostile),
      protector: Boolean(stats.protector),
      speed: stats.speed,
      dirX: 0,
      dirZ: 0,
      thinkTimer: Math.random() * 2,
      attackCd: 0
    });
  }

  function buildTree(tx, ty, tz, rand) {
    const h = 4 + Math.floor(rand() * 2);
    const hasFruit = rand() < 0.35;
    for (let i = 0; i < h; i++) worldData.set(keyOf(tx, ty + i, tz), "wood");
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let dy = h - 1; dy <= h + 1; dy++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2 && dy === h + 1) continue;
          if (dx === 0 && dz === 0 && dy < h) continue;
          const k = keyOf(tx + dx, ty + dy, tz + dz);
          if (!worldData.has(k)) {
            worldData.set(k, hasFruit && rand() < 0.25 ? "fruit_leaves" : "leaves");
          }
        }
      }
    }
  }

  function createVillageLoot(rand) {
    const pool = [
      { id: "bread", qty: 3 },
      { id: "apple", qty: 4 },
      { id: "iron_ingot", qty: 3 },
      { id: "emerald", qty: 2 },
      { id: "diamond", qty: 1 },
      { id: "iron_sword", qty: 1 },
      { id: "iron_pickaxe", qty: 1 },
      { id: "carrot", qty: 4 },
      { id: "gold_ingot", qty: 2 }
    ];
    const loot = {};
    for (let i = 0; i < 4; i++) {
      const pick = pool[Math.floor(rand() * pool.length)];
      loot[pick.id] = (loot[pick.id] || 0) + pick.qty;
    }
    return loot;
  }

  function buildVillageHouse(cx, cy, cz, rand) {
    for (let x = -2; x <= 2; x++) {
      for (let z = -2; z <= 2; z++) {
        worldData.set(keyOf(cx + x, cy, cz + z), "cobble");
        for (let y = 1; y <= 3; y++) {
          const edge = Math.abs(x) === 2 || Math.abs(z) === 2;
          const k = keyOf(cx + x, cy + y, cz + z);
          if (!edge) { worldData.delete(k); continue; }
          if (z === 2 && x === 0 && y === 1) { worldData.set(k, "door"); continue; }
          if (z === 2 && x === 0 && y === 2) { worldData.delete(k); continue; }
          if (y === 2 && (x === 0 || z === 0)) worldData.set(k, "window");
          else if (Math.abs(x) === 2 && Math.abs(z) === 2) worldData.set(k, "wood");
          else worldData.set(k, "planks");
        }
        worldData.set(keyOf(cx + x, cy + 4, cz + z), "brick");
      }
    }
    // Cama e Bau dentro da casa!
    worldData.set(keyOf(cx - 1, cy + 1, cz - 1), "bed");
    const chestKey = keyOf(cx + 1, cy + 1, cz - 1);
    worldData.set(chestKey, "chest");
    chestContents.set(chestKey, createVillageLoot(rand));
    worldData.set(keyOf(cx, cy + 1, cz - 1), "craft_table");
  }

  function buildVillage(vx, vz, rand) {
    const baseY = 6;
    // Nivela a praca da vila
    for (let x = vx - 9; x <= vx + 9; x++) {
      for (let z = vz - 9; z <= vz + 9; z++) {
        for (let y = baseY + 1; y <= 14; y++) worldData.delete(keyOf(x, y, z));
        for (let y = 1; y <= baseY; y++) {
          worldData.set(keyOf(x, y, z), y === baseY ? "grass" : "dirt");
        }
      }
    }
    buildVillageHouse(vx - 5, baseY, vz - 4, rand);
    buildVillageHouse(vx + 5, baseY, vz - 4, rand);
    buildVillageHouse(vx, baseY, vz + 5, rand);

    // Hortinha de cenoura e melancia na vila
    for (let x = vx - 2; x <= vx + 2; x++) {
      worldData.set(keyOf(x, baseY, vz - 1), "carrot_crop");
    }
    worldData.set(keyOf(vx + 3, baseY + 1, vz + 1), "melon_block");
    worldData.set(keyOf(vx - 3, baseY + 1, vz + 1), "melon_block");

    // Aldeoes e Protetor da Vila (Golem)
    spawnMob("villager", vx - 2, baseY + 1, vz);
    spawnMob("villager", vx + 2, baseY + 1, vz + 1);
    spawnMob("golem", vx, baseY + 1, vz + 2);
  }

  function generateWorld(seed, edits = null) {
    for (const m of blockMeshes.values()) worldGroup.remove(m);
    for (const mb of mobs) mobsGroup.remove(mb.mesh);
    worldData.clear();
    blockMeshes.clear();
    chestContents.clear();
    mobs.length = 0;

    const rand = seededRand(seed);
    const R = 36; // Mapa grande 73x73 com cavernas e vilas!

    for (let x = -R; x <= R; x++) {
      for (let z = -R; z <= R; z++) {
        const hill =
          Math.sin((x + seed * 0.01) * 0.1) * 2.5 +
          Math.cos((z + seed * 0.01) * 0.1) * 2.5 +
          Math.sin((x + z) * 0.06) * 1.4;
        const h = Math.max(4, Math.round(6 + hill));

        for (let y = 0; y <= h; y++) {
          // Cavernas mineraveis no subsolo (y entre 1 e 4)
          const caveNoise = Math.sin(x * 0.28 + y * 0.5) * Math.cos(z * 0.28 - y * 0.4);
          if (y >= 1 && y <= 3 && caveNoise > 0.55) continue;

          let type = "stone";
          if (y === h) type = h <= 4 ? "sand" : "grass";
          else if (y >= h - 2) type = "dirt";
          else if (y <= 3) {
            const r = rand();
            if (r < 0.03) type = "diamond_ore";
            else if (r < 0.05) type = "emerald_ore";
            else if (r < 0.09) type = "gold_ore";
            else if (r < 0.16) type = "iron_ore";
            else if (r < 0.25) type = "coal_ore";
          }
          worldData.set(keyOf(x, y, z), type);
        }

        // Entrada de caverna perto do centro para facilitar mineracao
        if (Math.hypot(x - 8, z - 8) < 2.6) {
          for (let cy = 2; cy <= h + 1; cy++) worldData.delete(keyOf(x, cy, z));
        }

        // Arvores e melancias de chao espalhadas
        if (Math.hypot(x, z) > 7 && Math.hypot(x + 18, z + 16) > 11 && Math.hypot(x - 20, z + 18) > 11) {
          if (h >= 5 && rand() < 0.014) buildTree(x, h + 1, z, rand);
          else if (h >= 5 && rand() < 0.004) worldData.set(keyOf(x, h + 1, z), "melon_block");
        }
      }
    }

    // Duas vilas completas espalhadas pelo mapa
    buildVillage(-18, -16, rand);
    buildVillage(20, -18, rand);

    // Aplica edicoes multiplayer se houver
    if (edits) {
      Object.entries(edits).forEach(([k, val]) => {
        if (val) worldData.set(k, val);
        else worldData.delete(k);
      });
    }

    for (const k of worldData.keys()) {
      const [x, y, z] = k.split(",").map(Number);
      syncBlockMesh(x, y, z);
    }

    // Animais espalhados (nao varios juntos!)
    const animalSpots = [
      ["pig", -8, 12], ["pig", 22, 14],
      ["cow", 14, -4], ["cow", -24, 8],
      ["horse", 26, 22], ["horse", -26, -2],
      ["rabbit", -6, -8], ["rabbit", 16, 24],
      ["cat", -14, -12], ["cat", 18, -14],
      ["wolf", -28, 22], ["wolf", 28, -26],
      ["chicken", 6, 16], ["chicken", -12, 24]
    ];
    animalSpots.forEach(([type, ax, az]) => {
      spawnMob(type, ax, surfaceYAt(ax, az), az);
    });

    // Monstro na caverna
    spawnMob("zombie", 8, 2, 8);
    spawnMob("spider", 10, 2, 9);

    const sy = surfaceYAt(0, 6) + 1.5;
    player.pos.set(0, sy, 6);
    player.spawn.set(0, sy, 6);
    player.vel.set(0, 0, 0);
  }

  // --- Multiplayer Socket.IO ---
  const socket = typeof window.io === "function" ? window.io() : null;
  let activeRoomCode = null;
  const remotePlayers = new Map();

  function addOrUpdateRemote(p) {
    if (!p || (socket && p.id === socket.id)) return;
    let entry = remotePlayers.get(p.id);
    if (!entry) {
      const skin = SKINS.find((s) => s.id === p.skinId) || SKINS[0];
      const mesh = createHumanoidMesh(skin);
      scene.add(mesh);
      entry = { mesh };
      remotePlayers.set(p.id, entry);
    }
    entry.mesh.position.set(p.x, p.y - player.height, p.z);
    entry.mesh.rotation.y = p.yaw || 0;
  }

  if (socket) {
    socket.on("player:joined", (p) => { addOrUpdateRemote(p); showToast(`${p.name} entrou na sala!`); });
    socket.on("player:moved", (p) => addOrUpdateRemote(p));
    socket.on("player:left", ({ id }) => {
      const e = remotePlayers.get(id);
      if (e) { scene.remove(e.mesh); remotePlayers.delete(id); }
    });
    socket.on("world:block", ({ x, y, z, typeId }) => setBlock(x, y, z, typeId, true, false));
  }

  // --- Inventario & Crafting UI ---
  function renderInventoryModal() {
    const isCreative = gameMode === "creative";
    creativeTabs.classList.toggle("hidden", !isCreative);
    craftingSection.classList.toggle("hidden", isCreative);
    invGridTitle.textContent = isCreative
      ? "Todos os Itens (clique para colocar na hotbar)"
      : "Seu Inventario (clique para equipar no slot atual)";

    invGrid.innerHTML = "";
    const list = isCreative
      ? ITEMS.filter((it) => it.cat === activeCreativeCat)
      : ITEMS.filter((it) => (inventory[it.id] || 0) > 0);

    list.forEach((it) => {
      const cell = document.createElement("div");
      cell.className = "item-cell";
      const c = document.createElement("canvas");
      c.width = 16; c.height = 16;
      c.getContext("2d").drawImage(getIconCanvas(it.id), 0, 0);
      const label = document.createElement("span");
      label.textContent = isCreative ? it.name : `${it.name} (${inventory[it.id]})`;
      cell.appendChild(c);
      cell.appendChild(label);
      cell.addEventListener("click", () => {
        hotbar[selectedSlot] = it.id;
        updateHotbarUI();
        showToast(`${it.name} equipado no slot ${selectedSlot + 1}`);
      });
      invGrid.appendChild(cell);
    });

    if (!isCreative) {
      craftingList.innerHTML = "";
      RECIPES.forEach((rec) => {
        const outItem = ITEM_BY_ID[rec.out];
        const canCraft = Object.entries(rec.cost).every(([k, need]) => (inventory[k] || 0) >= need);
        const row = document.createElement("div");
        row.className = `craft-row ${canCraft ? "can-craft" : ""}`;
        const costText = Object.entries(rec.cost).map(([k, v]) => `${v}x ${ITEM_BY_ID[k].name}`).join(" + ");
        row.innerHTML = `<div class="craft-info"><strong>${rec.qty}x ${outItem.name}</strong><span class="craft-cost">${costText}</span></div>`;
        const btn = document.createElement("button");
        btn.className = "mc-btn small primary";
        btn.textContent = "Criar";
        btn.disabled = !canCraft;
        btn.addEventListener("click", () => {
          if (!canCraft) return;
          Object.entries(rec.cost).forEach(([k, need]) => consumeItem(k, need));
          addItem(rec.out, rec.qty);
          AudioFX.placeBlock();
          renderInventoryModal();
        });
        row.appendChild(btn);
        craftingList.appendChild(row);
      });
    }
  }

  creativeTabs.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      creativeTabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCreativeCat = btn.dataset.cat;
      renderInventoryModal();
    });
  });

  function openInventory() {
    document.exitPointerLock();
    renderInventoryModal();
    invModal.classList.remove("hidden");
  }

  function closeModalsAndPlay() {
    invModal.classList.add("hidden");
    chestModal.classList.add("hidden");
    renderer.domElement.requestPointerLock();
  }

  closeInvBtn.addEventListener("click", closeModalsAndPlay);
  closeChestBtn.addEventListener("click", closeModalsAndPlay);

  function openChest(chestKey) {
    openChestKey = chestKey;
    document.exitPointerLock();
    AudioFX.chest();
    const loot = chestContents.get(chestKey) || {};
    chestGrid.innerHTML = "";
    const entries = Object.entries(loot).filter(([, q]) => q > 0);
    if (entries.length === 0) {
      chestGrid.innerHTML = "<p style='grid-column:1/-1;color:#cbd5e1;'>Bau vazio.</p>";
    } else {
      entries.forEach(([id, qty]) => {
        const it = ITEM_BY_ID[id];
        const cell = document.createElement("div");
        cell.className = "item-cell";
        const c = document.createElement("canvas");
        c.width = 16; c.height = 16;
        c.getContext("2d").drawImage(getIconCanvas(id), 0, 0);
        const label = document.createElement("span");
        label.textContent = `${it.name} (${qty})`;
        cell.appendChild(c);
        cell.appendChild(label);
        cell.addEventListener("click", () => {
          addItem(id, qty);
          delete loot[id];
          openChest(chestKey);
        });
        chestGrid.appendChild(cell);
      });
    }
    chestModal.classList.remove("hidden");
  }

  takeAllChestBtn.addEventListener("click", () => {
    if (!openChestKey) return;
    const loot = chestContents.get(openChestKey) || {};
    Object.entries(loot).forEach(([id, qty]) => { if (qty > 0) addItem(id, qty); });
    chestContents.set(openChestKey, {});
    showToast("Itens do bau guardados no inventario!");
    closeModalsAndPlay();
  });

  // --- Dia / Noite + Spawn de Monstros a Noite ---
  function setNightMode(night) {
    isNight = night;
    if (isNight) {
      scene.background = new THREE.Color(0x0a1226);
      scene.fog = new THREE.Fog(0x0a1226, 22, 72);
      ambientLight.intensity = 0.28;
      sunLight.intensity = 0.22;
      timeDisplay.textContent = "Noite! Cuidado com monstros";
      // Invoca monstros espalhados a noite
      const types = ["zombie", "spider", "skeleton"];
      for (let i = 0; i < 6; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 14 + Math.random() * 14;
        const mx = Math.round(player.pos.x + Math.cos(ang) * dist);
        const mz = Math.round(player.pos.z + Math.sin(ang) * dist);
        if (Math.abs(mx) < 34 && Math.abs(mz) < 34) {
          spawnMob(types[i % 3], mx, surfaceYAt(mx, mz), mz);
        }
      }
      showToast("Anoiteceu! Zumbis, Aranhas e Esqueletos apareceram!");
    } else {
      scene.background = new THREE.Color(0x78c8ff);
      scene.fog = new THREE.Fog(0x78c8ff, 34, 92);
      ambientLight.intensity = 0.72;
      sunLight.intensity = 0.85;
      timeDisplay.textContent = "Dia";
      dayTime = 0.15;
      wasNightCycle = false;
    }
  }

  // --- Eventos do Menu ---
  modeSurvivalBtn.addEventListener("click", () => {
    gameMode = "survival";
    modeSurvivalBtn.classList.add("active");
    modeCreativeBtn.classList.remove("active");
    resetInventoryForMode();
  });
  modeCreativeBtn.addEventListener("click", () => {
    gameMode = "creative";
    modeCreativeBtn.classList.add("active");
    modeSurvivalBtn.classList.remove("active");
    resetInventoryForMode();
  });

  playSingleBtn.addEventListener("click", () => {
    playSingleBtn.blur();
    renderer.domElement.requestPointerLock();
  });
  renderer.domElement.addEventListener("click", () => {
    const modalOpen = !invModal.classList.contains("hidden") || !chestModal.classList.contains("hidden");
    if (!isPlaying && !modalOpen && menuOverlay.classList.contains("hidden")) {
      renderer.domElement.requestPointerLock();
    }
  });

  newWorldBtn.addEventListener("click", () => {
    currentSeed = Math.floor(Math.random() * 999999);
    generateWorld(currentSeed);
    resetInventoryForMode();
    renderer.domElement.requestPointerLock();
  });

  createMpBtn.addEventListener("click", () => {
    if (!socket || !socket.connected) {
      mpStatus.textContent = "Rode npm start no terminal para jogar Multiplayer!";
      return;
    }
    socket.emit("room:create", {
      playerName: playerNameInput.value.trim() || "Jogador",
      skinId: SKINS[selectedSkinIdx].id,
      mode: gameMode,
      customCode: roomCodeInput.value.trim()
    }, (res) => {
      if (!res || !res.ok) { mpStatus.textContent = (res && res.error) || "Erro ao criar sala."; return; }
      activeRoomCode = res.code;
      roomCodeInput.value = res.code;
      roomDisplay.textContent = `Sala: ${res.code}`;
      roomDisplay.classList.remove("hidden");
      mpStatus.textContent = `Sala ${res.code} criada! Endereco: ${res.hostUrl}`;
      generateWorld(res.seed, res.edits);
      resetInventoryForMode();
      renderer.domElement.requestPointerLock();
    });
  });

  joinMpBtn.addEventListener("click", () => {
    if (!socket || !socket.connected) {
      mpStatus.textContent = "Rode npm start no terminal para entrar em sala!";
      return;
    }
    const code = roomCodeInput.value.trim().toUpperCase();
    if (!code) { mpStatus.textContent = "Digite o codigo da sala."; return; }
    socket.emit("room:join", {
      code,
      playerName: playerNameInput.value.trim() || "Jogador",
      skinId: SKINS[selectedSkinIdx].id
    }, (res) => {
      if (!res || !res.ok) { mpStatus.textContent = (res && res.error) || "Sala nao encontrada."; return; }
      activeRoomCode = res.code;
      gameMode = res.mode;
      roomDisplay.textContent = `Sala: ${res.code}`;
      roomDisplay.classList.remove("hidden");
      generateWorld(res.seed, res.edits);
      Object.values(res.players || {}).forEach(addOrUpdateRemote);
      resetInventoryForMode();
      renderer.domElement.requestPointerLock();
    });
  });

  // --- Controles e Interacoes ---
  const keys = new Set();

  document.addEventListener("pointerlockchange", () => {
    isPlaying = document.pointerLockElement === renderer.domElement;
    const modalOpen = !invModal.classList.contains("hidden") || !chestModal.classList.contains("hidden");
    menuOverlay.classList.toggle("hidden", isPlaying || modalOpen);
    crosshair.classList.toggle("hidden", !isPlaying);
    topHud.classList.toggle("hidden", !isPlaying);
    bottomHud.classList.toggle("hidden", !isPlaying);
  });

  document.addEventListener("mousemove", (e) => {
    if (!isPlaying) return;
    player.yaw -= e.movementX * 0.0022;
    player.pitch = Math.max(-Math.PI / 2 + 0.05, Math.min(Math.PI / 2 - 0.05, player.pitch - e.movementY * 0.0022));
  });

  window.addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (tag === "input") return;
    if (isPlaying && [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(e.key)) {
      e.preventDefault();
    }
    const k = e.key.toLowerCase();
    keys.add(k);

    if (k >= "1" && k <= "9") {
      selectedSlot = Number(k) - 1;
      updateHotbarUI();
    }
    if (k === "e") {
      if (!invModal.classList.contains("hidden")) closeModalsAndPlay();
      else if (isPlaying) openInventory();
    }
    if (!isPlaying) return;
    if (k === "v") {
      thirdPerson = !thirdPerson;
      localPlayerMesh.visible = thirdPerson;
      showToast(thirdPerson ? "Camera 3a Pessoa" : "Camera 1a Pessoa");
    }
    if (k === "f") {
      if (gameMode === "creative") {
        player.flyMode = !player.flyMode;
        player.vel.y = 0;
        showToast(player.flyMode ? "Modo Voar Ligado" : "Modo Voar Desligado");
      } else {
        player.flyMode = false;
        showToast("Voar so esta disponivel no Modo Criativo!");
      }
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener("wheel", (e) => {
    if (!isPlaying) return;
    selectedSlot = (selectedSlot + (e.deltaY > 0 ? 1 : 8)) % 9;
    updateHotbarUI();
  });

  const raycaster = new THREE.Raycaster();
  raycaster.far = 6.2;

  function blockDropFor(blockId) {
    if (blockId === "stone") return "cobble";
    if (blockId === "coal_ore") return "coal";
    if (blockId === "iron_ore") return "iron_ingot";
    if (blockId === "gold_ore") return "gold_ingot";
    if (blockId === "diamond_ore") return "diamond";
    if (blockId === "emerald_ore") return "emerald";
    if (blockId === "fruit_leaves") return "apple";
    if (blockId === "melon_block") return "melon_slice";
    if (blockId === "carrot_crop") return "carrot";
    return blockId;
  }

  window.addEventListener("contextmenu", (e) => e.preventDefault());

  window.addEventListener("mousedown", (e) => {
    if (!isPlaying) return;
    raycaster.setFromCamera({ x: 0, y: 0 }, camera);
    const heldId = hotbar[selectedSlot];
    const heldItem = heldId ? ITEM_BY_ID[heldId] : null;

    if (e.button === 0) {
      // Verifica se acertou algum mob primeiro
      const mobHits = raycaster.intersectObjects(mobsGroup.children, true);
      if (mobHits.length > 0 && mobHits[0].distance < 4.5) {
        let obj = mobHits[0].object;
        while (obj.parent && obj.parent !== mobsGroup) obj = obj.parent;
        const idx = mobs.findIndex((m) => m.mesh === obj);
        if (idx >= 0) {
          const dmg = heldItem && heldItem.damage ? heldItem.damage : 2;
          mobs[idx].hp -= dmg;
          AudioFX.hit();
          if (mobs[idx].hp <= 0) {
            const st = MOB_STATS[mobs[idx].type];
            mobsGroup.remove(mobs[idx].mesh);
            mobs.splice(idx, 1);
            if (st && st.drop && gameMode === "survival") {
              addItem(st.drop, 1);
              showToast(`Voce derrotou ${st.name} e ganhou ${ITEM_BY_ID[st.drop].name}!`);
            }
          }
          return;
        }
      }

      // Quebrar bloco
      const hits = raycaster.intersectObjects(worldGroup.children, false);
      if (hits.length > 0) {
        const { x, y, z } = hits[0].object.userData;
        if (y > 0) {
          const oldId = worldData.get(keyOf(x, y, z));
          setBlock(x, y, z, null, true, true);
          AudioFX.breakBlock();
          if (gameMode === "survival" && oldId) {
            addItem(blockDropFor(oldId), 1);
          }
        }
      }
    } else if (e.button === 2) {
      // Comer comida se estiver segurando
      if (heldItem && heldItem.food) {
        if (consumeItem(heldId, 1)) {
          player.hunger = Math.min(20, player.hunger + heldItem.food);
          player.hp = Math.min(20, player.hp + 2);
          updateHudBars();
          AudioFX.eat();
          showToast(`Voce comeu ${heldItem.name}!`);
        }
        return;
      }

      const hits = raycaster.intersectObjects(worldGroup.children, false);
      if (hits.length === 0) return;
      const { x, y, z } = hits[0].object.userData;
      const targetId = worldData.get(keyOf(x, y, z));

      // Interagir com Bau, Cama ou Mesa de Criacao
      if (targetId === "chest") { openChest(keyOf(x, y, z)); return; }
      if (targetId === "craft_table") { openInventory(); return; }
      if (targetId === "bed") {
        player.spawn.set(x, y + 2, z);
        if (isNight) setNightMode(false);
        showToast("Ponto de renascimento salvo na cama! Amanheceu.");
        return;
      }

      const n = hits[0].face.normal;
      const nx = x + Math.round(n.x);
      const ny = y + Math.round(n.y);
      const nz = z + Math.round(n.z);

      // Ovo de invocacao
      if (heldItem && heldItem.spawnMob) {
        spawnMob(heldItem.spawnMob, nx, ny, nz);
        if (gameMode === "survival") consumeItem(heldId, 1);
        AudioFX.placeBlock();
        showToast(`${MOB_STATS[heldItem.spawnMob].name} invocado!`);
        return;
      }

      // Colocar bloco
      if (heldItem && heldItem.placeable) {
        if (consumeItem(heldId, 1)) {
          setBlock(nx, ny, nz, heldId, true, true);
          AudioFX.placeBlock();
        }
      }
    }
  });

  // --- Fisica e Loop Principal ---
  function collidesAt(px, py, pz) {
    const r = player.radius;
    for (let x = Math.floor(px - r + 0.5); x <= Math.floor(px + r + 0.5); x++) {
      for (let y = Math.floor(py - player.height + 0.5); y <= Math.floor(py + 0.15 + 0.5); y++) {
        for (let z = Math.floor(pz - r + 0.5); z <= Math.floor(pz + r + 0.5); z++) {
          if (hasBlock(x, y, z)) return true;
        }
      }
    }
    return false;
  }

  let prevTime = performance.now();
  let netTimer = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - prevTime) / 1000);
    prevTime = now;

    // Preview do personagem no menu
    if (!menuOverlay.classList.contains("hidden")) {
      const pw = skinPreviewBox.clientWidth || 260;
      const ph = skinPreviewBox.clientHeight || 260;
      if (pRenderer.domElement.width !== pw || pRenderer.domElement.height !== ph) {
        pRenderer.setSize(pw, ph);
        pCam.aspect = pw / ph;
        pCam.updateProjectionMatrix();
      }
      if (previewMesh) previewMesh.rotation.y += dt * 0.9;
      pRenderer.render(pScene, pCam);
    }

    cloudsGroup.children.forEach((c) => {
      c.position.x += dt * 0.4;
      if (c.position.x > 70) c.position.x = -70;
    });

    // Ciclo automatico de Dia e Noite (~3 minutos por ciclo completo)
    if (isPlaying) {
      dayTime = (dayTime + dt / 180) % 1;
      const sunAngle = dayTime * Math.PI * 2;
      const sunHeight = Math.sin(sunAngle); // > 0 = dia, < 0 = noite
      const dayFactor = Math.max(0, Math.min(1, (sunHeight + 0.25) / 0.5));

      const skyR = 0.04 + 0.43 * dayFactor;
      const skyG = 0.07 + 0.71 * dayFactor;
      const skyB = 0.15 + 0.85 * dayFactor;
      scene.background.setRGB(skyR, skyG, skyB);
      scene.fog.color.setRGB(skyR, skyG, skyB);
      ambientLight.intensity = 0.28 + 0.46 * dayFactor;
      sunLight.intensity = 0.2 + 0.68 * dayFactor;

      const nowNight = sunHeight < -0.05;
      isNight = nowNight;
      if (nowNight && !wasNightCycle) {
        wasNightCycle = true;
        setNightMode(true);
      } else if (!nowNight && wasNightCycle) {
        wasNightCycle = false;
        timeDisplay.textContent = "Dia";
        showToast("O sol nasceu! Bom dia no CraftVerso!");
      } else if (!nowNight) {
        timeDisplay.textContent = sunHeight < 0.22 ? "Entardecer" : "Dia";
      }
    }

    // IA dos Animais, Aldeoes, Protetor e Monstros
    for (let i = mobs.length - 1; i >= 0; i--) {
      const m = mobs[i];
      m.thinkTimer -= dt;
      if (m.attackCd > 0) m.attackCd -= dt;

      let targetPos = null;
      if (m.hostile && gameMode === "survival" && isPlaying) {
        const d = m.mesh.position.distanceTo(player.pos);
        if (d < 16) {
          targetPos = player.pos;
          if (d < 1.8 && m.attackCd <= 0) {
            m.attackCd = 1.1;
            player.hp -= 2;
            AudioFX.hit();
            updateHudBars();
            if (player.hp <= 0) {
              player.hp = 20;
              player.pos.copy(player.spawn);
              updateHudBars();
              showToast("Voce foi derrotado! Voltou para o ponto inicial.");
            }
          }
        }
      } else if (m.protector) {
        // Protetor da vila persegue e derrota monstros proximos
        const foe = mobs.find((other) => other.hostile && other.mesh.position.distanceTo(m.mesh.position) < 16);
        if (foe) {
          targetPos = foe.mesh.position;
          if (foe.mesh.position.distanceTo(m.mesh.position) < 2.2 && m.attackCd <= 0) {
            m.attackCd = 0.9;
            foe.hp -= 6;
            if (foe.hp <= 0) {
              mobsGroup.remove(foe.mesh);
              mobs.splice(mobs.indexOf(foe), 1);
            }
          }
        }
      }

      if (targetPos) {
        const dx = targetPos.x - m.mesh.position.x;
        const dz = targetPos.z - m.mesh.position.z;
        const len = Math.hypot(dx, dz) || 1;
        m.dirX = dx / len;
        m.dirZ = dz / len;
      } else if (m.thinkTimer <= 0) {
        m.thinkTimer = 2 + Math.random() * 3;
        if (Math.random() < 0.4) { m.dirX = 0; m.dirZ = 0; }
        else {
          const ang = Math.random() * Math.PI * 2;
          m.dirX = Math.cos(ang);
          m.dirZ = Math.sin(ang);
        }
      }

      if (m.dirX !== 0 || m.dirZ !== 0) {
        const nx = m.mesh.position.x + m.dirX * m.speed * dt;
        const nz = m.mesh.position.z + m.dirZ * m.speed * dt;
        if (Math.abs(nx) < 34 && Math.abs(nz) < 34) {
          m.mesh.position.x = nx;
          m.mesh.position.z = nz;
          m.mesh.position.y = surfaceYAt(Math.round(nx), Math.round(nz)) - 0.5;
          m.mesh.rotation.y = Math.atan2(-m.dirX, -m.dirZ);
        }
      }
    }

    if (isPlaying) {
      const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
      const rgt = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
      const move = new THREE.Vector3();
      if (keys.has("w")) move.add(fwd);
      if (keys.has("s")) move.sub(fwd);
      if (keys.has("d")) move.add(rgt);
      if (keys.has("a")) move.sub(rgt);
      if (move.lengthSq() > 0) move.normalize();

      if (gameMode !== "creative") player.flyMode = false;
      player.crouching = !player.flyMode && keys.has("c");

      const baseSpd = player.crouching ? 2.5 : (keys.has("shift") && !player.flyMode ? 8.2 : 5.4);
      const spd = baseSpd * (player.flyMode ? 1.5 : 1);

      const nextX = player.pos.x + move.x * spd * dt;
      const nextZ = player.pos.z + move.z * spd * dt;

      const hasFloorAt = (px, pz) => {
        const footY = Math.floor(player.pos.y - player.height - 0.1 + 0.5);
        return hasBlock(Math.floor(px + 0.5), footY, Math.floor(pz + 0.5));
      };

      if (!collidesAt(nextX, player.pos.y, player.pos.z)) {
        if (!player.crouching || !player.onGround || hasFloorAt(nextX, player.pos.z)) {
          player.pos.x = nextX;
        }
      }
      if (!collidesAt(player.pos.x, player.pos.y, nextZ)) {
        if (!player.crouching || !player.onGround || hasFloorAt(player.pos.x, nextZ)) {
          player.pos.z = nextZ;
        }
      }

      if (player.flyMode && gameMode === "creative") {
        let vy = 0;
        if (keys.has(" ")) vy += 7.5;
        if (keys.has("shift")) vy -= 7.5;
        if (!collidesAt(player.pos.x, player.pos.y + vy * dt, player.pos.z)) player.pos.y += vy * dt;
      } else {
        if (keys.has(" ") && player.onGround) {
          player.vel.y = 8.4;
          player.onGround = false;
          AudioFX.jump();
        }
        player.vel.y -= 23.0 * dt;
        const ny = player.pos.y + player.vel.y * dt;
        if (!collidesAt(player.pos.x, ny, player.pos.z)) {
          player.pos.y = ny;
          player.onGround = false;
        } else {
          if (player.vel.y < 0) player.onGround = true;
          player.vel.y = 0;
        }
      }

      if (player.pos.y < -12) { player.pos.copy(player.spawn); player.vel.set(0, 0, 0); }

      const crouchOffset = player.crouching ? 0.38 : 0;
      localPlayerMesh.position.set(player.pos.x, player.pos.y - player.height, player.pos.z);
      localPlayerMesh.scale.y = player.crouching ? 0.8 : 1.0;
      localPlayerMesh.rotation.y = player.yaw;

      if (thirdPerson) {
        const back = new THREE.Vector3(Math.sin(player.yaw) * 4.2, 1.4 - crouchOffset * 0.5, Math.cos(player.yaw) * 4.2);
        camera.position.copy(player.pos).add(back);
        camera.lookAt(player.pos.x, player.pos.y - 0.2 - crouchOffset, player.pos.z);
      } else {
        camera.up.set(0, 1, 0);
        camera.position.set(player.pos.x, player.pos.y - crouchOffset, player.pos.z);
        camera.rotation.order = "YXZ";
        camera.rotation.set(player.pitch, player.yaw, 0, "YXZ");
      }

      raycaster.setFromCamera({ x: 0, y: 0 }, camera);
      const hits = raycaster.intersectObjects(worldGroup.children, false);
      if (hits.length > 0) {
        highlightMesh.visible = true;
        highlightMesh.position.copy(hits[0].object.position);
      } else {
        highlightMesh.visible = false;
      }

      coordsDisplay.textContent = `X: ${Math.round(player.pos.x)} Y: ${Math.round(player.pos.y)} Z: ${Math.round(player.pos.z)}`;

      netTimer += dt;
      if (socket && activeRoomCode && netTimer > 0.08) {
        netTimer = 0;
        socket.emit("player:move", { x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw });
      }
    } else {
      const t = now * 0.00018;
      camera.position.set(Math.sin(t) * 26, 15, Math.cos(t) * 26);
      camera.lookAt(0, 6, -6);
      highlightMesh.visible = false;
    }

    renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  updateSkinPreview();
  generateWorld(currentSeed);
  resetInventoryForMode();
  requestAnimationFrame(animate);
})();
