/* Personajes con hojas de sprites. Añade un registerFighter({...}) por personaje.
   "base" es la carpeta donde están sus imágenes. */
/* Umbra (demo del motor, retirado del plantel):
registerFighter({"name": "Umbra", "tag": "Simbionte de ámbar (hoja de ejemplo)", "license": "Original del proyecto", "credit": "Generado para Vínculo Negro", "image": "umbra.png", "frame": [220, 170], "anchor": [110, 162], "scale": 1, "faces": "right", "stats": {"hp": 1050, "speed": 1, "power": 1.05, "special": "dash"}, "specialName": "Embestida de ámbar", "superName": "Marea dorada", "colors": {"glow": "#ffb12b", "accent": "#ffb12b", "body": "#2a1a12", "light": "#7a4a22", "dark": "#140b07", "darker": "#080403"}, "anims": {"idle": {"row": 0, "frames": 4, "fps": 7, "loop": true}, "walk": {"row": 1, "frames": 6, "fps": 10, "loop": true}, "crouch": {"row": 2, "frames": 2, "fps": 20}, "cblock": {"row": 3, "frames": 1}, "jump": {"row": 4, "frames": 3}, "punch": {"row": 5, "frames": 4, "hit": 2}, "kick": {"row": 6, "frames": 4, "hit": 2}, "cpunch": {"row": 7, "frames": 3, "hit": 1}, "sweep": {"row": 8, "frames": 3, "hit": 1}, "jpunch": {"row": 9, "frames": 2, "hit": 1}, "jkick": {"row": 10, "frames": 2, "hit": 1}, "block": {"row": 11, "frames": 1}, "hit": {"row": 12, "frames": 2, "fps": 12}, "knock": {"row": 13, "frames": 2, "fps": 10}, "down": {"row": 14, "frames": 1}, "getup": {"row": 15, "frames": 2, "fps": 8}, "launch": {"row": 16, "frames": 4, "hit": 2}, "special": {"row": 17, "frames": 4, "hit": 1}, "super": {"row": 18, "frames": 4, "hit": 1}, "win": {"row": 19, "frames": 4, "fps": 6, "loop": true}}, "base": "sprites/umbra/"});
*/

/* PLANTILLA para "Martial Hero 2" de LuizMelo (CC0) — https://luizmelo.itch.io/martial-hero-2
   Desactivada hasta que el pack esté en sprites/martial-hero-2/. Los nombres de archivo, número
   de fotogramas, pies y fotograma de golpe se ajustan tras revisar las imágenes reales.
registerFighter({
  "name": "Kurogane", "tag": "Guerrero poseído por el simbionte",
  "license": "CC0", "credit": "Sprites: LuizMelo (Martial Hero 2)",
  "frame": "auto", "anchor": "auto", "scale": "auto", "height": 112, "faces": "right",
  "stats": { "hp": 1000, "speed": 1.05, "power": 1, "special": "dash" },
  "specialName": "Corte del vacío", "superName": "Tormenta negra",
  "colors": { "glow": "#b67bff", "accent": "#a25bff", "tint": "#6a6088", "outline": "#2a0f4a", "alt": "#ff3b4f" },
  "anims": {
    "idle":  { "image": "Sprites/Idle.png",     "fps": 8,  "loop": true },
    "walk":  { "image": "Sprites/Run.png",      "fps": 10, "loop": true },
    "jump":  { "image": "Sprites/Jump.png",     "fps": 10 },
    "fall":  { "image": "Sprites/Fall.png",     "fps": 10, "loop": true },
    "punch": { "image": "Sprites/Attack1.png",  "fps": 14, "hit": 2 },
    "kick":  { "image": "Sprites/Attack2.png",  "fps": 14, "hit": 2 },
    "hit":   { "image": "Sprites/Take hit.png", "fps": 12 },
    "down":  { "image": "Sprites/Death.png",    "fps": 12 },
    "getup": { "image": "Sprites/Death.png",    "fps": 14, "reverse": true }
  },
  "base": "sprites/martial-hero-2/"
});
*/
