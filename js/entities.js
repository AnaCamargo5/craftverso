window.VoxelEntities = (function () {
  const THREE = window.THREE;

  function box(w, h, d, color, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color })
    );
    m.position.set(x, y, z);
    return m;
  }

  function createHumanoidMesh(skin) {
    const g = new THREE.Group();
    const legs = new THREE.Group();
    legs.add(box(0.24, 0.65, 0.24, skin.pants, -0.14, 0.32, 0));
    legs.add(box(0.24, 0.65, 0.24, skin.pants, 0.14, 0.32, 0));
    g.add(legs);

    g.add(box(0.56, 0.68, 0.28, skin.shirt, 0, 0.98, 0));
    const leftArm = box(0.2, 0.62, 0.2, skin.shirt, -0.39, 0.98, 0);
    const rightArm = box(0.2, 0.62, 0.2, skin.shirt, 0.39, 0.98, 0);
    g.add(leftArm, rightArm);

    g.add(box(0.46, 0.46, 0.46, skin.skin, 0, 1.56, 0));
    g.add(box(0.48, 0.16, 0.48, skin.hair, 0, 1.76, 0));
    if (skin.female) {
      g.add(box(0.48, 0.56, 0.12, skin.hair, 0, 1.44, 0.22));
      g.add(box(0.1, 0.42, 0.14, skin.hair, -0.23, 1.48, 0.08));
      g.add(box(0.1, 0.42, 0.14, skin.hair, 0.23, 1.48, 0.08));
    }
    g.add(box(0.08, 0.08, 0.05, "#111827", -0.11, 1.58, -0.23));
    g.add(box(0.08, 0.08, 0.05, "#111827", 0.11, 1.58, -0.23));
    g.userData = { leftArm, rightArm };
    return g;
  }

  function createMobMesh(type) {
    const g = new THREE.Group();
    if (type === "pig") {
      g.add(box(0.75, 0.52, 1.0, "#f9a8d4", 0, 0.55, 0));
      g.add(box(0.5, 0.45, 0.45, "#fbcfe8", 0, 0.72, -0.62));
      g.add(box(0.24, 0.16, 0.1, "#f472b6", 0, 0.65, -0.88));
      [-0.24, 0.24].forEach((x) => [-0.32, 0.32].forEach((z) => g.add(box(0.18, 0.3, 0.18, "#f472b6", x, 0.15, z))));
    } else if (type === "cow") {
      g.add(box(0.85, 0.7, 1.25, "#6b4423", 0, 0.75, 0));
      g.add(box(0.4, 0.35, 0.4, "#f8fafc", 0.24, 0.85, 0.1));
      g.add(box(0.55, 0.55, 0.5, "#5c3a1e", 0, 0.98, -0.78));
      [-0.28, 0.28].forEach((x) => [-0.42, 0.42].forEach((z) => g.add(box(0.2, 0.45, 0.2, "#4a2e16", x, 0.22, z))));
    } else if (type === "horse") {
      g.add(box(0.8, 0.75, 1.45, "#92400e", 0, 1.05, 0));
      g.add(box(0.42, 0.7, 0.42, "#78350f", 0, 1.58, -0.68));
      g.add(box(0.36, 0.35, 0.62, "#92400e", 0, 1.82, -0.92));
      [-0.28, 0.28].forEach((x) => [-0.52, 0.52].forEach((z) => g.add(box(0.18, 0.72, 0.18, "#5c2808", x, 0.36, z))));
    } else if (type === "rabbit") {
      g.add(box(0.38, 0.32, 0.48, "#e7e5e4", 0, 0.22, 0));
      g.add(box(0.28, 0.26, 0.28, "#f5f5f4", 0, 0.42, -0.25));
      g.add(box(0.08, 0.26, 0.08, "#d6d3d1", -0.08, 0.64, -0.22));
      g.add(box(0.08, 0.26, 0.08, "#d6d3d1", 0.08, 0.64, -0.22));
    } else if (type === "cat") {
      g.add(box(0.36, 0.32, 0.72, "#fb923c", 0, 0.34, 0));
      g.add(box(0.32, 0.28, 0.3, "#fdba74", 0, 0.46, -0.42));
      g.add(box(0.08, 0.08, 0.45, "#ea580c", 0, 0.46, 0.52));
      [-0.12, 0.12].forEach((x) => [-0.22, 0.22].forEach((z) => g.add(box(0.1, 0.2, 0.1, "#ea580c", x, 0.1, z))));
    } else if (type === "wolf") {
      g.add(box(0.5, 0.48, 0.95, "#cbd5e1", 0, 0.52, 0));
      g.add(box(0.42, 0.4, 0.42, "#e2e8f0", 0, 0.68, -0.58));
      g.add(box(0.22, 0.18, 0.25, "#94a3b8", 0, 0.6, -0.85));
      [-0.16, 0.16].forEach((x) => [-0.32, 0.32].forEach((z) => g.add(box(0.14, 0.32, 0.14, "#94a3b8", x, 0.16, z))));
    } else if (type === "chicken") {
      g.add(box(0.4, 0.36, 0.5, "#ffffff", 0, 0.36, 0));
      g.add(box(0.26, 0.28, 0.26, "#ffffff", 0, 0.62, -0.28));
      g.add(box(0.12, 0.1, 0.14, "#f59e0b", 0, 0.6, -0.44));
      g.add(box(0.1, 0.1, 0.1, "#ef4444", 0, 0.5, -0.4));
      g.add(box(0.08, 0.2, 0.08, "#f59e0b", -0.1, 0.1, 0));
      g.add(box(0.08, 0.2, 0.08, "#f59e0b", 0.1, 0.1, 0));
    } else if (type === "villager") {
      g.add(box(0.55, 0.95, 0.4, "#7c2d12", 0, 0.78, 0));
      g.add(box(0.45, 0.52, 0.45, "#e0b088", 0, 1.52, 0));
      g.add(box(0.12, 0.22, 0.16, "#c9966f", 0, 1.44, -0.28));
      g.add(box(0.2, 0.32, 0.22, "#451a03", -0.14, 0.16, 0));
      g.add(box(0.2, 0.32, 0.22, "#451a03", 0.14, 0.16, 0));
    } else if (type === "golem") {
      g.add(box(1.15, 1.15, 0.68, "#d4d4d8", 0, 1.48, 0));
      g.add(box(0.55, 0.6, 0.55, "#e4e4e7", 0, 2.35, -0.05));
      g.add(box(0.14, 0.22, 0.16, "#a1a1aa", 0, 2.26, -0.35));
      g.add(box(0.32, 1.35, 0.35, "#cbd5e1", -0.76, 1.35, 0));
      g.add(box(0.32, 1.35, 0.35, "#cbd5e1", 0.76, 1.35, 0));
      g.add(box(0.35, 0.9, 0.35, "#a1a1aa", -0.28, 0.45, 0));
      g.add(box(0.35, 0.9, 0.35, "#a1a1aa", 0.28, 0.45, 0));
    } else if (type === "zombie") {
      g.add(box(0.54, 0.68, 0.28, "#0284c7", 0, 0.98, 0));
      g.add(box(0.46, 0.46, 0.46, "#22c55e", 0, 1.56, 0));
      g.add(box(0.2, 0.2, 0.62, "#16a34a", -0.38, 1.15, -0.25));
      g.add(box(0.2, 0.2, 0.62, "#16a34a", 0.38, 1.15, -0.25));
      g.add(box(0.22, 0.65, 0.24, "#1e3a8a", -0.14, 0.32, 0));
      g.add(box(0.22, 0.65, 0.24, "#1e3a8a", 0.14, 0.32, 0));
    } else if (type === "spider") {
      g.add(box(0.85, 0.42, 1.05, "#18181b", 0, 0.38, 0));
      g.add(box(0.55, 0.36, 0.45, "#27272a", 0, 0.42, -0.68));
      g.add(box(0.12, 0.08, 0.06, "#dc2626", -0.12, 0.46, -0.91));
      g.add(box(0.12, 0.08, 0.06, "#dc2626", 0.12, 0.46, -0.91));
      [-0.55, 0.55].forEach((x) => [-0.35, -0.1, 0.15, 0.4].forEach((z) => g.add(box(0.45, 0.09, 0.09, "#09090b", x, 0.24, z))));
    } else if (type === "skeleton") {
      g.add(box(0.44, 0.68, 0.22, "#e4e4e7", 0, 0.98, 0));
      g.add(box(0.44, 0.44, 0.44, "#f4f4f5", 0, 1.56, 0));
      g.add(box(0.12, 0.62, 0.12, "#d4d4d8", -0.32, 1.02, -0.1));
      g.add(box(0.12, 0.62, 0.12, "#d4d4d8", 0.32, 1.02, -0.1));
      g.add(box(0.14, 0.65, 0.14, "#d4d4d8", -0.14, 0.32, 0));
      g.add(box(0.14, 0.65, 0.14, "#d4d4d8", 0.14, 0.32, 0));
    }
    return g;
  }

  const MOB_STATS = {
    pig: { name: "Porco", hostile: false, hp: 6, speed: 1.8, drop: "meat" },
    cow: { name: "Vaca", hostile: false, hp: 8, speed: 1.6, drop: "meat" },
    horse: { name: "Cavalo", hostile: false, hp: 12, speed: 3.0, drop: "meat" },
    rabbit: { name: "Coelho", hostile: false, hp: 3, speed: 2.8, drop: "carrot" },
    cat: { name: "Gato", hostile: false, hp: 6, speed: 2.6, drop: null },
    wolf: { name: "Lobo", hostile: false, hp: 8, speed: 2.5, drop: null },
    chicken: { name: "Galinha", hostile: false, hp: 4, speed: 2.0, drop: "chicken_egg" },
    villager: { name: "Aldeao", hostile: false, hp: 12, speed: 1.5, drop: "emerald" },
    golem: { name: "Protetor da Vila", hostile: false, protector: true, hp: 40, speed: 2.1, drop: "iron_ingot" },
    zombie: { name: "Zumbi", hostile: true, hp: 12, speed: 2.3, drop: "iron_ingot" },
    spider: { name: "Aranha", hostile: true, hp: 10, speed: 3.1, drop: "coal" },
    skeleton: { name: "Esqueleto", hostile: true, hp: 10, speed: 2.4, drop: "stick" }
  };

  return { createHumanoidMesh, createMobMesh, MOB_STATS };
})();
