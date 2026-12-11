const os = require("os");
const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = Number(process.env.PORT) || 3001;
app.use(express.static(path.join(__dirname)));

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) return net.address;
    }
  }
  return "127.0.0.1";
}

const HOST_IP = getLanIp();
const rooms = new Map();

function randomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

io.on("connection", (socket) => {
  socket.on("room:create", ({ playerName, skinId, mode, customCode } = {}, cb) => {
    const code = (customCode ? String(customCode).trim().toUpperCase().replace(/[^A-Z0-9]/g, "") : "") || randomCode();
    if (rooms.has(code)) {
      if (cb) cb({ ok: false, error: "Codigo de sala ja esta em uso." });
      return;
    }
    const seed = Math.floor(Math.random() * 999999);
    const room = {
      code,
      seed,
      mode: mode === "creative" ? "creative" : "survival",
      edits: {},
      players: {}
    };
    room.players[socket.id] = {
      id: socket.id,
      name: playerName || "Jogador",
      skinId: skinId || "alex",
      x: 0,
      y: 8,
      z: 6,
      yaw: 0
    };
    rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;
    if (cb) cb({ ok: true, code, seed, mode: room.mode, edits: room.edits, players: room.players, hostUrl: `http://${HOST_IP}:${PORT}` });
  });

  socket.on("room:join", ({ code, playerName, skinId } = {}, cb) => {
    const clean = String(code || "").trim().toUpperCase();
    const room = rooms.get(clean);
    if (!room) {
      if (cb) cb({ ok: false, error: "Sala nao encontrada." });
      return;
    }
    room.players[socket.id] = {
      id: socket.id,
      name: playerName || "Jogador",
      skinId: skinId || "alex",
      x: 0,
      y: 8,
      z: 6,
      yaw: 0
    };
    socket.join(clean);
    socket.data.roomCode = clean;
    if (cb) cb({ ok: true, code: clean, seed: room.seed, mode: room.mode, edits: room.edits, players: room.players, hostUrl: `http://${HOST_IP}:${PORT}` });
    socket.to(clean).emit("player:joined", room.players[socket.id]);
  });

  socket.on("player:move", ({ x, y, z, yaw } = {}) => {
    const code = socket.data.roomCode;
    const room = code && rooms.get(code);
    if (!room || !room.players[socket.id]) return;
    Object.assign(room.players[socket.id], { x, y, z, yaw });
    socket.to(code).emit("player:moved", room.players[socket.id]);
  });

  socket.on("world:block", ({ x, y, z, typeId } = {}) => {
    const code = socket.data.roomCode;
    const room = code && rooms.get(code);
    if (!room) return;
    room.edits[`${x},${y},${z}`] = typeId || null;
    socket.to(code).emit("world:block", { x, y, z, typeId: typeId || null });
  });

  socket.on("disconnect", () => {
    const code = socket.data.roomCode;
    const room = code && rooms.get(code);
    if (!room) return;
    delete room.players[socket.id];
    socket.to(code).emit("player:left", { id: socket.id });
    if (Object.keys(room.players).length === 0) rooms.delete(code);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`CraftVerso 3D rodando em:`);
  console.log(`  - Local: http://localhost:${PORT}`);
  console.log(`  - Rede:  http://${HOST_IP}:${PORT}`);
});
