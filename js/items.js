window.GameItems = (function () {
  const SKINS = [
    { id: "luna", name: "Luna Aventureira", shirt: "#ec4899", pants: "#3b82f6", skin: "#f2c6a5", hair: "#4a2511", female: true },
    { id: "sofia", name: "Sofia Exploradora", shirt: "#8b5cf6", pants: "#1e293b", skin: "#e0ac84", hair: "#18181b", female: true },
    { id: "clara", name: "Clara da Floresta", shirt: "#10b981", pants: "#57534e", skin: "#f5cfa8", hair: "#d97706", female: true },
    { id: "maya", name: "Maya Guerreira", shirt: "#ef4444", pants: "#27272a", skin: "#b87a52", hair: "#1f2937", female: true },
    { id: "bella", name: "Bella Estelar", shirt: "#06b6d4", pants: "#4c1d95", skin: "#f3ccb0", hair: "#facc15", female: true },
    { id: "alex", name: "Alex Aventureiro", shirt: "#3c8527", pants: "#4a3b2c", skin: "#f0c29e", hair: "#c46d2c", female: false },
    { id: "steve", name: "Steve Construtor", shirt: "#2589bd", pants: "#2b3a78", skin: "#d9a077", hair: "#3d2614", female: false },
    { id: "knight", name: "Cavaleiro de Ferro", shirt: "#9ca3af", pants: "#4b5563", skin: "#e8be9e", hair: "#1f2937", female: false },
    { id: "ninja", name: "Ninja Sombrio", shirt: "#1e1b4b", pants: "#111827", skin: "#e0b394", hair: "#0f172a", female: false },
    { id: "gold", name: "Mago Dourado", shirt: "#d97706", pants: "#4c1d95", skin: "#c98f68", hair: "#fde047", female: false }
  ];

  // Todos os itens do jogo: blocos, construcao, ferramentas, comidas, ovos
  const ITEMS = [
    // Blocos naturais e minerios
    { id: "grass", name: "Grama", cat: "blocks", placeable: true },
    { id: "dirt", name: "Terra", cat: "blocks", placeable: true },
    { id: "stone", name: "Pedra", cat: "blocks", placeable: true },
    { id: "cobble", name: "Pedregulho", cat: "blocks", placeable: true },
    { id: "wood", name: "Tronco Madeira", cat: "blocks", placeable: true },
    { id: "leaves", name: "Folhas", cat: "blocks", placeable: true },
    { id: "fruit_leaves", name: "Folhas c/ Maca", cat: "blocks", placeable: true },
    { id: "sand", name: "Areia", cat: "blocks", placeable: true },
    { id: "coal_ore", name: "Minerio Carvao", cat: "blocks", placeable: true },
    { id: "iron_ore", name: "Minerio Ferro", cat: "blocks", placeable: true },
    { id: "gold_ore", name: "Minerio Ouro", cat: "blocks", placeable: true },
    { id: "diamond_ore", name: "Minerio Diamante", cat: "blocks", placeable: true },
    { id: "emerald_ore", name: "Minerio Esmeralda", cat: "blocks", placeable: true },

    // Construcao, Portas, Janelas, Vila
    { id: "planks", name: "Tabuas", cat: "building", placeable: true },
    { id: "brick", name: "Tijolos", cat: "building", placeable: true },
    { id: "glass", name: "Vidro", cat: "building", placeable: true },
    { id: "window", name: "Janela", cat: "building", placeable: true },
    { id: "door", name: "Porta Madeira", cat: "building", placeable: true },
    { id: "bed", name: "Cama", cat: "building", placeable: true },
    { id: "chest", name: "Bau", cat: "building", placeable: true },
    { id: "craft_table", name: "Mesa Criacao", cat: "building", placeable: true },
    { id: "torch", name: "Bloco Luz", cat: "building", placeable: true },

    // Materiais & Ferramentas & Armas
    { id: "stick", name: "Graveto", cat: "tools" },
    { id: "coal", name: "Carvao", cat: "tools" },
    { id: "iron_ingot", name: "Barra Ferro", cat: "tools" },
    { id: "gold_ingot", name: "Barra Ouro", cat: "tools" },
    { id: "diamond", name: "Diamante", cat: "tools" },
    { id: "emerald", name: "Esmeralda", cat: "tools" },
    { id: "wood_pickaxe", name: "Picareta Madeira", cat: "tools", tool: "pickaxe", power: 2 },
    { id: "stone_pickaxe", name: "Picareta Pedra", cat: "tools", tool: "pickaxe", power: 3 },
    { id: "iron_pickaxe", name: "Picareta Ferro", cat: "tools", tool: "pickaxe", power: 4 },
    { id: "diamond_pickaxe", name: "Picareta Diamante", cat: "tools", tool: "pickaxe", power: 6 },
    { id: "wood_axe", name: "Machado Madeira", cat: "tools", tool: "axe", power: 2 },
    { id: "iron_axe", name: "Machado Ferro", cat: "tools", tool: "axe", power: 4 },
    { id: "wood_hoe", name: "Enxada Madeira", cat: "tools", tool: "hoe", power: 2 },
    { id: "wood_sword", name: "Espada Madeira", cat: "tools", weapon: true, damage: 4 },
    { id: "stone_sword", name: "Espada Pedra", cat: "tools", weapon: true, damage: 5 },
    { id: "iron_sword", name: "Espada Ferro", cat: "tools", weapon: true, damage: 7 },
    { id: "diamond_sword", name: "Espada Diamante", cat: "tools", weapon: true, damage: 10 },

    // Comidas & Plantas
    { id: "apple", name: "Maca", cat: "food", food: 4 },
    { id: "melon_block", name: "Melancia Chao", cat: "food", placeable: true },
    { id: "melon_slice", name: "Fatia Melancia", cat: "food", food: 3 },
    { id: "carrot_crop", name: "Cenoura Plantada", cat: "food", placeable: true },
    { id: "carrot", name: "Cenoura", cat: "food", food: 3 },
    { id: "bread", name: "Pao", cat: "food", food: 5 },
    { id: "meat", name: "Carne Assada", cat: "food", food: 7 },
    { id: "chicken_egg", name: "Ovo de Galinha", cat: "food", food: 2 },

    // Ovos de Invocacao
    { id: "egg_pig", name: "Invocar Porco", cat: "eggs", spawnMob: "pig" },
    { id: "egg_cow", name: "Invocar Vaca", cat: "eggs", spawnMob: "cow" },
    { id: "egg_horse", name: "Invocar Cavalo", cat: "eggs", spawnMob: "horse" },
    { id: "egg_rabbit", name: "Invocar Coelho", cat: "eggs", spawnMob: "rabbit" },
    { id: "egg_cat", name: "Invocar Gato", cat: "eggs", spawnMob: "cat" },
    { id: "egg_wolf", name: "Invocar Lobo", cat: "eggs", spawnMob: "wolf" },
    { id: "egg_chicken", name: "Invocar Galinha", cat: "eggs", spawnMob: "chicken" },
    { id: "egg_villager", name: "Invocar Aldeao", cat: "eggs", spawnMob: "villager" },
    { id: "egg_golem", name: "Invocar Protetor", cat: "eggs", spawnMob: "golem" },
    { id: "egg_zombie", name: "Invocar Zumbi", cat: "eggs", spawnMob: "zombie" },
    { id: "egg_spider", name: "Invocar Aranha", cat: "eggs", spawnMob: "spider" },
    { id: "egg_skeleton", name: "Invocar Esqueleto", cat: "eggs", spawnMob: "skeleton" }
  ];

  const byId = {};
  ITEMS.forEach((it) => { byId[it.id] = it; });

  const RECIPES = [
    { out: "planks", qty: 4, cost: { wood: 1 } },
    { out: "stick", qty: 4, cost: { planks: 2 } },
    { out: "craft_table", qty: 1, cost: { planks: 4 } },
    { out: "door", qty: 1, cost: { planks: 3 } },
    { out: "chest", qty: 1, cost: { planks: 6 } },
    { out: "bed", qty: 1, cost: { planks: 3, leaves: 2 } },
    { out: "glass", qty: 2, cost: { sand: 2 } },
    { out: "window", qty: 2, cost: { glass: 1, planks: 1 } },
    { out: "torch", qty: 2, cost: { stick: 1, coal: 1 } },
    { out: "wood_pickaxe", qty: 1, cost: { planks: 3, stick: 2 } },
    { out: "wood_axe", qty: 1, cost: { planks: 3, stick: 2 } },
    { out: "wood_hoe", qty: 1, cost: { planks: 2, stick: 2 } },
    { out: "wood_sword", qty: 1, cost: { planks: 2, stick: 1 } },
    { out: "stone_pickaxe", qty: 1, cost: { cobble: 3, stick: 2 } },
    { out: "stone_sword", qty: 1, cost: { cobble: 2, stick: 1 } },
    { out: "iron_pickaxe", qty: 1, cost: { iron_ingot: 3, stick: 2 } },
    { out: "iron_axe", qty: 1, cost: { iron_ingot: 3, stick: 2 } },
    { out: "iron_sword", qty: 1, cost: { iron_ingot: 2, stick: 1 } },
    { out: "diamond_pickaxe", qty: 1, cost: { diamond: 3, stick: 2 } },
    { out: "diamond_sword", qty: 1, cost: { diamond: 2, stick: 1 } },
    { out: "bread", qty: 1, cost: { carrot: 2 } }
  ];

  return { SKINS, ITEMS, byId, RECIPES };
})();
