/* Punto de entrada: monta el lienzo e inicializa los módulos en orden. */
import './styles/main.css';
import { initCanvas } from './render/canvas.js';
import { G } from './engine/state.js';
import { init as init_content_roster } from './content/roster.js';
import { init as init_engine_moves } from './engine/moves.js';
import { init as init_audio_sfx } from './audio/sfx.js';
import { init as init_audio_music } from './audio/music.js';
import { init as init_input_input } from './input/input.js';
import { init as init_render_sheets } from './render/sheets.js';
import { init as init_engine_teams } from './engine/teams.js';
import { init as init_engine_game } from './engine/game.js';
import { init as init_loop } from './loop.js';
import { init as init_ui_controls } from './ui/controls.js';
import { init as init_ui_roster_panel } from './ui/roster-panel.js';

initCanvas(document.getElementById('cv'));
init_content_roster();
init_engine_moves();
init_audio_sfx();
init_audio_music();
init_input_input();
init_render_sheets();
init_engine_teams();
init_engine_game();
init_loop();
init_ui_controls();
init_ui_roster_panel();

/* gancho para pruebas de extremo a extremo: solo con ?test en la URL */
if (new URLSearchParams(location.search).has('test')) window.__cdl = { G };
