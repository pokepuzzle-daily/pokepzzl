import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  ArrowRight,
  Award,
  BarChart2,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Filter,
  Flame,
  Globe,
  HelpCircle,
  Home,
  Infinity as InfinityIcon,
  Info,
  Lightbulb,
  Loader2,
  MessageCircle,
  Play,
  RotateCcw,
  ScrollText,
  Search,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

// ============================================================================
// utils/i18n.js
// ============================================================================
const LANG_STORAGE_KEY = 'puzzledex_lang_v1';

function detectInitialLang() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    // Ignorar
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
  }
  return 'es';
}

function saveLangPref(lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignorar
  }
}

const TYPE_ES_TO_EN = {
  Normal: 'Normal',
  Fuego: 'Fire',
  Agua: 'Water',
  Eléctrico: 'Electric',
  Planta: 'Grass',
  Hielo: 'Ice',
  Lucha: 'Fighting',
  Veneno: 'Poison',
  Tierra: 'Ground',
  Volador: 'Flying',
  Psíquico: 'Psychic',
  Bicho: 'Bug',
  Roca: 'Rock',
  Fantasma: 'Ghost',
  Dragón: 'Dragon',
  Siniestro: 'Dark',
  Acero: 'Steel',
  Hada: 'Fairy',
};

const EGG_ES_TO_EN = {
  Monstruo: 'Monster',
  'Agua 1': 'Water 1',
  'Agua 2': 'Water 2',
  'Agua 3': 'Water 3',
  Bicho: 'Bug',
  Volador: 'Flying',
  Campo: 'Field',
  Hada: 'Fairy',
  Planta: 'Grass',
  Humanoide: 'Human-Like',
  Mineral: 'Mineral',
  Amorfo: 'Amorphous',
  Ditto: 'Ditto',
  Dragón: 'Dragon',
  Desconocido: 'Undiscovered',
};

// Nombres en inglés de especies cuyo nombre oficial difiere del español (Paradojas, etc.)
const POKEMON_EN_NAMES = {
  984: 'Great Tusk',
  985: 'Scream Tail',
  986: 'Brute Bonnet',
  987: 'Flutter Mane',
  988: 'Slither Wing',
  989: 'Sandy Shocks',
  990: 'Iron Treads',
  991: 'Iron Bundle',
  992: 'Iron Hands',
  993: 'Iron Jugulis',
  994: 'Iron Moth',
  995: 'Iron Thorns',
  1005: 'Roaring Moon',
  1006: 'Iron Valiant',
  1009: 'Walking Wake',
  1010: 'Iron Leaves',
  1020: 'Gouging Fire',
  1021: 'Raging Bolt',
  1022: 'Iron Boulder',
  1023: 'Iron Crown',
};

function localizeType(typeEs, lang) {
  if (!typeEs) return lang === 'en' ? 'None' : 'Ninguno';
  return lang === 'en' ? TYPE_ES_TO_EN[typeEs] || typeEs : typeEs;
}

function localizeEggGroup(eggEs, lang) {
  return lang === 'en' ? EGG_ES_TO_EN[eggEs] || eggEs : eggEs;
}

function localizeRegion(regionEs, lang) {
  if (lang === 'en' && regionEs === 'Teselia') return 'Unova';
  return regionEs;
}

function localizeGenName(genObj, lang) {
  const reg = localizeRegion(genObj.region, lang);
  return `Gen ${genObj.roman} • ${reg}`;
}

function localizePokemonName(pokemon, lang) {
  if (!pokemon) return '';
  if (lang === 'en' && POKEMON_EN_NAMES[pokemon.id]) {
    return POKEMON_EN_NAMES[pokemon.id];
  }
  return pokemon.name;
}

const CATEGORY_TITLES_EN = {
  y_ash_kanto: "Ash's classic Kanto starter team",
  y_rocket: 'Classic Team Rocket anime partners',
  y_eevee_kanto: 'Eevee and its original Kanto evolutions',
  y_eevee_post: 'Eeveelutions introduced after Kanto',
  y_paradox_past: 'Past Paradox Pokémon with Protosynthesis',
  y_paradox_future: 'Future Paradox Pokémon with Quark Drive',
  y_ultra_beasts: 'Ultra Beasts from Alola with Beast Boost',
  y_tapus: 'The 4 Guardian Deities (Tapus) of Alola',
  y_ruins: 'The 4 Treasures of Ruin of Paldea',
  y_galar_fossils: 'The 4 chimeric Galar Fossils',
  y_fossils_classic: 'Classic Rock-type Fossil Pokémon',
  y_starters_fire: 'Final-stage Fire-type Starters',
  y_starters_water: 'Final-stage Water-type Starters',
  y_starters_grass: 'Final-stage Grass-type Starters',
  y_regis: 'Legendary Titans (The Regis)',
  y_kanto_legends: 'Original Kanto Legendaries & Mythicals',
  y_johto_legends: 'Iconic Johto Legendaries',
  y_hoenn_legends: 'Iconic Hoenn Legendaries',
  y_sinnoh_legends: 'Sinnoh Creation Legendaries',
  y_babies: 'Baby Pokémon (first breeding stage)',
  y_mono_electric: 'Pure Electric-type Pokémon',
  y_mono_water: 'Pure Water-type Pokémon',
  g_ash_aces: "Ash's regional ace Pokémon outside Kanto",
  g_champions: 'Signature aces of Pokémon League Champions',
  g_intimidate: 'Can have the Intimidate ability',
  g_levitate: 'Immune to Ground moves via Levitate',
  g_prankster: 'Gain status priority with Prankster',
  g_weather_setters: 'Summon weather automatically on entry',
  g_trade_evos: 'Evolve by trading',
  g_stone_evos: 'Evolve using an Evolution Stone',
  g_friendship_evos: 'Evolve via high friendship',
  g_dragon_flying: 'Share the Dragon / Flying dual typing',
  g_water_ice: 'Share the Water / Ice dual typing',
  g_steel_earth_rock: 'Combine Steel with Rock or Ground',
  g_fairy_psychic_ghost: 'Combine Fairy with Psychic or Ghost',
  g_dark_steel_ghost: 'Combine Dark with Steel or Ghost',
  g_regenerator: 'Restore HP on switch-out with Regenerator',
  g_flash_fire: 'Immune to Fire moves via Flash Fire',
  g_sturdy: 'Survive a one-hit KO with Sturdy',
  g_guts: 'Boost Attack when statused via Guts',
  g_swift_swim: 'Double Speed in rain via Swift Swim',
  g_technician: 'Power up weak moves with Technician',
  g_moxie: 'Boost Attack after a KO via Moxie',
  g_pressure: 'Drain extra PP with Pressure',
  b_pseudo_classic: 'Classic Pseudo-Legendaries (Gen I–IV • 600 BST)',
  b_pseudo_modern: 'Modern Pseudo-Legendaries (Gen V–IX • 600 BST)',
  b_mythical_100: 'Mythicals with base 100 in EVERY stat',
  b_ultra_light: 'Featherweights: weigh 1.5 kg or less',
  b_super_heavy: 'Heavyweights: weigh over 350 kg',
  b_giants_height: 'Giants: stand 3.5 meters tall or more',
  b_tiny_height: 'Tiny Pokémon: 0.4 meters tall or less',
  b_double_weak_ice: '4× weak to Ice-type moves',
  b_double_weak_fire: '4× weak to Fire-type moves',
  b_double_weak_ground: '4× weak to Ground-type moves',
  b_double_weak_fairy: '4× weak to Fairy-type moves',
  b_double_weak_fighting: '4× weak to Fighting-type moves',
  b_single_stage: 'Single-stage species (no evolution line)',
  b_egg_mineral: 'Belong to the Mineral Egg Group',
  b_egg_amorphous: 'Belong to the Amorphous Egg Group',
  b_egg_humanoid: 'Belong to the Human-Like Egg Group',
  b_form_changers: 'Change form or appearance mid-battle',
  b_signature_ability: 'Have a signature ability unique to their line',
  b_dual_starters_dark_ghost: 'Final Starters with Dark or Ghost secondary type',
  b_cross_gen_evos: 'Cross-generation evolutions added in later gens',
  b_box_legends: 'Main-series game box art mascots',
  b_immune_ground_no_fly: 'Immune to Ground without being Flying-type',
  p_speed_135: 'Speed demons with 135+ base Speed',
  p_def_150: 'Physical walls with 150+ base Defense',
  p_spa_135: 'Special nukes with 135+ base Sp. Atk',
  p_atk_140: 'Physical powerhouses with 140+ base Attack',
  p_hp_150: 'HP tanks with 150+ base HP',
  p_spd_135: 'Special walls with 135+ base Sp. Def',
  p_exact_bst_670: 'Have exactly 670 Base Stat Total',
  p_exact_bst_680: 'Legendaries with exactly 680 Base Stat Total',
  p_exact_bst_525: 'Have exactly 525 Base Stat Total',
  p_exact_bst_540: 'Have exactly 540 Base Stat Total',
  p_exact_bst_500: 'Have exactly 500 Base Stat Total',
  p_exact_bst_570: 'Have exactly 570 Base Stat Total',
  p_all_equal_stats: 'All 6 base stats are identical',
  p_slow_35: 'Slowpokes with 35 or less base Speed',
  p_exact_spe_100: 'Tied at exactly 100 base Speed',
  p_low_atk_50: 'Minimal physical power: 50 or less Attack',
  p_glass_def_50: 'Glass cannons: 50 or less physical Defense',
  p_letter_m: 'Names start with the letter "M"',
  p_letter_g: 'Names start with the letter "G"',
  p_letter_s: 'Names start with the letter "S"',
  p_letter_c: 'Names start with the letter "C"',
  p_letter_a: 'Names start with the letter "A"',
  y_mono_fire: 'Pure Fire-type Pokémon',
  y_mono_psychic: 'Pure Psychic-type Pokémon',
  y_mono_fighting: 'Pure Fighting-type Pokémon',
  y_mono_normal: 'Pure Normal-type Pokémon',
  y_mono_dragon: 'Pure Dragon-type Pokémon',
  y_mono_dark: 'Pure Dark-type Pokémon',
  y_mono_grass: 'Pure Grass-type Pokémon',
  y_paldea_legends: 'Paldea Legendaries & Mythicals (Gen IX)',
  g_has_mega: 'Have an official Mega Evolution',
  g_has_gmax: 'Have an official Gigantamax form in Galar',
  g_regional_form: 'Have a Regional Form (Alola, Galar, Hisui, or Paldea)',
  g_grass_poison: 'Share the Grass / Poison dual typing',
  g_dragon_ground_psychic: 'Combine Dragon with Ground or Psychic',
  g_ghost_poison_steel: 'Combine Ghost with Poison or Steel',
  g_infiltrator: 'Bypass barriers with the Infiltrator ability',
  g_mold_breaker: 'Ignore opposing abilities with Mold Breaker',
  b_egg_dragon: 'Belong to the Dragon Egg Group',
  b_egg_monster: 'Belong to the Monster Egg Group',
  b_egg_water1: 'Belong to the Water 1 Egg Group',
  b_egg_bug: 'Belong to the Bug Egg Group',
  b_egg_flying: 'Belong to the Flying Egg Group',
  b_egg_fairy: 'Belong to the Fairy Egg Group',
  b_double_weak_grass: '4× weak to Grass-type moves',
  b_double_weak_rock: '4× weak to Rock-type moves',
  p_exact_bst_600: 'Have exactly 600 Base Stat Total',
  p_exact_bst_580: 'Legendaries with exactly 580 Base Stat Total',
  p_exact_bst_534: 'Fire Starters with exactly 534 Base Stat Total',
  p_exact_bst_530: 'Have exactly 530 Base Stat Total',
  p_exact_hp_100: 'Tied at exactly 100 base HP',
  p_exact_atk_100: 'Tied at exactly 100 base Attack',
  p_letter_t: 'Names start with the letter "T"',
  p_letter_p: 'Names start with the letter "P"',
  p_letter_r: 'Names start with the letter "R"',
};

function localizeCategoryTitle(rule, lang) {
  if (!rule) return '';
  if (lang === 'en' && CATEGORY_TITLES_EN[rule.id]) {
    return CATEGORY_TITLES_EN[rule.id];
  }
  return rule.title;
}

// ============================================================================
// utils/badges.js
// ============================================================================
const BADGES_STORAGE_KEY = 'puzzledex_badges_v1';

const GYM_BADGES = [
  {
    id: 'boulder',
    icon: '🪨',
    color: 'from-stone-400 to-stone-600',
    nameEs: 'Medalla Roca',
    nameEn: 'Boulder Badge',
    descEs: 'Completa tu primer reto en PuzzleDex.',
    descEn: 'Complete your first challenge in PuzzleDex.',
  },
  {
    id: 'cascade',
    icon: '💧',
    color: 'from-sky-400 to-blue-600',
    nameEs: 'Medalla Cascada',
    nameEn: 'Cascade Badge',
    descEs: 'Alcanza una racha de 3 victorias seguidas.',
    descEn: 'Reach a winning streak of 3 games.',
  },
  {
    id: 'thunder',
    icon: '⚡',
    color: 'from-yellow-300 to-amber-500',
    nameEs: 'Medalla Trueno',
    nameEn: 'Thunder Badge',
    descEs: 'Completa los 7/7 retos diarios en un mismo día.',
    descEn: 'Complete all 7/7 daily challenges in a single day.',
  },
  {
    id: 'rainbow',
    icon: '🌈',
    color: 'from-emerald-400 via-yellow-300 to-rose-400',
    nameEs: 'Medalla Arcoíris',
    nameEn: 'Rainbow Badge',
    descEs: 'Resuelve Connections sin perder ninguna vida (4/4).',
    descEn: 'Solve Connections without losing a single life (4/4).',
  },
  {
    id: 'marsh',
    icon: '🔮',
    color: 'from-purple-400 to-fuchsia-600',
    nameEs: 'Medalla Pantano',
    nameEn: 'Marsh Badge',
    descEs: 'Adivina el Pokémon de Statdle en 3 intentos o menos.',
    descEn: 'Guess the Statdle Pokémon in 3 tries or fewer.',
  },
  {
    id: 'volcano',
    icon: '🌋',
    color: 'from-orange-400 to-rose-600',
    nameEs: 'Medalla Volcán',
    nameEn: 'Volcano Badge',
    descEs: 'Consigue 10/10 perfecto en Pirámide.',
    descEn: 'Score a flawless 10/10 in Stat Pyramid.',
  },
  {
    id: 'earth',
    icon: '🌿',
    color: 'from-lime-400 to-emerald-600',
    nameEs: 'Medalla Tierra',
    nameEn: 'Earth Badge',
    descEs: 'Completa las 9/9 casillas en PokéGrid 3×3.',
    descEn: 'Complete all 9/9 squares in PokéGrid 3×3.',
  },
  {
    id: 'champion',
    icon: '🏆',
    color: 'from-amber-300 via-yellow-400 to-sky-400',
    nameEs: 'Medalla Campeón',
    nameEn: 'Champion Badge',
    descEs: 'Logra 15/15 sin fallos en Higher / Lower o racha de 15+.',
    descEn: 'Go 15/15 flawless in Higher / Lower or reach a 15+ streak.',
  },
];

function loadUnlockedBadges() {
  try {
    const raw = localStorage.getItem(BADGES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUnlockedBadges(ids) {
  try {
    localStorage.setItem(BADGES_STORAGE_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    // Ignorar
  }
}

// ============================================================================
// utils/leaderboard.js
// ============================================================================
// ============================================================================
// TABLA DE CLASIFICACIÓN GLOBAL (1 punto = 1 juego diario completado • máx 7/día)
// ============================================================================
// Si conectas una base de datos gratuita de Firebase Realtime Database, pega su
// URL aquí (ej: 'https://tu-proyecto-default-rtdb.firebaseio.com') y el ranking
// se sincronizará en tiempo real entre todos los jugadores del mundo.
const LEADERBOARD_FIREBASE_URL =
  'https://puzzledex-global-default-rtdb.firebaseio.com';

const LEDGER_STORAGE_KEY = 'puzzledex_points_ledger_v1';
const PLAYER_UID_KEY = 'puzzledex_player_uid_v1';

const VALID_DAILY_GAME_IDS = new Set([
  'connections',
  'statdle',
  'pyramid',
  'grid',
  'impostor',
  'squad',
  'higherlower',
]);

// Rivales de la Liga Global de Temporada (se combinan con tus puntos reales
// cuando no hay backend externo configurado, y se reemplazan por jugadores reales
// automáticamente si configuras LEADERBOARD_FIREBASE_URL).
const SEASON_RIVALS = [
  { uid: 'r_cynthia', name: 'Cynthia_Sinnoh', totalPoints: 63, todayPoints: 7, badges: 8 },
  { uid: 'r_red', name: 'Red_Kanto', totalPoints: 56, todayPoints: 6, badges: 7 },
  { uid: 'r_leon', name: 'Leon_Galar', totalPoints: 47, todayPoints: 5, badges: 6 },
  { uid: 'r_steven', name: 'Steven_Hoenn', totalPoints: 38, todayPoints: 6, badges: 6 },
  { uid: 'r_nemona', name: 'Nemona_Paldea', totalPoints: 29, todayPoints: 4, badges: 5 },
  { uid: 'r_blue', name: 'Blue_Oak', totalPoints: 21, todayPoints: 5, badges: 4 },
  { uid: 'r_n', name: 'N_Harmonia', totalPoints: 14, todayPoints: 3, badges: 3 },
  { uid: 'r_dawn', name: 'Dawn_Twinleaf', totalPoints: 8, todayPoints: 2, badges: 2 },
  { uid: 'r_ash', name: 'Ash_PuebloPaleta', totalPoints: 4, todayPoints: 2, badges: 1 },
  { uid: 'r_joey', name: 'Joven_Chano', totalPoints: 1, todayPoints: 1, badges: 1 },
];

function getOrCreatePlayerUid() {
  try {
    let uid = localStorage.getItem(PLAYER_UID_KEY);
    if (!uid) {
      uid = `tr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(PLAYER_UID_KEY, uid);
    }
    return uid;
  } catch {
    return 'tr_local';
  }
}

function loadPointsLedger() {
  try {
    const raw = localStorage.getItem(LEDGER_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function syncLedgerWithDailyCompletion(todayKey, dailyCompletionMap) {
  const ledger = loadPointsLedger();
  const existing = new Set(Array.isArray(ledger[todayKey]) ? ledger[todayKey] : []);

  for (const [gameId, lockData] of Object.entries(dailyCompletionMap || {})) {
    if (lockData && VALID_DAILY_GAME_IDS.has(gameId)) {
      existing.add(gameId);
    }
  }

  // Máximo estricto de 7 puntos por día UTC (1 por cada juego diario)
  ledger[todayKey] = [...existing].slice(0, 7);

  try {
    localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(ledger));
  } catch {
    // Ignorar
  }
  return ledger;
}

function computePlayerPointsSummary(ledger, todayKey) {
  let totalPoints = 0;
  let daysPlayed = 0;
  for (const [, games] of Object.entries(ledger || {})) {
    if (Array.isArray(games) && games.length > 0) {
      totalPoints += Math.min(7, games.length);
      daysPlayed += 1;
    }
  }
  const todayPoints = Math.min(
    7,
    Array.isArray(ledger?.[todayKey]) ? ledger[todayKey].length : 0
  );
  return { totalPoints, todayPoints, daysPlayed };
}

export async function pushPlayerScoreOnline({
  uid,
  name,
  totalPoints,
  todayPoints,
  todayKey,
  badgesCount,
}) {
  if (!LEADERBOARD_FIREBASE_URL) return false;
  if (totalPoints <= 0 && !name) return false;
  try {
    const base = LEADERBOARD_FIREBASE_URL.replace(/\/$/, '');
    const cleanName = String(name || 'Entrenador').trim().slice(0, 24);
    await fetch(`${base}/leaderboard/${encodeURIComponent(uid)}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uid: String(uid).slice(0, 40),
        name: cleanName || 'Entrenador',
        totalPoints: Math.max(0, Math.floor(Number(totalPoints) || 0)),
        todayPoints: Math.max(0, Math.min(7, Math.floor(Number(todayPoints) || 0))),
        todayKey: String(todayKey || '').slice(0, 16),
        badges: Math.max(0, Math.min(8, Math.floor(Number(badgesCount) || 0))),
        updatedAt: Date.now(),
      }),
    });
    return true;
  } catch {
    return false;
  }
}

export async function fetchGlobalLeaderboard({
  currentUid,
  currentName,
  totalPoints,
  todayPoints,
  todayKey,
  badgesCount,
}) {
  const me = {
    uid: currentUid,
    name: currentName || 'Tú / You',
    totalPoints,
    todayPoints,
    badges: badgesCount,
    isMe: true,
  };

  if (LEADERBOARD_FIREBASE_URL) {
    try {
      const base = LEADERBOARD_FIREBASE_URL.replace(/\/$/, '');
      const res = await fetch(`${base}/leaderboard.json`);
      if (res.ok) {
        const data = await res.json();
        const rows = Object.values(data || {}).map((row) => ({
          uid: row.uid,
          name: row.name || 'Entrenador',
          totalPoints: Number(row.totalPoints) || 0,
          todayPoints:
            row.todayKey === todayKey
              ? Math.min(7, Number(row.todayPoints) || 0)
              : 0,
          badges: Number(row.badges) || 0,
          isMe: row.uid === currentUid,
        }));
        if (!rows.some((r) => r.isMe)) rows.push(me);
        return { isOnline: true, rows };
      }
    } catch {
      // Respaldo local
    }
  }

  return {
    isOnline: false,
    rows: [...SEASON_RIVALS.map((r) => ({ ...r, isMe: false })), me],
  };
}

// ============================================================================
// data/changelog.js
// ============================================================================
const APP_VERSION = 'v1.3';

const PATCH_NOTES = [
  {
    version: 'v1.3',
    date: '2026-12-03',
    badgeEs: 'ACTUAL',
    badgeEn: 'LATEST',
    titleEs: 'Ranking Global, 121 Categorías, Higher/Lower 15 Rondas e Impostor x10',
    titleEn: 'Global Leaderboard, 121 Categories, 15-Round Higher/Lower & 10-Round Impostor',
    itemsEs: [
      'Higher / Lower ahora es muerte súbita en modo Diario (pierdes al primer fallo) y sube de 10 a 15 rondas.',
      'Impostor Diario sube de 5 a 10 rondas con dificultad progresiva.',
      'Connections e Impostor ampliados a 121 categorías verificadas (más de 837,000 combinaciones de cuartetos).',
      'PokéGrid 3×3 ampliado a 55 categorías (Megaevolución, Gigamax, Forma Regional, Fósiles, Paradojas, Grupos Huevo, Altura y más stats).',
      'Nueva Tabla de Clasificación Global: 1 punto por cada minijuego diario completado (máximo 7 puntos al día).',
    ],
    itemsEn: [
      'Daily Higher / Lower is now sudden death (one mistake ends the run) and expanded from 10 to 15 rounds.',
      'Daily Impostor expanded from 5 to 10 rounds with progressive difficulty.',
      'Connections & Impostor expanded to 121 verified categories (over 837,000 category combinations).',
      'PokéGrid 3×3 expanded to 55 criteria (Mega Evolution, Gigantamax, Regional Forms, Fossils, Paradox, Egg Groups, Height, and more stats).',
      'New Global Leaderboard: earn 1 point per daily minigame completed (strict 7 points/day cap).',
    ],
  },
  {
    version: 'v1.2',
    date: '2026-12-03',
    badgeEs: 'ANTERIOR',
    badgeEn: 'PREVIOUS',
    titleEs: 'Higher / Lower, Medallas de Gimnasio y Control de Parches',
    titleEn: 'Higher / Lower, Gym Badges & Patch Notes',
    itemsEs: [
      'Nuevo 7.º minijuego: Higher / Lower (¿Quién tiene más?) en modo Diario y Racha Infinita.',
      'Sistema de 8 Medallas de Gimnasio coleccionables en tu Ficha de Entrenador.',
      'Botón flotante de Control de Parches y etiqueta de versión bajo el título.',
      'Título oficial unificado como PuzzleDex y modal de Privacidad / Aviso Legal.',
    ],
    itemsEn: [
      'New 7th minigame: Higher / Lower (Daily + Endless Streak mode).',
      '8 collectible Gym Badges in your Trainer Card with instant unlock alerts.',
      'Floating Patch Notes button and version badge under the title.',
      'Unified PuzzleDex branding plus Privacy & Legal Notice modal.',
    ],
  },
  {
    version: 'v1.1',
    date: '2026-12-02',
    badgeEs: 'GLOBAL',
    badgeEn: 'GLOBAL',
    titleEs: 'Idioma ES / EN, Horario Global UTC y Blindaje Anti-Spoiler',
    titleEn: 'Bilingual ES / EN, Global UTC Reset & Anti-Spoiler Polish',
    itemsEs: [
      'Selector de idioma Español / Inglés (ES / EN) con autodetección y categorías traducidas.',
      'Reloj diario sincronizado globalmente a las 00:00 UTC.',
      'Botones de compartir directo a WhatsApp, X (Twitter), Copiar y menú nativo del celular.',
      'Mejoras anti-spoiler en Pirámide, Connections, Impostor y Equipo de 6.',
    ],
    itemsEn: [
      'Full Spanish / English (ES / EN) switcher with auto-detection.',
      'Global daily reset synchronized to 00:00 UTC worldwide.',
      'One-tap Share bar for WhatsApp, X (Twitter), Copy, and mobile sharing.',
      'Anti-spoiler improvements across Pyramid, Connections, Impostor, and Squad of 6.',
    ],
  },
  {
    version: 'v1.0',
    date: '2026-12-01',
    badgeEs: 'LANZAMIENTO',
    badgeEn: 'LAUNCH',
    titleEs: '6 Minijuegos Diarios y Pokédex de 1,025 Especies',
    titleEn: '6 Daily Minigames & 1,025-Species Pokédex',
    itemsEs: [
      'Desbloqueados PokéGrid 3×3, Impostor y Equipo de 6 junto a Connections, Statdle y Pirámide.',
      'Pokédex Nacional con las 1,025 especies (Gen I–IX), pista de silueta en Statdle y arrastrar y soltar en Pirámide.',
    ],
    itemsEn: [
      'Unlocked PokéGrid 3×3, Impostor, and Squad of 6 alongside Connections, Statdle, and Stat Pyramid.',
      'National Pokédex with all 1,025 species (Gen I–IX), silhouette hints in Statdle, and drag-and-drop in Pyramid.',
    ],
  },
];

// ============================================================================
// data/pokemonConstants.js
// ============================================================================
const GENERATION_RANGES = [
  { gen: 1, roman: 'I', region: 'Kanto', name: 'Gen I • Kanto', start: 1, end: 151 },
  { gen: 2, roman: 'II', region: 'Johto', name: 'Gen II • Johto', start: 152, end: 251 },
  { gen: 3, roman: 'III', region: 'Hoenn', name: 'Gen III • Hoenn', start: 252, end: 386 },
  { gen: 4, roman: 'IV', region: 'Sinnoh', name: 'Gen IV • Sinnoh', start: 387, end: 493 },
  { gen: 5, roman: 'V', region: 'Teselia', name: 'Gen V • Teselia', start: 494, end: 649 },
  { gen: 6, roman: 'VI', region: 'Kalos', name: 'Gen VI • Kalos', start: 650, end: 721 },
  { gen: 7, roman: 'VII', region: 'Alola', name: 'Gen VII • Alola', start: 722, end: 809 },
  { gen: 8, roman: 'VIII', region: 'Galar/Hisui', name: 'Gen VIII • Galar/Hisui', start: 810, end: 905 },
  { gen: 9, roman: 'IX', region: 'Paldea', name: 'Gen IX • Paldea', start: 906, end: 1025 },
];

const ALL_TYPES_ES = [
  'Normal',
  'Fuego',
  'Agua',
  'Eléctrico',
  'Planta',
  'Hielo',
  'Lucha',
  'Veneno',
  'Tierra',
  'Volador',
  'Psíquico',
  'Bicho',
  'Roca',
  'Fantasma',
  'Dragón',
  'Siniestro',
  'Acero',
  'Hada',
];

const TYPE_EN_TO_ES = {
  normal: 'Normal',
  fire: 'Fuego',
  water: 'Agua',
  electric: 'Eléctrico',
  grass: 'Planta',
  ice: 'Hielo',
  fighting: 'Lucha',
  poison: 'Veneno',
  ground: 'Tierra',
  flying: 'Volador',
  psychic: 'Psíquico',
  bug: 'Bicho',
  rock: 'Roca',
  ghost: 'Fantasma',
  dragon: 'Dragón',
  dark: 'Siniestro',
  steel: 'Acero',
  fairy: 'Hada',
};

const EGG_EN_TO_ES = {
  monster: 'Monstruo',
  water1: 'Agua 1',
  bug: 'Bicho',
  flying: 'Volador',
  ground: 'Campo',
  fairy: 'Hada',
  plant: 'Planta',
  humanshape: 'Humanoide',
  water3: 'Agua 3',
  mineral: 'Mineral',
  indeterminate: 'Amorfo',
  water2: 'Agua 2',
  ditto: 'Ditto',
  dragon: 'Dragón',
  'no-eggs': 'Desconocido',
};

const TYPE_COLORS = {
  Planta: 'bg-emerald-600/30 text-emerald-300 border-emerald-500/40',
  Fuego: 'bg-orange-600/30 text-orange-300 border-orange-500/40',
  Agua: 'bg-sky-600/30 text-sky-300 border-sky-500/40',
  Eléctrico: 'bg-yellow-500/30 text-yellow-300 border-yellow-400/40',
  Normal: 'bg-slate-600/30 text-slate-300 border-slate-500/40',
  Veneno: 'bg-purple-600/30 text-purple-300 border-purple-500/40',
  Tierra: 'bg-amber-700/30 text-amber-300 border-amber-500/40',
  Volador: 'bg-indigo-600/30 text-indigo-300 border-indigo-500/40',
  Psíquico: 'bg-pink-600/30 text-pink-300 border-pink-500/40',
  Bicho: 'bg-lime-600/30 text-lime-300 border-lime-500/40',
  Roca: 'bg-stone-600/30 text-stone-300 border-stone-500/40',
  Fantasma: 'bg-violet-700/30 text-violet-300 border-violet-500/40',
  Hielo: 'bg-cyan-500/30 text-cyan-200 border-cyan-400/40',
  Dragón: 'bg-blue-700/30 text-blue-300 border-blue-500/40',
  Siniestro: 'bg-neutral-700/50 text-neutral-200 border-neutral-500/50',
  Acero: 'bg-zinc-600/30 text-zinc-300 border-zinc-400/40',
  Hada: 'bg-rose-500/30 text-rose-200 border-rose-400/40',
  Lucha: 'bg-red-700/30 text-red-300 border-red-500/40',
};

function getGenerationById(id) {
  const found = GENERATION_RANGES.find((g) => id >= g.start && id <= g.end);
  return found ? found.gen : 1;
}

function getOfficialArtworkUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

// Conjuntos canónicos verificados para validación instantánea en Grid, Equipo, Connections e Impostor
const STARTER_IDS = new Set([
  1, 2, 3, 4, 5, 6, 7, 8, 9,
  152, 153, 154, 155, 156, 157, 158, 159, 160,
  252, 253, 254, 255, 256, 257, 258, 259, 260,
  387, 388, 389, 390, 391, 392, 393, 394, 395,
  495, 496, 497, 498, 499, 500, 501, 502, 503,
  650, 651, 652, 653, 654, 655, 656, 657, 658,
  722, 723, 724, 725, 726, 727, 728, 729, 730,
  810, 811, 812, 813, 814, 815, 816, 817, 818,
  906, 907, 908, 909, 910, 911, 912, 913, 914,
]);

const PSEUDO_LEGENDARY_IDS = new Set([
  149, 248, 373, 376, 445, 635, 706, 784, 887, 998,
]);

const FOSSIL_IDS = new Set([
  138, 139, 140, 141, 142,
  345, 346, 347, 348,
  408, 409, 410, 411,
  564, 565, 566, 567,
  696, 697, 698, 699,
  880, 881, 882, 883,
]);

const BABY_IDS = new Set([
  172, 173, 174, 175, 236, 238, 239, 240, 298, 360,
  406, 433, 438, 439, 440, 446, 447, 458, 848,
]);

const ULTRA_BEAST_IDS = new Set([
  793, 794, 795, 796, 797, 798, 799, 803, 804, 805, 806,
]);

const PARADOX_IDS = new Set([
  984, 985, 986, 987, 988, 989, 990, 991, 992, 993, 994, 995,
  1005, 1006, 1009, 1010, 1020, 1021, 1022, 1023,
]);

const LEGENDARY_OR_MYTHICAL_IDS = new Set([
  144, 145, 146, 150, 151,
  243, 244, 245, 249, 250, 251,
  377, 378, 379, 380, 381, 382, 383, 384, 385, 386,
  480, 481, 482, 483, 484, 485, 486, 487, 488, 489, 490, 491, 492, 493,
  494, 638, 639, 640, 641, 642, 643, 644, 645, 646, 647, 648, 649,
  716, 717, 718, 719, 720, 721,
  772, 773, 785, 786, 787, 788, 789, 790, 791, 792, 800, 801, 802, 807, 808, 809,
  888, 889, 890, 891, 892, 893, 894, 895, 896, 897, 898, 905,
  1001, 1002, 1003, 1004, 1007, 1008, 1014, 1015, 1016, 1017, 1024, 1025,
]);

const EEVEELUTION_IDS = new Set([133, 134, 135, 136, 196, 197, 470, 471, 700]);

const MEGA_IDS = new Set([
  // Clásicas (XY / ORAS: 46 especies = 48 formas Mega)
  3, 6, 9, 15, 18, 65, 80, 94, 115, 127, 130, 142, 150, 181, 208, 212, 214,
  229, 248, 254, 257, 260, 282, 302, 303, 306, 308, 310, 319, 323, 334, 354,
  359, 362, 373, 376, 380, 381, 384, 428, 445, 448, 460, 475, 531, 719,
  // Leyendas Pokémon: Z-A base (26 especies nuevas = 26 formas Mega)
  36, 71, 121, 149, 154, 160, 227, 478, 500, 530, 545, 560, 604, 609,
  652, 655, 658, 668, 670, 687, 689, 691, 701, 718, 780, 870,
  // Leyendas Pokémon: Z-A — DLC Megadimensión (15 especies nuevas; +Raichu X/Y, Absol Z, Garchomp Z, Lucario Z, Magearna x2, Tatsugiri x3 = 22 formas -> 96 totales)
  26, 358, 398, 485, 491, 623, 678, 740, 768, 801, 807, 952, 970, 978, 998,
]);

const GMAX_IDS = new Set([
  3, 6, 9, 12, 25, 52, 68, 94, 99, 131, 133, 143, 569, 809, 812, 815, 818,
  823, 826, 834, 839, 841, 842, 844, 849, 851, 858, 861, 869, 879, 884, 892,
]);

const REGIONAL_FORM_IDS = new Set([
  19, 20, 26, 27, 28, 37, 38, 50, 51, 52, 53, 58, 59, 74, 75, 76, 77, 78,
  79, 80, 83, 88, 89, 100, 101, 103, 105, 110, 122, 128, 144, 145, 146, 157,
  194, 199, 211, 215, 222, 263, 264, 503, 549, 554, 555, 562, 570, 571, 618,
  628, 705, 706, 713, 724,
]);

const EVOLVING_SPECIAL_IDS = new Set([
  772, 773, 789, 790, 791, 792, 803, 804, 808, 809, 891, 892,
]);

const SINGLE_STAGE_IDS = new Set([
  // Gen I–IX sin línea evolutiva
  83, 115, 127, 128, 131, 132, 142,
  201, 213, 214, 222, 225, 227, 235, 241,
  302, 303, 311, 312, 313, 314, 324, 327, 335, 336, 337, 338, 351, 352, 357, 359, 369, 370,
  417, 441, 442, 455, 479, 489,
  531, 538, 539, 556, 561, 587, 594, 615, 618, 621, 626, 631, 632,
  676, 701, 702, 703, 707,
  741, 746, 764, 765, 766, 771, 774, 775, 776, 777, 778, 779, 780, 781,
  845, 870, 871, 874, 875, 876, 877, 880, 881, 882, 883,
  950, 962, 967, 968, 973, 976, 977, 978,
  // Legendarios, Singulares, Ultraentes y Paradojas que no evolucionan
  ...[...LEGENDARY_OR_MYTHICAL_IDS].filter((id) => !EVOLVING_SPECIAL_IDS.has(id)),
  ...[...ULTRA_BEAST_IDS].filter((id) => !EVOLVING_SPECIAL_IDS.has(id)),
  ...PARADOX_IDS,
]);

// ============================================================================
// data/pokemonSeed.js
// ============================================================================
// Semilla verificada de más de 190 Pokémon emblemáticos de las 9 generaciones.
// Formato: [id, nombreES, tipo1, tipo2, gen, alturaM, pesoKg, [habilidades], habOculta, [gruposHuevo], [PS, ATQ, DEF, AtE, DfE, VEL]]
const INSTANT_VERIFIED_SEED = [
  // GEN I — KANTO
  [1, 'Bulbasaur', 'Planta', 'Veneno', 1, 0.7, 6.9, ['Espesura'], 'Clorofila', ['Monstruo', 'Planta'], [45, 49, 49, 65, 65, 45]],
  [3, 'Venusaur', 'Planta', 'Veneno', 1, 2.0, 100.0, ['Espesura'], 'Clorofila', ['Monstruo', 'Planta'], [80, 82, 83, 100, 100, 80]],
  [4, 'Charmander', 'Fuego', null, 1, 0.6, 8.5, ['Mar Llamas'], 'Poder Solar', ['Monstruo', 'Dragón'], [39, 52, 43, 60, 50, 65]],
  [6, 'Charizard', 'Fuego', 'Volador', 1, 1.7, 90.5, ['Mar Llamas'], 'Poder Solar', ['Monstruo', 'Dragón'], [78, 84, 78, 109, 85, 100]],
  [7, 'Squirtle', 'Agua', null, 1, 0.5, 9.0, ['Torrente'], 'Cura Lluvia', ['Monstruo', 'Agua 1'], [44, 48, 65, 50, 64, 43]],
  [9, 'Blastoise', 'Agua', null, 1, 1.6, 85.5, ['Torrente'], 'Cura Lluvia', ['Monstruo', 'Agua 1'], [79, 83, 100, 85, 105, 78]],
  [12, 'Butterfree', 'Bicho', 'Volador', 1, 1.1, 32.0, ['Ojo Compuesto'], 'Cromolente', ['Bicho'], [60, 45, 50, 90, 80, 70]],
  [15, 'Beedrill', 'Bicho', 'Veneno', 1, 1.0, 29.5, ['Enjambre'], 'Francotirador', ['Bicho'], [65, 90, 40, 45, 80, 75]],
  [18, 'Pidgeot', 'Normal', 'Volador', 1, 1.5, 39.5, ['Vista Lince', 'Tumbos'], 'Sacapecho', ['Volador'], [83, 80, 75, 70, 70, 101]],
  [24, 'Arbok', 'Veneno', null, 1, 3.5, 65.0, ['Intimidación', 'Mudar'], 'Nerviosismo', ['Campo', 'Dragón'], [60, 95, 69, 65, 79, 80]],
  [25, 'Pikachu', 'Eléctrico', null, 1, 0.4, 6.0, ['Elec. Estática'], 'Pararrayos', ['Campo', 'Hada'], [35, 55, 40, 50, 50, 90]],
  [26, 'Raichu', 'Eléctrico', null, 1, 0.8, 30.0, ['Elec. Estática'], 'Pararrayos', ['Campo', 'Hada'], [60, 90, 55, 90, 80, 110]],
  [34, 'Nidoking', 'Veneno', 'Tierra', 1, 1.4, 62.0, ['Punto Tóxico', 'Rivalidad'], 'Potencia Bruta', ['Monstruo', 'Campo'], [81, 102, 77, 85, 75, 85]],
  [36, 'Clefable', 'Hada', null, 1, 1.3, 40.0, ['Gran Encanto', 'Muro Mágico'], 'Ignorante', ['Hada'], [95, 70, 73, 95, 90, 60]],
  [38, 'Ninetales', 'Fuego', null, 1, 1.1, 19.9, ['Absorbe Fuego'], 'Sequía', ['Campo'], [73, 76, 75, 81, 100, 100]],
  [39, 'Jigglypuff', 'Normal', 'Hada', 1, 0.5, 5.5, ['Gran Encanto', 'Tenacidad'], 'Compiescolta', ['Hada'], [115, 45, 20, 45, 25, 20]],
  [52, 'Meowth', 'Normal', null, 1, 0.4, 4.2, ['Recogida', 'Experto'], 'Nerviosismo', ['Campo'], [40, 45, 35, 40, 40, 90]],
  [54, 'Psyduck', 'Agua', null, 1, 0.8, 19.6, ['Humedad', 'Aclimatación'], 'Nado Rápido', ['Agua 1', 'Campo'], [50, 52, 48, 65, 50, 55]],
  [59, 'Arcanine', 'Fuego', null, 1, 1.9, 155.0, ['Intimidación', 'Absorbe Fuego'], 'Justiciero', ['Campo'], [90, 110, 80, 100, 80, 95]],
  [65, 'Alakazam', 'Psíquico', null, 1, 1.5, 48.0, ['Sincronía', 'Foco Interno'], 'Muro Mágico', ['Humanoide'], [55, 50, 45, 135, 95, 120]],
  [68, 'Machamp', 'Lucha', null, 1, 1.6, 130.0, ['Agallas', 'Indefenso'], 'Impasible', ['Humanoide'], [90, 130, 80, 65, 85, 55]],
  [74, 'Geodude', 'Roca', 'Tierra', 1, 0.4, 20.0, ['Cabeza Roca', 'Robustez'], 'Velo Arena', ['Mineral'], [40, 80, 100, 30, 30, 20]],
  [76, 'Golem', 'Roca', 'Tierra', 1, 1.4, 300.0, ['Cabeza Roca', 'Robustez'], 'Velo Arena', ['Mineral'], [80, 120, 130, 55, 65, 45]],
  [80, 'Slowbro', 'Agua', 'Psíquico', 1, 1.6, 78.5, ['Despiste', 'Ritmo Propio'], 'Regeneración', ['Monstruo', 'Agua 1'], [95, 75, 110, 100, 80, 30]],
  [91, 'Cloyster', 'Agua', 'Hielo', 1, 1.5, 132.5, ['Caparazón', 'Encadenado'], 'Funda', ['Agua 3'], [50, 95, 180, 85, 45, 70]],
  [92, 'Gastly', 'Fantasma', 'Veneno', 1, 1.3, 0.1, ['Levitación'], null, ['Amorfo'], [30, 35, 30, 100, 35, 80]],
  [94, 'Gengar', 'Fantasma', 'Veneno', 1, 1.5, 40.5, ['Cuerpo Maldito'], null, ['Amorfo'], [60, 65, 60, 130, 75, 110]],
  [95, 'Onix', 'Roca', 'Tierra', 1, 8.8, 210.0, ['Cabeza Roca', 'Robustez'], 'Armadura Frágil', ['Mineral'], [35, 45, 160, 30, 45, 70]],
  [101, 'Electrode', 'Eléctrico', null, 1, 1.2, 66.6, ['Insonorizar', 'Elec. Estática'], 'Resquicio', ['Mineral'], [60, 50, 70, 80, 80, 150]],
  [103, 'Exeggutor', 'Planta', 'Psíquico', 1, 2.0, 120.0, ['Clorofila'], 'Cosecha', ['Planta'], [95, 95, 85, 125, 75, 55]],
  [106, 'Hitmonlee', 'Lucha', null, 1, 1.5, 49.8, ['Flexibilidad', 'Audaz'], 'Liviano', ['Humanoide'], [50, 120, 53, 35, 110, 87]],
  [107, 'Hitmonchan', 'Lucha', null, 1, 1.4, 50.2, ['Vista Lince', 'Puño Férreo'], 'Foco Interno', ['Humanoide'], [50, 105, 79, 35, 110, 76]],
  [110, 'Weezing', 'Veneno', null, 1, 1.2, 9.5, ['Levitación', 'Gas Reactivo'], 'Hedor', ['Amorfo'], [65, 90, 120, 85, 70, 60]],
  [113, 'Chansey', 'Normal', null, 1, 1.1, 34.6, ['Cura Natural', 'Dicha'], 'Alma Cura', ['Hada'], [250, 5, 5, 35, 105, 50]],
  [120, 'Staryu', 'Agua', null, 1, 0.8, 34.5, ['Iluminación', 'Cura Natural'], 'Cálculo Final', ['Agua 3'], [30, 45, 55, 70, 55, 85]],
  [121, 'Starmie', 'Agua', 'Psíquico', 1, 1.1, 80.0, ['Iluminación', 'Cura Natural'], 'Cálculo Final', ['Agua 3'], [60, 75, 85, 100, 85, 115]],
  [123, 'Scyther', 'Bicho', 'Volador', 1, 1.5, 56.0, ['Enjambre', 'Experto'], 'Impasible', ['Bicho'], [70, 110, 80, 55, 80, 105]],
  [127, 'Pinsir', 'Bicho', null, 1, 1.5, 55.0, ['Corte Fuerte', 'Rompemoldes'], 'Autoestima', ['Bicho'], [65, 125, 100, 55, 70, 85]],
  [128, 'Tauros', 'Normal', null, 1, 1.4, 88.4, ['Intimidación', 'Irascible'], 'Potencia Bruta', ['Campo'], [75, 100, 95, 40, 70, 110]],
  [129, 'Magikarp', 'Agua', null, 1, 0.9, 10.0, ['Nado Rápido'], 'Cobardía', ['Agua 2', 'Dragón'], [20, 10, 55, 15, 20, 80]],
  [130, 'Gyarados', 'Agua', 'Volador', 1, 6.5, 235.0, ['Intimidación'], 'Autoestima', ['Agua 2', 'Dragón'], [95, 125, 79, 60, 100, 81]],
  [131, 'Lapras', 'Agua', 'Hielo', 1, 2.5, 220.0, ['Absorbe Agua', 'Caparazón'], 'Hidratación', ['Monstruo', 'Agua 1'], [130, 85, 80, 85, 95, 60]],
  [132, 'Ditto', 'Normal', null, 1, 0.3, 4.0, ['Flexibilidad'], 'Impostor', ['Ditto'], [48, 48, 48, 48, 48, 48]],
  [133, 'Eevee', 'Normal', null, 1, 0.3, 6.5, ['Fuga', 'Adaptable'], 'Anticipación', ['Campo'], [55, 55, 50, 45, 65, 55]],
  [134, 'Vaporeon', 'Agua', null, 1, 1.0, 29.0, ['Absorbe Agua'], 'Hidratación', ['Campo'], [130, 65, 60, 110, 95, 65]],
  [135, 'Jolteon', 'Eléctrico', null, 1, 0.8, 24.5, ['Absorbe Elec.'], 'Pies Rápidos', ['Campo'], [65, 65, 60, 110, 95, 130]],
  [136, 'Flareon', 'Fuego', null, 1, 0.9, 25.0, ['Absorbe Fuego'], 'Agallas', ['Campo'], [65, 130, 60, 95, 110, 65]],
  [138, 'Omanyte', 'Roca', 'Agua', 1, 0.4, 7.5, ['Nado Rápido', 'Caparazón'], 'Armadura Frágil', ['Agua 1', 'Agua 3'], [35, 40, 100, 90, 55, 35]],
  [140, 'Kabuto', 'Roca', 'Agua', 1, 0.5, 11.5, ['Nado Rápido', 'Armadura Batalla'], 'Armadura Frágil', ['Agua 1', 'Agua 3'], [30, 80, 90, 55, 45, 55]],
  [142, 'Aerodactyl', 'Roca', 'Volador', 1, 1.8, 59.0, ['Cabeza Roca', 'Presión'], 'Nerviosismo', ['Volador'], [80, 105, 65, 60, 75, 130]],
  [143, 'Snorlax', 'Normal', null, 1, 2.1, 460.0, ['Inmunidad', 'Sebo'], 'Gula', ['Monstruo'], [160, 110, 65, 65, 110, 30]],
  [144, 'Articuno', 'Hielo', 'Volador', 1, 1.7, 55.4, ['Presión'], 'Manto Níveo', ['Desconocido'], [90, 85, 100, 95, 125, 85]],
  [145, 'Zapdos', 'Eléctrico', 'Volador', 1, 1.6, 52.6, ['Presión'], 'Elec. Estática', ['Desconocido'], [90, 90, 85, 125, 90, 100]],
  [146, 'Moltres', 'Fuego', 'Volador', 1, 2.0, 60.0, ['Presión'], 'Cuerpo Llama', ['Desconocido'], [90, 100, 90, 125, 85, 90]],
  [149, 'Dragonite', 'Dragón', 'Volador', 1, 2.2, 210.0, ['Foco Interno'], 'Compensación', ['Agua 1', 'Dragón'], [91, 134, 95, 100, 100, 80]],
  [150, 'Mewtwo', 'Psíquico', null, 1, 2.0, 122.0, ['Presión'], 'Nerviosismo', ['Desconocido'], [106, 110, 90, 154, 90, 130]],
  [151, 'Mew', 'Psíquico', null, 1, 0.4, 4.0, ['Sincronía'], null, ['Desconocido'], [100, 100, 100, 100, 100, 100]],

  // GEN II — JOHTO
  [154, 'Meganium', 'Planta', null, 2, 1.8, 100.5, ['Espesura'], 'Defensa Hoja', ['Monstruo', 'Planta'], [80, 82, 100, 83, 100, 80]],
  [157, 'Typhlosion', 'Fuego', null, 2, 1.7, 79.5, ['Mar Llamas'], 'Absorbe Fuego', ['Campo'], [78, 84, 78, 109, 85, 100]],
  [160, 'Feraligatr', 'Agua', null, 2, 2.3, 88.8, ['Torrente'], 'Potencia Bruta', ['Monstruo', 'Agua 1'], [85, 105, 100, 79, 83, 78]],
  [169, 'Crobat', 'Veneno', 'Volador', 2, 1.8, 75.0, ['Foco Interno'], 'Allanamiento', ['Volador'], [85, 90, 80, 70, 80, 130]],
  [172, 'Pichu', 'Eléctrico', null, 2, 0.3, 2.0, ['Elec. Estática'], 'Pararrayos', ['Desconocido'], [20, 40, 15, 35, 35, 60]],
  [175, 'Togepi', 'Hada', null, 2, 0.3, 1.5, ['Entusiasmo', 'Dicha'], 'Afortunado', ['Desconocido'], [35, 20, 65, 40, 65, 20]],
  [181, 'Ampharos', 'Eléctrico', null, 2, 1.4, 61.5, ['Elec. Estática'], 'Más', ['Monstruo', 'Campo'], [90, 75, 85, 115, 90, 55]],
  [184, 'Azumarill', 'Agua', 'Hada', 2, 0.8, 28.5, ['Sebo', 'Potencia'], 'Herbívoro', ['Agua 1', 'Hada'], [100, 50, 80, 60, 80, 50]],
  [186, 'Politoed', 'Agua', null, 2, 1.1, 33.9, ['Absorbe Agua', 'Humedad'], 'Llovizna', ['Agua 1'], [90, 75, 75, 90, 100, 70]],
  [196, 'Espeon', 'Psíquico', null, 2, 0.9, 26.5, ['Sincronía'], 'Espejo Mágico', ['Campo'], [65, 65, 60, 130, 95, 110]],
  [197, 'Umbreon', 'Siniestro', null, 2, 1.0, 27.0, ['Sincronía'], 'Foco Interno', ['Campo'], [95, 65, 110, 60, 130, 65]],
  [198, 'Murkrow', 'Siniestro', 'Volador', 2, 0.5, 2.1, ['Insomnio', 'Afortunado'], 'Bromista', ['Volador'], [60, 85, 42, 85, 42, 91]],
  [202, 'Wobbuffet', 'Psíquico', null, 2, 1.3, 28.5, ['Sombra Trampa'], 'Telepatía', ['Amorfo'], [190, 33, 58, 33, 58, 33]],
  [208, 'Steelix', 'Acero', 'Tierra', 2, 9.2, 400.0, ['Cabeza Roca', 'Robustez'], 'Potencia Bruta', ['Mineral'], [75, 85, 200, 55, 65, 30]],
  [212, 'Scizor', 'Bicho', 'Acero', 2, 1.8, 118.0, ['Enjambre', 'Experto'], 'Metal Liviano', ['Bicho'], [70, 130, 100, 55, 80, 65]],
  [213, 'Shuckle', 'Bicho', 'Roca', 2, 0.6, 20.5, ['Robustez', 'Gula'], 'Respondón', ['Bicho'], [20, 10, 230, 10, 230, 5]],
  [214, 'Heracross', 'Bicho', 'Lucha', 2, 1.5, 54.0, ['Enjambre', 'Agallas'], 'Autoestima', ['Bicho'], [80, 125, 75, 40, 95, 85]],
  [227, 'Skarmory', 'Acero', 'Volador', 2, 1.7, 50.5, ['Vista Lince', 'Robustez'], 'Armadura Frágil', ['Volador'], [65, 80, 140, 40, 70, 70]],
  [229, 'Houndoom', 'Siniestro', 'Fuego', 2, 1.4, 35.0, ['Madrugar', 'Absorbe Fuego'], 'Nerviosismo', ['Campo'], [75, 90, 50, 110, 80, 95]],
  [230, 'Kingdra', 'Agua', 'Dragón', 2, 1.8, 152.0, ['Nado Rápido', 'Francotirador'], 'Humedad', ['Agua 1', 'Dragón'], [75, 95, 95, 95, 95, 85]],
  [242, 'Blissey', 'Normal', null, 2, 1.5, 46.8, ['Cura Natural', 'Dicha'], 'Alma Cura', ['Hada'], [255, 10, 10, 75, 135, 55]],
  [243, 'Raikou', 'Eléctrico', null, 2, 1.9, 178.0, ['Presión'], 'Foco Interno', ['Desconocido'], [90, 85, 75, 115, 100, 115]],
  [244, 'Entei', 'Fuego', null, 2, 2.1, 198.0, ['Presión'], 'Foco Interno', ['Desconocido'], [115, 115, 85, 90, 75, 100]],
  [245, 'Suicune', 'Agua', null, 2, 2.0, 187.0, ['Presión'], 'Foco Interno', ['Desconocido'], [100, 75, 115, 90, 115, 85]],
  [248, 'Tyranitar', 'Roca', 'Siniestro', 2, 2.0, 202.0, ['Chorro Arena'], 'Nerviosismo', ['Monstruo'], [100, 134, 110, 95, 100, 61]],
  [249, 'Lugia', 'Psíquico', 'Volador', 2, 5.2, 216.0, ['Presión'], 'Compensación', ['Desconocido'], [106, 90, 130, 90, 154, 110]],
  [250, 'Ho-Oh', 'Fuego', 'Volador', 2, 3.8, 199.0, ['Presión'], 'Regeneración', ['Desconocido'], [106, 130, 90, 110, 154, 90]],
  [251, 'Celebi', 'Psíquico', 'Planta', 2, 0.6, 5.0, ['Cura Natural'], null, ['Desconocido'], [100, 100, 100, 100, 100, 100]],

  // GEN III — HOENN
  [254, 'Sceptile', 'Planta', null, 3, 1.7, 52.2, ['Espesura'], 'Liviano', ['Monstruo', 'Dragón'], [70, 85, 65, 105, 85, 120]],
  [257, 'Blaziken', 'Fuego', 'Lucha', 3, 1.9, 52.0, ['Mar Llamas'], 'Impulso', ['Campo'], [80, 120, 70, 110, 70, 80]],
  [260, 'Swampert', 'Agua', 'Tierra', 3, 1.5, 81.9, ['Torrente'], 'Humedad', ['Monstruo', 'Agua 1'], [100, 110, 90, 85, 90, 60]],
  [279, 'Pelipper', 'Agua', 'Volador', 3, 1.2, 28.0, ['Vista Lince', 'Llovizna'], 'Cura Lluvia', ['Agua 1', 'Volador'], [60, 50, 100, 95, 70, 65]],
  [282, 'Gardevoir', 'Psíquico', 'Hada', 3, 1.6, 48.4, ['Sincronía', 'Rastro'], 'Telepatía', ['Humanoide', 'Amorfo'], [68, 65, 65, 125, 115, 80]],
  [286, 'Breloom', 'Planta', 'Lucha', 3, 1.2, 39.2, ['Efecto Espora', 'Antídoto'], 'Experto', ['Hada', 'Planta'], [60, 130, 80, 60, 60, 70]],
  [289, 'Slaking', 'Normal', null, 3, 2.0, 130.5, ['Ausente'], null, ['Campo'], [150, 160, 100, 95, 65, 100]],
  [291, 'Ninjask', 'Bicho', 'Volador', 3, 0.8, 12.0, ['Impulso'], 'Allanamiento', ['Bicho'], [61, 90, 45, 50, 50, 160]],
  [292, 'Shedinja', 'Bicho', 'Fantasma', 3, 0.8, 1.2, ['Superguarda'], null, ['Mineral'], [1, 90, 45, 30, 30, 40]],
  [302, 'Sableye', 'Siniestro', 'Fantasma', 3, 0.5, 11.0, ['Vista Lince', 'Rezagado'], 'Bromista', ['Humanoide'], [50, 75, 75, 65, 65, 50]],
  [306, 'Aggron', 'Acero', 'Roca', 3, 2.1, 360.0, ['Robustez', 'Cabeza Roca'], 'Metal Pesado', ['Monstruo'], [70, 110, 180, 60, 60, 50]],
  [321, 'Wailord', 'Agua', null, 3, 14.5, 398.0, ['Velo Agua', 'Despiste'], 'Presión', ['Campo', 'Agua 2'], [170, 90, 45, 90, 45, 60]],
  [324, 'Torkoal', 'Fuego', null, 3, 0.5, 80.4, ['Humo Blanco', 'Sequía'], 'Caparazón', ['Campo'], [70, 85, 140, 85, 70, 20]],
  [330, 'Flygon', 'Tierra', 'Dragón', 3, 2.0, 82.0, ['Levitación'], null, ['Bicho', 'Dragón'], [80, 100, 80, 80, 80, 100]],
  [334, 'Altaria', 'Dragón', 'Volador', 3, 1.1, 20.6, ['Cura Natural'], 'Aclimatación', ['Volador', 'Dragón'], [75, 70, 90, 70, 105, 80]],
  [350, 'Milotic', 'Agua', null, 3, 6.2, 162.0, ['Escama Especial', 'Tenacidad'], 'Gran Encanto', ['Agua 1', 'Dragón'], [95, 60, 79, 100, 125, 81]],
  [359, 'Absol', 'Siniestro', null, 3, 1.2, 47.0, ['Presión', 'Afortunado'], 'Justiciero', ['Campo'], [65, 130, 60, 75, 60, 75]],
  [373, 'Salamence', 'Dragón', 'Volador', 3, 1.5, 102.6, ['Intimidación'], 'Autoestima', ['Dragón'], [95, 135, 80, 110, 80, 100]],
  [376, 'Metagross', 'Acero', 'Psíquico', 3, 1.6, 550.0, ['Cuerpo Puro'], 'Metal Liviano', ['Mineral'], [80, 135, 130, 95, 90, 70]],
  [377, 'Regirock', 'Roca', null, 3, 1.7, 230.0, ['Cuerpo Puro'], 'Robustez', ['Desconocido'], [80, 100, 200, 50, 100, 50]],
  [378, 'Regice', 'Hielo', null, 3, 1.8, 175.0, ['Cuerpo Puro'], 'Gélido', ['Desconocido'], [80, 50, 100, 100, 200, 50]],
  [379, 'Registeel', 'Acero', null, 3, 1.9, 205.0, ['Cuerpo Puro'], 'Metal Liviano', ['Desconocido'], [80, 75, 150, 75, 150, 50]],
  [380, 'Latias', 'Dragón', 'Psíquico', 3, 1.4, 40.0, ['Levitación'], null, ['Desconocido'], [80, 80, 90, 110, 130, 110]],
  [381, 'Latios', 'Dragón', 'Psíquico', 3, 2.0, 60.0, ['Levitación'], null, ['Desconocido'], [80, 90, 80, 130, 110, 110]],
  [382, 'Kyogre', 'Agua', null, 3, 4.5, 352.0, ['Llovizna'], null, ['Desconocido'], [100, 100, 90, 150, 140, 90]],
  [383, 'Groudon', 'Tierra', null, 3, 3.5, 950.0, ['Sequía'], null, ['Desconocido'], [100, 150, 140, 100, 90, 90]],
  [384, 'Rayquaza', 'Dragón', 'Volador', 3, 7.0, 206.5, ['Bucle Aire'], null, ['Desconocido'], [105, 150, 90, 150, 90, 95]],
  [385, 'Jirachi', 'Acero', 'Psíquico', 3, 0.3, 1.1, ['Dicha'], null, ['Desconocido'], [100, 100, 100, 100, 100, 100]],

  // GEN IV — SINNOH
  [389, 'Torterra', 'Planta', 'Tierra', 4, 2.2, 310.0, ['Espesura'], 'Caparazón', ['Monstruo', 'Planta'], [95, 109, 105, 75, 85, 56]],
  [392, 'Infernape', 'Fuego', 'Lucha', 4, 1.2, 55.0, ['Mar Llamas'], 'Puño Férreo', ['Campo', 'Humanoide'], [76, 104, 71, 104, 71, 108]],
  [393, 'Piplup', 'Agua', null, 4, 0.4, 5.2, ['Torrente'], 'Competitivo', ['Agua 1', 'Campo'], [53, 51, 53, 61, 56, 40]],
  [395, 'Empoleon', 'Agua', 'Acero', 4, 1.7, 84.5, ['Torrente'], 'Tenacidad', ['Agua 1', 'Campo'], [84, 86, 88, 111, 101, 60]],
  [398, 'Staraptor', 'Normal', 'Volador', 4, 1.2, 24.9, ['Intimidación'], 'Audaz', ['Volador'], [85, 120, 70, 50, 60, 100]],
  [405, 'Luxray', 'Eléctrico', null, 4, 1.4, 42.0, ['Rivalidad', 'Intimidación'], 'Agallas', ['Campo'], [80, 120, 79, 95, 79, 70]],
  [407, 'Roserade', 'Planta', 'Veneno', 4, 0.9, 14.5, ['Cura Natural', 'Punto Tóxico'], 'Experto', ['Hada', 'Planta'], [60, 70, 65, 125, 105, 90]],
  [409, 'Rampardos', 'Roca', null, 4, 1.6, 102.5, ['Rompemoldes'], 'Potencia Bruta', ['Monstruo'], [97, 165, 60, 65, 50, 58]],
  [411, 'Bastiodon', 'Roca', 'Acero', 4, 1.3, 149.5, ['Robustez'], 'Insonorizar', ['Monstruo'], [60, 52, 168, 47, 138, 30]],
  [442, 'Spiritomb', 'Fantasma', 'Siniestro', 4, 1.0, 108.0, ['Presión'], 'Allanamiento', ['Amorfo'], [50, 92, 108, 92, 108, 35]],
  [445, 'Garchomp', 'Dragón', 'Tierra', 4, 1.9, 95.0, ['Velo Arena'], 'Piel Tosca', ['Monstruo', 'Dragón'], [108, 130, 95, 80, 85, 102]],
  [446, 'Munchlax', 'Normal', null, 4, 0.6, 105.0, ['Recogida', 'Sebo'], 'Gula', ['Desconocido'], [135, 85, 40, 40, 85, 5]],
  [447, 'Riolu', 'Lucha', null, 4, 0.7, 20.2, ['Impasible', 'Foco Interno'], 'Bromista', ['Desconocido'], [40, 70, 40, 35, 40, 60]],
  [448, 'Lucario', 'Lucha', 'Acero', 4, 1.2, 54.0, ['Impasible', 'Foco Interno'], 'Justiciero', ['Campo', 'Humanoide'], [70, 110, 70, 115, 70, 90]],
  [450, 'Hippowdon', 'Tierra', null, 4, 2.0, 300.0, ['Chorro Arena'], 'Poder Arena', ['Campo'], [108, 112, 118, 68, 72, 47]],
  [460, 'Abomasnow', 'Planta', 'Hielo', 4, 2.2, 135.5, ['Nevada'], 'Insonorizar', ['Monstruo', 'Planta'], [90, 92, 75, 92, 85, 60]],
  [461, 'Weavile', 'Siniestro', 'Hielo', 4, 1.1, 34.0, ['Presión'], 'Hurto', ['Campo'], [70, 120, 65, 45, 85, 125]],
  [466, 'Electivire', 'Eléctrico', null, 4, 1.8, 138.6, ['Electromotor'], 'Espíritu Vital', ['Humanoide'], [75, 123, 67, 95, 85, 95]],
  [468, 'Togekiss', 'Hada', 'Volador', 4, 1.5, 38.0, ['Entusiasmo', 'Dicha'], 'Afortunado', ['Volador', 'Hada'], [85, 50, 95, 120, 115, 80]],
  [470, 'Leafeon', 'Planta', null, 4, 1.0, 25.5, ['Defensa Hoja'], 'Clorofila', ['Campo'], [65, 110, 130, 60, 65, 95]],
  [471, 'Glaceon', 'Hielo', null, 4, 0.8, 25.9, ['Manto Níveo'], 'Gélido', ['Campo'], [65, 60, 110, 130, 95, 65]],
  [472, 'Gliscor', 'Tierra', 'Volador', 4, 2.0, 42.5, ['Corte Fuerte', 'Velo Arena'], 'Antídoto', ['Bicho'], [75, 95, 125, 45, 75, 95]],
  [475, 'Gallade', 'Psíquico', 'Lucha', 4, 1.6, 52.0, ['Impasible', 'Cortante'], 'Justiciero', ['Humanoide', 'Amorfo'], [68, 125, 65, 65, 115, 80]],
  [479, 'Rotom', 'Eléctrico', 'Fantasma', 4, 0.3, 0.3, ['Levitación'], null, ['Amorfo'], [50, 50, 77, 95, 77, 91]],
  [483, 'Dialga', 'Acero', 'Dragón', 4, 5.4, 683.0, ['Presión'], 'Telepatía', ['Desconocido'], [100, 120, 120, 150, 100, 90]],
  [484, 'Palkia', 'Agua', 'Dragón', 4, 4.2, 336.0, ['Presión'], 'Telepatía', ['Desconocido'], [90, 120, 100, 150, 120, 100]],
  [485, 'Heatran', 'Fuego', 'Acero', 4, 1.7, 430.0, ['Absorbe Fuego'], 'Cuerpo Llama', ['Desconocido'], [91, 90, 106, 130, 106, 77]],
  [487, 'Giratina', 'Fantasma', 'Dragón', 4, 4.5, 750.0, ['Presión'], 'Telepatía', ['Desconocido'], [150, 100, 120, 100, 120, 90]],
  [490, 'Manaphy', 'Agua', null, 4, 0.3, 1.4, ['Hidratación'], null, ['Agua 1', 'Hada'], [100, 100, 100, 100, 100, 100]],
  [491, 'Darkrai', 'Siniestro', null, 4, 1.5, 50.5, ['Mal Sueño'], null, ['Desconocido'], [70, 90, 90, 135, 90, 125]],
  [493, 'Arceus', 'Normal', null, 4, 3.2, 320.0, ['Multitipo'], null, ['Desconocido'], [120, 120, 120, 120, 120, 120]],

  // GEN V — TESELIA
  [494, 'Victini', 'Psíquico', 'Fuego', 5, 0.4, 4.0, ['Tinovictoria'], null, ['Desconocido'], [100, 100, 100, 100, 100, 100]],
  [497, 'Serperior', 'Planta', null, 5, 3.3, 63.0, ['Espesura'], 'Respondón', ['Campo', 'Planta'], [75, 75, 95, 75, 95, 113]],
  [500, 'Emboar', 'Fuego', 'Lucha', 5, 1.6, 150.0, ['Mar Llamas'], 'Audaz', ['Campo'], [110, 123, 65, 100, 65, 65]],
  [503, 'Samurott', 'Agua', null, 5, 1.5, 94.6, ['Torrente'], 'Caparazón', ['Campo'], [95, 100, 85, 108, 70, 70]],
  [530, 'Excadrill', 'Tierra', 'Acero', 5, 0.7, 40.4, ['Ímpetu Arena', 'Poder Arena'], 'Rompemoldes', ['Campo'], [110, 135, 60, 50, 65, 88]],
  [547, 'Whimsicott', 'Planta', 'Hada', 5, 0.7, 6.6, ['Bromista', 'Allanamiento'], 'Clorofila', ['Planta', 'Hada'], [60, 67, 85, 77, 75, 116]],
  [553, 'Krookodile', 'Tierra', 'Siniestro', 5, 1.5, 96.3, ['Intimidación', 'Autoestima'], 'Irascible', ['Campo'], [95, 117, 80, 65, 70, 92]],
  [571, 'Zoroark', 'Siniestro', null, 5, 1.6, 81.1, ['Ilusión'], null, ['Campo'], [60, 105, 60, 120, 60, 105]],
  [591, 'Amoonguss', 'Planta', 'Veneno', 5, 0.6, 10.5, ['Efecto Espora'], 'Regeneración', ['Planta'], [114, 85, 70, 85, 80, 30]],
  [596, 'Galvantula', 'Bicho', 'Eléctrico', 5, 0.8, 14.3, ['Ojo Compuesto', 'Nerviosismo'], 'Enjambre', ['Bicho'], [70, 77, 60, 97, 60, 108]],
  [598, 'Ferrothorn', 'Planta', 'Acero', 5, 1.0, 110.0, ['Punta Acero'], 'Anticipación', ['Planta', 'Mineral'], [74, 94, 131, 54, 116, 20]],
  [609, 'Chandelure', 'Fantasma', 'Fuego', 5, 1.0, 34.3, ['Absorbe Fuego', 'Cuerpo Llama'], 'Allanamiento', ['Amorfo'], [60, 55, 90, 145, 90, 80]],
  [610, 'Axew', 'Dragón', null, 5, 0.6, 18.0, ['Rivalidad', 'Rompemoldes'], 'Nerviosismo', ['Monstruo', 'Dragón'], [46, 87, 60, 30, 40, 57]],
  [612, 'Haxorus', 'Dragón', null, 5, 1.8, 105.5, ['Rivalidad', 'Rompemoldes'], 'Nerviosismo', ['Monstruo', 'Dragón'], [76, 147, 90, 60, 70, 97]],
  [625, 'Bisharp', 'Siniestro', 'Acero', 5, 1.6, 70.0, ['Competitivo', 'Foco Interno'], 'Presión', ['Humanoide'], [65, 125, 100, 60, 70, 70]],
  [635, 'Hydreigon', 'Siniestro', 'Dragón', 5, 1.8, 160.0, ['Levitación'], null, ['Dragón'], [92, 105, 90, 125, 90, 98]],
  [637, 'Volcarona', 'Bicho', 'Fuego', 5, 1.6, 46.0, ['Cuerpo Llama'], 'Enjambre', ['Bicho'], [85, 60, 65, 135, 105, 100]],
  [643, 'Reshiram', 'Dragón', 'Fuego', 5, 3.2, 330.0, ['Turbollama'], null, ['Desconocido'], [100, 120, 100, 150, 120, 90]],
  [644, 'Zekrom', 'Dragón', 'Eléctrico', 5, 2.9, 345.0, ['Terravoltaje'], null, ['Desconocido'], [100, 150, 120, 120, 100, 90]],
  [645, 'Landorus', 'Tierra', 'Volador', 5, 1.5, 68.0, ['Poder Arena'], 'Potencia Bruta', ['Desconocido'], [89, 125, 90, 115, 80, 101]],

  // GEN VI — KALOS
  [652, 'Chesnaught', 'Planta', 'Lucha', 6, 1.6, 90.0, ['Espesura'], 'Antibalas', ['Campo'], [88, 107, 122, 74, 75, 64]],
  [655, 'Delphox', 'Fuego', 'Psíquico', 6, 1.5, 39.0, ['Mar Llamas'], 'Prestidigitador', ['Campo'], [75, 69, 72, 114, 100, 104]],
  [658, 'Greninja', 'Agua', 'Siniestro', 6, 1.5, 40.0, ['Torrente'], 'Mutatipo', ['Agua 1'], [72, 95, 67, 103, 71, 122]],
  [663, 'Talonflame', 'Fuego', 'Volador', 6, 1.2, 24.5, ['Cuerpo Llama'], 'Alas Vendaval', ['Volador'], [78, 81, 71, 74, 69, 126]],
  [681, 'Aegislash', 'Acero', 'Fantasma', 6, 1.7, 53.0, ['Cambio Táctico'], null, ['Mineral'], [60, 50, 140, 50, 140, 60]],
  [697, 'Tyrantrum', 'Roca', 'Dragón', 6, 2.5, 270.0, ['Mandíbula Fuerte'], 'Cabeza Roca', ['Monstruo', 'Dragón'], [82, 121, 119, 69, 59, 71]],
  [699, 'Aurorus', 'Roca', 'Hielo', 6, 2.7, 225.0, ['Piel Helada'], 'Nevada', ['Monstruo'], [123, 77, 72, 99, 92, 58]],
  [700, 'Sylveon', 'Hada', null, 6, 1.0, 23.5, ['Gran Encanto'], 'Piel Feérica', ['Campo'], [95, 65, 65, 110, 130, 60]],
  [701, 'Hawlucha', 'Lucha', 'Volador', 6, 0.8, 21.5, ['Flexibilidad', 'Liviano'], 'Rompemoldes', ['Humanoide', 'Volador'], [78, 92, 75, 74, 63, 118]],
  [706, 'Goodra', 'Dragón', null, 6, 2.0, 150.5, ['Herbívoro', 'Hidratación'], 'Baba', ['Dragón'], [90, 100, 70, 110, 150, 80]],
  [707, 'Klefki', 'Acero', 'Hada', 6, 0.2, 3.0, ['Bromista'], 'Prestidigitador', ['Mineral'], [57, 80, 91, 80, 87, 75]],
  [715, 'Noivern', 'Volador', 'Dragón', 6, 1.5, 85.0, ['Cacheo', 'Allanamiento'], 'Telepatía', ['Volador', 'Dragón'], [85, 70, 80, 97, 80, 123]],
  [716, 'Xerneas', 'Hada', null, 6, 3.0, 215.0, ['Aura Feérica'], null, ['Desconocido'], [126, 131, 95, 131, 98, 99]],
  [717, 'Yveltal', 'Siniestro', 'Volador', 6, 5.8, 203.0, ['Aura Oscura'], null, ['Desconocido'], [126, 131, 95, 131, 98, 99]],

  // GEN VII — ALOLA
  [724, 'Decidueye', 'Planta', 'Fantasma', 7, 1.6, 36.6, ['Espesura'], 'Remoto', ['Volador'], [78, 107, 75, 100, 100, 70]],
  [727, 'Incineroar', 'Fuego', 'Siniestro', 7, 1.8, 83.0, ['Mar Llamas'], 'Intimidación', ['Campo'], [95, 115, 90, 80, 90, 60]],
  [730, 'Primarina', 'Agua', 'Hada', 7, 1.8, 44.0, ['Torrente'], 'Voz Fluida', ['Agua 1', 'Campo'], [80, 74, 74, 126, 116, 60]],
  [745, 'Lycanroc', 'Roca', null, 7, 0.8, 25.0, ['Vista Lince', 'Ímpetu Arena'], 'Impasible', ['Campo'], [75, 115, 65, 55, 65, 112]],
  [748, 'Toxapex', 'Veneno', 'Agua', 7, 0.7, 14.5, ['Ensañamiento', 'Flexibilidad'], 'Regeneración', ['Agua 1'], [50, 63, 152, 53, 142, 35]],
  [768, 'Golisopod', 'Bicho', 'Agua', 7, 2.0, 108.0, ['Retirada'], null, ['Bicho', 'Agua 3'], [75, 125, 140, 60, 90, 40]],
  [778, 'Mimikyu', 'Fantasma', 'Hada', 7, 0.2, 0.7, ['Disfraz'], null, ['Amorfo'], [55, 90, 80, 50, 105, 96]],
  [784, 'Kommo-o', 'Dragón', 'Lucha', 7, 1.6, 78.2, ['Antibalas', 'Insonorizar'], 'Funda', ['Dragón'], [75, 110, 125, 100, 105, 85]],
  [785, 'Tapu Koko', 'Eléctrico', 'Hada', 7, 1.8, 20.5, ['Electrogénesis'], 'Telepatía', ['Desconocido'], [70, 115, 85, 95, 75, 130]],
  [786, 'Tapu Lele', 'Psíquico', 'Hada', 7, 1.2, 18.6, ['Psicogénesis'], 'Telepatía', ['Desconocido'], [70, 85, 75, 130, 115, 95]],
  [787, 'Tapu Bulu', 'Planta', 'Hada', 7, 1.9, 45.5, ['Herbogénesis'], 'Telepatía', ['Desconocido'], [70, 130, 115, 85, 95, 75]],
  [788, 'Tapu Fini', 'Agua', 'Hada', 7, 1.3, 21.2, ['Nebulogénesis'], 'Telepatía', ['Desconocido'], [70, 75, 115, 95, 130, 85]],
  [791, 'Solgaleo', 'Psíquico', 'Acero', 7, 3.4, 230.0, ['Guardia Metálica'], null, ['Desconocido'], [137, 137, 107, 113, 89, 97]],
  [792, 'Lunala', 'Psíquico', 'Fantasma', 7, 4.0, 120.0, ['Guardia Espectro'], null, ['Desconocido'], [137, 113, 89, 137, 107, 97]],
  [793, 'Nihilego', 'Roca', 'Veneno', 7, 1.2, 55.5, ['Ultraimpulso'], null, ['Desconocido'], [109, 53, 47, 127, 131, 103]],
  [794, 'Buzzwole', 'Bicho', 'Lucha', 7, 2.4, 333.6, ['Ultraimpulso'], null, ['Desconocido'], [107, 139, 139, 53, 53, 79]],
  [795, 'Pheromosa', 'Bicho', 'Lucha', 7, 1.8, 25.0, ['Ultraimpulso'], null, ['Desconocido'], [71, 137, 37, 137, 37, 151]],
  [796, 'Xurkitree', 'Eléctrico', null, 7, 3.8, 100.0, ['Ultraimpulso'], null, ['Desconocido'], [83, 89, 71, 173, 71, 83]],
  [797, 'Celesteela', 'Acero', 'Volador', 7, 9.2, 999.9, ['Ultraimpulso'], null, ['Desconocido'], [97, 101, 103, 107, 101, 61]],
  [798, 'Kartana', 'Planta', 'Acero', 7, 0.3, 0.1, ['Ultraimpulso'], null, ['Desconocido'], [59, 181, 131, 59, 31, 109]],
  [799, 'Guzzlord', 'Siniestro', 'Dragón', 7, 5.5, 888.0, ['Ultraimpulso'], null, ['Desconocido'], [223, 101, 53, 97, 53, 43]],

  // GEN VIII — GALAR / HISUI
  [812, 'Rillaboom', 'Planta', null, 8, 2.1, 90.0, ['Espesura'], 'Herbogénesis', ['Campo', 'Planta'], [100, 125, 90, 60, 70, 85]],
  [815, 'Cinderace', 'Fuego', null, 8, 1.4, 33.0, ['Mar Llamas'], 'Líbero', ['Campo', 'Humanoide'], [80, 116, 75, 65, 75, 119]],
  [818, 'Inteleon', 'Agua', null, 8, 1.9, 45.2, ['Torrente'], 'Francotirador', ['Agua 1', 'Campo'], [70, 85, 65, 125, 65, 120]],
  [823, 'Corviknight', 'Volador', 'Acero', 8, 2.2, 75.0, ['Presión', 'Nerviosismo'], 'Coraza Reflejo', ['Volador'], [98, 87, 105, 53, 85, 67]],
  [849, 'Toxtricity', 'Eléctrico', 'Veneno', 8, 1.6, 40.0, ['Punk Rock', 'Más'], 'Experto', ['Humanoide'], [75, 98, 70, 114, 70, 75]],
  [858, 'Hatterene', 'Psíquico', 'Hada', 8, 2.1, 5.1, ['Alma Cura', 'Anticipación'], 'Espejo Mágico', ['Hada'], [57, 90, 95, 136, 103, 29]],
  [861, 'Grimmsnarl', 'Siniestro', 'Hada', 8, 1.5, 61.0, ['Bromista', 'Cacheo'], 'Hurto', ['Hada', 'Humanoide'], [95, 120, 65, 95, 75, 60]],
  [880, 'Dracozolt', 'Eléctrico', 'Dragón', 8, 1.8, 190.0, ['Absorbe Elec.', 'Entusiasmo'], 'Ímpetu Arena', ['Desconocido'], [90, 100, 90, 80, 70, 75]],
  [881, 'Arctozolt', 'Eléctrico', 'Hielo', 8, 2.3, 150.0, ['Absorbe Elec.', 'Elec. Estática'], 'Quitanieves', ['Desconocido'], [90, 100, 90, 90, 80, 55]],
  [882, 'Dracovish', 'Agua', 'Dragón', 8, 2.3, 215.0, ['Absorbe Agua', 'Mandíbula Fuerte'], 'Ímpetu Arena', ['Desconocido'], [90, 90, 100, 70, 80, 75]],
  [883, 'Arctovish', 'Agua', 'Hielo', 8, 2.0, 175.0, ['Absorbe Agua', 'Gélido'], 'Quitanieves', ['Desconocido'], [90, 90, 100, 80, 90, 55]],
  [887, 'Dragapult', 'Dragón', 'Fantasma', 8, 3.0, 50.0, ['Cuerpo Puro', 'Allanamiento'], 'Cuerpo Maldito', ['Amorfo', 'Dragón'], [88, 120, 75, 100, 75, 142]],
  [888, 'Zacian', 'Hada', null, 8, 2.8, 110.0, ['Espada Indómita'], null, ['Desconocido'], [92, 120, 115, 80, 115, 138]],
  [889, 'Zamazenta', 'Lucha', null, 8, 2.9, 210.0, ['Escudo Recio'], null, ['Desconocido'], [92, 120, 115, 80, 115, 138]],
  [890, 'Eternatus', 'Veneno', 'Dragón', 8, 20.0, 950.0, ['Presión'], null, ['Desconocido'], [140, 85, 95, 145, 95, 130]],
  [894, 'Regieleki', 'Eléctrico', null, 8, 1.2, 145.0, ['Transistor'], null, ['Desconocido'], [80, 100, 50, 100, 50, 200]],
  [895, 'Regidrago', 'Dragón', null, 8, 2.1, 200.0, ['Mandíbula Dragón'], null, ['Desconocido'], [200, 100, 50, 100, 50, 80]],
  [901, 'Ursaluna', 'Tierra', 'Normal', 8, 2.4, 290.0, ['Agallas', 'Antibalas'], 'Nerviosismo', ['Campo'], [130, 140, 105, 45, 80, 50]],

  // GEN IX — PALDEA
  [908, 'Meowscarada', 'Planta', 'Siniestro', 9, 1.5, 31.2, ['Espesura'], 'Mutatipo', ['Campo', 'Planta'], [76, 110, 70, 81, 70, 123]],
  [911, 'Skeledirge', 'Fuego', 'Fantasma', 9, 1.6, 326.5, ['Mar Llamas'], 'Ignorante', ['Campo'], [104, 75, 100, 110, 75, 66]],
  [914, 'Quaquaval', 'Agua', 'Lucha', 9, 1.8, 61.9, ['Torrente'], 'Autoestima', ['Volador', 'Agua 1'], [85, 120, 80, 85, 75, 85]],
  [934, 'Garganacl', 'Roca', null, 9, 2.3, 240.0, ['Sal Purificadora', 'Robustez'], 'Cuerpo Puro', ['Mineral'], [100, 100, 130, 45, 90, 35]],
  [936, 'Armarouge', 'Fuego', 'Psíquico', 9, 1.5, 85.0, ['Absorbe Fuego'], 'Armadura Frágil', ['Humanoide'], [85, 60, 100, 125, 80, 75]],
  [937, 'Ceruledge', 'Fuego', 'Fantasma', 9, 1.6, 62.0, ['Absorbe Fuego'], 'Armadura Frágil', ['Humanoide'], [75, 125, 80, 60, 100, 85]],
  [959, 'Tinkaton', 'Hada', 'Acero', 9, 0.7, 112.8, ['Rompemoldes', 'Ritmo Propio'], 'Hurto', ['Hada'], [85, 75, 77, 70, 105, 94]],
  [964, 'Palafin', 'Agua', null, 9, 1.3, 60.2, ['Cambio Heroico'], null, ['Campo', 'Agua 2'], [100, 70, 72, 53, 62, 100]],
  [977, 'Dondozo', 'Agua', null, 9, 12.0, 220.0, ['Ignorante', 'Despiste'], 'Velo Agua', ['Agua 2'], [150, 100, 115, 65, 65, 35]],
  [979, 'Annihilape', 'Lucha', 'Fantasma', 9, 1.2, 56.0, ['Espíritu Vital', 'Foco Interno'], 'Competitivo', ['Campo'], [110, 115, 80, 50, 90, 90]],
  [980, 'Clodsire', 'Veneno', 'Tierra', 9, 1.8, 223.0, ['Punto Tóxico', 'Absorbe Agua'], 'Ignorante', ['Agua 1', 'Campo'], [130, 75, 60, 45, 100, 20]],
  [983, 'Kingambit', 'Siniestro', 'Acero', 9, 2.0, 120.0, ['Competitivo', 'General Supremo'], 'Presión', ['Humanoide'], [100, 135, 120, 60, 85, 50]],
  [984, 'Colmilargo', 'Tierra', 'Lucha', 9, 2.2, 320.0, ['Paleosíntesis'], null, ['Desconocido'], [115, 131, 131, 53, 53, 87]],
  [985, 'Colagrito', 'Hada', 'Psíquico', 9, 1.2, 8.0, ['Paleosíntesis'], null, ['Desconocido'], [115, 65, 99, 65, 115, 111]],
  [987, 'Melenaleteo', 'Fantasma', 'Hada', 9, 1.4, 4.0, ['Paleosíntesis'], null, ['Desconocido'], [55, 55, 55, 135, 135, 135]],
  [990, 'Ferrodada', 'Tierra', 'Acero', 9, 0.9, 240.0, ['Carga Cuark'], null, ['Desconocido'], [90, 112, 120, 72, 70, 106]],
  [991, 'Ferrosaco', 'Hielo', 'Agua', 9, 0.6, 11.0, ['Carga Cuark'], null, ['Desconocido'], [56, 80, 114, 124, 60, 136]],
  [992, 'Ferropalmas', 'Lucha', 'Eléctrico', 9, 1.8, 380.7, ['Carga Cuark'], null, ['Desconocido'], [154, 140, 108, 50, 68, 50]],
  [994, 'Ferropolilla', 'Fuego', 'Veneno', 9, 1.2, 36.0, ['Carga Cuark'], null, ['Desconocido'], [80, 70, 60, 140, 110, 110]],
  [998, 'Baxcalibur', 'Dragón', 'Hielo', 9, 2.1, 210.0, ['Termoconversión'], 'Gélido', ['Dragón', 'Monstruo'], [115, 145, 92, 75, 86, 87]],
  [1000, 'Gholdengo', 'Acero', 'Fantasma', 9, 1.2, 30.0, ['Cuerpo Áureo'], null, ['Desconocido'], [87, 60, 95, 133, 91, 84]],
  [1001, 'Wo-Chien', 'Siniestro', 'Planta', 9, 1.5, 74.2, ['Tablilla Debacle'], null, ['Desconocido'], [85, 85, 100, 95, 135, 70]],
  [1002, 'Chien-Pao', 'Siniestro', 'Hielo', 9, 1.9, 152.2, ['Espada Debacle'], null, ['Desconocido'], [80, 120, 80, 90, 65, 135]],
  [1003, 'Ting-Lu', 'Siniestro', 'Tierra', 9, 2.7, 699.7, ['Caldero Debacle'], null, ['Desconocido'], [155, 110, 125, 55, 80, 45]],
  [1004, 'Chi-Yu', 'Siniestro', 'Fuego', 9, 0.4, 4.9, ['Abalorio Debacle'], null, ['Desconocido'], [55, 80, 80, 135, 120, 100]],
  [1005, 'Bramaluna', 'Dragón', 'Siniestro', 9, 2.0, 380.0, ['Paleosíntesis'], null, ['Desconocido'], [105, 139, 71, 55, 101, 119]],
  [1006, 'Ferropaladín', 'Hada', 'Lucha', 9, 1.4, 35.0, ['Carga Cuark'], null, ['Desconocido'], [74, 130, 90, 120, 60, 116]],
  [1007, 'Koraidon', 'Lucha', 'Dragón', 9, 2.5, 303.0, ['Latido Oricalco'], null, ['Desconocido'], [100, 135, 115, 85, 100, 135]],
  [1008, 'Miraidon', 'Eléctrico', 'Dragón', 9, 3.5, 240.0, ['Motor Hadrónico'], null, ['Desconocido'], [100, 85, 100, 135, 115, 135]],
  [1017, 'Ogerpon', 'Planta', null, 9, 1.2, 39.8, ['Competitivo'], null, ['Desconocido'], [80, 120, 84, 60, 96, 110]],
  [1024, 'Terapagos', 'Normal', null, 9, 0.2, 6.5, ['Teracaparazón'], null, ['Desconocido'], [90, 65, 85, 65, 85, 60]],
  [1025, 'Pecharunt', 'Veneno', 'Fantasma', 9, 0.3, 0.3, ['Títere Tóxico'], null, ['Desconocido'], [88, 88, 160, 88, 88, 88]],
];

// ============================================================================
// data/pokemonRepository.js
// ============================================================================
function hydrateSeedPokemon([
  id,
  name,
  type1,
  type2,
  gen,
  height,
  weight,
  abilities,
  hiddenAbility,
  eggGroups,
  statsArr,
]) {
  const totalStats = statsArr.reduce((a, b) => a + b, 0);
  return {
    id,
    name,
    type1,
    type2,
    types: type2 ? [type1, type2] : [type1],
    generation: gen,
    height,
    weight,
    abilities,
    hiddenAbility,
    eggGroups,
    stats: {
      hp: statsArr[0],
      atk: statsArr[1],
      def: statsArr[2],
      spa: statsArr[3],
      spd: statsArr[4],
      spe: statsArr[5],
      total: totalStats,
    },
    totalStats,
    spriteUrl: getOfficialArtworkUrl(id),
    fullyHydrated: true,
  };
}

const DEX_CACHE_KEY = 'puzzledex_1025_cache_v5';

const PokemonRepository = {
  byId: {},
  speciesIndexLoaded: false,

  init() {
    for (const row of INSTANT_VERIFIED_SEED) {
      const p = hydrateSeedPokemon(row);
      this.byId[p.id] = p;
    }
    try {
      const raw = localStorage.getItem(DEX_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        for (const [key, val] of Object.entries(parsed)) {
          const id = Number(key);
          if (!this.byId[id] || !this.byId[id].fullyHydrated) {
            this.byId[id] = val;
          }
        }
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
  },

  persist() {
    try {
      localStorage.setItem(DEX_CACHE_KEY, JSON.stringify(this.byId));
    } catch {
      // Ignorar cuota llena
    }
  },

  getAllLoaded() {
    return Object.values(this.byId).filter(
      (p) => p && p.fullyHydrated && typeof p.totalStats === 'number'
    );
  },

  searchByName(query, excludeIds = new Set(), limit = 7) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const exactStarts = [];
    const includes = [];
    const numQuery = q.replace('#', '');
    const isNum = /^\d+$/.test(numQuery);

    for (let id = 1; id <= 1025; id++) {
      if (excludeIds.has(id)) continue;
      const p = this.byId[id];
      if (!p) continue;
      const lower = p.name.toLowerCase();
      const enLower = (POKEMON_EN_NAMES[id] || '').toLowerCase();
      if (isNum && String(id) === numQuery) {
        exactStarts.unshift(p);
      } else if (lower.startsWith(q) || (enLower && enLower.startsWith(q))) {
        exactStarts.push(p);
      } else if (lower.includes(q) || (enLower && enLower.includes(q))) {
        includes.push(p);
      }
    }
    return [...exactStarts, ...includes].slice(0, limit);
  },

  async fetchPokemonById(id) {
    if (
      this.byId[id] &&
      this.byId[id].fullyHydrated &&
      typeof this.byId[id].totalStats === 'number'
    ) {
      return this.byId[id];
    }
    try {
      const [pokeRes, speciesRes] = await Promise.all([
        fetch(`https://pokeapi.co/api/v2/pokemon/${id}`),
        fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`),
      ]);
      if (!pokeRes.ok || !speciesRes.ok) throw new Error('HTTP error');
      const [pokeData, speciesData] = await Promise.all([
        pokeRes.json(),
        speciesRes.json(),
      ]);

      const esNameObj = speciesData.names?.find(
        (n) => n.language?.name === 'es'
      );
      const rawName = esNameObj ? esNameObj.name : pokeData.name;
      const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);

      const sortedTypes = [...pokeData.types].sort((a, b) => a.slot - b.slot);
      const type1 = TYPE_EN_TO_ES[sortedTypes[0]?.type?.name] || 'Normal';
      const type2 = sortedTypes[1]
        ? TYPE_EN_TO_ES[sortedTypes[1].type?.name] || null
        : null;

      const normalAbilities = [];
      let hiddenAbility = null;
      for (const abSlot of pokeData.abilities) {
        const label = abSlot.ability.name
          .replace(/-/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase());
        if (abSlot.is_hidden) hiddenAbility = label;
        else normalAbilities.push(label);
      }

      const eggGroups = (speciesData.egg_groups || []).map(
        (eg) => EGG_EN_TO_ES[eg.name] || eg.name
      );
      const statMap = {};
      for (const s of pokeData.stats) statMap[s.stat.name] = s.base_stat;

      const hp = statMap.hp || 50;
      const atk = statMap.attack || 50;
      const def = statMap.defense || 50;
      const spa = statMap['special-attack'] || 50;
      const spd = statMap['special-defense'] || 50;
      const spe = statMap.speed || 50;
      const totalStats = hp + atk + def + spa + spd + spe;

      const fullPokemon = {
        id,
        name: formattedName,
        type1,
        type2,
        types: type2 ? [type1, type2] : [type1],
        generation: getGenerationById(id),
        height: Number((pokeData.height / 10).toFixed(1)),
        weight: Number((pokeData.weight / 10).toFixed(1)),
        abilities: normalAbilities,
        hiddenAbility,
        eggGroups: eggGroups.length > 0 ? eggGroups : ['Desconocido'],
        stats: { hp, atk, def, spa, spd, spe, total: totalStats },
        totalStats,
        spriteUrl: getOfficialArtworkUrl(id),
        fullyHydrated: true,
      };

      this.byId[id] = fullPokemon;
      return fullPokemon;
    } catch {
      return this.byId[id] || null;
    }
  },

  async fetchBatch(ids) {
    const uniqueIds = [...new Set(ids)].filter((id) => id >= 1 && id <= 1025);
    const results = await Promise.all(
      uniqueIds.map((id) => this.fetchPokemonById(id))
    );
    this.persist();
    return results.filter(Boolean);
  },

  async loadSpeciesNamesIndex() {
    if (this.speciesIndexLoaded) return;
    try {
      const res = await fetch(
        'https://pokeapi.co/api/v2/pokemon-species?limit=1025'
      );
      if (!res.ok) return;
      const data = await res.json();
      data.results.forEach((item, idx) => {
        const id = idx + 1;
        if (!this.byId[id]) {
          const capName =
            item.name.charAt(0).toUpperCase() + item.name.slice(1);
          this.byId[id] = {
            id,
            name: capName,
            type1: 'Cargando...',
            type2: null,
            types: ['Cargando...'],
            generation: getGenerationById(id),
            height: 0,
            weight: 0,
            abilities: [],
            hiddenAbility: null,
            eggGroups: [],
            stats: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0, total: 0 },
            totalStats: 0,
            spriteUrl: getOfficialArtworkUrl(id),
            fullyHydrated: false,
          };
        }
      });
      this.speciesIndexLoaded = true;
    } catch {
      // Continuar con caché local
    }
  },
};

PokemonRepository.init();

// ============================================================================
// utils/dailyClock.js
// ============================================================================
const STORAGE_KEY = 'puzzledex_stats_v5';
const DAILY_CONNECTIONS_KEY = 'puzzledex_daily_conn_v5';
const DAILY_STATDLE_KEY = 'puzzledex_daily_statdle_v5';
const DAILY_PYRAMID_KEY = 'puzzledex_daily_pyramid_v5';
const DAILY_GRID_KEY = 'puzzledex_daily_grid_v5';
const DAILY_IMPOSTOR_KEY = 'puzzledex_daily_impostor_v5';
const DAILY_SQUAD_KEY = 'puzzledex_daily_squad_v5';
const DAILY_HIGHER_LOWER_KEY = 'puzzledex_daily_hl_v5';
const LOCAL_SESSION_KEY = 'puzzledex_trainer_session_v4';

const DEFAULT_PLAYER_STATS = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  bestScore: 0,
};

// Reloj Diario Global sincronizado a 00:00 UTC en todo el mundo
function getGlobalUtcTimeInfo() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const mo = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const todayKey = `${y}-${mo}-${d}`;

  const h = now.getUTCHours();
  const m = now.getUTCMinutes();
  const s = now.getUTCSeconds();

  const secondsLeft = Math.max(0, 24 * 3600 - (h * 3600 + m * 60 + s));
  const remH = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const remM = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const remS = String(secondsLeft % 60).padStart(2, '0');

  return {
    todayKey,
    countdown: `${remH}:${remM}:${remS}`,
  };
}

function useGlobalDailyClock() {
  const [info, setInfo] = useState(getGlobalUtcTimeInfo);

  useEffect(() => {
    const id = setInterval(() => {
      setInfo(getGlobalUtcTimeInfo());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return info;
}

function getDailyIndex(max, dateKey, salt = '') {
  const today = `${dateKey || getGlobalUtcTimeInfo().todayKey}${salt}`;
  let hash = 2166136261;
  for (let i = 0; i < today.length; i++) {
    hash ^= today.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % max;
}

function createSeededRandom(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleArray(array, randFn = Math.random) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(randFn() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function loadDailyLock(key, currentDayKey) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const activeDay = currentDayKey || getGlobalUtcTimeInfo().todayKey;
    return parsed?.date === activeDay ? parsed : null;
  } catch {
    return null;
  }
}

function saveDailyLock(key, data, currentDayKey) {
  try {
    const activeDay = currentDayKey || getGlobalUtcTimeInfo().todayKey;
    localStorage.setItem(key, JSON.stringify({ date: activeDay, ...data }));
  } catch {
    // Ignorar errores de almacenamiento
  }
}

function getDailyCompletionMap(todayKey) {
  return {
    connections: loadDailyLock(DAILY_CONNECTIONS_KEY, todayKey),
    statdle: loadDailyLock(DAILY_STATDLE_KEY, todayKey),
    pyramid: loadDailyLock(DAILY_PYRAMID_KEY, todayKey),
    grid: loadDailyLock(DAILY_GRID_KEY, todayKey),
    impostor: loadDailyLock(DAILY_IMPOSTOR_KEY, todayKey),
    squad: loadDailyLock(DAILY_SQUAD_KEY, todayKey),
    higherlower: loadDailyLock(DAILY_HIGHER_LOWER_KEY, todayKey),
  };
}

function getShareSiteUrl() {
  if (
    typeof window !== 'undefined' &&
    window.location?.protocol?.startsWith('http') &&
    !window.location.hostname.includes('localhost')
  ) {
    return `${window.location.origin}${window.location.pathname}`;
  }
  return 'https://pokepuzzle-daily.github.io/pokepzzl/';
}

// ============================================================================
// utils/soundFx.js
// ============================================================================
const SOUND_PREF_KEY = 'puzzledex_sound_enabled_v1';

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) audioCtx = new AudioContextClass();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function isSoundEnabled() {
  try {
    const saved = localStorage.getItem(SOUND_PREF_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_PREF_KEY, String(enabled));
  } catch {
    // Ignorar
  }
}

function playTone(freq, duration = 0.08, type = 'sine', volume = 0.06, delay = 0) {
  if (!isSoundEnabled()) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

const soundFx = {
  click() {
    playTone(540, 0.045, 'triangle', 0.04);
  },
  select() {
    playTone(680, 0.055, 'sine', 0.045);
  },
  success() {
    playTone(523.25, 0.09, 'triangle', 0.055, 0);
    playTone(659.25, 0.11, 'triangle', 0.055, 0.07);
    playTone(783.99, 0.16, 'triangle', 0.06, 0.14);
  },
  error() {
    playTone(220, 0.12, 'sawtooth', 0.045, 0);
    playTone(170, 0.16, 'sawtooth', 0.045, 0.09);
  },
  win() {
    playTone(523.25, 0.1, 'triangle', 0.06, 0);
    playTone(659.25, 0.1, 'triangle', 0.06, 0.09);
    playTone(783.99, 0.1, 'triangle', 0.06, 0.18);
    playTone(1046.5, 0.28, 'triangle', 0.07, 0.27);
  },
};

// ============================================================================
// data/connectionsData.js
// ============================================================================
const DIFFICULTY_META = {
  1: {
    level: 1,
    label: 'Amarillo • Fácil',
    labelEn: 'Yellow • Easy',
    shortLabel: 'Fácil',
    shortLabelEn: 'Easy',
    bg: 'bg-[#FACC15]',
    text: 'text-slate-950',
    emoji: '🟨',
    points: 150,
  },
  2: {
    level: 2,
    label: 'Verde • Normal',
    labelEn: 'Green • Medium',
    shortLabel: 'Normal',
    shortLabelEn: 'Medium',
    bg: 'bg-[#4ADE80]',
    text: 'text-slate-950',
    emoji: '🟩',
    points: 250,
  },
  3: {
    level: 3,
    label: 'Azul • Difícil',
    labelEn: 'Blue • Hard',
    shortLabel: 'Difícil',
    shortLabelEn: 'Hard',
    bg: 'bg-[#38BDF8]',
    text: 'text-slate-950',
    emoji: '🟦',
    points: 400,
  },
  4: {
    level: 4,
    label: 'Morado • Experto',
    labelEn: 'Purple • Expert',
    shortLabel: 'Experto',
    shortLabelEn: 'Expert',
    bg: 'bg-[#C084FC]',
    text: 'text-slate-950',
    emoji: '🟪',
    points: 600,
  },
};

// ============================================================================
// 88 CATEGORÍAS VERIFICADAS (NIVELES 1 A 4) CON POOLS AMPLIOS
// Cada categoría define un `pool` (4 a 24 Pokémon) y un `theme` para evitar
// categorías redundantes o ambiguas en el mismo tablero.
// ============================================================================
const NATIONAL_CATEGORY_RULES = [
  // -------------------- NIVEL 1 (AMARILLO • FÁCIL) --------------------
  {
    id: 'y_ash_kanto',
    difficulty: 1,
    theme: 'anime_ash',
    title: 'Los iniciales de Ash en Kanto',
    pool: [1, 4, 7, 25],
    impostorPool: [52, 54, 133, 175],
  },
  {
    id: 'y_rocket',
    difficulty: 1,
    theme: 'anime_rocket',
    title: 'Compañeros clásicos del Team Rocket en el anime',
    pool: [24, 52, 110, 202],
    impostorPool: [25, 54, 94, 133],
  },
  {
    id: 'y_eevee_kanto',
    difficulty: 1,
    theme: 'eevee',
    title: 'Eevee y sus primeras evoluciones de Kanto',
    pool: [133, 134, 135, 136],
    impostorPool: [196, 197, 470, 700],
  },
  {
    id: 'y_eevee_post',
    difficulty: 1,
    theme: 'eevee',
    title: 'Eeveeluciones introducidas después de Kanto',
    pool: [196, 197, 470, 471, 700],
    impostorPool: [133, 134, 135, 136],
  },
  {
    id: 'y_paradox_past',
    difficulty: 1,
    theme: 'paradox',
    title: 'Paradojas del Pasado con Paleosíntesis',
    pool: [984, 985, 987, 1005],
    impostorPool: [990, 991, 992, 1006],
  },
  {
    id: 'y_paradox_future',
    difficulty: 1,
    theme: 'paradox',
    title: 'Paradojas del Futuro con Carga Cuark',
    pool: [990, 991, 992, 994, 1006],
    impostorPool: [984, 985, 987, 1005],
  },
  {
    id: 'y_ultra_beasts',
    difficulty: 1,
    theme: 'ultra_beasts',
    title: 'Ultraentes de Alola con Ultraimpulso',
    pool: [793, 794, 795, 796, 797, 798, 799],
    impostorPool: [785, 786, 791, 792],
  },
  {
    id: 'y_tapus',
    difficulty: 1,
    theme: 'tapus',
    title: 'Los 4 espíritus guardianes (Tapu) de Alola',
    pool: [785, 786, 787, 788],
    impostorPool: [778, 791, 792, 793],
  },
  {
    id: 'y_ruins',
    difficulty: 1,
    theme: 'ruins',
    title: 'Las 4 Leyendas Funestas de Paldea',
    pool: [1001, 1002, 1003, 1004],
    impostorPool: [1007, 1008, 1017, 1025],
  },
  {
    id: 'y_galar_fossils',
    difficulty: 1,
    theme: 'fossils',
    title: 'Los 4 fósiles quimera de Galar',
    pool: [880, 881, 882, 883],
    impostorPool: [138, 140, 697, 699],
  },
  {
    id: 'y_fossils_classic',
    difficulty: 1,
    theme: 'fossils',
    title: 'Pokémon Fósiles prehistóricos de tipo Roca',
    pool: [138, 140, 142, 409, 411, 697, 699],
    impostorPool: [74, 95, 248, 882],
  },
  {
    id: 'y_starters_fire',
    difficulty: 1,
    theme: 'starters_type',
    title: 'Evoluciones finales de iniciales tipo Fuego',
    pool: [6, 157, 257, 392, 500, 655, 727, 815, 911],
    impostorPool: [59, 229, 637, 937],
  },
  {
    id: 'y_starters_water',
    difficulty: 1,
    theme: 'starters_type',
    title: 'Evoluciones finales de iniciales tipo Agua',
    pool: [9, 160, 260, 395, 503, 658, 730, 818, 914],
    impostorPool: [130, 131, 350, 964],
  },
  {
    id: 'y_starters_grass',
    difficulty: 1,
    theme: 'starters_type',
    title: 'Evoluciones finales de iniciales tipo Planta',
    pool: [3, 154, 254, 389, 497, 652, 724, 812, 908],
    impostorPool: [103, 286, 407, 598],
  },
  {
    id: 'y_regis',
    difficulty: 1,
    theme: 'regis',
    title: 'Los titanes legendarios (Regis)',
    pool: [377, 378, 379, 894, 895],
    impostorPool: [376, 382, 383, 384],
  },
  {
    id: 'y_kanto_legends',
    difficulty: 1,
    theme: 'legends_gen1',
    title: 'Legendarios y singulares originales de Kanto',
    pool: [144, 145, 146, 150, 151],
    impostorPool: [149, 249, 250, 59],
  },
  {
    id: 'y_johto_legends',
    difficulty: 1,
    theme: 'legends_gen2',
    title: 'Legendarios emblemáticos de Johto',
    pool: [243, 244, 245, 249, 250],
    impostorPool: [144, 145, 248, 384],
  },
  {
    id: 'y_hoenn_legends',
    difficulty: 1,
    theme: 'legends_gen3',
    title: 'Legendarios icónicos de la región de Hoenn',
    pool: [380, 381, 382, 383, 384],
    impostorPool: [373, 376, 249, 483],
  },
  {
    id: 'y_sinnoh_legends',
    difficulty: 1,
    theme: 'legends_gen4',
    title: 'Deidades legendarias de Sinnoh',
    pool: [483, 484, 487, 493],
    impostorPool: [445, 485, 491, 643],
  },
  {
    id: 'y_babies',
    difficulty: 1,
    theme: 'babies',
    title: 'Pokémon Bebé (primera etapa de crianza)',
    pool: [172, 175, 446, 447],
    impostorPool: [25, 133, 393, 610],
  },
  {
    id: 'y_mono_electric',
    difficulty: 1,
    theme: 'mono_type',
    title: 'Pokémon de tipo Eléctrico puro',
    pool: [25, 26, 101, 135, 181, 243, 405, 466, 796, 894],
    impostorPool: [145, 479, 849, 1008],
  },
  {
    id: 'y_mono_water',
    difficulty: 1,
    theme: 'mono_type',
    title: 'Pokémon de tipo Agua puro',
    pool: [7, 9, 54, 120, 129, 134, 160, 186, 245, 321, 350, 382, 393, 503, 818, 964, 977],
    impostorPool: [130, 131, 260, 658],
  },
  {
    id: 'y_mono_fire',
    difficulty: 1,
    theme: 'mono_type',
    title: 'Pokémon de tipo Fuego puro',
    pool: [4, 38, 59, 136, 157, 244, 324, 815],
    impostorPool: [6, 257, 392, 911],
  },
  {
    id: 'y_mono_psychic',
    difficulty: 1,
    theme: 'mono_type',
    title: 'Pokémon de tipo Psíquico puro',
    pool: [65, 150, 151, 196, 202],
    impostorPool: [249, 282, 376, 475],
  },
  {
    id: 'y_mono_fighting',
    difficulty: 1,
    theme: 'mono_type',
    title: 'Pokémon de tipo Lucha puro',
    pool: [68, 106, 107, 447, 889],
    impostorPool: [214, 257, 448, 701],
  },
  {
    id: 'y_mono_normal',
    difficulty: 1,
    theme: 'mono_type',
    title: 'Pokémon de tipo Normal puro',
    pool: [52, 113, 128, 132, 133, 143, 242, 289, 446, 493, 1024],
    impostorPool: [18, 39, 398, 901],
  },
  {
    id: 'y_mono_dragon',
    difficulty: 1,
    theme: 'mono_type',
    title: 'Pokémon de tipo Dragón puro',
    pool: [610, 612, 706, 895],
    impostorPool: [149, 373, 445, 887],
  },
  {
    id: 'y_mono_dark',
    difficulty: 1,
    theme: 'mono_type',
    title: 'Pokémon de tipo Siniestro puro',
    pool: [197, 359, 491, 571],
    impostorPool: [198, 229, 248, 658],
  },
  {
    id: 'y_mono_grass',
    difficulty: 1,
    theme: 'mono_type',
    title: 'Pokémon de tipo Planta puro',
    pool: [154, 254, 470, 497, 812, 1017],
    impostorPool: [3, 389, 598, 908],
  },
  {
    id: 'y_paldea_legends',
    difficulty: 1,
    theme: 'legends_gen9',
    title: 'Legendarios y singulares de Paldea (Gen IX)',
    pool: [1001, 1002, 1003, 1004, 1007, 1008, 1017, 1024, 1025],
    impostorPool: [984, 987, 998, 1005],
  },

  // -------------------- NIVEL 2 (VERDE • NORMAL) --------------------
  {
    id: 'g_ash_aces',
    difficulty: 2,
    theme: 'anime_ash',
    title: 'Los Pokémon estrella de Ash fuera de Kanto',
    pool: [392, 448, 658, 745],
    impostorPool: [6, 25, 257, 445],
  },
  {
    id: 'g_champions',
    difficulty: 2,
    theme: 'champions',
    title: 'Pokémon insignia de Campeones de la Liga',
    pool: [6, 149, 282, 376, 445, 637],
    impostorPool: [248, 373, 635, 887],
  },
  {
    id: 'g_intimidate',
    difficulty: 2,
    theme: 'ability_intimidate',
    title: 'Bajan el Ataque al entrar con Intimidación',
    pool: [24, 59, 128, 130, 373, 398, 405, 553, 727],
    impostorPool: [149, 248, 445, 612],
  },
  {
    id: 'g_levitate',
    difficulty: 2,
    theme: 'ability_levitate',
    title: 'Inmunes al tipo Tierra gracias a Levitación',
    pool: [92, 110, 330, 380, 381, 479, 635],
    impostorPool: [94, 445, 487, 887],
  },
  {
    id: 'g_prankster',
    difficulty: 2,
    theme: 'ability_prankster',
    title: 'Tienen prioridad de estado con Bromista',
    pool: [198, 302, 447, 547, 707, 861],
    impostorPool: [94, 442, 778, 959],
  },
  {
    id: 'g_weather_setters',
    difficulty: 2,
    theme: 'weather',
    title: 'Invocan clima automático al entrar en combate',
    pool: [38, 186, 248, 279, 324, 382, 383, 450, 460],
    impostorPool: [6, 130, 384, 445],
  },
  {
    id: 'g_trade_evos',
    difficulty: 2,
    theme: 'evo_method',
    title: 'Evolucionan mediante intercambio',
    pool: [65, 68, 76, 94, 208, 212, 230, 466],
    impostorPool: [130, 149, 214, 448],
  },
  {
    id: 'g_stone_evos',
    difficulty: 2,
    theme: 'evo_method',
    title: 'Evolucionan usando una Piedra Evolutiva',
    pool: [26, 34, 36, 38, 91, 103, 121, 134, 135, 136, 407, 468, 547, 609],
    impostorPool: [196, 197, 448, 700],
  },
  {
    id: 'g_friendship_evos',
    difficulty: 2,
    theme: 'evo_method',
    title: 'Evolucionan por amistad con su entrenador',
    pool: [25, 169, 196, 197, 242, 448],
    impostorPool: [134, 135, 470, 700],
  },
  {
    id: 'g_dragon_flying',
    difficulty: 2,
    theme: 'dual_type',
    title: 'Comparten el doble tipo Dragón / Volador',
    pool: [149, 334, 373, 384, 715],
    impostorPool: [6, 130, 330, 445],
  },
  {
    id: 'g_water_ice',
    difficulty: 2,
    theme: 'dual_type',
    title: 'Comparten el doble tipo Agua / Hielo',
    pool: [91, 131, 883, 991],
    impostorPool: [881, 471, 245, 998],
  },
  {
    id: 'g_steel_earth_rock',
    difficulty: 2,
    theme: 'dual_type',
    title: 'Combinan Acero con Roca o Tierra',
    pool: [208, 306, 411, 530, 990],
    impostorPool: [76, 95, 212, 376],
  },
  {
    id: 'g_fairy_psychic_ghost',
    difficulty: 2,
    theme: 'dual_type',
    title: 'Combinan Hada con Psíquico o Fantasma',
    pool: [282, 778, 786, 858, 985, 987],
    impostorPool: [700, 959, 36, 468],
  },
  {
    id: 'g_dark_steel_ghost',
    difficulty: 2,
    theme: 'dual_type',
    title: 'Combinan Siniestro con Acero o Fantasma',
    pool: [302, 442, 625, 983],
    impostorPool: [248, 461, 571, 658],
  },
  {
    id: 'g_regenerator',
    difficulty: 2,
    theme: 'ability_regen',
    title: 'Recuperan vida al retirarse con Regeneración',
    pool: [80, 250, 591, 748],
    impostorPool: [113, 242, 249, 350],
  },
  {
    id: 'g_flash_fire',
    difficulty: 2,
    theme: 'ability_fire',
    title: 'Inmunes al Fuego gracias a Absorbe Fuego',
    pool: [38, 59, 136, 157, 229, 485, 609, 936, 937],
    impostorPool: [6, 257, 392, 637],
  },
  {
    id: 'g_sturdy',
    difficulty: 2,
    theme: 'ability_sturdy',
    title: 'Aguantan un golpe fulminante con Robustez',
    pool: [74, 76, 95, 208, 213, 227, 306, 377, 411, 934],
    impostorPool: [248, 376, 409, 598],
  },
  {
    id: 'g_guts',
    difficulty: 2,
    theme: 'ability_guts',
    title: 'Potencian su ataque con estado usando Agallas',
    pool: [68, 136, 214, 405, 901],
    impostorPool: [106, 127, 286, 448],
  },
  {
    id: 'g_swift_swim',
    difficulty: 2,
    theme: 'ability_swim',
    title: 'Duplican su velocidad bajo lluvia (Nado Rápido)',
    pool: [54, 129, 138, 140, 230],
    impostorPool: [130, 131, 134, 260],
  },
  {
    id: 'g_technician',
    difficulty: 2,
    theme: 'ability_tech',
    title: 'Potencian ataques débiles con Experto',
    pool: [52, 123, 212, 286, 407, 849],
    impostorPool: [127, 214, 448, 658],
  },
  {
    id: 'g_moxie',
    difficulty: 2,
    theme: 'ability_moxie',
    title: 'Suben su Ataque al debilitar rivales (Autoestima)',
    pool: [127, 130, 214, 373, 553, 914],
    impostorPool: [149, 248, 445, 612],
  },
  {
    id: 'g_pressure',
    difficulty: 2,
    theme: 'ability_pressure',
    title: 'Gastan el doble de PP del rival con Presión',
    pool: [142, 144, 145, 146, 150, 243, 244, 245, 249, 250, 359, 442, 461, 483, 484, 487, 823, 890],
    impostorPool: [382, 383, 384, 493],
  },
  {
    id: 'g_has_mega',
    difficulty: 2,
    theme: 'gimmick_mega',
    title: 'Poseen una Megaevolución oficial',
    pool: [3, 6, 9, 15, 18, 26, 36, 65, 80, 94, 121, 127, 130, 142, 149, 150, 154, 160, 181, 208, 212, 214, 227, 229, 248, 254, 257, 260, 282, 302, 306, 334, 359, 373, 376, 380, 381, 384, 398, 445, 448, 460, 475, 485, 491, 500, 530, 609, 652, 655, 658, 701, 768, 998],
    impostorPool: [330, 635, 706, 887],
  },
  {
    id: 'g_has_gmax',
    difficulty: 2,
    theme: 'gimmick_gmax',
    title: 'Poseen una forma Gigamax oficial en Galar',
    pool: [3, 6, 9, 12, 25, 52, 68, 94, 131, 133, 143, 812, 815, 818, 823, 849, 858, 861],
    impostorPool: [149, 248, 445, 887],
  },
  {
    id: 'g_regional_form',
    difficulty: 2,
    theme: 'regional_form',
    title: 'Tienen una Forma Regional (Alola, Galar, Hisui o Paldea)',
    pool: [26, 38, 52, 59, 74, 76, 80, 101, 103, 110, 128, 144, 145, 146, 157, 503, 571, 706, 724],
    impostorPool: [25, 130, 143, 248],
  },
  {
    id: 'g_grass_poison',
    difficulty: 2,
    theme: 'dual_type',
    title: 'Comparten el doble tipo Planta / Veneno',
    pool: [1, 3, 407, 591],
    impostorPool: [103, 286, 598, 908],
  },
  {
    id: 'g_dragon_ground_psychic',
    difficulty: 2,
    theme: 'dual_type',
    title: 'Combinan Dragón con Tierra o Psíquico',
    pool: [330, 380, 381, 445],
    impostorPool: [149, 373, 635, 887],
  },
  {
    id: 'g_ghost_poison_steel',
    difficulty: 2,
    theme: 'dual_type',
    title: 'Combinan Fantasma con Veneno o Acero',
    pool: [92, 94, 681, 1000, 1025],
    impostorPool: [302, 442, 778, 937],
  },
  {
    id: 'g_infiltrator',
    difficulty: 2,
    theme: 'ability_infiltrator',
    title: 'Atraviesan barreras con la habilidad Allanamiento',
    pool: [169, 291, 442, 547, 609, 715, 887],
    impostorPool: [94, 479, 635, 778],
  },
  {
    id: 'g_mold_breaker',
    difficulty: 2,
    theme: 'ability_mold',
    title: 'Ignoran habilidades rivales con Rompemoldes',
    pool: [127, 409, 530, 610, 612, 701, 959],
    impostorPool: [214, 248, 445, 625],
  },

  // -------------------- NIVEL 3 (AZUL • DIFÍCIL) --------------------
  {
    id: 'b_pseudo_classic',
    difficulty: 3,
    theme: 'pseudo',
    title: 'Pseudolegendarios clásicos (Gen I–IV • 600 stats)',
    pool: [149, 248, 373, 376, 445],
    impostorPool: [635, 706, 887, 998],
  },
  {
    id: 'b_pseudo_modern',
    difficulty: 3,
    theme: 'pseudo',
    title: 'Pseudolegendarios modernos (Gen V–IX • 600 stats)',
    pool: [635, 706, 784, 887, 998],
    impostorPool: [149, 248, 373, 445],
  },
  {
    id: 'b_mythical_100',
    difficulty: 3,
    theme: 'equal_stats',
    title: 'Singulares con 100 exacto en cada estadística',
    pool: [151, 251, 385, 490, 494],
    impostorPool: [150, 491, 493, 1025],
  },
  {
    id: 'b_ultra_light',
    difficulty: 3,
    theme: 'weight_light',
    title: 'Peso pluma: pesan 1.5 kg o menos',
    pool: [92, 175, 292, 385, 479, 490, 778, 798, 1025],
    impostorPool: [25, 132, 151, 707],
  },
  {
    id: 'b_super_heavy',
    difficulty: 3,
    theme: 'weight_heavy',
    title: 'Pesos pesados: superan los 350 kg',
    pool: [143, 208, 306, 321, 376, 382, 383, 483, 485, 487, 797, 799, 890, 992, 1003, 1005],
    impostorPool: [95, 130, 248, 493],
  },
  {
    id: 'b_giants_height',
    difficulty: 3,
    theme: 'height_tall',
    title: 'Gigantes: miden 3.5 metros o más',
    pool: [24, 95, 130, 208, 249, 250, 321, 350, 382, 383, 384, 483, 484, 487, 717, 792, 796, 797, 799, 890, 977, 1008],
    impostorPool: [143, 248, 376, 493],
  },
  {
    id: 'b_tiny_height',
    difficulty: 3,
    theme: 'height_small',
    title: 'Diminutos: miden 0.4 metros o menos',
    pool: [25, 52, 74, 132, 133, 138, 151, 172, 175, 385, 393, 479, 490, 494, 707, 778, 798, 1004, 1024, 1025],
    impostorPool: [1, 4, 7, 198],
  },
  {
    id: 'b_double_weak_ice',
    difficulty: 3,
    theme: 'weakness_4x',
    title: 'Sufren daño ×4 contra ataques de tipo Hielo',
    pool: [149, 330, 334, 373, 384, 389, 445, 472, 645, 715],
    impostorPool: [6, 248, 635, 887],
  },
  {
    id: 'b_double_weak_fire',
    difficulty: 3,
    theme: 'weakness_4x',
    title: 'Sufren daño ×4 contra ataques de tipo Fuego',
    pool: [212, 460, 598, 798],
    impostorPool: [376, 227, 448, 823],
  },
  {
    id: 'b_double_weak_ground',
    difficulty: 3,
    theme: 'weakness_4x',
    title: 'Sufren daño ×4 contra ataques de tipo Tierra',
    pool: [306, 411, 485, 849],
    impostorPool: [208, 376, 448, 934],
  },
  {
    id: 'b_double_weak_fairy',
    difficulty: 3,
    theme: 'weakness_4x',
    title: 'Sufren daño ×4 contra ataques de tipo Hada',
    pool: [635, 784, 799, 1005, 1007],
    impostorPool: [445, 887, 998, 1008],
  },
  {
    id: 'b_double_weak_fighting',
    difficulty: 3,
    theme: 'weakness_4x',
    title: 'Sufren daño ×4 contra ataques de tipo Lucha',
    pool: [248, 306, 411, 461, 625, 699, 983, 1002],
    impostorPool: [143, 208, 376, 934],
  },
  {
    id: 'b_single_stage',
    difficulty: 3,
    theme: 'single_stage',
    title: 'Especies únicas (no evolucionan ni tienen preevolución)',
    pool: [127, 128, 131, 132, 142, 213, 214, 227, 302, 324, 359, 442, 479, 701, 707, 778, 977],
    impostorPool: [123, 212, 625, 964],
  },
  {
    id: 'b_egg_mineral',
    difficulty: 3,
    theme: 'egg_group',
    title: 'Pertenecen al Grupo Huevo Mineral',
    pool: [74, 76, 95, 101, 208, 292, 376, 681, 707, 934],
    impostorPool: [248, 306, 448, 959],
  },
  {
    id: 'b_egg_amorphous',
    difficulty: 3,
    theme: 'egg_group',
    title: 'Pertenecen al Grupo Huevo Amorfo',
    pool: [92, 94, 110, 202, 282, 442, 475, 479, 609, 778, 887],
    impostorPool: [302, 681, 937, 1000],
  },
  {
    id: 'b_egg_humanoid',
    difficulty: 3,
    theme: 'egg_group',
    title: 'Pertenecen al Grupo Huevo Humanoide',
    pool: [65, 68, 106, 107, 302, 448, 466, 475, 625, 701, 849, 861, 936, 937, 983],
    impostorPool: [257, 212, 778, 959],
  },
  {
    id: 'b_form_changers',
    difficulty: 3,
    theme: 'battle_forms',
    title: 'Cambian de forma o aspecto en medio del combate',
    pool: [132, 681, 778, 964],
    impostorPool: [479, 493, 571, 658],
  },
  {
    id: 'b_signature_ability',
    difficulty: 3,
    theme: 'signature_ability',
    title: 'Poseen una habilidad exclusiva única de su línea',
    pool: [292, 493, 681, 778, 888, 889, 934, 964, 1000, 1007, 1008, 1025],
    impostorPool: [150, 249, 376, 445],
  },
  {
    id: 'b_dual_starters_dark_ghost',
    difficulty: 3,
    theme: 'starters_dual',
    title: 'Iniciales finales con tipo secundario Siniestro o Fantasma',
    pool: [658, 724, 727, 908, 911],
    impostorPool: [257, 395, 655, 914],
  },
  {
    id: 'b_cross_gen_evos',
    difficulty: 3,
    theme: 'cross_gen',
    title: 'Evoluciones añadidas en una generación posterior a su línea',
    pool: [169, 186, 208, 212, 230, 242, 407, 461, 466, 468, 470, 471, 472, 475, 700, 901, 979, 983],
    impostorPool: [130, 248, 376, 445],
  },
  {
    id: 'b_box_legends',
    difficulty: 3,
    theme: 'box_art',
    title: 'Protagonistas de portada de juegos principales',
    pool: [6, 9, 25, 249, 250, 382, 383, 384, 483, 484, 487, 643, 644, 716, 717, 791, 792, 888, 889, 1007, 1008],
    impostorPool: [150, 151, 376, 493],
  },
  {
    id: 'b_immune_ground_no_fly',
    difficulty: 3,
    theme: 'ground_immune',
    title: 'Inmunes al tipo Tierra sin ser de tipo Volador',
    pool: [92, 110, 330, 380, 381, 479, 635],
    impostorPool: [149, 373, 384, 823],
  },
  {
    id: 'b_egg_dragon',
    difficulty: 3,
    theme: 'egg_group',
    title: 'Pertenecen al Grupo Huevo Dragón',
    pool: [4, 6, 24, 129, 130, 149, 230, 254, 330, 334, 350, 373, 445, 610, 612, 635, 697, 706, 715, 784, 887, 998],
    impostorPool: [142, 248, 384, 483],
  },
  {
    id: 'b_egg_monster',
    difficulty: 3,
    theme: 'egg_group',
    title: 'Pertenecen al Grupo Huevo Monstruo',
    pool: [1, 3, 4, 6, 7, 9, 34, 80, 131, 143, 154, 160, 181, 248, 254, 260, 306, 389, 409, 411, 445, 460, 610, 612, 697, 699, 998],
    impostorPool: [130, 149, 373, 635],
  },
  {
    id: 'b_egg_water1',
    difficulty: 3,
    theme: 'egg_group',
    title: 'Pertenecen al Grupo Huevo Agua 1',
    pool: [7, 9, 54, 80, 131, 138, 140, 149, 160, 184, 186, 230, 260, 279, 350, 393, 395, 490, 658, 730, 748, 818, 914, 980],
    impostorPool: [129, 130, 134, 321],
  },
  {
    id: 'b_egg_bug',
    difficulty: 3,
    theme: 'egg_group',
    title: 'Pertenecen al Grupo Huevo Bicho',
    pool: [12, 15, 123, 127, 212, 213, 214, 291, 330, 472, 596, 637, 768],
    impostorPool: [292, 794, 795, 445],
  },
  {
    id: 'b_egg_flying',
    difficulty: 3,
    theme: 'egg_group',
    title: 'Pertenecen al Grupo Huevo Volador',
    pool: [18, 142, 169, 198, 227, 279, 334, 398, 468, 663, 701, 715, 724, 823, 914],
    impostorPool: [6, 130, 149, 373],
  },
  {
    id: 'b_egg_fairy',
    difficulty: 3,
    theme: 'egg_group',
    title: 'Pertenecen al Grupo Huevo Hada',
    pool: [25, 26, 36, 39, 113, 184, 242, 286, 407, 468, 490, 547, 858, 861, 959],
    impostorPool: [282, 700, 778, 785],
  },
  {
    id: 'b_double_weak_grass',
    difficulty: 3,
    theme: 'weakness_4x',
    title: 'Sufren daño ×4 contra ataques de tipo Planta',
    pool: [74, 76, 95, 138, 140, 260],
    impostorPool: [208, 248, 306, 980],
  },
  {
    id: 'b_double_weak_rock',
    difficulty: 3,
    theme: 'weakness_4x',
    title: 'Sufren daño ×4 contra ataques de tipo Roca',
    pool: [6, 12, 144, 146, 250, 291, 637, 663],
    impostorPool: [130, 145, 149, 384],
  },

  // -------------------- NIVEL 4 (MORADO • EXPERTO) --------------------
  {
    id: 'p_speed_135',
    difficulty: 4,
    theme: 'stat_spe',
    title: 'Velocistas extremos con 135 o más de Velocidad',
    pool: [101, 291, 795, 887, 888, 889, 894, 987, 991, 1002, 1007, 1008],
    impostorPool: [135, 142, 150, 658],
  },
  {
    id: 'p_def_150',
    difficulty: 4,
    theme: 'stat_def',
    title: 'Murallas físicas con 150 o más de Defensa',
    pool: [91, 95, 208, 213, 306, 377, 379, 411, 748, 1025],
    impostorPool: [227, 376, 598, 934],
  },
  {
    id: 'p_spa_135',
    difficulty: 4,
    theme: 'stat_spa',
    title: 'Cañones especiales con 135 o más de At. Esp.',
    pool: [65, 150, 382, 384, 483, 484, 491, 609, 637, 643, 792, 795, 796, 858, 890, 987, 994, 1004, 1008],
    impostorPool: [94, 282, 485, 1000],
  },
  {
    id: 'p_atk_140',
    difficulty: 4,
    theme: 'stat_atk',
    title: 'Bestias físicas con 140 o más de Ataque',
    pool: [289, 383, 384, 409, 612, 644, 798, 901, 992, 998],
    impostorPool: [68, 149, 248, 445],
  },
  {
    id: 'p_hp_150',
    difficulty: 4,
    theme: 'stat_hp',
    title: 'Tanques de vitalidad con 150 o más de PS',
    pool: [113, 143, 202, 242, 289, 321, 487, 799, 895, 977, 992, 1003],
    impostorPool: [131, 446, 890, 980],
  },
  {
    id: 'p_spd_135',
    difficulty: 4,
    theme: 'stat_spd',
    title: 'Escudos especiales con 135 o más de Def. Esp.',
    pool: [213, 242, 249, 250, 378, 379, 382, 411, 706, 748, 987, 1001],
    impostorPool: [197, 282, 350, 700],
  },
  {
    id: 'p_exact_bst_670',
    difficulty: 4,
    theme: 'bst_exact',
    title: 'Tienen exactamente 670 de stats totales',
    pool: [289, 382, 383, 1007, 1008],
    impostorPool: [150, 249, 384, 483],
  },
  {
    id: 'p_exact_bst_680',
    difficulty: 4,
    theme: 'bst_exact',
    title: 'Legendarios con exactamente 680 de stats totales',
    pool: [150, 249, 250, 384, 483, 484, 487, 643, 644, 716, 717, 791, 792],
    impostorPool: [382, 383, 493, 890],
  },
  {
    id: 'p_exact_bst_525',
    difficulty: 4,
    theme: 'bst_exact',
    title: 'Tienen exactamente 525 de stats totales',
    pool: [3, 134, 135, 136, 154, 196, 197, 448, 470, 471, 700],
    impostorPool: [6, 9, 68, 131],
  },
  {
    id: 'p_exact_bst_540',
    difficulty: 4,
    theme: 'bst_exact',
    title: 'Tienen exactamente 540 de stats totales',
    pool: [130, 143, 230, 242, 350, 466, 612],
    impostorPool: [59, 131, 212, 448],
  },
  {
    id: 'p_exact_bst_500',
    difficulty: 4,
    theme: 'bst_exact',
    title: 'Tienen exactamente 500 de stats totales',
    pool: [65, 94, 123, 127, 186, 212, 214, 229, 321, 681, 934],
    impostorPool: [59, 68, 130, 448],
  },
  {
    id: 'p_exact_bst_570',
    difficulty: 4,
    theme: 'bst_exact',
    title: 'Tienen exactamente 570 de stats totales',
    pool: [785, 786, 787, 788, 793, 794, 795, 796, 797, 798, 799, 984, 985, 987, 990, 991, 992, 994, 1001, 1002, 1003, 1004],
    impostorPool: [1005, 1006, 1007, 1008],
  },
  {
    id: 'p_all_equal_stats',
    difficulty: 4,
    theme: 'equal_stats',
    title: 'Sus 6 estadísticas base son idénticas entre sí',
    pool: [132, 151, 251, 385, 490, 493, 494],
    impostorPool: [150, 491, 1024, 1025],
  },
  {
    id: 'p_slow_35',
    difficulty: 4,
    theme: 'stat_spe_low',
    title: 'Tortugas: tienen 35 o menos de Velocidad',
    pool: [74, 80, 143, 202, 208, 213, 324, 411, 442, 446, 591, 598, 748, 858, 934, 977, 980],
    impostorPool: [95, 306, 376, 983],
  },
  {
    id: 'p_exact_spe_100',
    difficulty: 4,
    theme: 'stat_spe',
    title: 'Empatan con exactamente 100 de Velocidad base',
    pool: [6, 38, 145, 151, 157, 244, 251, 289, 330, 373, 385, 398, 484, 490, 494, 637, 964, 1004],
    impostorPool: [94, 149, 445, 658],
  },
  {
    id: 'p_low_atk_50',
    difficulty: 4,
    theme: 'stat_atk_low',
    title: 'Ataque físico mínimo: 50 o menos de ATQ',
    pool: [12, 39, 52, 65, 92, 95, 101, 113, 120, 129, 132, 138, 172, 175, 184, 202, 213, 242, 279, 378, 468, 479],
    impostorPool: [25, 94, 282, 700],
  },
  {
    id: 'p_glass_def_50',
    difficulty: 4,
    theme: 'stat_def_low',
    title: 'Cañones de cristal: 50 o menos de Defensa física',
    pool: [15, 25, 39, 52, 65, 92, 113, 172, 198, 229, 242, 291, 292, 321, 446, 447, 793, 795, 894, 895],
    impostorPool: [94, 135, 282, 658],
  },
  {
    id: 'p_letter_m',
    difficulty: 4,
    theme: 'name_letter',
    title: 'Sus nombres empiezan por la letra "M"',
    pool: [68, 129, 146, 150, 151, 154, 198, 350, 376, 446, 490, 778, 908, 1008],
    impostorPool: [94, 248, 445, 1007],
  },
  {
    id: 'p_letter_g',
    difficulty: 4,
    theme: 'name_letter',
    title: 'Sus nombres empiezan por la letra "G"',
    pool: [74, 76, 92, 94, 130, 282, 383, 445, 471, 472, 475, 487, 596, 658, 706, 768, 799, 861, 934, 1000],
    impostorPool: [6, 149, 373, 887],
  },
  {
    id: 'p_letter_s',
    difficulty: 4,
    theme: 'name_letter',
    title: 'Sus nombres empiezan por la letra "S"',
    pool: [7, 80, 120, 121, 123, 143, 208, 212, 213, 227, 245, 254, 260, 289, 292, 302, 373, 398, 442, 497, 503, 700, 791, 911],
    impostorPool: [9, 130, 248, 658],
  },
  {
    id: 'p_letter_c',
    difficulty: 4,
    theme: 'name_letter',
    title: 'Sus nombres empiezan por la letra "C"',
    pool: [4, 6, 36, 91, 113, 169, 251, 609, 652, 797, 815, 823, 937, 980, 1002, 1004],
    impostorPool: [1, 7, 149, 445],
  },
  {
    id: 'p_letter_a',
    difficulty: 4,
    theme: 'name_letter',
    title: 'Sus nombres empiezan por la letra "A"',
    pool: [24, 59, 65, 142, 144, 181, 184, 306, 334, 359, 460, 493, 591, 610, 681, 699, 881, 883, 936, 979],
    impostorPool: [149, 248, 376, 445],
  },
  {
    id: 'p_exact_bst_600',
    difficulty: 4,
    theme: 'bst_exact',
    title: 'Tienen exactamente 600 de stats totales',
    pool: [149, 151, 248, 251, 373, 376, 380, 381, 385, 445, 485, 490, 491, 494, 635, 645, 706, 784, 887, 998, 1025],
    impostorPool: [150, 249, 384, 1005],
  },
  {
    id: 'p_exact_bst_580',
    difficulty: 4,
    theme: 'bst_exact',
    title: 'Legendarios con exactamente 580 de stats totales',
    pool: [144, 145, 146, 243, 244, 245, 377, 378, 379, 894, 895],
    impostorPool: [150, 249, 380, 785],
  },
  {
    id: 'p_exact_bst_534',
    difficulty: 4,
    theme: 'bst_exact',
    title: 'Iniciales de Fuego con exactamente 534 de stats totales',
    pool: [6, 157, 392, 655],
    impostorPool: [257, 500, 727, 815],
  },
  {
    id: 'p_exact_bst_530',
    difficulty: 4,
    theme: 'bst_exact',
    title: 'Tienen exactamente 530 de stats totales',
    pool: [9, 160, 254, 257, 395, 652, 658, 724, 727, 730, 812, 815, 818, 908, 911, 914],
    impostorPool: [3, 6, 260, 503],
  },
  {
    id: 'p_exact_hp_100',
    difficulty: 4,
    theme: 'stat_hp',
    title: 'Empatan con exactamente 100 de PS base',
    pool: [151, 184, 245, 248, 251, 260, 382, 383, 385, 483, 490, 494, 643, 644, 812, 934, 964, 983, 1007, 1008],
    impostorPool: [150, 249, 384, 445],
  },
  {
    id: 'p_exact_atk_100',
    difficulty: 4,
    theme: 'stat_atk',
    title: 'Empatan con exactamente 100 de Ataque base',
    pool: [128, 146, 151, 251, 330, 377, 382, 385, 487, 490, 494, 503, 706, 894, 895, 934, 977],
    impostorPool: [149, 248, 383, 445],
  },
  {
    id: 'p_letter_t',
    difficulty: 4,
    theme: 'name_letter',
    title: 'Sus nombres empiezan por la letra "T"',
    pool: [128, 157, 175, 248, 324, 389, 468, 663, 697, 748, 785, 786, 787, 788, 849, 959, 1003, 1024],
    impostorPool: [6, 149, 376, 445],
  },
  {
    id: 'p_letter_p',
    difficulty: 4,
    theme: 'name_letter',
    title: 'Sus nombres empiezan por la letra "P"',
    pool: [18, 25, 54, 127, 172, 186, 279, 393, 484, 730, 795, 964, 1025],
    impostorPool: [1, 7, 150, 658],
  },
  {
    id: 'p_letter_r',
    difficulty: 4,
    theme: 'name_letter',
    title: 'Sus nombres empiezan por la letra "R"',
    pool: [26, 243, 377, 378, 379, 384, 407, 409, 447, 479, 643, 812, 894, 895],
    impostorPool: [25, 149, 248, 445],
  },
];

// ============================================================================
// GENERADOR COMBINATORIO (DIARIO DETERMINISTA + ILIMITADO INFINITO)
// ============================================================================
function filterPoolByGens(pool, activeGens) {
  const inGen = pool.filter((id) => {
    const p = PokemonRepository.byId[id];
    return p && activeGens.includes(p.generation);
  });
  return inGen.length >= 4 ? inGen : pool;
}

function generateConnectionsBoard({
  seedStr = null,
  activeGens = [1, 2, 3, 4, 5, 6, 7, 8, 9],
  title = 'Tablero Aleatorio',
} = {}) {
  const rand = seedStr ? createSeededRandom(seedStr) : Math.random;

  const byTier = [1, 2, 3, 4].map((lvl) => {
    const matching = NATIONAL_CATEGORY_RULES.filter((rule) => {
      if (rule.difficulty !== lvl) return false;
      const genMatches = rule.pool.filter((id) => {
        const p = PokemonRepository.byId[id];
        return p && activeGens.includes(p.generation);
      });
      return genMatches.length >= 4;
    });
    return matching.length > 0
      ? matching
      : NATIONAL_CATEGORY_RULES.filter((rule) => rule.difficulty === lvl);
  });

  for (let attempt = 0; attempt < 250; attempt++) {
    const pickedRules = [];
    const usedThemes = new Set();
    let themeCollision = false;

    for (let t = 0; t < 4; t++) {
      const candidates = byTier[t].filter((r) => !usedThemes.has(r.theme));
      if (candidates.length === 0) {
        themeCollision = true;
        break;
      }
      const chosen = candidates[Math.floor(rand() * candidates.length)];
      pickedRules.push(chosen);
      usedThemes.add(chosen.theme);
    }

    if (themeCollision) continue;

    // Seleccionar 4 IDs únicos por categoría sin solapamientos
    const usedIds = new Set();
    const resolvedCategories = [];
    let validBoard = true;

    for (const rule of pickedRules) {
      const preferredPool = filterPoolByGens(rule.pool, activeGens);
      const available = preferredPool.filter((id) => !usedIds.has(id));
      if (available.length < 4) {
        validBoard = false;
        break;
      }
      const pickedIds = shuffleArray(available, rand).slice(0, 4);

      // Comprobar que no haya ambigüedad obvia con los pools de otras categorías elegidas
      let crossAmbiguity = false;
      for (const other of pickedRules) {
        if (other.id === rule.id) continue;
        const overlapCount = pickedIds.filter((id) =>
          other.pool.includes(id)
        ).length;
        if (overlapCount >= 3) {
          crossAmbiguity = true;
          break;
        }
      }
      if (crossAmbiguity) {
        validBoard = false;
        break;
      }

      pickedIds.forEach((id) => usedIds.add(id));
      resolvedCategories.push({
        id: rule.id,
        difficulty: rule.difficulty,
        title: rule.title,
        pokemonIds: pickedIds,
      });
    }

    if (validBoard && usedIds.size === 16) {
      return {
        id: seedStr || `rand_${Date.now()}`,
        title,
        categories: resolvedCategories,
      };
    }
  }

  // Respaldo garantizado 100% disjunto
  return {
    id: seedStr || 'fallback',
    title,
    categories: [
      { id: 'y_rocket', difficulty: 1, title: 'Compañeros clásicos del Team Rocket en el anime', pokemonIds: [24, 52, 110, 202] },
      { id: 'g_ash_aces', difficulty: 2, title: 'Los Pokémon estrella de Ash fuera de Kanto', pokemonIds: [392, 448, 658, 745] },
      { id: 'b_ultra_light', difficulty: 3, title: 'Peso pluma: pesan 1.5 kg o menos', pokemonIds: [92, 479, 798, 1025] },
      { id: 'p_exact_bst_680', difficulty: 4, title: 'Legendarios con exactamente 680 de stats totales', pokemonIds: [150, 249, 384, 487] },
    ],
  };
}

function getTotalPossibleBoardsEstimate() {
  const counts = [1, 2, 3, 4].map(
    (lvl) => NATIONAL_CATEGORY_RULES.filter((r) => r.difficulty === lvl).length
  );
  return counts.reduce((acc, c) => acc * c, 1);
}

// ============================================================================
// components/CommonUI.jsx
// ============================================================================
function PokeballLogo({ className = 'w-10 h-10' }) {
  return (
    <div
      className={`${className} rounded-xl bg-gradient-to-br from-[#FACC15] via-amber-400 to-sky-500 p-[2px] shadow-[0_0_20px_rgba(250,204,21,0.22)] shrink-0`}
    >
      <div className="w-full h-full bg-[#060913] rounded-[10px] flex items-center justify-center">
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <path d="M4 18 A14 14 0 0 1 32 18 Z" fill="#FACC15" />
          <path d="M4 18 A14 14 0 0 0 32 18 Z" fill="#F8FAFC" />
          <rect x="3" y="16.2" width="30" height="3.6" fill="#060913" />
          <circle cx="18" cy="18" r="5.4" fill="#060913" />
          <circle cx="18" cy="18" r="3" fill="#F8FAFC" />
        </svg>
      </div>
    </div>
  );
}

function NextDailyCountdown({ countdown, lang = 'es' }) {
  const isEn = lang === 'en';
  return (
    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/95 border border-slate-700/90 text-xs sm:text-sm font-bold text-slate-200 leading-normal">
      <Clock className="w-4 h-4 text-[#FACC15] shrink-0" />
      <span>
        {isEn ? 'Next daily puzzle in ' : 'Siguiente reto en '}
        <strong className="text-[#FACC15] font-mono tracking-wide tabular-nums">
          {countdown}
        </strong>{' '}
        (UTC)
      </span>
    </div>
  );
}

function ShareResultButtons({ text, lang = 'es', compact = false }) {
  const isEn = lang === 'en';
  const [copied, setCopied] = useState(false);
  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignorar
    }
  };

  const handleNative = async () => {
    try {
      await navigator.share({
        title: 'PuzzleDex',
        text,
      });
    } catch {
      // Usuario canceló
    }
  };

  const encoded = encodeURIComponent(text);
  const waUrl = `https://wa.me/?text=${encoded}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encoded}`;
  const btnPad = compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2.5 text-xs sm:text-sm';

  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex items-center gap-1.5 ${btnPad} rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-slate-950 font-extrabold transition-colors`}
      >
        {copied ? <Check className="w-4 h-4 stroke-[3]" /> : <Copy className="w-4 h-4" />}
        <span>
          {copied
            ? isEn
              ? 'Copied!'
              : '¡Copiado!'
            : isEn
            ? 'Copy'
            : 'Copiar'}
        </span>
      </button>

      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 ${btnPad} rounded-xl bg-[#25D366]/20 hover:bg-[#25D366]/30 border border-[#25D366]/50 text-[#4ADE80] font-extrabold transition-colors`}
      >
        <MessageCircle className="w-4 h-4" />
        <span>WhatsApp</span>
      </a>

      <a
        href={xUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 ${btnPad} rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-extrabold transition-colors`}
      >
        <span className="font-black leading-none">𝕏</span>
        <span>{isEn ? 'Post' : 'Publicar'}</span>
      </a>

      {canNativeShare && (
        <button
          type="button"
          onClick={handleNative}
          className={`inline-flex items-center gap-1.5 ${btnPad} rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-300 font-extrabold transition-colors`}
        >
          <Share2 className="w-4 h-4" />
          <span>{isEn ? 'More...' : 'Más...'}</span>
        </button>
      )}
    </div>
  );
}

function getStatBarColor(val) {
  if (val >= 130) return 'bg-cyan-400';
  if (val >= 100) return 'bg-emerald-400';
  if (val >= 75) return 'bg-amber-400';
  return 'bg-rose-400';
}

function PokemonDetailContent({ pokemonId, onClose, lang = 'es' }) {
  const isEn = lang === 'en';
  const [pokemon, setPokemon] = useState(
    () => PokemonRepository.byId[pokemonId] || null
  );
  const [loading, setLoading] = useState(!pokemon?.fullyHydrated);

  useEffect(() => {
    if (!pokemonId) return;
    let active = true;
    PokemonRepository.fetchPokemonById(pokemonId).then((data) => {
      if (active && data) {
        setPokemon(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [pokemonId]);

  if (!pokemon) return null;

  const displayName = localizePokemonName(pokemon, lang);
  const statRows = isEn
    ? [
        ['HP', pokemon.stats.hp],
        ['ATK', pokemon.stats.atk],
        ['DEF', pokemon.stats.def],
        ['SPA', pokemon.stats.spa],
        ['SPD', pokemon.stats.spd],
        ['SPE', pokemon.stats.spe],
      ]
    : [
        ['PS', pokemon.stats.hp],
        ['ATQ', pokemon.stats.atk],
        ['DEF', pokemon.stats.def],
        ['AT.E', pokemon.stats.spa],
        ['DF.E', pokemon.stats.spd],
        ['VEL', pokemon.stats.spe],
      ];

  return (
    <div
      className="w-full max-w-md rounded-2xl bg-[#0d1526] border border-slate-700 p-5 text-slate-100 shadow-2xl animate-popIn"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-xs font-bold text-sky-400">
            #{String(pokemon.id).padStart(4, '0')} •{' '}
            {isEn ? 'Generation' : 'Generación'} {pokemon.generation}
          </span>
          <h3 className="text-2xl font-black text-white mt-0.5">
            {displayName}
          </h3>
          <div className="flex items-center gap-1.5 mt-1.5">
            {pokemon.types.map((t) => (
              <span
                key={t}
                className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${
                  TYPE_COLORS[t] ||
                  'bg-slate-800 text-slate-200 border-slate-700'
                }`}
              >
                {localizeType(t, lang)}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex justify-center my-3.5 bg-gradient-to-b from-[#081022] to-[#050812] rounded-xl p-3 border border-slate-800">
        <img
          src={pokemon.spriteUrl}
          alt={displayName}
          className="w-32 h-32 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.6)]"
        />
      </div>

      {loading ? (
        <div className="py-5 flex items-center justify-center gap-2 text-sm text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
          <span>
            {isEn ? 'Loading Pokédex data...' : 'Cargando datos de la Pokédex...'}
          </span>
        </div>
      ) : (
        <div className="space-y-2.5 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[11px] text-slate-400 block uppercase font-bold">
                {isEn ? 'Height / Weight' : 'Altura / Peso'}
              </span>
              <span className="font-extrabold text-slate-100">
                {pokemon.height} m • {pokemon.weight} kg
              </span>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[11px] text-slate-400 block uppercase font-bold">
                {isEn ? 'Egg Group' : 'Grupo Huevo'}
              </span>
              <span className="font-extrabold text-slate-100">
                {pokemon.eggGroups
                  .map((eg) => localizeEggGroup(eg, lang))
                  .join(', ')}
              </span>
            </div>
          </div>

          {(pokemon.abilities?.length > 0 || pokemon.hiddenAbility) && (
            <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[11px] text-slate-400 block uppercase font-bold mb-1">
                {isEn ? 'Abilities' : 'Habilidades'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {pokemon.abilities.map((ab) => (
                  <span
                    key={ab}
                    className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 text-xs font-bold"
                  >
                    {ab}
                  </span>
                ))}
                {pokemon.hiddenAbility && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-950/70 border border-purple-500/40 text-purple-200 text-xs font-bold">
                    <Sparkles className="w-3 h-3" />
                    {pokemon.hiddenAbility} ({isEn ? 'Hidden' : 'Oc.'})
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400 font-bold uppercase">
                {isEn ? 'Base Stats' : 'Estadísticas Base'}
              </span>
              <span className="text-[#FACC15] font-black text-sm">
                Total: {pokemon.totalStats}
              </span>
            </div>
            <div className="space-y-1.5">
              {statRows.map(([label, val]) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="w-10 text-[11px] font-bold text-slate-400">
                    {label}
                  </span>
                  <span className="w-8 text-right text-xs font-black text-white">
                    {val}
                  </span>
                  <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                    <div
                      className={`h-full rounded-full ${getStatBarColor(val)}`}
                      style={{ width: `${Math.min(100, (val / 200) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// components/ConnectionsGame.jsx
// ============================================================================
function ConnectionsGame({
  setStats,
  selectedGens,
  onInspectPokemon,
  todayKey,
  countdown,
  onDailyUpdate,
  onUnlockBadge,
  lang = 'es',
}) {
  const isEn = lang === 'en';
  const [gameMode, setGameMode] = useState('daily');
  const [dailyLock, setDailyLock] = useState(() =>
    loadDailyLock(DAILY_CONNECTIONS_KEY, todayKey)
  );
  const [currentPuzzle, setCurrentPuzzle] = useState(null);
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [boardIds, setBoardIds] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [solvedCategories, setSolvedCategories] = useState([]);
  const [mistakesRemaining, setMistakesRemaining] = useState(4);
  const [gameStatus, setGameStatus] = useState('playing');
  const [guessHistory, setGuessHistory] = useState([]);
  const [triedSignatures, setTriedSignatures] = useState(new Set());
  const [isShaking, setIsShaking] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [lastScore, setLastScore] = useState(0);
  const [hintIds, setHintIds] = useState([]);
  const [hintUsed, setHintUsed] = useState(false);
  const [copied, setCopied] = useState(false);

  const showToast = useCallback((text, type = 'info') => {
    setToastMsg({ text, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const startPuzzle = useCallback(
    async (puzzle, modeOverride) => {
      const mode = modeOverride || gameMode;
      setLoadingBoard(true);
      const ids = puzzle.categories.flatMap((c) => c.pokemonIds);
      await PokemonRepository.fetchBatch(ids);
      setCurrentPuzzle(puzzle);
      setSelectedIds([]);
      setToastMsg(null);
      setHintIds([]);
      setHintUsed(false);
      setCopied(false);
      setTriedSignatures(new Set());

      if (mode === 'daily') {
        const lock = loadDailyLock(DAILY_CONNECTIONS_KEY, todayKey);
        setDailyLock(lock);
        if (lock) {
          setSolvedCategories(
            [...puzzle.categories].sort((a, b) => a.difficulty - b.difficulty)
          );
          setBoardIds([]);
          setMistakesRemaining(lock.mistakesRemaining ?? 0);
          setGuessHistory(lock.guessHistory || []);
          setLastScore(lock.score || 0);
          setGameStatus(lock.won ? 'won' : 'lost');
          setLoadingBoard(false);
          return;
        }
      }

      setBoardIds(shuffleArray(ids));
      setSolvedCategories([]);
      setMistakesRemaining(4);
      setGameStatus('playing');
      setGuessHistory([]);
      setLastScore(0);
      setLoadingBoard(false);
    },
    [gameMode, todayKey]
  );

  useEffect(() => {
    if (gameMode === 'daily') {
      const daily = generateConnectionsBoard({
        seedStr: `puzzledex-connections-daily-${todayKey}`,
        activeGens: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        title: `Daily • ${todayKey}`,
      });
      startPuzzle(daily, 'daily');
    }
  }, [todayKey, gameMode, startPuzzle]);

  const handleToggleSelect = (id) => {
    if (gameStatus !== 'playing' || loadingBoard) return;
    soundFx.select();
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) {
        showToast(
          isEn
            ? 'You already selected 4. Press Submit!'
            : 'Ya tienes 4 marcados. Dale a Comprobar.',
          'warning'
        );
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleUseHint = () => {
    if (hintUsed || gameStatus !== 'playing' || !currentPuzzle) return;
    const unsolved = currentPuzzle.categories
      .filter((c) => !solvedCategories.some((s) => s.id === c.id))
      .sort((a, b) => a.difficulty - b.difficulty);
    if (unsolved.length === 0) return;
    const targetCat = unsolved[0];
    const pair = targetCat.pokemonIds.slice(0, 2);
    setHintIds(pair);
    setHintUsed(true);
    soundFx.click();
    const diffLabel = isEn
      ? DIFFICULTY_META[targetCat.difficulty].shortLabelEn
      : DIFFICULTY_META[targetCat.difficulty].shortLabel;
    showToast(
      isEn
        ? `Hint: the 2 highlighted Pokémon belong to the ${diffLabel} group.`
        : `Pista: los 2 Pokémon con borde brillante pertenecen al grupo ${diffLabel}.`,
      'info'
    );
  };

  const handleCheckSelection = () => {
    if (selectedIds.length !== 4 || gameStatus !== 'playing' || !currentPuzzle)
      return;

    const sig = [...selectedIds].sort((a, b) => a - b).join('-');
    if (triedSignatures.has(sig)) {
      showToast(
        isEn
          ? 'You already tried that combination.'
          : 'Ya probaste esa misma combinación.',
        'warning'
      );
      return;
    }
    const nextTried = new Set(triedSignatures);
    nextTried.add(sig);
    setTriedSignatures(nextTried);

    const attemptColors = selectedIds.map((id) => {
      const cat = currentPuzzle.categories.find((c) =>
        c.pokemonIds.includes(id)
      );
      return cat ? cat.difficulty : 1;
    });
    const nextHistory = [...guessHistory, attemptColors];
    setGuessHistory(nextHistory);

    const remaining = currentPuzzle.categories.filter(
      (c) => !solvedCategories.some((s) => s.id === c.id)
    );
    const matched = remaining.find((cat) =>
      selectedIds.every((id) => cat.pokemonIds.includes(id))
    );

    if (matched) {
      const updatedSolved = [...solvedCategories, matched];
      setSolvedCategories(updatedSolved);
      setBoardIds((prev) =>
        prev.filter((id) => !matched.pokemonIds.includes(id))
      );
      setSelectedIds([]);
      setHintIds((prev) => prev.filter((id) => !matched.pokemonIds.includes(id)));

      if (updatedSolved.length === 4) {
        const score = 1000 + mistakesRemaining * 150 - (hintUsed ? 100 : 0);
        setLastScore(score);
        setGameStatus('won');
        soundFx.win();
        onUnlockBadge?.('boulder');
        if (mistakesRemaining === 4) onUnlockBadge?.('rainbow');
        if (gameMode === 'daily') {
          const lockObj = {
            won: true,
            score,
            mistakesRemaining,
            guessHistory: nextHistory,
          };
          saveDailyLock(DAILY_CONNECTIONS_KEY, lockObj, todayKey);
          setDailyLock({ date: todayKey, ...lockObj });
          onDailyUpdate?.();
        }
        setStats((prev) => ({
          ...prev,
          played: prev.played + 1,
          won: prev.won + 1,
          currentStreak: prev.currentStreak + 1,
          maxStreak: Math.max(prev.maxStreak, prev.currentStreak + 1),
          bestScore: Math.max(prev.bestScore, score),
        }));
      } else {
        soundFx.success();
        showToast(
          `${isEn ? 'Nice!' : '¡Correcto!'} ${localizeCategoryTitle(matched, lang)}`,
          'success'
        );
      }
      return;
    }

    const isOneAway = remaining.some(
      (cat) =>
        selectedIds.filter((id) => cat.pokemonIds.includes(id)).length === 3
    );
    const nextMistakes = mistakesRemaining - 1;
    setMistakesRemaining(nextMistakes);
    setIsShaking(true);
    soundFx.error();
    setTimeout(() => setIsShaking(false), 420);

    if (nextMistakes <= 0) {
      setSolvedCategories(
        [...currentPuzzle.categories].sort(
          (a, b) => a.difficulty - b.difficulty
        )
      );
      setBoardIds([]);
      setSelectedIds([]);
      setGameStatus('lost');
      if (gameMode === 'daily') {
        const lockObj = {
          won: false,
          score: 0,
          mistakesRemaining: 0,
          guessHistory: nextHistory,
        };
        saveDailyLock(DAILY_CONNECTIONS_KEY, lockObj, todayKey);
        setDailyLock({ date: todayKey, ...lockObj });
        onDailyUpdate?.();
      }
      setStats((prev) => ({
        ...prev,
        played: prev.played + 1,
        currentStreak: 0,
      }));
    } else {
      showToast(
        isOneAway
          ? isEn
            ? 'One away! You have 3 out of 4 in a group.'
            : '¡Casi! Te falta solo 1 Pokémon para completar ese grupo.'
          : isEn
          ? 'Not a match, try another combination.'
          : 'No encajan juntos, prueba otra combinación.',
        'warning'
      );
    }
  };

  const shareText = (() => {
    const grid = guessHistory
      .map((row) => row.map((lvl) => DIFFICULTY_META[lvl]?.emoji || '⬜').join(''))
      .join('\n');
    return isEn
      ? `PUZZLEDEX — CONNECTIONS (${
          gameMode === 'daily' ? todayKey : 'Unlimited'
        })\n${
          gameStatus === 'won'
            ? `Solved! (+${lastScore} pts) • Lives: ${mistakesRemaining}/4`
            : 'Out of lives'
        }\n\n${grid}\n\n🎮 Play today's daily puzzle free:\n${getShareSiteUrl()}`
      : `PUZZLEDEX — CONNECTIONS (${
          gameMode === 'daily' ? todayKey : 'Ilimitado'
        })\n${
          gameStatus === 'won'
            ? `¡Resuelto! (+${lastScore} pts) • Vidas: ${mistakesRemaining}/4`
            : 'Sin vidas restantes'
        }\n\n${grid}\n\n🎮 Juega gratis hoy:\n${getShareSiteUrl()}`;
  })();

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-5 py-6 flex flex-col items-center">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-4 bg-[#0c1426] p-2 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              soundFx.click();
              setGameMode('daily');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
              gameMode === 'daily'
                ? 'bg-[#FACC15] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isEn ? 'Daily (1/day)' : 'Diario (1/día)'}</span>
          </button>
          <button
            onClick={() => {
              soundFx.click();
              setGameMode('unlimited');
              startPuzzle(
                generateConnectionsBoard({ activeGens: selectedGens }),
                'unlimited'
              );
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
              gameMode === 'unlimited'
                ? 'bg-[#4ADE80] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <InfinityIcon className="w-4 h-4" />
            <span>{isEn ? 'Unlimited' : 'Ilimitado'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800">
            <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
            {NATIONAL_CATEGORY_RULES.length}{' '}
            {isEn ? 'active categories' : 'categorías activas'}
          </span>
          {gameMode === 'unlimited' && (
            <button
              onClick={() => {
                soundFx.click();
                startPuzzle(
                  generateConnectionsBoard({ activeGens: selectedGens }),
                  'unlimited'
                );
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-bold text-emerald-300 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isEn ? 'New Board' : 'Nuevo Tablero'}</span>
            </button>
          )}
        </div>
      </div>

      {toastMsg && (
        <div
          className={`mb-3.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold border animate-popIn ${
            toastMsg.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
              : toastMsg.type === 'info'
              ? 'bg-sky-950/90 border-sky-400 text-sky-200'
              : 'bg-amber-950/90 border-amber-400 text-amber-200'
          }`}
        >
          {toastMsg.text}
        </div>
      )}

      {loadingBoard ? (
        <div className="py-16 flex flex-col items-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 text-[#FACC15] animate-spin" />
          <span className="text-sm font-bold">
            {isEn ? 'Preparing board...' : 'Preparando tablero...'}
          </span>
        </div>
      ) : (
        <div className="w-full space-y-3">
          {solvedCategories.map((cat) => {
            const meta = DIFFICULTY_META[cat.difficulty];
            const members = cat.pokemonIds
              .map((id) => PokemonRepository.byId[id])
              .filter(Boolean);
            return (
              <div
                key={cat.id || cat.title}
                className={`w-full rounded-xl p-4 ${meta.bg} ${meta.text} text-center shadow-lg animate-popIn`}
              >
                <span className="text-xs font-black uppercase tracking-wider opacity-85">
                  {isEn ? meta.labelEn : meta.label}
                </span>
                <h3 className="text-base sm:text-lg font-black uppercase mt-0.5">
                  {localizeCategoryTitle(cat, lang)}
                </h3>
                <div className="flex flex-wrap justify-center gap-2 mt-2">
                  {members.map((p) => {
                    const pName = localizePokemonName(p, lang);
                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => onInspectPokemon(p.id)}
                        className="inline-flex items-center gap-1.5 bg-slate-950/15 hover:bg-slate-950/25 px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold transition-colors"
                      >
                        <img
                          src={p.spriteUrl}
                          alt={pName}
                          className="w-6 h-6 object-contain"
                        />
                        {pName}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {boardIds.length > 0 && (
            <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
              {boardIds.map((id) => {
                const p = PokemonRepository.byId[id];
                if (!p) return null;
                const pName = localizePokemonName(p, lang);
                const selected = selectedIds.includes(id);
                const isHinted = hintIds.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleToggleSelect(id)}
                    className={`relative flex flex-col items-center justify-between rounded-xl p-2 sm:p-3.5 border-2 transition-all ${
                      isShaking && selected
                        ? 'animate-shake border-rose-500 bg-rose-950/50'
                        : ''
                    } ${
                      selected
                        ? 'bg-[#1a2c4e] border-[#FACC15] -translate-y-1 shadow-[0_0_18px_rgba(250,204,21,0.32)]'
                        : isHinted
                        ? 'bg-sky-950/50 border-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.35)]'
                        : 'bg-[#0f172a] hover:bg-[#16223d] border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-xs font-bold text-slate-400">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900/90 text-slate-300 text-[10px] sm:text-[11px]">
                        G{p.generation}
                      </span>
                    </div>
                    <img
                      src={p.spriteUrl}
                      alt={pName}
                      className="w-14 h-14 sm:w-20 sm:h-20 object-contain my-1 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
                    />
                    <span
                      className={`w-full text-center font-extrabold uppercase truncate text-[11px] sm:text-sm ${
                        selected ? 'text-[#FACC15]' : 'text-slate-100'
                      }`}
                    >
                      {pName}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {gameStatus === 'playing' && !loadingBoard ? (
        <div className="w-full mt-6 space-y-4 text-center">
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-slate-300">
            <span>{isEn ? 'Lives remaining:' : 'Vidas restantes:'}</span>
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={`w-4 h-4 rounded-full transition-all ${
                  i < mistakesRemaining
                    ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]'
                    : 'bg-slate-800 opacity-40 scale-75'
                }`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              onClick={() => {
                soundFx.click();
                setBoardIds((prev) => shuffleArray(prev));
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs sm:text-sm font-bold transition-colors"
            >
              <Shuffle className="w-4 h-4 text-sky-400" />
              <span>{isEn ? 'Shuffle' : 'Mezclar'}</span>
            </button>
            <button
              onClick={handleUseHint}
              disabled={hintUsed}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs sm:text-sm font-bold text-sky-300 disabled:opacity-40 transition-colors"
            >
              <Lightbulb className="w-4 h-4 text-[#FACC15]" />
              <span>
                {hintUsed
                  ? isEn
                    ? 'Hint used'
                    : 'Pista usada'
                  : isEn
                  ? 'Hint'
                  : 'Pista'}
              </span>
            </button>
            <button
              onClick={() => {
                soundFx.click();
                setSelectedIds([]);
              }}
              disabled={selectedIds.length === 0}
              className="px-4 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs sm:text-sm font-bold disabled:opacity-40 transition-colors"
            >
              {isEn ? 'Clear' : 'Limpiar'} ({selectedIds.length}/4)
            </button>
            <button
              onClick={handleCheckSelection}
              disabled={selectedIds.length !== 4}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#FACC15] hover:bg-yellow-300 text-slate-950 font-black text-xs sm:text-sm uppercase disabled:opacity-40 transition-colors"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isEn ? 'Submit' : 'Comprobar'}</span>
            </button>
          </div>
        </div>
      ) : (
        !loadingBoard && (
          <div className="w-full mt-6 p-5 rounded-2xl bg-[#0e1629] border border-slate-700 text-center space-y-3 animate-popIn">
            <h3 className="text-xl sm:text-2xl font-black text-white">
              {gameStatus === 'won'
                ? isEn
                  ? `Board solved! (+${lastScore} pts)`
                  : `¡Tablero resuelto! (+${lastScore} pts)`
                : isEn
                ? 'Out of lives!'
                : 'Se acabaron las vidas'}
            </h3>
            {guessHistory.length > 0 && (
              <div className="flex flex-col items-center gap-1 py-1">
                {guessHistory.map((row, idx) => (
                  <div key={idx} className="flex gap-1">
                    {row.map((lvl, j) => (
                      <span
                        key={j}
                        className={`w-5 h-5 rounded ${
                          DIFFICULTY_META[lvl]?.bg || 'bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            )}
            {gameMode === 'daily' && dailyLock && (
              <div>
                <NextDailyCountdown countdown={countdown} lang={lang} />
              </div>
            )}
            <div className="flex flex-col items-center gap-3 pt-1">
              <ShareResultButtons text={shareText} lang={lang} />
              <button
                onClick={() => {
                  soundFx.click();
                  setGameMode('unlimited');
                  startPuzzle(
                    generateConnectionsBoard({ activeGens: selectedGens }),
                    'unlimited'
                  );
                }}
                className="px-5 py-2.5 rounded-xl bg-[#4ADE80] hover:bg-emerald-300 text-slate-950 font-extrabold text-sm"
              >
                {isEn ? 'Keep Playing (Unlimited)' : 'Seguir en Modo Ilimitado'}
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}

// ============================================================================
// components/StatdleGame.jsx
// ============================================================================
const MAX_GUESSES = 6;

function StatdleGame({
  setStats,
  selectedGens,
  todayKey,
  countdown,
  onDailyUpdate,
  onUnlockBadge,
  lang = 'es',
}) {
  const isEn = lang === 'en';
  const [mode, setMode] = useState('daily');
  const [dailyLock, setDailyLock] = useState(() =>
    loadDailyLock(DAILY_STATDLE_KEY, todayKey)
  );
  const [target, setTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [guesses, setGuesses] = useState([]);
  const [status, setStatus] = useState('playing');
  const [showSilhouette, setShowSilhouette] = useState(false);
  const [copied, setCopied] = useState(false);

  const initStatdle = useCallback(
    async (m) => {
      setLoading(true);
      setShowSilhouette(false);
      setCopied(false);
      await PokemonRepository.loadSpeciesNamesIndex();
      if (m === 'daily') {
        const lock = loadDailyLock(DAILY_STATDLE_KEY, todayKey);
        setDailyLock(lock);
        if (lock) {
          const t = await PokemonRepository.fetchPokemonById(lock.targetId);
          setTarget(t);
          setGuesses(lock.guesses || []);
          setStatus(lock.won ? 'won' : 'lost');
          setLoading(false);
          return;
        }
        const dailyId = getDailyIndex(1025, todayKey, '-statdle') + 1;
        const t = await PokemonRepository.fetchPokemonById(dailyId);
        setTarget(t);
        setGuesses([]);
        setQuery('');
        setStatus('playing');
        setLoading(false);
      } else {
        const pool = [];
        for (const g of selectedGens) {
          const r = GENERATION_RANGES.find((x) => x.gen === g);
          if (r) for (let i = r.start; i <= r.end; i++) pool.push(i);
        }
        const id = pool[Math.floor(Math.random() * pool.length)] || 25;
        const t = await PokemonRepository.fetchPokemonById(id);
        setTarget(t);
        setGuesses([]);
        setQuery('');
        setStatus('playing');
        setLoading(false);
      }
    },
    [selectedGens, todayKey]
  );

  useEffect(() => {
    initStatdle(mode);
  }, [mode, todayKey, initStatdle]);

  const excludeSet = useMemo(
    () => new Set(guesses.map((g) => g.id)),
    [guesses]
  );

  const suggestions = useMemo(() => {
    if (!query.trim() || status !== 'playing') return [];
    return PokemonRepository.searchByName(query, excludeSet, 6);
  }, [query, excludeSet, status]);

  const handleGuess = async (cand) => {
    if (status !== 'playing' || !target) return;
    const full = await PokemonRepository.fetchPokemonById(cand.id);
    if (!full) return;
    const next = [full, ...guesses];
    setGuesses(next);
    setQuery('');

    if (full.id === target.id) {
      setStatus('won');
      soundFx.win();
      onUnlockBadge?.('boulder');
      if (next.length <= 3) onUnlockBadge?.('marsh');
      if (mode === 'daily') {
        const lockObj = { won: true, targetId: target.id, guesses: next };
        saveDailyLock(DAILY_STATDLE_KEY, lockObj, todayKey);
        setDailyLock({ date: todayKey, ...lockObj });
        onDailyUpdate?.();
      }
      setStats((prev) => ({
        ...prev,
        played: prev.played + 1,
        won: prev.won + 1,
        currentStreak: prev.currentStreak + 1,
        maxStreak: Math.max(prev.maxStreak, prev.currentStreak + 1),
        bestScore: Math.max(
          prev.bestScore,
          (MAX_GUESSES - next.length + 1) * 200
        ),
      }));
    } else if (next.length >= MAX_GUESSES) {
      setStatus('lost');
      soundFx.error();
      if (mode === 'daily') {
        const lockObj = { won: false, targetId: target.id, guesses: next };
        saveDailyLock(DAILY_STATDLE_KEY, lockObj, todayKey);
        setDailyLock({ date: todayKey, ...lockObj });
        onDailyUpdate?.();
      }
      setStats((prev) => ({
        ...prev,
        played: prev.played + 1,
        currentStreak: 0,
      }));
    } else {
      soundFx.select();
    }
  };

  const getTypeCellState = (guessType, targetSlotType, targetOtherType) => {
    const gVal = guessType || 'Ninguno';
    const tVal = targetSlotType || 'Ninguno';
    if (gVal === tVal) return 'exact';
    if (guessType && guessType === targetOtherType) return 'partial';
    return 'miss';
  };

  const shareText = (() => {
    if (!target) return '';
    const rows = [...guesses]
      .reverse()
      .map((g) => {
        const cGen = g.generation === target.generation ? '🟩' : '⬛';
        const t1 = getTypeCellState(g.type1, target.type1, target.type2);
        const cT1 = t1 === 'exact' ? '🟩' : t1 === 'partial' ? '🟨' : '⬛';
        const t2 = getTypeCellState(g.type2, target.type2, target.type1);
        const cT2 = t2 === 'exact' ? '🟩' : t2 === 'partial' ? '🟨' : '⬛';
        const cH = g.height === target.height ? '🟩' : '⬛';
        const cW = g.weight === target.weight ? '🟩' : '⬛';
        const cB = g.totalStats === target.totalStats ? '🟩' : '⬛';
        return `${cGen}${cT1}${cT2}${cH}${cW}${cB}`;
      })
      .join('\n');

    return isEn
      ? `PUZZLEDEX — STATDLE (${
          mode === 'daily' ? todayKey : 'Free'
        })\n${
          status === 'won'
            ? `Solved in ${guesses.length}/${MAX_GUESSES}`
            : `X/${MAX_GUESSES}`
        }\n\n${rows}\n\n🎮 Play today's daily puzzle free:\n${getShareSiteUrl()}`
      : `PUZZLEDEX — STATDLE (${
          mode === 'daily' ? todayKey : 'Libre'
        })\n${
          status === 'won'
            ? `Adivinado en ${guesses.length}/${MAX_GUESSES}`
            : `X/${MAX_GUESSES}`
        }\n\n${rows}\n\n🎮 Juega gratis hoy:\n${getShareSiteUrl()}`;
  })();

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-5 py-6 flex flex-col items-center">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5 bg-[#0c1426] p-2 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              soundFx.click();
              setMode('daily');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'daily'
                ? 'bg-[#FACC15] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isEn ? 'Daily (1/day)' : 'Diario (1/día)'}</span>
          </button>
          <button
            onClick={() => {
              soundFx.click();
              setMode('free');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'free'
                ? 'bg-[#4ADE80] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <InfinityIcon className="w-4 h-4" />
            <span>{isEn ? 'Free Mode' : 'Modo Libre'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {status === 'playing' && guesses.length >= 3 && target && (
            <button
              onClick={() => {
                soundFx.click();
                setShowSilhouette((v) => !v);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-purple-950/70 border border-purple-500/50 text-xs font-bold text-purple-200 hover:bg-purple-900/70"
            >
              <Eye className="w-4 h-4" />
              <span>
                {showSilhouette
                  ? isEn
                    ? 'Hide silhouette'
                    : 'Ocultar silueta'
                  : isEn
                  ? 'Show silhouette'
                  : 'Ver silueta'}
              </span>
            </button>
          )}
          {mode === 'free' && (
            <button
              onClick={() => {
                soundFx.click();
                initStatdle('free');
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-bold text-emerald-300"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isEn ? 'New Pokémon' : 'Otro Pokémon'}</span>
            </button>
          )}
        </div>
      </div>

      {loading || !target ? (
        <div className="py-16 flex flex-col items-center gap-2 text-slate-400">
          <Loader2 className="w-8 h-8 text-[#FACC15] animate-spin" />
          <span className="text-sm font-bold">
            {isEn ? 'Picking mystery Pokémon...' : 'Buscando Pokémon oculto...'}
          </span>
        </div>
      ) : (
        <>
          {showSilhouette && status === 'playing' && (
            <div className="mb-4 p-4 rounded-2xl bg-[#0d162a] border border-purple-500/40 flex flex-col items-center animate-popIn">
              <span className="text-[11px] font-black uppercase tracking-wider text-purple-300 mb-2">
                {isEn
                  ? 'Silhouette Hint Unlocked'
                  : 'Pista de Silueta Desbloqueada'}
              </span>
              <img
                src={target.spriteUrl}
                alt="Silhouette"
                className="w-24 h-24 object-contain brightness-0 invert opacity-85 select-none pointer-events-none"
              />
            </div>
          )}

          {status === 'playing' && (
            <div className="relative w-full max-w-md mb-5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && suggestions.length > 0) {
                    e.preventDefault();
                    handleGuess(suggestions[0]);
                  }
                }}
                placeholder={
                  isEn
                    ? `Type Pokémon name or #Dex (${guesses.length}/${MAX_GUESSES})...`
                    : `Escribe nombre o #Pokédex (${guesses.length}/${MAX_GUESSES})...`
                }
                className="w-full px-4 py-3.5 rounded-xl bg-[#0e172a] border-2 border-slate-700 focus:border-[#FACC15] text-sm sm:text-base font-bold text-white focus:outline-none"
              />
              {suggestions.length > 0 && (
                <div className="absolute z-20 w-full mt-1.5 rounded-xl bg-[#0f192e] border border-slate-700 shadow-2xl overflow-hidden">
                  {suggestions.map((p) => {
                    const pName = localizePokemonName(p, lang);
                    return (
                      <button
                        key={p.id}
                        onClick={() => handleGuess(p)}
                        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-slate-800 text-left border-b border-slate-800 last:border-none"
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={p.spriteUrl}
                            alt={pName}
                            className="w-8 h-8 object-contain"
                          />
                          <span className="text-sm sm:text-base font-bold text-white">
                            {pName}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-slate-400">
                          #{p.id} • Gen {p.generation}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="flex items-center justify-center gap-4 mt-2 text-[11px] font-bold text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/70 inline-block" />
                  {isEn ? 'Exact' : 'Exacto'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/70 inline-block" />
                  {isEn ? 'Wrong slot' : 'Tipo en otro orden'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-slate-700 inline-block" />
                  {isEn ? 'No match' : 'No coincide'}
                </span>
              </div>
            </div>
          )}

          {status !== 'playing' && (
            <div className="w-full max-w-lg mb-5 p-5 rounded-2xl bg-[#0e1629] border border-slate-700 text-center space-y-3 animate-popIn">
              <div className="text-xs sm:text-sm font-black uppercase text-amber-400">
                {status === 'won'
                  ? isEn
                    ? `Caught in ${guesses.length} ${
                        guesses.length === 1 ? 'try' : 'tries'
                      }!`
                    : `¡Lo atrapaste en ${guesses.length} ${
                        guesses.length === 1 ? 'intento' : 'intentos'
                      }!`
                  : isEn
                  ? 'It got away! The Pokémon was:'
                  : 'Se escapó, el Pokémon era:'}
              </div>
              <div className="flex items-center justify-center gap-4">
                <img
                  src={target.spriteUrl}
                  alt={localizePokemonName(target, lang)}
                  className="w-20 h-20 object-contain"
                />
                <div className="text-left">
                  <div className="text-xl font-black text-white">
                    {localizePokemonName(target, lang)}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-300">
                    Gen {target.generation} •{' '}
                    {target.types.map((t) => localizeType(t, lang)).join(' / ')}
                  </div>
                  <div className="text-xs text-sky-400 font-bold mt-0.5">
                    {target.height} m • {target.weight} kg • BST{' '}
                    {target.totalStats}
                  </div>
                </div>
              </div>
              {mode === 'daily' && dailyLock && (
                <div>
                  <NextDailyCountdown countdown={countdown} lang={lang} />
                </div>
              )}
              <div className="flex flex-col items-center gap-3 pt-1">
                <ShareResultButtons text={shareText} lang={lang} />
                <button
                  onClick={() => {
                    soundFx.click();
                    setMode('free');
                    initStatdle('free');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#4ADE80] hover:bg-emerald-300 text-slate-950 font-extrabold text-sm"
                >
                  {isEn ? 'Play Free Mode' : 'Jugar en Modo Libre'}
                </button>
              </div>
            </div>
          )}

          {guesses.length > 0 && (
            <div className="w-full overflow-x-auto space-y-2">
              <div className="grid grid-cols-7 gap-2 min-w-[640px] text-center text-[11px] font-black uppercase tracking-wider text-slate-400 px-1">
                <div>Pokémon</div>
                <div>Gen</div>
                <div>{isEn ? 'Type 1' : 'Tipo 1'}</div>
                <div>{isEn ? 'Type 2' : 'Tipo 2'}</div>
                <div>{isEn ? 'Height' : 'Altura'}</div>
                <div>{isEn ? 'Weight' : 'Peso'}</div>
                <div>{isEn ? 'Total BST' : 'Total Stats'}</div>
              </div>

              {guesses.map((g) => {
                const gName = localizePokemonName(g, lang);
                const t1State = getTypeCellState(
                  g.type1,
                  target.type1,
                  target.type2
                );
                const t2State = getTypeCellState(
                  g.type2,
                  target.type2,
                  target.type1
                );
                return (
                  <div
                    key={g.id}
                    className="grid grid-cols-7 gap-2 min-w-[640px] text-center text-xs sm:text-sm font-extrabold animate-popIn"
                  >
                    <div className="p-2 rounded-xl bg-slate-900 border border-slate-700 flex flex-col items-center justify-center">
                      <img
                        src={g.spriteUrl}
                        alt={gName}
                        className="w-9 h-9 object-contain"
                      />
                      <span className="text-[11px] truncate max-w-full mt-0.5">
                        {gName}
                      </span>
                    </div>
                    <div
                      className={`p-2 rounded-xl border flex flex-col justify-center ${
                        g.generation === target.generation
                          ? 'bg-emerald-600/35 border-emerald-400'
                          : 'bg-slate-900 border-slate-700'
                      }`}
                    >
                      <span>Gen {g.generation}</span>
                      {g.generation !== target.generation && (
                        <span className="text-[11px] text-amber-400">
                          {target.generation > g.generation
                            ? isEn
                              ? '↑ Later'
                              : '↑ Mayor'
                            : isEn
                            ? '↓ Earlier'
                            : '↓ Menor'}
                        </span>
                      )}
                    </div>
                    <div
                      className={`p-2 rounded-xl border flex items-center justify-center ${
                        t1State === 'exact'
                          ? 'bg-emerald-600/35 border-emerald-400'
                          : t1State === 'partial'
                          ? 'bg-amber-500/30 border-amber-400 text-amber-200'
                          : 'bg-slate-900 border-slate-700'
                      }`}
                    >
                      {localizeType(g.type1, lang)}
                    </div>
                    <div
                      className={`p-2 rounded-xl border flex items-center justify-center ${
                        t2State === 'exact'
                          ? 'bg-emerald-600/35 border-emerald-400'
                          : t2State === 'partial'
                          ? 'bg-amber-500/30 border-amber-400 text-amber-200'
                          : 'bg-slate-900 border-slate-700'
                      }`}
                    >
                      {localizeType(g.type2, lang)}
                    </div>
                    <div
                      className={`p-2 rounded-xl border flex flex-col justify-center ${
                        g.height === target.height
                          ? 'bg-emerald-600/35 border-emerald-400'
                          : 'bg-slate-900 border-slate-700'
                      }`}
                    >
                      <span>{g.height} m</span>
                      {g.height !== target.height && (
                        <span className="text-[11px] text-amber-400">
                          {target.height > g.height
                            ? isEn
                              ? '↑ Taller'
                              : '↑ Más alto'
                            : isEn
                            ? '↓ Shorter'
                            : '↓ Más bajo'}
                        </span>
                      )}
                    </div>
                    <div
                      className={`p-2 rounded-xl border flex flex-col justify-center ${
                        g.weight === target.weight
                          ? 'bg-emerald-600/35 border-emerald-400'
                          : 'bg-slate-900 border-slate-700'
                      }`}
                    >
                      <span>{g.weight} kg</span>
                      {g.weight !== target.weight && (
                        <span className="text-[11px] text-amber-400">
                          {target.weight > g.weight
                            ? isEn
                              ? '↑ Heavier'
                              : '↑ Más pesado'
                            : isEn
                            ? '↓ Lighter'
                            : '↓ Más ligero'}
                        </span>
                      )}
                    </div>
                    <div
                      className={`p-2 rounded-xl border flex flex-col justify-center ${
                        g.totalStats === target.totalStats
                          ? 'bg-emerald-600/35 border-emerald-400'
                          : 'bg-slate-900 border-slate-700'
                      }`}
                    >
                      <span>{g.totalStats}</span>
                      {g.totalStats !== target.totalStats && (
                        <span className="text-[11px] text-amber-400">
                          {target.totalStats > g.totalStats
                            ? isEn
                              ? '↑ Higher'
                              : '↑ Más alto'
                            : isEn
                            ? '↓ Lower'
                            : '↓ Más bajo'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ============================================================================
// components/PyramidGame.jsx
// ============================================================================
const RANKING_METRICS = [
  { id: 'total', labelEs: 'Suma Total', labelEn: 'Base Stat Total', unitEs: 'pts', unitEn: 'BST', get: (p) => p.totalStats },
  { id: 'atk', labelEs: 'Ataque', labelEn: 'Attack', unitEs: 'ATQ', unitEn: 'ATK', get: (p) => p.stats.atk },
  { id: 'spe', labelEs: 'Velocidad', labelEn: 'Speed', unitEs: 'VEL', unitEn: 'SPE', get: (p) => p.stats.spe },
  { id: 'spa', labelEs: 'At. Especial', labelEn: 'Sp. Atk', unitEs: 'AT.E', unitEn: 'SPA', get: (p) => p.stats.spa },
  { id: 'def', labelEs: 'Defensa', labelEn: 'Defense', unitEs: 'DEF', unitEn: 'DEF', get: (p) => p.stats.def },
  { id: 'hp', labelEs: 'PS (Vida)', labelEn: 'HP', unitEs: 'PS', unitEn: 'HP', get: (p) => p.stats.hp },
  { id: 'weight', labelEs: 'Peso', labelEn: 'Weight', unitEs: 'kg', unitEn: 'kg', get: (p) => p.weight },
];

function PyramidGame({
  setStats,
  selectedGens,
  onInspectPokemon,
  todayKey,
  countdown,
  onDailyUpdate,
  onUnlockBadge,
  lang = 'es',
}) {
  const isEn = lang === 'en';
  const [mode, setMode] = useState('daily');
  const [metricId, setMetricId] = useState('total');
  const [practiceSeed, setPracticeSeed] = useState(() => Date.now());
  const [dailyLock, setDailyLock] = useState(() =>
    loadDailyLock(DAILY_PYRAMID_KEY, todayKey)
  );
  const [slots, setSlots] = useState(Array(10).fill(null));
  const [selectedBankPokemon, setSelectedBankPokemon] = useState(null);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [slotResults, setSlotResults] = useState(Array(10).fill(null));
  const [copied, setCopied] = useState(false);
  const [dragPayload, setDragPayload] = useState(null);

  const activeMetric = useMemo(() => {
    if (mode === 'daily') return RANKING_METRICS[0];
    return RANKING_METRICS.find((m) => m.id === metricId) || RANKING_METRICS[0];
  }, [mode, metricId]);

  const metricLabel = isEn ? activeMetric.labelEn : activeMetric.labelEs;
  const metricUnit = isEn ? activeMetric.unitEn : activeMetric.unitEs;

  const pool = useMemo(() => {
    const allLoaded = PokemonRepository.getAllLoaded();
    const filtered = allLoaded.filter((p) =>
      selectedGens.includes(p.generation)
    );
    const source = filtered.length >= 25 ? filtered : allLoaded;

    const rand =
      mode === 'daily'
        ? createSeededRandom(`pyramid-daily-${todayKey}`)
        : createSeededRandom(`pyramid-free-${metricId}-${practiceSeed}`);

    const shuffled = [...source].sort(() => rand() - 0.5);
    const picked = [];
    const usedValues = new Set();

    for (const p of shuffled) {
      const val = activeMetric.get(p);
      if (!usedValues.has(val)) {
        usedValues.add(val);
        picked.push(p);
        if (picked.length === 10) break;
      }
    }
    return picked;
  }, [mode, todayKey, practiceSeed, selectedGens, metricId, activeMetric]);

  const expectedOrder = useMemo(() => {
    return [...pool].sort((a, b) => activeMetric.get(b) - activeMetric.get(a));
  }, [pool, activeMetric]);

  useEffect(() => {
    if (mode === 'daily') {
      const lock = loadDailyLock(DAILY_PYRAMID_KEY, todayKey);
      setDailyLock(lock);
      if (lock && Array.isArray(lock.slotIds) && lock.slotIds.length === 10) {
        const restoredSlots = lock.slotIds.map(
          (id) => PokemonRepository.byId[id] || null
        );
        setSlots(restoredSlots);
        setSlotResults(lock.slotResults || Array(10).fill(false));
        setSubmitted(true);
        setSelectedBankPokemon(null);
        setSelectedSlotIdx(null);
        return;
      }
    }
    setSlots(Array(10).fill(null));
    setSelectedBankPokemon(null);
    setSelectedSlotIdx(null);
    setSubmitted(false);
    setSlotResults(Array(10).fill(null));
    setCopied(false);
  }, [mode, practiceSeed, todayKey, metricId]);

  const placedIds = useMemo(
    () => new Set(slots.filter(Boolean).map((p) => p.id)),
    [slots]
  );
  const bankPokemon = useMemo(
    () => pool.filter((p) => !placedIds.has(p.id)),
    [pool, placedIds]
  );
  const allPlaced = slots.every(Boolean);

  const handleBankClick = (pokemon) => {
    if (submitted) return;
    soundFx.select();
    if (selectedSlotIdx !== null) {
      const next = [...slots];
      next[selectedSlotIdx] = pokemon;
      setSlots(next);
      setSelectedSlotIdx(null);
      setSelectedBankPokemon(null);
      return;
    }
    setSelectedBankPokemon((prev) =>
      prev?.id === pokemon.id ? null : pokemon
    );
  };

  const handleSlotClick = (idx) => {
    if (submitted) return;
    const occupant = slots[idx];

    if (selectedBankPokemon) {
      soundFx.select();
      const next = [...slots];
      next[idx] = selectedBankPokemon;
      setSlots(next);
      setSelectedBankPokemon(null);
      setSelectedSlotIdx(null);
      return;
    }

    if (selectedSlotIdx !== null) {
      if (selectedSlotIdx === idx) {
        setSelectedSlotIdx(null);
        return;
      }
      soundFx.select();
      const next = [...slots];
      const temp = next[idx];
      next[idx] = next[selectedSlotIdx];
      next[selectedSlotIdx] = temp;
      setSlots(next);
      setSelectedSlotIdx(null);
      return;
    }

    if (occupant) {
      soundFx.click();
      setSelectedSlotIdx(idx);
    }
  };

  const handleDropOnSlot = (e, targetIdx) => {
    e.preventDefault();
    if (submitted || !dragPayload) return;
    soundFx.select();
    const next = [...slots];
    if (dragPayload.from === 'bank') {
      next[targetIdx] = dragPayload.pokemon;
    } else if (dragPayload.from === 'slot') {
      const srcIdx = dragPayload.slotIdx;
      const temp = next[targetIdx];
      next[targetIdx] = next[srcIdx];
      next[srcIdx] = temp;
    }
    setSlots(next);
    setDragPayload(null);
    setSelectedBankPokemon(null);
    setSelectedSlotIdx(null);
  };

  const handleReturnToBank = (e, idx) => {
    e.stopPropagation();
    if (submitted) return;
    soundFx.click();
    const next = [...slots];
    next[idx] = null;
    setSlots(next);
    if (selectedSlotIdx === idx) setSelectedSlotIdx(null);
  };

  const handleVerifyOnce = () => {
    if (!allPlaced || submitted) return;
    const results = slots.map(
      (p, idx) => p && expectedOrder[idx] && p.id === expectedOrder[idx].id
    );
    const correctCount = results.filter(Boolean).length;
    const isPerfect = correctCount === 10;

    setSlotResults(results);
    setSubmitted(true);
    setSelectedBankPokemon(null);
    setSelectedSlotIdx(null);
    if (isPerfect) {
      soundFx.win();
      onUnlockBadge?.('volcano');
    } else if (correctCount >= 6) soundFx.success();
    else soundFx.error();
    onUnlockBadge?.('boulder');

    if (mode === 'daily') {
      const lockObj = {
        won: isPerfect,
        correctCount,
        slotIds: slots.map((p) => p.id),
        slotResults: results,
      };
      saveDailyLock(DAILY_PYRAMID_KEY, lockObj, todayKey);
      setDailyLock({ date: todayKey, ...lockObj });
      onDailyUpdate?.();
    }

    const score = correctCount * 120 + (isPerfect ? 500 : 0);
    setStats((prev) => ({
      ...prev,
      played: prev.played + 1,
      won: prev.won + (isPerfect ? 1 : 0),
      currentStreak: isPerfect ? prev.currentStreak + 1 : 0,
      maxStreak: Math.max(
        prev.maxStreak,
        isPerfect ? prev.currentStreak + 1 : 0
      ),
      bestScore: Math.max(prev.bestScore, score),
    }));
  };

  const shareText = (() => {
    const cCount = slotResults.filter(Boolean).length;
    const rowsEmoji = [
      slotResults[0] ? '🟨' : '🟥',
      [1, 2].map((i) => (slotResults[i] ? '🟩' : '🟥')).join(''),
      [3, 4, 5].map((i) => (slotResults[i] ? '🟩' : '🟥')).join(''),
      [6, 7, 8, 9].map((i) => (slotResults[i] ? '🟩' : '🟥')).join(''),
    ].join('\n');

    return isEn
      ? `PUZZLEDEX — PYRAMID (${
          mode === 'daily' ? todayKey : `Practice • ${metricLabel}`
        })\nScore: ${cCount}/10\n\n${rowsEmoji}\n\n🎮 Play today's daily puzzle free:\n${getShareSiteUrl()}`
      : `PUZZLEDEX — PIRÁMIDE (${
          mode === 'daily' ? todayKey : `Práctica • ${metricLabel}`
        })\nAciertos: ${cCount}/10\n\n${rowsEmoji}\n\n🎮 Juega gratis hoy:\n${getShareSiteUrl()}`;
  })();

  const pyramidRows = isEn
    ? [
        { label: 'TOP • HIGHEST (#1)', indices: [0] },
        { label: 'TIER 2 (#2 — #3)', indices: [1, 2] },
        { label: 'TIER 3 (#4 — #6)', indices: [3, 4, 5] },
        { label: 'BASE • LOWEST (#7 — #10)', indices: [6, 7, 8, 9] },
      ]
    : [
        { label: 'CIMA • MAYOR VALOR (#1)', indices: [0] },
        { label: 'NIVEL 2 (#2 — #3)', indices: [1, 2] },
        { label: 'NIVEL 3 (#4 — #6)', indices: [3, 4, 5] },
        { label: 'BASE • MENOR VALOR (#7 — #10)', indices: [6, 7, 8, 9] },
      ];

  const correctCount = slotResults.filter(Boolean).length;

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-5 py-6 flex flex-col items-center">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-4 bg-[#0c1426] p-2 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              soundFx.click();
              setMode('daily');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'daily'
                ? 'bg-[#FACC15] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isEn ? 'Daily (1 try/day)' : 'Diario (1 intento/día)'}</span>
          </button>
          <button
            onClick={() => {
              soundFx.click();
              setMode('practice');
              setPracticeSeed(Date.now());
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'practice'
                ? 'bg-[#4ADE80] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <InfinityIcon className="w-4 h-4" />
            <span>{isEn ? 'Free Practice' : 'Práctica Libre'}</span>
          </button>
        </div>

        {!submitted ? (
          <button
            onClick={() => {
              soundFx.click();
              setSlots(Array(10).fill(null));
              setSelectedBankPokemon(null);
              setSelectedSlotIdx(null);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-bold text-slate-200"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isEn ? 'Clear' : 'Vaciar'}</span>
          </button>
        ) : (
          <button
            onClick={() => {
              soundFx.click();
              setMode('practice');
              setPracticeSeed(Date.now());
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-bold text-emerald-300"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isEn ? 'New Pyramid' : 'Nueva Pirámide'}</span>
          </button>
        )}
      </div>

      {mode === 'practice' && (
        <div className="w-full flex flex-wrap items-center justify-center gap-1.5 mb-5">
          {RANKING_METRICS.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                soundFx.click();
                setMetricId(m.id);
                setPracticeSeed(Date.now());
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                metricId === m.id
                  ? 'bg-sky-400 text-slate-950 border-sky-300'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
              }`}
            >
              {isEn ? `Rank by: ${m.labelEn}` : `Ordenar por: ${m.labelEs}`}
            </button>
          ))}
        </div>
      )}

      <div className="text-center mb-5">
        <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
          {isEn ? `Stat Pyramid • ${metricLabel}` : `Pirámide • ${metricLabel}`}
        </h2>
        <p className="text-sm sm:text-base text-slate-300 mt-1.5">
          {isEn ? (
            <>
              Place the Pokémon with the{' '}
              <strong className="text-[#FACC15]">highest {metricLabel} (#1)</strong>{' '}
              at the top down to the lowest (#10). Drag or tap to place.
            </>
          ) : (
            <>
              Coloca arriba (#1) al Pokémon con{' '}
              <strong className="text-[#FACC15]">mayor {metricLabel}</strong> y
              baja hasta el menor (#10). Arrastra o toca para colocar.
            </>
          )}
        </p>
      </div>

      {submitted && (
        <div
          className={`w-full mb-5 p-5 rounded-2xl border text-center space-y-3 animate-popIn ${
            correctCount === 10
              ? 'bg-emerald-950/50 border-emerald-500/60'
              : 'bg-[#0e1629] border-slate-700'
          }`}
        >
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs sm:text-sm font-black text-[#FACC15]">
            <Trophy className="w-4 h-4" />
            <span>
              {isEn
                ? `YOU GOT ${correctCount} OUT OF 10 SPOTS RIGHT`
                : `ACERTASTE ${correctCount} DE 10 PUESTOS`}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white">
            {correctCount === 10
              ? isEn
                ? 'Flawless 10/10! Perfect Pyramid.'
                : '¡Clavaste los 10 puestos! Pirámide perfecta.'
              : isEn
              ? 'Check the official ranking below.'
              : 'Revisa abajo el ranking oficial.'}
          </h3>
          {mode === 'daily' && dailyLock && (
            <div className="pt-1">
              <NextDailyCountdown countdown={countdown} lang={lang} />
            </div>
          )}
          <div className="flex flex-col items-center gap-3 pt-1">
            <ShareResultButtons text={shareText} lang={lang} />
            <button
              onClick={() => {
                soundFx.click();
                setMode('practice');
                setPracticeSeed(Date.now());
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm"
            >
              {isEn ? 'Play another' : 'Jugar otra'}
            </button>
          </div>
        </div>
      )}

      {/* Estructura Visual de la Pirámide */}
      <div className="w-full space-y-3.5 bg-[#091020] border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
        {pyramidRows.map((row, rIdx) => (
          <div key={rIdx} className="flex flex-col items-center">
            <span className="text-[11px] font-black tracking-widest text-slate-400 mb-1.5">
              {row.label}
            </span>
            <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3.5 w-full">
              {row.indices.map((idx) => {
                const occupant = slots[idx];
                const occName = occupant ? localizePokemonName(occupant, lang) : '';
                const isSelectedSlot = selectedSlotIdx === idx;
                const isCorrect = submitted ? slotResults[idx] : null;
                const expectedPokemon = expectedOrder[idx];

                return (
                  <div
                    key={idx}
                    draggable={Boolean(occupant && !submitted)}
                    onDragStart={() =>
                      occupant &&
                      setDragPayload({ from: 'slot', slotIdx: idx, pokemon: occupant })
                    }
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDropOnSlot(e, idx)}
                    onClick={() => handleSlotClick(idx)}
                    className={`relative w-28 sm:w-36 h-28 sm:h-32 rounded-2xl border-2 flex flex-col items-center justify-center p-2 transition-all select-none ${
                      submitted
                        ? isCorrect
                          ? 'bg-emerald-950/60 border-emerald-400 text-white'
                          : 'bg-rose-950/60 border-rose-500 text-white'
                        : isSelectedSlot
                        ? 'bg-[#1a2c4e] border-[#FACC15] -translate-y-1 shadow-[0_0_16px_rgba(250,204,21,0.35)] cursor-pointer'
                        : occupant
                        ? 'bg-[#101b33] border-slate-700 hover:border-sky-400 cursor-grab active:cursor-grabbing'
                        : selectedBankPokemon || selectedSlotIdx !== null
                        ? 'bg-slate-900/90 border-dashed border-[#FACC15]/70 hover:bg-amber-500/10 cursor-pointer'
                        : 'bg-slate-950/80 border-dashed border-slate-800 cursor-pointer'
                    }`}
                  >
                    <span
                      className={`absolute top-1.5 left-2.5 text-xs font-black ${
                        idx === 0 ? 'text-[#FACC15]' : 'text-slate-400'
                      }`}
                    >
                      #{idx + 1}
                    </span>

                    {occupant && !submitted && (
                      <button
                        type="button"
                        onClick={(e) => handleReturnToBank(e, idx)}
                        title={isEn ? 'Remove' : 'Quitar'}
                        className="absolute top-1.5 right-1.5 p-1 rounded-full bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {occupant ? (
                      <>
                        <img
                          src={occupant.spriteUrl}
                          alt={occName}
                          className="w-12 h-12 sm:w-14 sm:h-14 object-contain pointer-events-none"
                        />
                        <span className="text-xs sm:text-sm font-extrabold truncate max-w-full mt-0.5">
                          {occName}
                        </span>
                        {submitted ? (
                          <span
                            className={`text-[11px] font-black ${
                              isCorrect ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {activeMetric.get(occupant)} {metricUnit}{' '}
                            {!isCorrect && expectedPokemon
                              ? `(#${
                                  expectedOrder.findIndex(
                                    (x) => x.id === occupant.id
                                  ) + 1
                                })`
                              : '✓'}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Gen {occupant.generation}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-xs font-bold text-slate-500 text-center">
                        {selectedBankPokemon || selectedSlotIdx !== null
                          ? isEn
                            ? 'Place here'
                            : 'Poner aquí'
                          : isEn
                          ? 'Empty'
                          : 'Vacío'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Banco */}
      {!submitted && (
        <div className="w-full mt-5 bg-[#0c1426] border border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
            <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-300">
              {isEn
                ? `To place (${bankPokemon.length}) — Drag or tap a Pokémon`
                : `Por colocar (${bankPokemon.length}) — Arrastra o toca un Pokémon`}
            </span>
            <button
              type="button"
              disabled={!allPlaced}
              onClick={handleVerifyOnce}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full font-black text-xs sm:text-sm uppercase tracking-wide transition-all ${
                allPlaced
                  ? 'bg-[#FACC15] hover:bg-yellow-300 text-slate-950 shadow-[0_0_20px_rgba(250,204,21,0.4)] cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isEn ? 'Submit Pyramid' : 'Comprobar Pirámide'}</span>
            </button>
          </div>

          {bankPokemon.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {bankPokemon.map((p) => {
                const pName = localizePokemonName(p, lang);
                const isPicked = selectedBankPokemon?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    draggable
                    onDragStart={() =>
                      setDragPayload({ from: 'bank', pokemon: p })
                    }
                    onClick={() => handleBankClick(p)}
                    className={`relative flex flex-col items-center p-3 rounded-xl border-2 transition-all cursor-grab active:cursor-grabbing ${
                      isPicked
                        ? 'bg-[#1a2c4e] border-[#FACC15] -translate-y-1 shadow-lg'
                        : 'bg-[#091020] hover:bg-[#131f3a] border-slate-800'
                    }`}
                  >
                    <img
                      src={p.spriteUrl}
                      alt={pName}
                      className="w-14 h-14 object-contain pointer-events-none"
                    />
                    <span className="text-xs sm:text-sm font-extrabold text-white truncate max-w-full mt-1">
                      {pName}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {p.types.map((t) => localizeType(t, lang)).join(' / ')}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-xs sm:text-sm font-bold text-emerald-400 py-2">
              {isEn
                ? 'Ready! You can swap any two slots or press Submit Pyramid.'
                : '¡Listo! Puedes intercambiar casillas arrastrándolas o darle a Comprobar Pirámide.'}
            </p>
          )}
        </div>
      )}

      {submitted && (
        <div className="w-full mt-5 bg-[#0c1426] border border-slate-800 rounded-2xl p-4 sm:p-5">
          <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#FACC15] mb-3 text-center">
            {isEn
              ? 'Official Order (Highest #1 to Lowest #10)'
              : 'Orden Correcto (De Mayor #1 a Menor #10)'}
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {expectedOrder.map((p, idx) => {
              const pName = localizePokemonName(p, lang);
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => onInspectPokemon(p.id)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-[#070d1a] hover:bg-slate-800 border border-slate-800 text-left transition-colors"
                >
                  <span className="text-xs sm:text-sm font-black text-[#FACC15]">
                    #{idx + 1}
                  </span>
                  <img
                    src={p.spriteUrl}
                    alt={pName}
                    className="w-9 h-9 object-contain"
                  />
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-white truncate">
                      {pName}
                    </div>
                    <div className="text-[11px] font-black text-sky-400">
                      {activeMetric.get(p)} {metricUnit}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// components/GridGame.jsx
// ============================================================================
const GRID_CRITERIA = [
  ...['Agua', 'Fuego', 'Planta', 'Dragón', 'Acero', 'Hada', 'Fantasma', 'Siniestro', 'Psíquico', 'Lucha', 'Tierra', 'Volador', 'Eléctrico', 'Roca', 'Hielo', 'Veneno', 'Bicho', 'Normal'].map(
    (type) => ({
      id: `type_${type}`,
      group: 'type',
      labelEs: type,
      labelEn: localizeType(type, 'en'),
      sublabelEs: 'Tipo',
      sublabelEn: 'Type',
      badgeClass: TYPE_COLORS[type] || 'bg-slate-800 text-slate-200 border-slate-700',
      check: (p) => p.types.includes(type),
    })
  ),
  ...GENERATION_RANGES.map((g) => ({
    id: `gen_${g.gen}`,
    group: 'gen',
    labelEs: `Gen ${g.roman}`,
    labelEn: `Gen ${g.roman}`,
    sublabelEs: g.region,
    sublabelEn: localizeRegion(g.region, 'en'),
    badgeClass: 'bg-indigo-950/70 text-indigo-200 border-indigo-500/40',
    check: (p) => p.generation === g.gen,
  })),
  {
    id: 'trait_monotype',
    group: 'type_count',
    labelEs: 'Un solo tipo',
    labelEn: 'Monotype',
    sublabelEs: 'Monotipo',
    sublabelEn: '1 Type',
    badgeClass: 'bg-slate-800 text-slate-200 border-slate-600',
    check: (p) => p.types.length === 1,
  },
  {
    id: 'trait_dualtype',
    group: 'type_count',
    labelEs: 'Doble tipo',
    labelEn: 'Dual-Type',
    sublabelEs: '2 Tipos',
    sublabelEn: '2 Types',
    badgeClass: 'bg-slate-800 text-sky-200 border-sky-500/40',
    check: (p) => p.types.length === 2,
  },
  {
    id: 'trait_legendary',
    group: 'rarity',
    labelEs: 'Legendario',
    labelEn: 'Legendary',
    sublabelEs: 'o Singular',
    sublabelEn: 'or Mythical',
    badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-500/40',
    check: (p) => LEGENDARY_OR_MYTHICAL_IDS.has(p.id),
  },
  {
    id: 'trait_starter',
    group: 'starter',
    labelEs: 'Inicial',
    labelEn: 'Starter',
    sublabelEs: 'Línea evolutiva',
    sublabelEn: 'Evolution line',
    badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40',
    check: (p) => STARTER_IDS.has(p.id),
  },
  {
    id: 'trait_bst_550',
    group: 'bst',
    labelEs: 'Stats ≥ 550',
    labelEn: 'BST ≥ 550',
    sublabelEs: 'Suma Total',
    sublabelEn: 'Base Total',
    badgeClass: 'bg-purple-950/70 text-purple-200 border-purple-500/40',
    check: (p) => p.totalStats >= 550,
  },
  {
    id: 'trait_spe_100',
    group: 'spe',
    labelEs: 'VEL ≥ 100',
    labelEn: 'SPE ≥ 100',
    sublabelEs: 'Rápido',
    sublabelEn: 'Fast',
    badgeClass: 'bg-cyan-950/70 text-cyan-200 border-cyan-500/40',
    check: (p) => p.stats.spe >= 100,
  },
  {
    id: 'trait_atk_110',
    group: 'atk',
    labelEs: 'ATQ ≥ 110',
    labelEn: 'ATK ≥ 110',
    sublabelEs: 'Fuerte',
    sublabelEn: 'Strong',
    badgeClass: 'bg-rose-950/70 text-rose-200 border-rose-500/40',
    check: (p) => p.stats.atk >= 110,
  },
  {
    id: 'trait_heavy_100',
    group: 'weight',
    labelEs: 'Peso ≥ 100 kg',
    labelEn: 'Weight ≥ 100 kg',
    sublabelEs: 'Pesado',
    sublabelEn: 'Heavy',
    badgeClass: 'bg-stone-800 text-stone-200 border-stone-500/40',
    check: (p) => p.weight >= 100,
  },
  {
    id: 'trait_light_30',
    group: 'weight',
    labelEs: 'Peso ≤ 30 kg',
    labelEn: 'Weight ≤ 30 kg',
    sublabelEs: 'Ligero',
    sublabelEn: 'Light',
    badgeClass: 'bg-teal-950/70 text-teal-200 border-teal-500/40',
    check: (p) => p.weight <= 30,
  },
  {
    id: 'trait_pseudo',
    group: 'rarity',
    labelEs: 'Pseudolegend.',
    labelEn: 'Pseudo-Legend',
    sublabelEs: '600 Stats',
    sublabelEn: '600 BST',
    badgeClass: 'bg-blue-950/70 text-blue-200 border-blue-500/40',
    check: (p) => PSEUDO_LEGENDARY_IDS.has(p.id),
  },
  {
    id: 'trait_fossil',
    group: 'origin',
    labelEs: 'Fósil',
    labelEn: 'Fossil',
    sublabelEs: 'Prehistórico',
    sublabelEn: 'Prehistoric',
    badgeClass: 'bg-amber-950/70 text-amber-200 border-amber-600/40',
    check: (p) => FOSSIL_IDS.has(p.id),
  },
  {
    id: 'trait_paradox',
    group: 'origin',
    labelEs: 'Paradoja',
    labelEn: 'Paradox',
    sublabelEs: 'Pasado/Futuro',
    sublabelEn: 'Past/Future',
    badgeClass: 'bg-fuchsia-950/70 text-fuchsia-200 border-fuchsia-500/40',
    check: (p) => PARADOX_IDS.has(p.id),
  },
  {
    id: 'trait_mega',
    group: 'gimmick',
    labelEs: 'Tiene Mega',
    labelEn: 'Has Mega',
    sublabelEs: 'Megaevolución',
    sublabelEn: 'Mega Evo',
    badgeClass: 'bg-pink-950/70 text-pink-200 border-pink-500/40',
    check: (p) => MEGA_IDS.has(p.id),
  },
  {
    id: 'trait_gmax',
    group: 'gimmick',
    labelEs: 'Gigamax',
    labelEn: 'Gigantamax',
    sublabelEs: 'Forma Galar',
    sublabelEn: 'G-Max Form',
    badgeClass: 'bg-red-950/70 text-red-200 border-red-500/40',
    check: (p) => GMAX_IDS.has(p.id),
  },
  {
    id: 'trait_regional',
    group: 'gimmick',
    labelEs: 'Forma Regional',
    labelEn: 'Regional Form',
    sublabelEs: 'Alola/Galar+',
    sublabelEn: 'Alola/Galar+',
    badgeClass: 'bg-violet-950/70 text-violet-200 border-violet-500/40',
    check: (p) => REGIONAL_FORM_IDS.has(p.id),
  },
  {
    id: 'trait_single_stage',
    group: 'evo_stage',
    labelEs: 'Sin Evolución',
    labelEn: 'Single Stage',
    sublabelEs: 'Etapa única',
    sublabelEn: 'No Evo Line',
    badgeClass: 'bg-slate-800 text-amber-200 border-amber-500/40',
    check: (p) => SINGLE_STAGE_IDS.has(p.id),
  },
  {
    id: 'trait_hp_100',
    group: 'hp',
    labelEs: 'PS ≥ 100',
    labelEn: 'HP ≥ 100',
    sublabelEs: 'Tanque',
    sublabelEn: 'High HP',
    badgeClass: 'bg-emerald-950/70 text-emerald-200 border-emerald-500/40',
    check: (p) => p.stats.hp >= 100,
  },
  {
    id: 'trait_def_100',
    group: 'def',
    labelEs: 'DEF ≥ 100',
    labelEn: 'DEF ≥ 100',
    sublabelEs: 'Muralla',
    sublabelEn: 'Bulky',
    badgeClass: 'bg-orange-950/70 text-orange-200 border-orange-500/40',
    check: (p) => p.stats.def >= 100,
  },
  {
    id: 'trait_spa_110',
    group: 'spa',
    labelEs: 'AT.E ≥ 110',
    labelEn: 'SPA ≥ 110',
    sublabelEs: 'Especial',
    sublabelEn: 'Sp. Attacker',
    badgeClass: 'bg-sky-950/70 text-sky-200 border-sky-500/40',
    check: (p) => p.stats.spa >= 110,
  },
  {
    id: 'trait_spd_100',
    group: 'spd',
    labelEs: 'DF.E ≥ 100',
    labelEn: 'SPD ≥ 100',
    sublabelEs: 'Escudo Esp.',
    sublabelEn: 'Sp. Wall',
    badgeClass: 'bg-indigo-950/70 text-indigo-200 border-indigo-400/40',
    check: (p) => p.stats.spd >= 100,
  },
  {
    id: 'trait_spe_slow',
    group: 'spe',
    labelEs: 'VEL ≤ 60',
    labelEn: 'SPE ≤ 60',
    sublabelEs: 'Lento',
    sublabelEn: 'Slow',
    badgeClass: 'bg-slate-800 text-slate-300 border-slate-500/40',
    check: (p) => p.stats.spe <= 60,
  },
  {
    id: 'trait_bst_low',
    group: 'bst',
    labelEs: 'Stats ≤ 490',
    labelEn: 'BST ≤ 490',
    sublabelEs: 'Suma Baja',
    sublabelEn: 'Lower BST',
    badgeClass: 'bg-zinc-800 text-zinc-200 border-zinc-500/40',
    check: (p) => p.totalStats <= 490,
  },
  {
    id: 'trait_tall_2m',
    group: 'height',
    labelEs: 'Altura ≥ 2.0 m',
    labelEn: 'Height ≥ 2.0 m',
    sublabelEs: 'Gigante',
    sublabelEn: 'Tall',
    badgeClass: 'bg-amber-950/70 text-amber-200 border-amber-500/40',
    check: (p) => p.height >= 2.0,
  },
  {
    id: 'trait_short_08m',
    group: 'height',
    labelEs: 'Altura ≤ 0.8 m',
    labelEn: 'Height ≤ 0.8 m',
    sublabelEs: 'Pequeño',
    sublabelEn: 'Small',
    badgeClass: 'bg-lime-950/70 text-lime-200 border-lime-500/40',
    check: (p) => p.height <= 0.8,
  },
  {
    id: 'egg_dragon',
    group: 'egg',
    labelEs: 'Huevo Dragón',
    labelEn: 'Dragon Egg',
    sublabelEs: 'Grupo Huevo',
    sublabelEn: 'Egg Group',
    badgeClass: 'bg-blue-950/70 text-blue-300 border-blue-500/40',
    check: (p) => p.eggGroups.includes('Dragón'),
  },
  {
    id: 'egg_monster',
    group: 'egg',
    labelEs: 'Huevo Monstruo',
    labelEn: 'Monster Egg',
    sublabelEs: 'Grupo Huevo',
    sublabelEn: 'Egg Group',
    badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40',
    check: (p) => p.eggGroups.includes('Monstruo'),
  },
  {
    id: 'egg_field',
    group: 'egg',
    labelEs: 'Huevo Campo',
    labelEn: 'Field Egg',
    sublabelEs: 'Grupo Huevo',
    sublabelEn: 'Egg Group',
    badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-500/40',
    check: (p) => p.eggGroups.includes('Campo'),
  },
  {
    id: 'egg_water1',
    group: 'egg',
    labelEs: 'Huevo Agua 1',
    labelEn: 'Water 1 Egg',
    sublabelEs: 'Grupo Huevo',
    sublabelEn: 'Egg Group',
    badgeClass: 'bg-sky-950/70 text-sky-300 border-sky-500/40',
    check: (p) => p.eggGroups.includes('Agua 1'),
  },
];

function generateSolvableGrid(seedStr = null) {
  const rand = seedStr ? createSeededRandom(seedStr) : Math.random;
  const loaded = PokemonRepository.getAllLoaded();

  for (let attempt = 0; attempt < 300; attempt++) {
    const shuffled = shuffleArray(GRID_CRITERIA, rand);
    const rows = shuffled.slice(0, 3);
    const rowIds = new Set(rows.map((r) => r.id));
    const rowGroups = new Set(rows.map((r) => r.group));

    const colCandidates = shuffled.filter((c) => {
      if (rowIds.has(c.id)) return false;
      if (c.group === 'gen' && rowGroups.has('gen')) return false;
      if (c.group === 'type_count' && rowGroups.has('type_count')) return false;
      if (c.group === 'weight' && rowGroups.has('weight')) return false;
      if (c.group === 'height' && rowGroups.has('height')) return false;
      if (c.group === 'bst' && rowGroups.has('bst')) return false;
      if (c.group === 'spe' && rowGroups.has('spe')) return false;
      return true;
    });

    const cols = [];
    const usedColGroups = new Set();
    for (const c of colCandidates) {
      if (c.group !== 'type' && c.group !== 'gen' && usedColGroups.has(c.group))
        continue;
      cols.push(c);
      usedColGroups.add(c.group);
      if (cols.length === 3) break;
    }
    if (cols.length < 3) continue;

    let allValid = true;
    const sampleSolutions = [];
    const usedSampleIds = new Set();

    for (let r = 0; r < 3 && allValid; r++) {
      for (let c = 0; c < 3 && allValid; c++) {
        const matches = loaded.filter(
          (p) => rows[r].check(p) && cols[c].check(p)
        );
        const unusedMatch = matches.find((p) => !usedSampleIds.has(p.id));
        if (!unusedMatch) {
          allValid = false;
        } else {
          usedSampleIds.add(unusedMatch.id);
          sampleSolutions.push(unusedMatch);
        }
      }
    }

    if (allValid) {
      return { rows, cols, sampleSolutions };
    }
  }

  const findC = (id) => GRID_CRITERIA.find((x) => x.id === id);
  const rows = [findC('type_Agua'), findC('type_Dragón'), findC('type_Acero')];
  const cols = [
    findC('trait_dualtype'),
    findC('trait_bst_550'),
    findC('trait_heavy_100'),
  ];
  const sampleSolutions = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      sampleSolutions.push(
        loaded.find((p) => rows[r].check(p) && cols[c].check(p)) || loaded[0]
      );
    }
  }
  return { rows, cols, sampleSolutions };
}

const MAX_ATTEMPTS = 11;

function GridGame({
  setStats,
  todayKey,
  countdown,
  onDailyUpdate,
  onUnlockBadge,
  lang = 'es',
}) {
  const isEn = lang === 'en';
  const [mode, setMode] = useState('daily');
  const [freeSeed, setFreeSeed] = useState(() => Date.now());
  const [dailyLock, setDailyLock] = useState(() =>
    loadDailyLock(DAILY_GRID_KEY, todayKey)
  );
  const [cells, setCells] = useState(Array(9).fill(null));
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [activeCellIdx, setActiveCellIdx] = useState(null);
  const [query, setQuery] = useState('');
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [finished, setFinished] = useState(false);
  const [copied, setCopied] = useState(false);

  const grid = useMemo(() => {
    return mode === 'daily'
      ? generateSolvableGrid(`puzzledex-grid-daily-${todayKey}`)
      : generateSolvableGrid(`puzzledex-grid-free-${freeSeed}`);
  }, [mode, todayKey, freeSeed]);

  useEffect(() => {
    PokemonRepository.loadSpeciesNamesIndex();
  }, []);

  useEffect(() => {
    if (mode === 'daily') {
      const lock = loadDailyLock(DAILY_GRID_KEY, todayKey);
      setDailyLock(lock);
      if (lock && Array.isArray(lock.cellIds)) {
        setCells(
          lock.cellIds.map((id) => (id ? PokemonRepository.byId[id] || null : null))
        );
        setAttemptsLeft(lock.attemptsLeft ?? 0);
        setFinished(true);
        setActiveCellIdx(null);
        return;
      }
    }
    setCells(Array(9).fill(null));
    setAttemptsLeft(MAX_ATTEMPTS);
    setActiveCellIdx(null);
    setQuery('');
    setFeedback(null);
    setFinished(false);
    setCopied(false);
  }, [mode, todayKey, freeSeed]);

  const usedIds = useMemo(
    () => new Set(cells.filter(Boolean).map((p) => p.id)),
    [cells]
  );

  const suggestions = useMemo(() => {
    if (!query.trim() || activeCellIdx === null) return [];
    return PokemonRepository.searchByName(query, usedIds, 6);
  }, [query, usedIds, activeCellIdx]);

  const finishGame = useCallback(
    (finalCells, remaining) => {
      const filledCount = finalCells.filter(Boolean).length;
      const won = filledCount === 9;
      setFinished(true);
      setActiveCellIdx(null);
      if (won) {
        soundFx.win();
        onUnlockBadge?.('earth');
      } else soundFx.error();
      onUnlockBadge?.('boulder');

      if (mode === 'daily') {
        const lockObj = {
          won,
          filledCount,
          attemptsLeft: remaining,
          cellIds: finalCells.map((p) => (p ? p.id : null)),
        };
        saveDailyLock(DAILY_GRID_KEY, lockObj, todayKey);
        setDailyLock({ date: todayKey, ...lockObj });
        onDailyUpdate?.();
      }

      const score = filledCount * 150 + remaining * 60 + (won ? 400 : 0);
      setStats((prev) => ({
        ...prev,
        played: prev.played + 1,
        won: prev.won + (won ? 1 : 0),
        currentStreak: won ? prev.currentStreak + 1 : 0,
        maxStreak: Math.max(prev.maxStreak, won ? prev.currentStreak + 1 : 0),
        bestScore: Math.max(prev.bestScore, score),
      }));
    },
    [mode, todayKey, setStats, onDailyUpdate]
  );

  const getRuleLabel = (rule) => (isEn ? rule.labelEn : rule.labelEs);
  const getRuleSub = (rule) => (isEn ? rule.sublabelEn : rule.sublabelEs);

  const handleSelectCandidate = async (cand) => {
    if (activeCellIdx === null || checking || finished) return;
    setChecking(true);
    const full = await PokemonRepository.fetchPokemonById(cand.id);
    setChecking(false);
    if (!full) return;

    const r = Math.floor(activeCellIdx / 3);
    const c = activeCellIdx % 3;
    const rowRule = grid.rows[r];
    const colRule = grid.cols[c];
    const isValid = rowRule.check(full) && colRule.check(full);
    const nextAttempts = attemptsLeft - 1;
    setAttemptsLeft(nextAttempts);
    setQuery('');
    const pName = localizePokemonName(full, lang);

    if (isValid) {
      const nextCells = [...cells];
      nextCells[activeCellIdx] = full;
      setCells(nextCells);
      setActiveCellIdx(null);
      setFeedback({
        type: 'success',
        text: isEn
          ? `${pName} fits ${getRuleLabel(rowRule)} × ${getRuleLabel(colRule)}!`
          : `¡${pName} encaja en ${getRuleLabel(rowRule)} × ${getRuleLabel(colRule)}!`,
      });
      const filledNow = nextCells.filter(Boolean).length;
      if (filledNow === 9 || nextAttempts <= 0) {
        finishGame(nextCells, nextAttempts);
      } else {
        soundFx.success();
      }
    } else {
      soundFx.error();
      const failReason =
        !rowRule.check(full) && !colRule.check(full)
          ? isEn
            ? `matches neither ${getRuleLabel(rowRule)} nor ${getRuleLabel(colRule)}`
            : `no cumple ni ${getRuleLabel(rowRule)} ni ${getRuleLabel(colRule)}`
          : !rowRule.check(full)
          ? isEn
            ? `does not match "${getRuleLabel(rowRule)}"`
            : `no cumple "${getRuleLabel(rowRule)}"`
          : isEn
          ? `does not match "${getRuleLabel(colRule)}"`
          : `no cumple "${getRuleLabel(colRule)}"`;
      setFeedback({
        type: 'error',
        text: `${pName} ${failReason}.`,
      });
      if (nextAttempts <= 0) {
        finishGame(cells, 0);
      }
    }
  };

  const shareText = (() => {
    const fCount = cells.filter(Boolean).length;
    const emojiRows = [0, 1, 2]
      .map((r) =>
        [0, 1, 2].map((c) => (cells[r * 3 + c] ? '🟩' : '⬛')).join('')
      )
      .join('\n');
    return isEn
      ? `PUZZLEDEX — POKÉGRID 3×3 (${
          mode === 'daily' ? todayKey : 'Unlimited'
        })\nScore: ${fCount}/9\n\n${emojiRows}\n\n🎮 Play today's daily puzzle free:\n${getShareSiteUrl()}`
      : `PUZZLEDEX — POKÉGRID 3×3 (${
          mode === 'daily' ? todayKey : 'Libre'
        })\nCompletado: ${fCount}/9\n\n${emojiRows}\n\n🎮 Juega gratis hoy:\n${getShareSiteUrl()}`;
  })();

  const filledCount = cells.filter(Boolean).length;

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-5 py-6 flex flex-col items-center">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5 bg-[#0c1426] p-2 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              soundFx.click();
              setMode('daily');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'daily'
                ? 'bg-[#FACC15] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isEn ? 'Daily (1/day)' : 'Diario (1/día)'}</span>
          </button>
          <button
            onClick={() => {
              soundFx.click();
              setMode('free');
              setFreeSeed(Date.now());
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'free'
                ? 'bg-[#4ADE80] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <InfinityIcon className="w-4 h-4" />
            <span>{isEn ? 'Unlimited' : 'Ilimitado'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-black text-sky-300">
            {isEn ? 'Guesses:' : 'Intentos:'}{' '}
            <strong className="text-[#FACC15]">{attemptsLeft}</strong>
          </span>
          {mode === 'free' && (
            <button
              onClick={() => {
                soundFx.click();
                setFreeSeed(Date.now());
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isEn ? 'New Grid' : 'Nuevo Grid'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="text-center mb-4">
        <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
          PokéGrid 3×3
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          {isEn
            ? 'Tap a square and pick a unique Pokémon (out of 1,025) matching both the row and column.'
            : 'Toca una casilla y elige un Pokémon (de los 1,025) que cumpla la fila y la columna al mismo tiempo sin repetir.'}
        </p>
      </div>

      {feedback && (
        <div
          className={`mb-4 px-4 py-2 rounded-full text-xs sm:text-sm font-bold border animate-popIn ${
            feedback.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
              : 'bg-rose-950/90 border-rose-500 text-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TABLERO 3x3 */}
      <div className="w-full max-w-xl bg-[#091020] border border-slate-800 rounded-3xl p-3 sm:p-5 shadow-xl">
        <div className="grid grid-cols-4 gap-2 sm:gap-3 items-center">
          <div className="flex flex-col items-center justify-center p-2 text-center">
            <Sparkles className="w-5 h-5 text-[#FACC15] mb-1" />
            <span className="text-[11px] font-black text-slate-400">
              {filledCount}/9
            </span>
          </div>

          {grid.cols.map((col) => (
            <div
              key={col.id}
              className={`rounded-xl p-2 sm:p-2.5 text-center border ${col.badgeClass}`}
            >
              <div className="text-[10px] font-bold uppercase opacity-75">
                {getRuleSub(col)}
              </div>
              <div className="text-xs sm:text-sm font-black leading-tight">
                {getRuleLabel(col)}
              </div>
            </div>
          ))}

          {grid.rows.map((row, rIdx) => (
            <React.Fragment key={row.id}>
              <div
                className={`rounded-xl p-2 sm:p-2.5 text-center border h-full flex flex-col justify-center ${row.badgeClass}`}
              >
                <div className="text-[10px] font-bold uppercase opacity-75">
                  {getRuleSub(row)}
                </div>
                <div className="text-xs sm:text-sm font-black leading-tight">
                  {getRuleLabel(row)}
                </div>
              </div>

              {[0, 1, 2].map((cIdx) => {
                const idx = rIdx * 3 + cIdx;
                const poke = cells[idx];
                const sample = grid.sampleSolutions[idx];
                const isSelected = activeCellIdx === idx;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(poke) || finished}
                    onClick={() => {
                      soundFx.click();
                      setActiveCellIdx(idx);
                      setQuery('');
                    }}
                    className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center p-1.5 transition-all ${
                      poke
                        ? 'bg-emerald-950/45 border-emerald-500/70'
                        : isSelected
                        ? 'bg-[#1a2c4e] border-[#FACC15] shadow-[0_0_16px_rgba(250,204,21,0.3)]'
                        : finished
                        ? 'bg-slate-950/70 border-slate-800 opacity-75'
                        : 'bg-[#0f172a] hover:bg-[#16223d] border-slate-800 hover:border-sky-400 cursor-pointer'
                    }`}
                  >
                    {poke ? (
                      <>
                        <img
                          src={poke.spriteUrl}
                          alt={localizePokemonName(poke, lang)}
                          className="w-12 h-12 sm:w-16 sm:h-16 object-contain"
                        />
                        <span className="text-[10px] sm:text-xs font-extrabold text-white truncate max-w-full">
                          {localizePokemonName(poke, lang)}
                        </span>
                      </>
                    ) : finished && sample ? (
                      <>
                        <img
                          src={sample.spriteUrl}
                          alt={localizePokemonName(sample, lang)}
                          className="w-11 h-11 sm:w-14 sm:h-14 object-contain opacity-45 grayscale"
                        />
                        <span className="text-[10px] font-bold text-slate-400 truncate max-w-full">
                          {isEn ? 'Ex:' : 'Ej:'} {localizePokemonName(sample, lang)}
                        </span>
                      </>
                    ) : (
                      <span className="text-xl sm:text-2xl font-black text-slate-600">
                        +
                      </span>
                    )}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      {activeCellIdx !== null && !finished && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setActiveCellIdx(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0d1526] border border-slate-700 p-5 shadow-2xl animate-popIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-400">
                  {isEn ? 'Selected square' : 'Cruce seleccionado'}
                </div>
                <div className="text-sm sm:text-base font-black text-[#FACC15]">
                  {getRuleLabel(grid.rows[Math.floor(activeCellIdx / 3)])} ×{' '}
                  {getRuleLabel(grid.cols[activeCellIdx % 3])}
                </div>
              </div>
              <button
                onClick={() => setActiveCellIdx(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && suggestions.length > 0) {
                    e.preventDefault();
                    handleSelectCandidate(suggestions[0]);
                  }
                }}
                placeholder={
                  isEn
                    ? 'Search across all 1,025 Pokémon...'
                    : 'Buscar entre los 1,025 Pokémon...'
                }
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#060a14] border-2 border-slate-700 focus:border-[#FACC15] text-sm font-bold text-white focus:outline-none"
              />
            </div>

            {checking ? (
              <div className="py-6 flex items-center justify-center gap-2 text-sm text-sky-300 font-bold">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {isEn ? 'Checking Pokédex...' : 'Verificando en la Pokédex...'}
                </span>
              </div>
            ) : (
              <div className="mt-2.5 max-h-64 overflow-y-auto space-y-1">
                {suggestions.map((p) => {
                  const pName = localizePokemonName(p, lang);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectCandidate(p)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={p.spriteUrl}
                          alt={pName}
                          className="w-8 h-8 object-contain"
                        />
                        <span className="text-sm font-bold text-white">
                          {pName}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-slate-400">
                        #{p.id} • Gen {p.generation}
                      </span>
                    </button>
                  );
                })}
                {query.trim().length > 0 && suggestions.length === 0 && (
                  <div className="text-center py-4 text-xs text-slate-400">
                    {isEn
                      ? 'No available matches found.'
                      : 'No se encontraron coincidencias disponibles.'}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {finished && (
        <div className="w-full max-w-xl mt-5 p-5 rounded-2xl bg-[#0e1629] border border-slate-700 text-center space-y-3 animate-popIn">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs font-black text-[#FACC15]">
            <Trophy className="w-4 h-4" />
            <span>
              {isEn
                ? `YOU COMPLETED ${filledCount} OF 9 SQUARES`
                : `COMPLETASTE ${filledCount} DE 9 CASILLAS`}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white">
            {filledCount === 9
              ? isEn
                ? 'Perfect PokéGrid!'
                : '¡PokéGrid perfecto!'
              : isEn
              ? 'Showing valid examples in missed squares.'
              : 'Mostrando ejemplos válidos en las casillas vacías.'}
          </h3>
          {mode === 'daily' && dailyLock && (
            <div>
              <NextDailyCountdown countdown={countdown} lang={lang} />
            </div>
          )}
          <div className="flex flex-col items-center gap-3 pt-1">
            <ShareResultButtons text={shareText} lang={lang} />
            <button
              onClick={() => {
                soundFx.click();
                setMode('free');
                setFreeSeed(Date.now());
              }}
              className="px-4 py-2.5 rounded-xl bg-[#4ADE80] hover:bg-emerald-300 text-slate-950 font-extrabold text-sm"
            >
              {isEn ? 'Play Another Grid' : 'Jugar otro Grid'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// components/ImpostorGame.jsx
// ============================================================================
const DAILY_ROUNDS = 10;

function buildImpostorRound(rule, randFn) {
  const crewIds = shuffleArray(rule.pool, randFn).slice(0, 4);
  const validImpostors = (rule.impostorPool || []).filter(
    (id) => !rule.pool.includes(id) && PokemonRepository.byId[id]
  );
  const fallbackPool = PokemonRepository.getAllLoaded()
    .map((p) => p.id)
    .filter((id) => !rule.pool.includes(id));

  const impostorId =
    validImpostors.length > 0
      ? validImpostors[Math.floor(randFn() * validImpostors.length)]
      : fallbackPool[Math.floor(randFn() * fallbackPool.length)];

  const candidates = shuffleArray([...crewIds, impostorId], randFn);
  return {
    rule,
    impostorId,
    candidates,
  };
}

function generateDailyRounds(todayKey) {
  const rand = createSeededRandom(`puzzledex-impostor-daily-10-${todayKey}`);
  const tiers = [1, 1, 2, 2, 2, 3, 3, 3, 4, 4];
  const usedRuleIds = new Set();
  const rounds = [];

  for (const lvl of tiers) {
    const eligible = NATIONAL_CATEGORY_RULES.filter(
      (r) =>
        r.difficulty === lvl &&
        !usedRuleIds.has(r.id) &&
        r.pool.length >= 4 &&
        (r.impostorPool?.length || 0) >= 1
    );
    const chosen = eligible[Math.floor(rand() * eligible.length)];
    usedRuleIds.add(chosen.id);
    rounds.push(buildImpostorRound(chosen, rand));
  }
  return rounds;
}

function generateRandomRound(excludeRuleId = null) {
  const eligible = NATIONAL_CATEGORY_RULES.filter(
    (r) =>
      r.id !== excludeRuleId &&
      r.pool.length >= 4 &&
      (r.impostorPool?.length || 0) >= 1
  );
  const chosen = eligible[Math.floor(Math.random() * eligible.length)];
  return buildImpostorRound(chosen, Math.random);
}

function ImpostorGame({
  setStats,
  onInspectPokemon,
  todayKey,
  countdown,
  onDailyUpdate,
  onUnlockBadge,
  lang = 'es',
}) {
  const isEn = lang === 'en';
  const [mode, setMode] = useState('daily');
  const [hideRule, setHideRule] = useState(false);
  const [dailyLock, setDailyLock] = useState(() =>
    loadDailyLock(DAILY_IMPOSTOR_KEY, todayKey)
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [dailyResults, setDailyResults] = useState([]);
  const [pickedId, setPickedId] = useState(null);
  const [freeRound, setFreeRound] = useState(() => generateRandomRound());
  const [freeStreak, setFreeStreak] = useState(0);
  const [copied, setCopied] = useState(false);

  const dailyRounds = useMemo(() => generateDailyRounds(todayKey), [todayKey]);

  useEffect(() => {
    if (mode === 'daily') {
      const lock = loadDailyLock(DAILY_IMPOSTOR_KEY, todayKey);
      setDailyLock(lock);
      if (lock && Array.isArray(lock.results)) {
        setDailyResults(lock.results);
        setRoundIdx(DAILY_ROUNDS);
        setPickedId(null);
        return;
      }
      setDailyResults([]);
      setRoundIdx(0);
      setPickedId(null);
    } else {
      setPickedId(null);
      setFreeRound(generateRandomRound());
    }
    setCopied(false);
  }, [mode, todayKey]);

  const dailyFinished = mode === 'daily' && roundIdx >= DAILY_ROUNDS;
  const currentRound =
    mode === 'daily' ? dailyRounds[roundIdx] || null : freeRound;

  const handlePick = (id) => {
    if (pickedId !== null || !currentRound) return;
    setPickedId(id);
    const isCorrect = id === currentRound.impostorId;

    if (isCorrect) soundFx.success();
    else soundFx.error();

    if (mode === 'free') {
      setFreeStreak((prev) => (isCorrect ? prev + 1 : 0));
      setStats((prev) => ({
        ...prev,
        played: prev.played + 1,
        won: prev.won + (isCorrect ? 1 : 0),
      }));
    } else {
      const nextResults = [...dailyResults, isCorrect];
      setDailyResults(nextResults);
      if (nextResults.length === DAILY_ROUNDS) {
        const correctTotal = nextResults.filter(Boolean).length;
        const won = correctTotal >= 7;
        if (correctTotal === DAILY_ROUNDS) soundFx.win();
        onUnlockBadge?.('boulder');
        const lockObj = {
          won,
          correctTotal,
          results: nextResults,
        };
        saveDailyLock(DAILY_IMPOSTOR_KEY, lockObj, todayKey);
        setDailyLock({ date: todayKey, ...lockObj });
        onDailyUpdate?.();

        const score = correctTotal * 150 + (correctTotal === 10 ? 500 : 0);
        setStats((prev) => ({
          ...prev,
          played: prev.played + 1,
          won: prev.won + (won ? 1 : 0),
          currentStreak: won ? prev.currentStreak + 1 : 0,
          maxStreak: Math.max(prev.maxStreak, won ? prev.currentStreak + 1 : 0),
          bestScore: Math.max(prev.bestScore, score),
        }));
      }
    }
  };

  const handleNext = () => {
    soundFx.click();
    setPickedId(null);
    if (mode === 'daily') {
      setRoundIdx((r) => r + 1);
    } else {
      setFreeRound((prev) => generateRandomRound(prev.rule.id));
    }
  };

  const shareText = (() => {
    const emojis = dailyResults.map((ok) => (ok ? '🟩' : '🟥')).join('');
    const total = dailyResults.filter(Boolean).length;
    return isEn
      ? `PUZZLEDEX — IMPOSTOR (${todayKey})\nScore: ${total}/${DAILY_ROUNDS}\n\n${emojis}\n\n🎮 Play today's daily puzzle free:\n${getShareSiteUrl()}`
      : `PUZZLEDEX — IMPOSTOR (${todayKey})\nAciertos: ${total}/${DAILY_ROUNDS}\n\n${emojis}\n\n🎮 Juega gratis hoy:\n${getShareSiteUrl()}`;
  })();

  const dailyScoreCount = dailyResults.filter(Boolean).length;

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-5 py-6 flex flex-col items-center">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5 bg-[#0c1426] p-2 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              soundFx.click();
              setMode('daily');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'daily'
                ? 'bg-[#FACC15] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isEn ? 'Daily (10 rounds)' : 'Diario (10 rondas)'}</span>
          </button>
          <button
            onClick={() => {
              soundFx.click();
              setMode('free');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'free'
                ? 'bg-[#4ADE80] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <InfinityIcon className="w-4 h-4" />
            <span>{isEn ? 'Endless Streak' : 'Racha Infinita'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundFx.click();
              setHideRule((v) => !v);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition-colors ${
              hideRule
                ? 'bg-purple-950/70 border-purple-500/60 text-purple-200'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            {hideRule ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            <span>
              {hideRule
                ? isEn
                  ? 'Hidden Rule'
                  : 'Regla Oculta'
                : isEn
                ? 'Show Rule'
                : 'Ver Regla'}
            </span>
          </button>

          {mode === 'free' && (
            <span className="px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs font-black text-emerald-300">
              {isEn ? 'Streak:' : 'Racha:'} {freeStreak}
            </span>
          )}
        </div>
      </div>

      <div className="text-center mb-5">
        <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
          {isEn ? 'Spot the Impostor' : 'Encuentra al Impostor'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          {isEn ? (
            <>
              4 Pokémon share the exact same rule and{' '}
              <strong className="text-rose-400">1 is the Impostor</strong> that
              does not fit. Catch them!
            </>
          ) : (
            <>
              4 Pokémon comparten la misma regla y{' '}
              <strong className="text-rose-400">1 es el Impostor</strong> que no
              encaja. Descúbrelo.
            </>
          )}
        </p>
      </div>

      {mode === 'daily' && (
        <div className="flex flex-wrap justify-center items-center gap-1.5 mb-5">
          {Array.from({ length: DAILY_ROUNDS }).map((_, i) => {
            const res = dailyResults[i];
            const isCurrent = i === roundIdx && !dailyFinished;
            return (
              <div
                key={i}
                className={`w-6 sm:w-8 h-2.5 rounded-full transition-all ${
                  res === true
                    ? 'bg-emerald-400'
                    : res === false
                    ? 'bg-rose-500'
                    : isCurrent
                    ? 'bg-[#FACC15]'
                    : 'bg-slate-800'
                }`}
              />
            );
          })}
        </div>
      )}

      {dailyFinished ? (
        <div className="w-full p-6 rounded-2xl bg-[#0e1629] border border-slate-700 text-center space-y-4 animate-popIn">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs sm:text-sm font-black text-[#FACC15]">
            <Trophy className="w-4 h-4" />
            <span>
              {isEn
                ? `YOU CAUGHT ${dailyScoreCount} OF ${DAILY_ROUNDS} IMPOSTORS`
                : `DESENMASCARASTE ${dailyScoreCount} DE ${DAILY_ROUNDS} IMPOSTORES`}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            {dailyScoreCount === DAILY_ROUNDS
              ? isEn
                ? '10/10 Flawless Pokémon Detective!'
                : '¡10/10 Detective Pokémon impecable!'
              : dailyScoreCount >= 7
              ? isEn
                ? 'Sharp Trainer Eye!'
                : '¡Buen ojo de entrenador!'
              : isEn
              ? 'The impostors slipped away today.'
              : 'Los impostores se escaparon hoy.'}
          </h3>
          {dailyLock && (
            <div>
              <NextDailyCountdown countdown={countdown} lang={lang} />
            </div>
          )}
          <div className="flex flex-col items-center gap-3 pt-1">
            <ShareResultButtons text={shareText} lang={lang} />
            <button
              onClick={() => {
                soundFx.click();
                setMode('free');
              }}
              className="px-4 py-2.5 rounded-xl bg-[#4ADE80] hover:bg-emerald-300 text-slate-950 font-extrabold text-sm"
            >
              {isEn ? 'Play Endless Streak' : 'Jugar Racha Infinita'}
            </button>
          </div>
        </div>
      ) : (
        currentRound && (
          <div className="w-full space-y-5">
            <div className="w-full rounded-2xl bg-[#0c1528] border border-slate-700/90 p-4 sm:p-5 text-center shadow-lg">
              <div className="flex items-center justify-center gap-2 mb-1.5">
                <span
                  className={`px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase ${
                    DIFFICULTY_META[currentRound.rule.difficulty].bg
                  } ${DIFFICULTY_META[currentRound.rule.difficulty].text}`}
                >
                  {isEn
                    ? DIFFICULTY_META[currentRound.rule.difficulty].labelEn
                    : DIFFICULTY_META[currentRound.rule.difficulty].label}
                </span>
                {mode === 'daily' && (
                  <span className="text-xs font-bold text-slate-400">
                    {isEn ? 'Round' : 'Ronda'} {roundIdx + 1} / {DAILY_ROUNDS}
                  </span>
                )}
              </div>

              {hideRule && pickedId === null ? (
                <div className="inline-flex items-center gap-2 text-base sm:text-lg font-black text-purple-300 mt-1">
                  <ShieldAlert className="w-5 h-5" />
                  <span>
                    {isEn
                      ? 'HIDDEN RULE — Deduce the odd one out'
                      : 'REGLA OCULTA — Deduce cuál no encaja'}
                  </span>
                </div>
              ) : (
                <h3 className="text-lg sm:text-xl font-black text-white mt-1">
                  “{localizeCategoryTitle(currentRound.rule, lang)}”
                </h3>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {currentRound.candidates.map((id) => {
                const p = PokemonRepository.byId[id];
                if (!p) return null;
                const pName = localizePokemonName(p, lang);
                const isImpostor = id === currentRound.impostorId;
                const isPicked = pickedId === id;
                const revealed = pickedId !== null;

                let cardStyle =
                  'bg-[#0f172a] hover:bg-[#162340] border-slate-800 hover:border-[#FACC15] hover:-translate-y-1 cursor-pointer';
                if (revealed) {
                  if (isImpostor) {
                    cardStyle =
                      'bg-rose-950/70 border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.35)]';
                  } else if (isPicked) {
                    cardStyle = 'bg-amber-950/60 border-amber-500';
                  } else {
                    cardStyle =
                      'bg-emerald-950/35 border-emerald-500/40 opacity-85';
                  }
                }

                return (
                  <button
                    key={id}
                    type="button"
                    disabled={revealed}
                    onClick={() => handlePick(id)}
                    className={`relative rounded-2xl border-2 p-3 flex flex-col items-center justify-between transition-all ${cardStyle}`}
                  >
                    <div className="w-full flex items-center justify-between text-[11px] font-bold text-slate-400">
                      <span>G{p.generation}</span>
                      {revealed && (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectPokemon(p.id);
                          }}
                          title={isEn ? 'Inspect in Pokédex' : 'Ver ficha en Pokédex'}
                          className="p-1 rounded-full hover:bg-slate-700 text-slate-400 hover:text-sky-300"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    <img
                      src={p.spriteUrl}
                      alt={pName}
                      className="w-20 h-20 object-contain my-1.5"
                    />

                    <div className="text-center w-full">
                      <div className="text-xs sm:text-sm font-black text-white uppercase truncate">
                        {pName}
                      </div>
                      {revealed && (
                        <div
                          className={`text-[10px] font-black uppercase mt-1 px-2 py-0.5 rounded-full inline-block ${
                            isImpostor
                              ? 'bg-rose-500 text-white'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {isImpostor
                            ? 'IMPOSTOR'
                            : isEn
                            ? 'FITS ✓'
                            : 'ENCAJA ✓'}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {pickedId !== null && (
              <div className="p-4 rounded-2xl bg-[#0e1629] border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3 animate-popIn">
                <div className="text-center sm:text-left">
                  <div
                    className={`text-sm sm:text-base font-black ${
                      pickedId === currentRound.impostorId
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {pickedId === currentRound.impostorId
                      ? isEn
                        ? 'Spot on! You caught the Impostor.'
                        : '¡Exacto! Atrapaste al Impostor.'
                      : isEn
                      ? `Missed! The Impostor was ${localizePokemonName(
                          PokemonRepository.byId[currentRound.impostorId],
                          lang
                        )}.`
                      : `Fallaste. El Impostor era ${localizePokemonName(
                          PokemonRepository.byId[currentRound.impostorId],
                          lang
                        )}.`}
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {isEn ? 'Rule:' : 'Regla:'}{' '}
                    <strong>
                      {localizeCategoryTitle(currentRound.rule, lang)}
                    </strong>
                  </div>
                </div>
                <button
                  onClick={handleNext}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-slate-950 font-black text-sm shrink-0"
                >
                  <span>
                    {mode === 'daily' && roundIdx + 1 === DAILY_ROUNDS
                      ? isEn
                        ? 'View Summary'
                        : 'Ver Resumen'
                      : isEn
                      ? 'Next Round'
                      : 'Siguiente Ronda'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}

// ============================================================================
// components/SquadGame.jsx
// ============================================================================
function generateSquadChallenge(seedStr = null, lang = 'es') {
  const isEn = lang === 'en';
  const rand = seedStr ? createSeededRandom(seedStr) : Math.random;
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  const targetType1 = pick([
    'Dragón',
    'Acero',
    'Hada',
    'Fantasma',
    'Fuego',
    'Agua',
    'Planta',
    'Eléctrico',
    'Psíquico',
    'Siniestro',
  ]);
  const targetType2 = pick(
    ALL_TYPES_ES.filter(
      (t) =>
        t !== targetType1 &&
        [
          'Lucha',
          'Tierra',
          'Volador',
          'Roca',
          'Hielo',
          'Veneno',
          'Bicho',
          'Normal',
        ].includes(t)
    )
  );
  const targetGenObj = pick(GENERATION_RANGES);

  const budgetChoices = [
    {
      id: 'bst_cap_3000',
      label: isEn
        ? 'Team Base Stat Total ≤ 3,000'
        : 'Suma total de stats del equipo ≤ 3,000',
      check: (team) =>
        team.length === 6 &&
        team.reduce((a, p) => a + p.totalStats, 0) <= 3000,
      progress: (team, revealed) => {
        const s = team.reduce((a, p) => a + p.totalStats, 0);
        if (revealed) return `${s} / 3000`;
        if (team.length < 6) return isEn ? 'Hidden' : 'Oculto';
        return s <= 3000
          ? isEn
            ? 'Within limit ✓'
            : 'En rango ✓'
          : isEn
          ? 'Too high'
          : 'Excedido';
      },
    },
    {
      id: 'bst_min_3300',
      label: isEn
        ? 'Team Base Stat Total ≥ 3,300'
        : 'Suma total de stats del equipo ≥ 3,300',
      check: (team) =>
        team.length === 6 &&
        team.reduce((a, p) => a + p.totalStats, 0) >= 3300,
      progress: (team, revealed) => {
        const s = team.reduce((a, p) => a + p.totalStats, 0);
        if (revealed) return `${s} / 3300+`;
        if (team.length < 6) return isEn ? 'Hidden' : 'Oculto';
        return s >= 3300
          ? isEn
            ? 'Goal met ✓'
            : 'Cumplido ✓'
          : isEn
          ? 'Too low'
          : 'Falta poder';
      },
    },
    {
      id: 'bst_mid',
      label: isEn
        ? 'Team Base Stat Total between 2,800 and 3,200'
        : 'Suma total de stats entre 2,800 y 3,200',
      check: (team) => {
        const s = team.reduce((a, p) => a + p.totalStats, 0);
        return team.length === 6 && s >= 2800 && s <= 3200;
      },
      progress: (team, revealed) => {
        const s = team.reduce((a, p) => a + p.totalStats, 0);
        if (revealed) return `${s} (2800–3200)`;
        if (team.length < 6) return isEn ? 'Hidden' : 'Oculto';
        if (s < 2800) return isEn ? 'Too low' : 'Muy bajo';
        if (s > 3200) return isEn ? 'Too high' : 'Muy alto';
        return isEn ? 'In range ✓' : 'En rango ✓';
      },
    },
  ];

  const diversityChoices = [
    {
      id: 'unique_gens_5',
      label: isEn
        ? 'At least 5 different generations'
        : 'Al menos 5 generaciones distintas',
      check: (team) => new Set(team.map((p) => p.generation)).size >= 5,
      progress: (team) => `${new Set(team.map((p) => p.generation)).size}/5 gens`,
    },
    {
      id: 'unique_types_8',
      label: isEn
        ? 'Cover at least 8 different types'
        : 'Cubrir al menos 8 tipos distintos en el equipo',
      check: (team) => new Set(team.flatMap((p) => p.types)).size >= 8,
      progress: (team) =>
        `${new Set(team.flatMap((p) => p.types)).size}/8 ${
          isEn ? 'types' : 'tipos'
        }`,
    },
    {
      id: 'no_dup_primary',
      label: isEn
        ? 'No repeated primary types (6 unique)'
        : 'Sin repetir tipo primario (6 distintos)',
      check: (team) =>
        team.length === 6 && new Set(team.map((p) => p.type1)).size === 6,
      progress: (team) =>
        `${new Set(team.map((p) => p.type1)).size}/6 ${
          isEn ? 'primary' : 'primarios'
        }`,
    },
  ];

  const specialChoices = [
    {
      id: 'no_legendary',
      label: isEn
        ? 'No Legendary or Mythical Pokémon'
        : 'Sin Pokémon Legendarios ni Singulares',
      check: (team) =>
        team.length === 6 &&
        team.every((p) => !LEGENDARY_OR_MYTHICAL_IDS.has(p.id)),
      progress: (team) =>
        team.some((p) => LEGENDARY_OR_MYTHICAL_IDS.has(p.id))
          ? isEn
            ? 'Has legendary'
            : 'Hay legendario'
          : isEn
          ? '0 legendaries'
          : '0 legendarios',
    },
    {
      id: 'one_starter',
      label: isEn
        ? 'Include at least 1 Starter Pokémon'
        : 'Incluir al menos 1 Pokémon Inicial',
      check: (team) => team.some((p) => STARTER_IDS.has(p.id)),
      progress: (team) =>
        `${team.filter((p) => STARTER_IDS.has(p.id)).length}/1+ ${
          isEn ? 'starter' : 'inicial'
        }`,
    },
    {
      id: 'two_fast',
      label: isEn
        ? 'At least 2 Pokémon with Speed ≥ 100'
        : 'Al menos 2 Pokémon con Velocidad ≥ 100',
      check: (team) => team.filter((p) => p.stats.spe >= 100).length >= 2,
      progress: (team) =>
        `${team.filter((p) => p.stats.spe >= 100).length}/2 ${
          isEn ? 'fast' : 'rápidos'
        }`,
    },
    {
      id: 'heavy_team',
      label: isEn
        ? 'Total team weight ≥ 450 kg'
        : 'Peso total del equipo ≥ 450 kg',
      check: (team) => team.reduce((a, p) => a + p.weight, 0) >= 450,
      progress: (team, revealed) => {
        const w = team.reduce((a, p) => a + p.weight, 0);
        if (revealed) return `${w.toFixed(1)} / 450 kg`;
        if (w >= 450) return isEn ? 'Goal met ✓' : 'Cumplido ✓';
        return team.length < 6
          ? isEn
            ? 'Hidden'
            : 'Oculto'
          : isEn
          ? 'Too light'
          : 'Falta peso';
      },
    },
    {
      id: 'two_monotype',
      label: isEn
        ? 'At least 2 Monotype Pokémon (single type)'
        : 'Al menos 2 Pokémon de un solo tipo (Monotipo)',
      check: (team) => team.filter((p) => p.types.length === 1).length >= 2,
      progress: (team) =>
        `${team.filter((p) => p.types.length === 1).length}/2 ${
          isEn ? 'monotype' : 'monotipos'
        }`,
    },
  ];

  const t1Disp = localizeType(targetType1, lang);
  const t2Disp = localizeType(targetType2, lang);
  const genDisp = localizeGenName(targetGenObj, lang);

  return [
    {
      id: `req_type_${targetType1}`,
      label: isEn
        ? `Include at least 1 ${t1Disp}-type Pokémon`
        : `Incluir al menos 1 Pokémon de tipo ${t1Disp}`,
      check: (team) => team.some((p) => p.types.includes(targetType1)),
      progress: (team) =>
        team.some((p) => p.types.includes(targetType1))
          ? isEn
            ? 'Done'
            : 'Cumplido'
          : '0/1',
    },
    {
      id: `req_type_${targetType2}`,
      label: isEn
        ? `Include at least 1 ${t2Disp}-type Pokémon`
        : `Incluir al menos 1 Pokémon de tipo ${t2Disp}`,
      check: (team) => team.some((p) => p.types.includes(targetType2)),
      progress: (team) =>
        team.some((p) => p.types.includes(targetType2))
          ? isEn
            ? 'Done'
            : 'Cumplido'
          : '0/1',
    },
    {
      id: `req_gen_${targetGenObj.gen}`,
      label: isEn
        ? `Include at least 1 Pokémon from ${genDisp}`
        : `Incluir al menos 1 Pokémon de ${genDisp}`,
      check: (team) => team.some((p) => p.generation === targetGenObj.gen),
      progress: (team) =>
        team.some((p) => p.generation === targetGenObj.gen)
          ? isEn
            ? 'Done'
            : 'Cumplido'
          : '0/1',
    },
    pick(diversityChoices),
    pick(budgetChoices),
    pick(specialChoices),
  ];
}

function SquadGame({
  setStats,
  todayKey,
  countdown,
  onDailyUpdate,
  onUnlockBadge,
  lang = 'es',
}) {
  const isEn = lang === 'en';
  const [mode, setMode] = useState('daily');
  const [freeSeed, setFreeSeed] = useState(() => Date.now());
  const [dailyLock, setDailyLock] = useState(() =>
    loadDailyLock(DAILY_SQUAD_KEY, todayKey)
  );
  const [team, setTeam] = useState([]);
  const [query, setQuery] = useState('');
  const [loadingAdd, setLoadingAdd] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const rules = useMemo(() => {
    return mode === 'daily'
      ? generateSquadChallenge(`puzzledex-squad-daily-${todayKey}`, lang)
      : generateSquadChallenge(`puzzledex-squad-free-${freeSeed}`, lang);
  }, [mode, todayKey, freeSeed, lang]);

  useEffect(() => {
    PokemonRepository.loadSpeciesNamesIndex();
  }, []);

  useEffect(() => {
    if (mode === 'daily') {
      const lock = loadDailyLock(DAILY_SQUAD_KEY, todayKey);
      setDailyLock(lock);
      if (lock && Array.isArray(lock.teamIds)) {
        const restored = lock.teamIds
          .map((id) => PokemonRepository.byId[id])
          .filter(Boolean);
        setTeam(restored);
        setSubmitted(true);
        return;
      }
    }
    setTeam([]);
    setQuery('');
    setSubmitted(false);
    setCopied(false);
  }, [mode, todayKey, freeSeed]);

  const excludeIds = useMemo(() => new Set(team.map((p) => p.id)), [team]);

  const suggestions = useMemo(() => {
    if (!query.trim() || submitted || team.length >= 6) return [];
    return PokemonRepository.searchByName(query, excludeIds, 6);
  }, [query, excludeIds, submitted, team.length]);

  const ruleStatuses = useMemo(
    () =>
      rules.map((r) => ({
        ...r,
        passed: r.check(team),
        prog: r.progress(team, submitted),
      })),
    [rules, team, submitted]
  );

  const allSatisfied = team.length === 6 && ruleStatuses.every((r) => r.passed);

  const handleAddPokemon = async (cand) => {
    if (team.length >= 6 || loadingAdd || submitted) return;
    setLoadingAdd(true);
    const full = await PokemonRepository.fetchPokemonById(cand.id);
    setLoadingAdd(false);
    if (!full) return;
    soundFx.select();
    setTeam((prev) => [...prev, full]);
    setQuery('');
  };

  const handleRemove = (id) => {
    if (submitted) return;
    soundFx.click();
    setTeam((prev) => prev.filter((p) => p.id !== id));
  };

  const handleConfirmTeam = () => {
    if (!allSatisfied || submitted) return;
    setSubmitted(true);
    soundFx.win();
    onUnlockBadge?.('boulder');

    if (mode === 'daily') {
      const lockObj = {
        won: true,
        teamIds: team.map((p) => p.id),
      };
      saveDailyLock(DAILY_SQUAD_KEY, lockObj, todayKey);
      setDailyLock({ date: todayKey, ...lockObj });
      onDailyUpdate?.();
    }

    setStats((prev) => ({
      ...prev,
      played: prev.played + 1,
      won: prev.won + 1,
      currentStreak: prev.currentStreak + 1,
      maxStreak: Math.max(prev.maxStreak, prev.currentStreak + 1),
      bestScore: Math.max(prev.bestScore, 1200),
    }));
  };

  const shareText = (() => {
    const names = team.map((p) => localizePokemonName(p, lang)).join(' • ');
    return isEn
      ? `PUZZLEDEX — SQUAD OF 6 (${
          mode === 'daily' ? todayKey : 'Unlimited'
        })\n6/6 Rules completed ✅\nMy team: ${names}\n\n🎮 Play today's daily puzzle free:\n${getShareSiteUrl()}`
      : `PUZZLEDEX — EQUIPO DE 6 (${
          mode === 'daily' ? todayKey : 'Libre'
        })\n6/6 Condiciones cumplidas ✅\nMi equipo: ${names}\n\n🎮 Juega gratis hoy:\n${getShareSiteUrl()}`;
  })();

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-5 py-6 flex flex-col items-center">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5 bg-[#0c1426] p-2 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              soundFx.click();
              setMode('daily');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'daily'
                ? 'bg-[#FACC15] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isEn ? 'Daily (1/day)' : 'Diario (1/día)'}</span>
          </button>
          <button
            onClick={() => {
              soundFx.click();
              setMode('free');
              setFreeSeed(Date.now());
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'free'
                ? 'bg-[#4ADE80] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <InfinityIcon className="w-4 h-4" />
            <span>{isEn ? 'Unlimited' : 'Ilimitado'}</span>
          </button>
        </div>

        {mode === 'free' && (
          <button
            onClick={() => {
              soundFx.click();
              setFreeSeed(Date.now());
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-bold text-emerald-300"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isEn ? 'New Rules' : 'Nuevas Reglas'}</span>
          </button>
        )}
      </div>

      <div className="text-center mb-5">
        <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
          {isEn ? 'Build Your Squad of 6' : 'Arma tu Equipo de 6'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          {isEn
            ? 'Pick 6 unique Pokémon out of 1,025 that satisfy all 6 constraints at once.'
            : 'Elige 6 Pokémon distintos entre los 1,025 para cumplir las 6 condiciones simultáneamente.'}
        </p>
      </div>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
        {ruleStatuses.map((r) => (
          <div
            key={r.id}
            className={`flex items-center justify-between gap-2 p-3 rounded-xl border transition-all ${
              r.passed
                ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-100'
                : 'bg-[#0b1324] border-slate-800 text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {r.passed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-slate-600 shrink-0" />
              )}
              <span className="text-xs sm:text-sm font-bold leading-snug">
                {r.label}
              </span>
            </div>
            <span
              className={`text-[11px] font-black px-2 py-0.5 rounded-md shrink-0 ${
                r.passed
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-slate-900 text-slate-400'
              }`}
            >
              {r.prog}
            </span>
          </div>
        ))}
      </div>

      {!submitted && team.length < 6 && (
        <div className="relative w-full max-w-md mb-5">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-4" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && suggestions.length > 0) {
                e.preventDefault();
                handleAddPokemon(suggestions[0]);
              }
            }}
            placeholder={
              isEn
                ? `Add Pokémon (${team.length}/6)...`
                : `Añadir Pokémon (${team.length}/6)...`
            }
            className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-[#0e172a] border-2 border-slate-700 focus:border-[#FACC15] text-sm font-bold text-white focus:outline-none"
          />
          {loadingAdd && (
            <Loader2 className="w-4 h-4 text-[#FACC15] animate-spin absolute right-3.5 top-4" />
          )}
          {suggestions.length > 0 && (
            <div className="absolute z-20 w-full mt-1.5 rounded-xl bg-[#0f192e] border border-slate-700 shadow-2xl overflow-hidden">
              {suggestions.map((p) => {
                const pName = localizePokemonName(p, lang);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleAddPokemon(p)}
                    className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-slate-800 text-left border-b border-slate-800 last:border-none"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={p.spriteUrl}
                        alt={pName}
                        className="w-8 h-8 object-contain"
                      />
                      <span className="text-sm font-bold text-white">
                        {pName}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-400">
                      #{p.id} • Gen {p.generation}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
        {Array.from({ length: 6 }).map((_, idx) => {
          const p = team[idx];
          const pName = p ? localizePokemonName(p, lang) : '';
          return (
            <div
              key={idx}
              className={`relative rounded-2xl border-2 p-3 min-h-[150px] flex flex-col items-center justify-center text-center transition-all ${
                p
                  ? 'bg-[#0f1a33] border-slate-700'
                  : 'bg-[#080f1f] border-dashed border-slate-800'
              }`}
            >
              {p ? (
                <>
                  {!submitted && (
                    <button
                      type="button"
                      onClick={() => handleRemove(p.id)}
                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <img
                    src={p.spriteUrl}
                    alt={pName}
                    className="w-16 h-16 object-contain"
                  />
                  <div className="text-xs sm:text-sm font-black text-white truncate max-w-full mt-1">
                    {pName}
                  </div>
                  <div className="text-[10px] font-bold text-sky-300">
                    {p.types.map((t) => localizeType(t, lang)).join(' / ')}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    G{p.generation}
                    {submitted ? ` • ${p.totalStats} ${isEn ? 'BST' : 'pts'}` : ''}
                  </div>
                </>
              ) : (
                <span className="text-xs font-bold text-slate-600">
                  Slot #{idx + 1}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {!submitted ? (
        <button
          type="button"
          disabled={!allSatisfied}
          onClick={handleConfirmTeam}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-black text-sm uppercase tracking-wide transition-all ${
            allSatisfied
              ? 'bg-[#FACC15] hover:bg-yellow-300 text-slate-950 shadow-[0_0_24px_rgba(250,204,21,0.4)] cursor-pointer'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          <ShieldCheck className="w-5 h-5" />
          <span>
            {isEn ? 'Lock In Champion Squad' : 'Registrar Equipo Campeón'}
          </span>
        </button>
      ) : (
        <div className="w-full p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/50 text-center space-y-3 animate-popIn">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-900 border border-emerald-500/40 text-xs font-black text-emerald-300">
            <Trophy className="w-4 h-4 text-[#FACC15]" />
            <span>
              {isEn
                ? 'CHAMPION SQUAD COMPLETED!'
                : '¡EQUIPO COMPLETADO CON ÉXITO!'}
            </span>
          </div>
          {mode === 'daily' && dailyLock && (
            <div>
              <NextDailyCountdown countdown={countdown} lang={lang} />
            </div>
          )}
          <div className="flex flex-col items-center gap-3 pt-1">
            <ShareResultButtons text={shareText} lang={lang} />
            <button
              onClick={() => {
                soundFx.click();
                setMode('free');
                setFreeSeed(Date.now());
              }}
              className="px-4 py-2.5 rounded-xl bg-[#4ADE80] hover:bg-emerald-300 text-slate-950 font-extrabold text-sm"
            >
              {isEn ? 'Build Another Squad' : 'Armar otro Equipo'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// components/HigherLowerGame.jsx
// ============================================================================
const HL_METRICS = [
  { id: 'spe', labelEs: 'Velocidad', labelEn: 'Speed', unitEs: 'VEL', unitEn: 'SPE', get: (p) => p.stats.spe },
  { id: 'atk', labelEs: 'Ataque', labelEn: 'Attack', unitEs: 'ATQ', unitEn: 'ATK', get: (p) => p.stats.atk },
  { id: 'def', labelEs: 'Defensa', labelEn: 'Defense', unitEs: 'DEF', unitEn: 'DEF', get: (p) => p.stats.def },
  { id: 'spa', labelEs: 'At. Especial', labelEn: 'Sp. Atk', unitEs: 'AT.E', unitEn: 'SPA', get: (p) => p.stats.spa },
  { id: 'hp', labelEs: 'PS (Vida)', labelEn: 'HP', unitEs: 'PS', unitEn: 'HP', get: (p) => p.stats.hp },
  { id: 'total', labelEs: 'Suma Total de Stats', labelEn: 'Base Stat Total', unitEs: 'pts', unitEn: 'BST', get: (p) => p.totalStats },
  { id: 'weight', labelEs: 'Peso', labelEn: 'Weight', unitEs: 'kg', unitEn: 'kg', get: (p) => p.weight },
  { id: 'height', labelEs: 'Altura', labelEn: 'Height', unitEs: 'm', unitEn: 'm', get: (p) => p.height },
];

const DAILY_HL_ROUNDS = 15;

function pickDuel(pool, randFn) {
  const metric = HL_METRICS[Math.floor(randFn() * HL_METRICS.length)];
  for (let i = 0; i < 60; i++) {
    const a = pool[Math.floor(randFn() * pool.length)];
    const b = pool[Math.floor(randFn() * pool.length)];
    if (!a || !b || a.id === b.id) continue;
    const va = metric.get(a);
    const vb = metric.get(b);
    if (va !== vb) {
      return { left: a, right: b, metric };
    }
  }
  return { left: pool[0], right: pool[1], metric: HL_METRICS[5] };
}

function generateDailyDuels(todayKey) {
  const pool = PokemonRepository.getAllLoaded();
  const rand = createSeededRandom(`puzzledex-hl-daily-15-${todayKey}`);
  const duels = [];
  for (let i = 0; i < DAILY_HL_ROUNDS; i++) {
    duels.push(pickDuel(pool, rand));
  }
  return duels;
}

function HigherLowerGame({
  setStats,
  selectedGens,
  todayKey,
  countdown,
  onDailyUpdate,
  onUnlockBadge,
  lang = 'es',
}) {
  const isEn = lang === 'en';
  const [mode, setMode] = useState('daily');
  const [dailyLock, setDailyLock] = useState(() =>
    loadDailyLock(DAILY_HIGHER_LOWER_KEY, todayKey)
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [dailyResults, setDailyResults] = useState([]);
  const [dailyEnded, setDailyEnded] = useState(false);
  const [dailyFailedOnLast, setDailyFailedOnLast] = useState(false);
  const [pickedSide, setPickedSide] = useState(null);
  const [endlessDuel, setEndlessDuel] = useState(null);
  const [endlessStreak, setEndlessStreak] = useState(0);
  const [endlessLost, setEndlessLost] = useState(false);

  const filteredPool = useMemo(() => {
    const all = PokemonRepository.getAllLoaded();
    const inGen = all.filter((p) => selectedGens.includes(p.generation));
    return inGen.length >= 20 ? inGen : all;
  }, [selectedGens]);

  const dailyDuels = useMemo(() => generateDailyDuels(todayKey), [todayKey]);

  useEffect(() => {
    if (mode === 'daily') {
      const lock = loadDailyLock(DAILY_HIGHER_LOWER_KEY, todayKey);
      setDailyLock(lock);
      if (lock && Array.isArray(lock.results)) {
        setDailyResults(lock.results);
        setDailyEnded(true);
        setDailyFailedOnLast(!lock.won);
        setPickedSide(null);
        return;
      }
      setDailyResults([]);
      setRoundIdx(0);
      setDailyEnded(false);
      setDailyFailedOnLast(false);
      setPickedSide(null);
    } else {
      setPickedSide(null);
      setEndlessStreak(0);
      setEndlessLost(false);
      setEndlessDuel(pickDuel(filteredPool, Math.random));
    }
  }, [mode, todayKey, filteredPool]);

  const activeDuel =
    mode === 'daily' ? dailyDuels[roundIdx] || null : endlessDuel;

  const finalizeDailyRun = (resultsArr, won) => {
    const correctTotal = resultsArr.filter(Boolean).length;
    if (won) {
      soundFx.win();
      onUnlockBadge?.('champion');
    }
    onUnlockBadge?.('boulder');
    const lockObj = {
      won,
      correctTotal,
      results: resultsArr,
    };
    saveDailyLock(DAILY_HIGHER_LOWER_KEY, lockObj, todayKey);
    setDailyLock({ date: todayKey, ...lockObj });
    onDailyUpdate?.();

    const score = correctTotal * 120 + (won ? 500 : 0);
    setStats((prev) => ({
      ...prev,
      played: prev.played + 1,
      won: prev.won + (won ? 1 : 0),
      currentStreak: won ? prev.currentStreak + 1 : 0,
      maxStreak: Math.max(prev.maxStreak, won ? prev.currentStreak + 1 : 0),
      bestScore: Math.max(prev.bestScore, score),
    }));
  };

  const handleChoose = (side) => {
    if (pickedSide !== null || !activeDuel) return;
    setPickedSide(side);

    const leftVal = activeDuel.metric.get(activeDuel.left);
    const rightVal = activeDuel.metric.get(activeDuel.right);
    const winnerSide = leftVal > rightVal ? 'left' : 'right';
    const isCorrect = side === winnerSide;

    if (isCorrect) soundFx.success();
    else soundFx.error();

    if (mode === 'daily') {
      const nextResults = [...dailyResults, isCorrect];
      setDailyResults(nextResults);

      // Muerte súbita: al primer fallo se termina el reto diario inmediatamente
      if (!isCorrect) {
        setDailyFailedOnLast(true);
        finalizeDailyRun(nextResults, false);
      } else if (nextResults.length === DAILY_HL_ROUNDS) {
        setDailyFailedOnLast(false);
        finalizeDailyRun(nextResults, true);
      }
    } else {
      if (isCorrect) {
        const nextStreak = endlessStreak + 1;
        setEndlessStreak(nextStreak);
        if (nextStreak >= 15) onUnlockBadge?.('champion');
        setStats((prev) => ({
          ...prev,
          bestScore: Math.max(prev.bestScore, nextStreak * 150),
        }));
      } else {
        setEndlessLost(true);
        setStats((prev) => ({
          ...prev,
          played: prev.played + 1,
        }));
      }
    }
  };

  const handleNext = () => {
    soundFx.click();
    setPickedSide(null);
    if (mode === 'daily') {
      if (dailyFailedOnLast || dailyResults.length >= DAILY_HL_ROUNDS) {
        setDailyEnded(true);
      } else {
        setRoundIdx((r) => r + 1);
      }
    } else if (endlessLost) {
      setEndlessStreak(0);
      setEndlessLost(false);
      setEndlessDuel(pickDuel(filteredPool, Math.random));
    } else {
      setEndlessDuel(pickDuel(filteredPool, Math.random));
    }
  };

  const dailyScore = dailyResults.filter(Boolean).length;
  const dailyWon = dailyScore === DAILY_HL_ROUNDS && !dailyFailedOnLast;

  const shareText = (() => {
    if (mode === 'daily') {
      const emojis = dailyResults.map((ok) => (ok ? '🟩' : '💀')).join('');
      return isEn
        ? `PUZZLEDEX — HIGHER / LOWER (${todayKey})\nSudden Death: ${dailyScore}/${DAILY_HL_ROUNDS}\n\n${emojis}\n\n🎮 Play today's daily puzzle free:\n${getShareSiteUrl()}`
        : `PUZZLEDEX — HIGHER / LOWER (${todayKey})\nMuerte Súbita: ${dailyScore}/${DAILY_HL_ROUNDS}\n\n${emojis}\n\n🎮 Juega gratis hoy:\n${getShareSiteUrl()}`;
    }
    return isEn
      ? `PUZZLEDEX — HIGHER / LOWER (Endless)\n🔥 Streak: ${endlessStreak} in a row!\n\n🎮 Can you beat my streak?\n${getShareSiteUrl()}`
      : `PUZZLEDEX — HIGHER / LOWER (Infinito)\n🔥 ¡Racha de ${endlessStreak} aciertos seguidos!\n\n🎮 ¿Puedes superar mi racha?\n${getShareSiteUrl()}`;
  })();

  const metricLabel = activeDuel
    ? isEn
      ? activeDuel.metric.labelEn
      : activeDuel.metric.labelEs
    : '';
  const metricUnit = activeDuel
    ? isEn
      ? activeDuel.metric.unitEn
      : activeDuel.metric.unitEs
    : '';

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-5 py-6 flex flex-col items-center">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5 bg-[#0c1426] p-2 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              soundFx.click();
              setMode('daily');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'daily'
                ? 'bg-[#FACC15] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isEn ? 'Daily (15 duels)' : 'Diario (15 duelos)'}</span>
          </button>
          <button
            onClick={() => {
              soundFx.click();
              setMode('endless');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              mode === 'endless'
                ? 'bg-[#4ADE80] text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <InfinityIcon className="w-4 h-4" />
            <span>{isEn ? 'Endless Streak' : 'Racha Infinita'}</span>
          </button>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-xs font-black text-rose-300">
          {mode === 'daily' ? (
            <>
              <Skull className="w-3.5 h-3.5" />
              <span>{isEn ? '1 Mistake = Game Over' : '1 fallo = Derrota'}</span>
            </>
          ) : (
            <>
              <Flame className="w-4 h-4 text-orange-400" />
              <span className="text-[#FACC15]">
                {isEn ? 'Streak:' : 'Racha:'} {endlessStreak}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="text-center mb-4">
        <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
          {isEn ? 'Higher / Lower' : 'Higher / Lower • ¿Quién tiene más?'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          {isEn
            ? 'Survive all 15 duels without a single mistake! One wrong pick ends the run.'
            : '¡Supera los 15 duelos sin equivocarte! Al primer fallo pierdes la partida.'}
        </p>
      </div>

      {mode === 'daily' && (
        <div className="flex flex-wrap justify-center items-center gap-1.5 mb-5">
          {Array.from({ length: DAILY_HL_ROUNDS }).map((_, i) => {
            const res = dailyResults[i];
            const isCurrent = i === roundIdx && !dailyEnded && !dailyFailedOnLast;
            return (
              <div
                key={i}
                className={`w-5 sm:w-6 h-2.5 rounded-full transition-all ${
                  res === true
                    ? 'bg-emerald-400'
                    : res === false
                    ? 'bg-rose-500'
                    : isCurrent
                    ? 'bg-[#FACC15]'
                    : 'bg-slate-800'
                }`}
              />
            );
          })}
        </div>
      )}

      {mode === 'daily' && dailyEnded ? (
        <div className="w-full p-6 rounded-2xl bg-[#0e1629] border border-slate-700 text-center space-y-4 animate-popIn">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs sm:text-sm font-black text-[#FACC15]">
            <Trophy className="w-4 h-4" />
            <span>
              {isEn
                ? `SURVIVED ${dailyScore} / ${DAILY_HL_ROUNDS} DUELS`
                : `SUPERASTE ${dailyScore} DE ${DAILY_HL_ROUNDS} DUELOS`}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            {dailyWon
              ? isEn
                ? '15/15 Flawless Champion!'
                : '¡15/15 Campeón Invicto!'
              : isEn
              ? `Eliminated on duel #${dailyScore + 1}!`
              : `¡Eliminado en el duelo #${dailyScore + 1}!`}
          </h3>
          {dailyLock && (
            <div>
              <NextDailyCountdown countdown={countdown} lang={lang} />
            </div>
          )}
          <div className="flex flex-col items-center gap-3 pt-1">
            <ShareResultButtons text={shareText} lang={lang} />
            <button
              onClick={() => {
                soundFx.click();
                setMode('endless');
              }}
              className="px-4 py-2.5 rounded-xl bg-[#4ADE80] hover:bg-emerald-300 text-slate-950 font-extrabold text-sm"
            >
              {isEn ? 'Play Endless Streak' : 'Jugar Racha Infinita'}
            </button>
          </div>
        </div>
      ) : (
        activeDuel && (
          <div className="w-full space-y-4">
            <div className="w-full rounded-2xl bg-[#0c1528] border border-slate-700/90 p-4 text-center shadow-lg">
              <div className="text-[11px] font-black uppercase tracking-widest text-sky-400">
                {mode === 'daily'
                  ? `${isEn ? 'DUEL' : 'DUELO'} ${roundIdx + 1} / ${DAILY_HL_ROUNDS}`
                  : isEn
                  ? 'ENDLESS DUEL'
                  : 'DUELO INFINITO'}
              </div>
              <div className="text-lg sm:text-2xl font-black text-white mt-0.5">
                {isEn ? 'Who has higher ' : '¿Quién tiene mayor '}
                <span className="text-[#FACC15]">{metricLabel}</span>?
              </div>
            </div>

            <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
              <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-[#060913] border-2 border-[#FACC15] items-center justify-center shadow-xl">
                <Swords className="w-5 h-5 text-[#FACC15]" />
              </div>

              {['left', 'right'].map((side) => {
                const p = side === 'left' ? activeDuel.left : activeDuel.right;
                const val = activeDuel.metric.get(p);
                const otherVal = activeDuel.metric.get(
                  side === 'left' ? activeDuel.right : activeDuel.left
                );
                const isWinner = val > otherVal;
                const isPicked = pickedSide === side;
                const revealed = pickedSide !== null;
                const pName = localizePokemonName(p, lang);

                let style =
                  'bg-[#0f172a] hover:bg-[#162340] border-slate-800 hover:border-[#FACC15] hover:-translate-y-1 cursor-pointer';
                if (revealed) {
                  if (isWinner) {
                    style =
                      'bg-emerald-950/60 border-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.28)]';
                  } else if (isPicked) {
                    style = 'bg-rose-950/60 border-rose-500';
                  } else {
                    style = 'bg-slate-900/70 border-slate-800 opacity-75';
                  }
                }

                return (
                  <button
                    key={`${p.id}-${side}`}
                    type="button"
                    disabled={revealed}
                    onClick={() => handleChoose(side)}
                    className={`rounded-3xl border-2 p-6 flex flex-col items-center justify-between text-center transition-all ${style}`}
                  >
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[11px] font-bold text-slate-300">
                      Gen {p.generation} •{' '}
                      {p.types.map((t) => localizeType(t, lang)).join(' / ')}
                    </span>

                    <img
                      src={p.spriteUrl}
                      alt={pName}
                      className="w-32 h-32 sm:w-36 sm:h-36 object-contain my-3 drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]"
                    />

                    <div>
                      <div className="text-xl sm:text-2xl font-black text-white uppercase">
                        {pName}
                      </div>

                      {revealed ? (
                        <div
                          className={`mt-2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-base sm:text-lg font-black animate-popIn ${
                            isWinner
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          <span>
                            {val} {metricUnit}
                          </span>
                          {isWinner && <span>👑</span>}
                        </div>
                      ) : (
                        <div className="mt-2 text-xs font-bold uppercase tracking-wider text-[#FACC15]">
                          {isEn ? 'Tap to choose' : 'Toca para elegir'}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {pickedSide !== null && (
              <div className="p-4 rounded-2xl bg-[#0e1629] border border-slate-700 flex flex-col items-center gap-3 animate-popIn text-center">
                {endlessLost ? (
                  <>
                    <div className="text-lg font-black text-rose-400">
                      {isEn
                        ? `Streak ended at ${endlessStreak}!`
                        : `¡Racha terminada en ${endlessStreak}!`}
                    </div>
                    <ShareResultButtons text={shareText} lang={lang} />
                    <button
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#4ADE80] hover:bg-emerald-300 text-slate-950 font-black text-sm"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{isEn ? 'Try Again' : 'Intentar de nuevo'}</span>
                    </button>
                  </>
                ) : (
                  <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-sm sm:text-base font-black">
                      {dailyFailedOnLast ? (
                        <span className="text-rose-400">
                          {isEn
                            ? 'Wrong pick! Sudden death — Daily run over.'
                            : '¡Fallaste! Muerte súbita: se terminó tu intento diario.'}
                        </span>
                      ) : (
                        <span className="text-emerald-400">
                          {isEn ? 'Correct! Keep going.' : '¡Correcto! Sigues en pie.'}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={handleNext}
                      className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-black text-sm shrink-0 ${
                        dailyFailedOnLast
                          ? 'bg-rose-500 hover:bg-rose-400 text-white'
                          : 'bg-[#FACC15] hover:bg-yellow-300 text-slate-950'
                      }`}
                    >
                      <span>
                        {mode === 'daily' &&
                        (dailyFailedOnLast ||
                          dailyResults.length >= DAILY_HL_ROUNDS)
                          ? isEn
                            ? 'View Summary'
                            : 'Ver Resumen'
                          : isEn
                          ? 'Next Duel'
                          : 'Siguiente Duelo'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}

// ============================================================================
// App.jsx
// ============================================================================
const HUB_GAMES = [
  {
    id: 'connections',
    titleEs: 'Connections',
    titleEn: 'Connections',
    shortEs: 'Connections',
    shortEn: 'Connections',
    subtitleEs:
      'Agrupa 16 Pokémon de las 9 generaciones en 4 categorías secretas (121+ reglas).',
    subtitleEn:
      'Group 16 Pokémon across all 9 generations into 4 secret categories (121+ rules).',
    badgeEs: 'DIARIO',
    badgeEn: 'DAILY',
    badgeColor: 'bg-[#FACC15] text-slate-950',
    accentBorder: 'hover:border-[#FACC15]',
    renderPreview: () => (
      <div className="grid grid-cols-4 gap-1.5 w-40 mx-auto">
        {[
          1, 248, 384, 445, 658, 778, 887, 959, 984, 987, 1007, 1025, 150, 249,
          493, 890,
        ].map((id, i) => (
          <div
            key={id}
            className={`h-8 rounded flex items-center justify-center border ${
              i < 4
                ? 'bg-[#FACC15]/25 border-[#FACC15]'
                : i < 8
                ? 'bg-[#4ADE80]/20 border-[#4ADE80]/60'
                : 'bg-slate-900/90 border-slate-700'
            }`}
          >
            <img
              src={getOfficialArtworkUrl(id)}
              alt=""
              className="w-6 h-6 object-contain"
            />
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'statdle',
    titleEs: 'Statdle',
    titleEn: 'Statdle',
    subtitleEs:
      'Adivina el Pokémon oculto entre las 1,025 especies con pistas y silueta.',
    subtitleEn:
      'Guess the mystery Pokémon out of 1,025 species with stat clues & silhouette.',
    shortEs: 'Statdle',
    shortEn: 'Statdle',
    badgeEs: 'DIARIO',
    badgeEn: 'DAILY',
    badgeColor: 'bg-[#4ADE80] text-slate-950',
    accentBorder: 'hover:border-[#4ADE80]',
    renderPreview: (lang) => (
      <div className="w-44 mx-auto space-y-1.5">
        <div className="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5">
          <span className="text-xs font-black text-white">KORAIDON</span>
          <span className="text-xs font-bold text-amber-400">
            {lang === 'en' ? 'BST 670' : 'Stats 670'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1 text-[10px] font-extrabold text-center">
          <div className="bg-emerald-500/30 border border-emerald-400 text-emerald-200 rounded py-1">
            {lang === 'en' ? 'FIGHT' : 'LUCHA'}
          </div>
          <div className="bg-amber-500/30 border border-amber-400 text-amber-200 rounded py-1">
            2.5m ↑
          </div>
          <div className="bg-emerald-500/30 border border-emerald-400 text-emerald-200 rounded py-1">
            GEN 9
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'pyramid',
    titleEs: 'Pirámide',
    titleEn: 'Pyramid',
    shortEs: 'Pirámide',
    shortEn: 'Pyramid',
    subtitleEs:
      'Ordena 10 Pokémon de mayor (#1) a menor (#10) por suma total o stat clave.',
    subtitleEn:
      'Rank 10 Pokémon from highest (#1) to lowest (#10) by BST or key stat.',
    badgeEs: 'DIARIO',
    badgeEn: 'DAILY',
    badgeColor: 'bg-sky-400 text-slate-950',
    accentBorder: 'hover:border-sky-400',
    renderPreview: () => (
      <div className="flex flex-col items-center gap-1 w-36 mx-auto">
        <div className="w-10 h-8 rounded bg-amber-500/25 border border-amber-400 flex items-center justify-center">
          <img
            src={getOfficialArtworkUrl(150)}
            alt=""
            className="w-6 h-6 object-contain"
          />
        </div>
        <div className="flex gap-1">
          <div className="w-10 h-8 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
            <img
              src={getOfficialArtworkUrl(384)}
              alt=""
              className="w-6 h-6 object-contain"
            />
          </div>
          <div className="w-10 h-8 rounded bg-slate-900 border border-slate-700 flex items-center justify-center">
            <img
              src={getOfficialArtworkUrl(445)}
              alt=""
              className="w-6 h-6 object-contain"
            />
          </div>
        </div>
        <div className="flex gap-1">
          {[6, 25, 1].map((id) => (
            <div
              key={id}
              className="w-9 h-8 rounded bg-slate-900 border border-slate-700 flex items-center justify-center"
            >
              <img
                src={getOfficialArtworkUrl(id)}
                alt=""
                className="w-5 h-5 object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'grid',
    titleEs: 'PokéGrid 3×3',
    titleEn: 'PokéGrid 3×3',
    shortEs: 'Grid 3×3',
    shortEn: 'Grid 3×3',
    subtitleEs:
      'Completa la cuadrícula 3×3 cruzando 55 categorías: tipos, gens, megas, huevos y stats.',
    subtitleEn:
      'Fill the 3×3 grid across 55 criteria: types, gens, Megas, Egg Groups, and stats.',
    badgeEs: 'DIARIO',
    badgeEn: 'DAILY',
    badgeColor: 'bg-indigo-400 text-slate-950',
    accentBorder: 'hover:border-indigo-400',
    renderPreview: () => (
      <div className="grid grid-cols-3 gap-1.5 w-32 mx-auto">
        {[6, 248, 376, 445, 658, 778, 887, 959, 1007].map((id, i) => (
          <div
            key={id}
            className={`h-9 rounded flex items-center justify-center border ${
              i % 2 === 0
                ? 'bg-emerald-950/50 border-emerald-500/60'
                : 'bg-slate-900/90 border-slate-700'
            }`}
          >
            {i % 2 === 0 ? (
              <img
                src={getOfficialArtworkUrl(id)}
                alt=""
                className="w-6 h-6 object-contain"
              />
            ) : (
              <span className="text-xs font-black text-slate-500">+</span>
            )}
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'impostor',
    titleEs: 'Impostor',
    titleEn: 'Impostor',
    shortEs: 'Impostor',
    shortEn: 'Impostor',
    subtitleEs:
      'Detecta en 10 rondas cuál de los 5 Pokémon NO cumple la regla del grupo.',
    subtitleEn:
      'Spot across 10 rounds which 1 of 5 Pokémon breaks the group rule.',
    badgeEs: 'DIARIO',
    badgeEn: 'DAILY',
    badgeColor: 'bg-rose-400 text-slate-950',
    accentBorder: 'hover:border-rose-400',
    renderPreview: (lang) => (
      <div className="relative w-36 h-24 mx-auto flex items-center justify-center">
        <div className="px-2.5 py-1 rounded bg-sky-950/90 border border-sky-500/50 text-[10px] font-bold text-sky-200 text-center">
          {lang === 'en' ? (
            <>
              Past
              <br />
              Paradox
            </>
          ) : (
            <>
              Paradoja
              <br />
              Pasado
            </>
          )}
        </div>
        {[984, 987, 1005, 991].map((id, idx) => {
          const pos = [
            'top-0 left-1',
            'top-0 right-1',
            'bottom-0 left-1',
            'bottom-0 right-1',
          ][idx];
          return (
            <div
              key={id}
              className={`absolute ${pos} w-8 h-8 rounded-full bg-slate-900 border ${
                id === 991 ? 'border-rose-500' : 'border-emerald-500'
              } flex items-center justify-center`}
            >
              <img
                src={getOfficialArtworkUrl(id)}
                alt=""
                className="w-6 h-6 object-contain"
              />
            </div>
          );
        })}
      </div>
    ),
  },
  {
    id: 'squad',
    titleEs: 'Equipo de 6',
    titleEn: 'Squad of 6',
    shortEs: 'Equipo',
    shortEn: 'Squad',
    subtitleEs:
      'Construye un equipo de 6 Pokémon cumpliendo 6 condiciones simultáneas.',
    subtitleEn:
      'Build a 6-Pokémon team satisfying 6 simultaneous rules & budgets.',
    badgeEs: 'DIARIO',
    badgeEn: 'DAILY',
    badgeColor: 'bg-purple-400 text-slate-950',
    accentBorder: 'hover:border-purple-400',
    renderPreview: () => (
      <div className="grid grid-cols-3 gap-1.5 w-36 mx-auto">
        {[6, 248, 384, 445, 887, 1007].map((id) => (
          <div
            key={id}
            className="h-10 rounded-lg bg-slate-900 border border-purple-500/40 flex items-center justify-center"
          >
            <img
              src={getOfficialArtworkUrl(id)}
              alt=""
              className="w-7 h-7 object-contain"
            />
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'higherlower',
    titleEs: 'Higher / Lower',
    titleEn: 'Higher / Lower',
    shortEs: 'Higher/Lower',
    shortEn: 'Higher/Lower',
    subtitleEs:
      '15 duelos a muerte súbita (1 fallo = derrota): elige quién tiene más Velocidad, Ataque, Peso o Stats.',
    subtitleEn:
      '15 sudden-death duels (1 miss = game over): pick who has higher Speed, Attack, Weight or BST.',
    badgeEs: 'ACTUALIZADO',
    badgeEn: 'UPDATED',
    badgeColor: 'bg-orange-400 text-slate-950',
    accentBorder: 'hover:border-orange-400',
    renderPreview: () => (
      <div className="flex items-center justify-center gap-2 w-44 mx-auto">
        <div className="w-16 h-16 rounded-xl bg-slate-900 border border-emerald-500/60 flex items-center justify-center">
          <img
            src={getOfficialArtworkUrl(384)}
            alt=""
            className="w-12 h-12 object-contain"
          />
        </div>
        <span className="text-xs font-black text-[#FACC15] bg-slate-900 border border-[#FACC15]/50 px-2 py-1 rounded-full">
          VS
        </span>
        <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center">
          <img
            src={getOfficialArtworkUrl(150)}
            alt=""
            className="w-12 h-12 object-contain"
          />
        </div>
      </div>
    ),
  },
];

export default function App() {
  const { todayKey, countdown } = useGlobalDailyClock();
  const [lang, setLang] = useState(detectInitialLang);
  const isEn = lang === 'en';
  const [activeView, setActiveView] = useState('hub');
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const [dailyProgressTick, setDailyProgressTick] = useState(0);
  const [unlockedBadges, setUnlockedBadges] = useState(loadUnlockedBadges);
  const [badgeToast, setBadgeToast] = useState(null);
  const [trainerName, setTrainerName] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_SESSION_KEY) || '';
    } catch {
      return '';
    }
  });
  const [stats, setStats] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw
        ? { ...DEFAULT_PLAYER_STATS, ...JSON.parse(raw) }
        : DEFAULT_PLAYER_STATS;
    } catch {
      return DEFAULT_PLAYER_STATS;
    }
  });
  const [selectedGens, setSelectedGens] = useState([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const [showGenFilter, setShowGenFilter] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [tempName, setTempName] = useState(trainerName);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showDbModal, setShowDbModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showChangelogModal, setShowChangelogModal] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [leaderboardTab, setLeaderboardTab] = useState('global');
  const [leaderboardData, setLeaderboardData] = useState({
    isOnline: false,
    rows: [],
  });
  const [playerUid] = useState(getOrCreatePlayerUid);
  const [inspectedPokemonId, setInspectedPokemonId] = useState(null);
  const [pokedexDetailId, setPokedexDetailId] = useState(null);
  const [dbSearch, setDbSearch] = useState('');
  const [dbGenFilter, setDbGenFilter] = useState(0);
  const [dbTypeFilter, setDbTypeFilter] = useState('');
  const [dbSort, setDbSort] = useState('id');
  const [dbLimit, setDbLimit] = useState(120);
  const [dexIndexReady, setDexIndexReady] = useState(false);
  const [hubCopied, setHubCopied] = useState(false);
  const dexLoadStartedRef = useRef(false);

  const totalGamesCount = HUB_GAMES.length;

  const dailyCompletion = useMemo(
    () => getDailyCompletionMap(todayKey),
    [todayKey, dailyProgressTick]
  );

  const completedTodayCount = useMemo(
    () => Object.values(dailyCompletion).filter(Boolean).length,
    [dailyCompletion]
  );

  const pointsSummary = useMemo(() => {
    const ledger = syncLedgerWithDailyCompletion(todayKey, dailyCompletion);
    return computePlayerPointsSummary(ledger, todayKey);
  }, [todayKey, dailyCompletion]);

  useEffect(() => {
    pushPlayerScoreOnline({
      uid: playerUid,
      name: trainerName,
      totalPoints: pointsSummary.totalPoints,
      todayPoints: pointsSummary.todayPoints,
      todayKey,
      badgesCount: unlockedBadges.length,
    });
  }, [
    playerUid,
    trainerName,
    pointsSummary.totalPoints,
    pointsSummary.todayPoints,
    todayKey,
    unlockedBadges.length,
  ]);

  useEffect(() => {
    if (!showLeaderboardModal) return;
    let active = true;
    fetchGlobalLeaderboard({
      currentUid: playerUid,
      currentName: trainerName || (isEn ? 'You' : 'Tú'),
      totalPoints: pointsSummary.totalPoints,
      todayPoints: pointsSummary.todayPoints,
      todayKey,
      badgesCount: unlockedBadges.length,
    }).then((res) => {
      if (active) setLeaderboardData(res);
    });
    return () => {
      active = false;
    };
  }, [
    showLeaderboardModal,
    playerUid,
    trainerName,
    pointsSummary.totalPoints,
    pointsSummary.todayPoints,
    todayKey,
    unlockedBadges.length,
    isEn,
  ]);

  const sortedLeaderboardRows = useMemo(() => {
    const rows = [...(leaderboardData.rows || [])];
    if (leaderboardTab === 'today') {
      rows.sort(
        (a, b) =>
          b.todayPoints - a.todayPoints ||
          b.totalPoints - a.totalPoints ||
          b.badges - a.badges
      );
    } else {
      rows.sort(
        (a, b) =>
          b.totalPoints - a.totalPoints ||
          b.todayPoints - a.todayPoints ||
          b.badges - a.badges
      );
    }
    return rows;
  }, [leaderboardData.rows, leaderboardTab]);

  const totalBoardCombos = useMemo(() => getTotalPossibleBoardsEstimate(), []);

  const unlockBadge = useCallback((badgeId) => {
    setUnlockedBadges((prev) => {
      if (prev.includes(badgeId)) return prev;
      const next = [...prev, badgeId];
      saveUnlockedBadges(next);
      const meta = GYM_BADGES.find((b) => b.id === badgeId);
      if (meta) {
        setBadgeToast({ meta, ts: Date.now() });
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!badgeToast) return;
    const t = setTimeout(() => setBadgeToast(null), 4200);
    return () => clearTimeout(t);
  }, [badgeToast]);

  // Medallas automáticas por racha y progreso diario
  useEffect(() => {
    if (stats.currentStreak >= 3) unlockBadge('cascade');
  }, [stats.currentStreak, unlockBadge]);

  useEffect(() => {
    if (completedTodayCount === totalGamesCount) unlockBadge('thunder');
  }, [completedTodayCount, totalGamesCount, unlockBadge]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = isEn
      ? 'PuzzleDex — 7 Free Daily Pokémon Puzzle Games'
      : 'PuzzleDex — 7 Juegos Pokémon Diarios Gratis en Español';
  }, [lang, isEn]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignorar
    }
  }, [stats]);

  useEffect(() => {
    if (dexLoadStartedRef.current) return;
    dexLoadStartedRef.current = true;
    PokemonRepository.loadSpeciesNamesIndex().then(() =>
      setDexIndexReady(true)
    );
  }, []);

  const toggleLang = () => {
    const next = lang === 'es' ? 'en' : 'es';
    setLang(next);
    saveLangPref(next);
    soundFx.select();
  };

  const toggleGeneration = (gen) => {
    soundFx.click();
    setSelectedGens((prev) => {
      if (prev.includes(gen))
        return prev.length > 1 ? prev.filter((g) => g !== gen) : prev;
      return [...prev, gen].sort((a, b) => a - b);
    });
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) soundFx.select();
  };

  const refreshDailyProgress = () => setDailyProgressTick((n) => n + 1);

  const handleShareHub = async () => {
    soundFx.click();
    const statusIcons = HUB_GAMES.map((g) =>
      dailyCompletion[g.id] ? '✅' : '⬜'
    ).join('');
    const text = isEn
      ? `PUZZLEDEX — DAILY ${todayKey}\nProgress: ${completedTodayCount}/${totalGamesCount} • 🏅 Badges: ${unlockedBadges.length}/${GYM_BADGES.length}\n${statusIcons}\n\n🎮 Play all ${totalGamesCount} daily Pokémon puzzles free:\n${getShareSiteUrl()}`
      : `PUZZLEDEX — RETO DIARIO ${todayKey}\nProgreso: ${completedTodayCount}/${totalGamesCount} • 🏅 Medallas: ${unlockedBadges.length}/${GYM_BADGES.length}\n${statusIcons}\n\n🎮 Juega gratis los ${totalGamesCount} minijuegos Pokémon hoy:\n${getShareSiteUrl()}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: isEn
            ? 'PuzzleDex — Daily Pokémon Games'
            : 'PuzzleDex — Reto Pokémon Diario',
          text,
          url: getShareSiteUrl(),
        });
        return;
      }
      await navigator.clipboard.writeText(text);
      setHubCopied(true);
      setTimeout(() => setHubCopied(false), 2500);
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setHubCopied(true);
        setTimeout(() => setHubCopied(false), 2500);
      } catch {
        // Ignorar
      }
    }
  };

  const filteredPokedex = useMemo(() => {
    const q = dbSearch.trim().toLowerCase().replace('#', '');
    const list = [];
    for (let id = 1; id <= 1025; id++) {
      const p = PokemonRepository.byId[id];
      if (!p) continue;
      if (dbGenFilter !== 0 && p.generation !== dbGenFilter) continue;
      if (dbTypeFilter && !p.types.includes(dbTypeFilter)) continue;
      const dispName = localizePokemonName(p, lang).toLowerCase();
      if (
        !q ||
        p.name.toLowerCase().includes(q) ||
        dispName.includes(q) ||
        String(id) === q ||
        p.types.some(
          (t) =>
            t.toLowerCase().includes(q) ||
            localizeType(t, 'en').toLowerCase().includes(q)
        )
      ) {
        list.push(p);
      }
    }
    if (dbSort === 'name') {
      list.sort((a, b) =>
        localizePokemonName(a, lang).localeCompare(localizePokemonName(b, lang))
      );
    } else if (dbSort === 'total') {
      list.sort((a, b) => (b.totalStats || 0) - (a.totalStats || 0));
    } else if (dbSort === 'spe') {
      list.sort((a, b) => (b.stats?.spe || 0) - (a.stats?.spe || 0));
    } else if (dbSort === 'atk') {
      list.sort((a, b) => (b.stats?.atk || 0) - (a.stats?.atk || 0));
    }
    return list;
  }, [dbSearch, dbGenFilter, dbTypeFilter, dbSort, dexIndexReady, lang]);

  const winRate =
    stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;

  const activeTitleSuffix =
    activeView === 'connections'
      ? 'CONNECTIONS'
      : activeView === 'statdle'
      ? 'STATDLE'
      : activeView === 'pyramid'
      ? isEn
        ? 'PYRAMID'
        : 'PIRÁMIDE'
      : activeView === 'grid'
      ? 'GRID'
      : activeView === 'impostor'
      ? 'IMPOSTOR'
      : activeView === 'squad'
      ? isEn
        ? 'SQUAD'
        : 'EQUIPO'
      : activeView === 'higherlower'
      ? 'VS'
      : 'DEX';

  return (
    <div className="min-h-screen bg-[#060913] bg-puzzledex-grid text-slate-100 flex flex-col justify-between font-sans selection:bg-yellow-400 selection:text-slate-950">
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.38s ease-in-out both; }
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.95) translateY(-4px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-popIn { animation: popIn 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .bg-puzzledex-grid {
          background-image:
            radial-gradient(circle at 20% 0%, rgba(250, 204, 21, 0.08), transparent 36%),
            radial-gradient(circle at 80% 10%, rgba(56, 189, 248, 0.09), transparent 38%),
            radial-gradient(circle at 50% 100%, rgba(168, 85, 247, 0.06), transparent 45%);
        }
      `}</style>

      {/* TOAST DE MEDALLA DESBLOQUEADA */}
      {badgeToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[80] px-4 py-2.5 rounded-2xl bg-[#0e1a33] border-2 border-[#FACC15] shadow-[0_12px_35px_rgba(250,204,21,0.3)] flex items-center gap-3 animate-popIn">
          <span className="text-2xl">{badgeToast.meta.icon}</span>
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-[#FACC15]">
              {isEn ? 'Gym Badge Unlocked!' : '¡Medalla Desbloqueada!'}
            </div>
            <div className="text-sm font-black text-white">
              {isEn ? badgeToast.meta.nameEn : badgeToast.meta.nameEs}
            </div>
          </div>
        </div>
      )}

      {/* BARRA SUPERIOR */}
      <header className="w-full border-b border-slate-800/80 bg-[#070c1a]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {activeView !== 'hub' && (
              <button
                onClick={() => {
                  soundFx.click();
                  setActiveView('hub');
                }}
                title={isEn ? 'Back to Hub' : 'Volver al inicio'}
                className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition-colors"
              >
                <Home className="w-5 h-5 text-[#FACC15]" />
              </button>
            )}

            <button
              onClick={() => {
                soundFx.click();
                setActiveView('hub');
              }}
              className="flex items-center gap-3 text-left group"
            >
              <PokeballLogo className="w-10 h-10 sm:w-11 sm:h-11 group-hover:scale-105 transition-transform" />
              <div>
                <h1 className="text-lg sm:text-2xl font-black tracking-tight leading-none flex items-center gap-1">
                  <span className="text-white">PUZZLE</span>
                  <span className="text-[#FACC15]">{activeTitleSuffix}</span>
                </h1>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="px-1.5 py-0.5 rounded bg-[#FACC15]/15 border border-[#FACC15]/40 text-[#FACC15] text-[10px] font-black leading-none">
                    {APP_VERSION}
                  </span>
                  <p className="text-[11px] sm:text-xs text-slate-400 font-medium leading-none">
                    {isEn
                      ? '7 Daily Games • 1,025 Species'
                      : '7 Minijuegos Diarios • 1,025 Especies'}
                  </p>
                </div>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Selector de Idioma ES / EN */}
            <button
              onClick={toggleLang}
              title={isEn ? 'Switch to Spanish' : 'Cambiar a Inglés'}
              className="flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-black tracking-wide text-slate-200 transition-colors"
            >
              <span className={lang === 'es' ? 'text-[#FACC15]' : 'text-slate-500'}>
                ES
              </span>
              <span className="text-slate-600">/</span>
              <span className={lang === 'en' ? 'text-[#FACC15]' : 'text-slate-500'}>
                EN
              </span>
            </button>

            <button
              onClick={() => {
                soundFx.click();
                setTempName(trainerName);
                setShowAccountModal(true);
              }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border text-xs sm:text-sm font-bold transition-colors ${
                trainerName
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                  : 'bg-[#FACC15]/15 border-[#FACC15]/50 text-[#FACC15] hover:bg-[#FACC15]/25'
              }`}
            >
              <User className="w-4 h-4" />
              <span className="max-w-[90px] truncate hidden sm:inline">
                {trainerName || (isEn ? 'Trainer' : 'Entrenador')}
              </span>
              <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-950/60 text-[#FACC15] font-black">
                🏅{unlockedBadges.length}
              </span>
            </button>

            <button
              onClick={() => {
                soundFx.click();
                setShowGenFilter((prev) => !prev);
              }}
              title={
                isEn ? 'Filter Generations (I–IX)' : 'Filtrar Generaciones (I–IX)'
              }
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border text-xs sm:text-sm font-bold transition-colors ${
                selectedGens.length < 9
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-200'
              }`}
            >
              <Filter className="w-4 h-4 text-[#FACC15]" />
              <span className="hidden sm:inline">
                {selectedGens.length === 9
                  ? '9 Gens'
                  : `${selectedGens.length} Gens`}
              </span>
            </button>

            <button
              onClick={() => {
                if (activeView !== 'hub') return;
                soundFx.click();
                setPokedexDetailId(null);
                setShowDbModal(true);
              }}
              disabled={activeView !== 'hub'}
              title={
                activeView !== 'hub'
                  ? isEn
                    ? 'Pokédex locked during a game (available on Hub)'
                    : 'Pokédex bloqueada en partida (disponible en el inicio)'
                  : 'Pokédex'
              }
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border text-xs sm:text-sm font-bold transition-colors ${
                activeView !== 'hub'
                  ? 'bg-slate-900/50 border-slate-800 text-slate-500 opacity-50 cursor-not-allowed'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-sky-300'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden md:inline">Pokédex</span>
            </button>

            <button
              onClick={toggleSound}
              title={
                soundOn
                  ? isEn
                    ? 'Mute sounds'
                    : 'Silenciar efectos'
                  : isEn
                  ? 'Enable sounds'
                  : 'Activar efectos'
              }
              className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 transition-colors"
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4 text-sky-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
            </button>

            <button
              onClick={() => {
                soundFx.click();
                setShowLeaderboardModal(true);
              }}
              title={isEn ? 'Global Leaderboard' : 'Tabla de Clasificación Global'}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-xs sm:text-sm font-bold text-[#FACC15] transition-colors"
            >
              <Trophy className="w-4 h-4" />
              <span className="hidden md:inline">Ranking</span>
            </button>

            <button
              onClick={() => {
                soundFx.click();
                setShowStatsModal(true);
              }}
              title={isEn ? 'Stats' : 'Estadísticas'}
              className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 transition-colors"
            >
              <BarChart2 className="w-4 h-4 text-emerald-400" />
            </button>

            <button
              onClick={() => {
                soundFx.click();
                setShowHelpModal(true);
              }}
              title={isEn ? 'How to play' : 'Cómo jugar'}
              className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-[#FACC15]" />
            </button>
          </div>
        </div>

        {/* Barra de cambio rápido */}
        {activeView !== 'hub' && (
          <div className="border-t border-slate-800/70 bg-[#080e1f]/90 px-3 py-2 overflow-x-auto">
            <div className="max-w-6xl mx-auto flex items-center justify-center gap-1.5 min-w-max">
              {HUB_GAMES.map((g) => {
                const isDone = Boolean(dailyCompletion[g.id]);
                const isActive = activeView === g.id;
                return (
                  <button
                    key={g.id}
                    onClick={() => {
                      soundFx.click();
                      setActiveView(g.id);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      isActive
                        ? 'bg-[#FACC15] text-slate-950 border-[#FACC15]'
                        : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <span>{isEn ? g.shortEn : g.shortEs}</span>
                    {isDone && (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${
                          isActive ? 'text-slate-950' : 'text-emerald-400'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {showGenFilter && (
          <div className="border-t border-slate-800 bg-[#091022] px-4 py-3 animate-popIn">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs sm:text-sm font-bold text-slate-300 flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-sky-400" />
                  {isEn
                    ? 'Active Generations in Free Modes (I — IX):'
                    : 'Generaciones activas en modos libres (I — IX):'}
                </span>
                <button
                  onClick={() => {
                    soundFx.click();
                    setSelectedGens([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                  }}
                  className="text-xs font-bold text-sky-400 hover:underline"
                >
                  {isEn ? 'Select all' : 'Marcar todas'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GENERATION_RANGES.map((g) => (
                  <button
                    key={g.gen}
                    onClick={() => toggleGeneration(g.gen)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      selectedGens.includes(g.gen)
                        ? 'bg-[#FACC15] text-slate-950 border-[#FACC15]'
                        : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {localizeGenName(g, lang)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 w-full">
        {activeView === 'hub' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-11">
            <div className="text-center mb-9 sm:mb-11">
              <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-4 py-2 rounded-full bg-slate-900/90 border border-slate-700/80 text-xs sm:text-sm font-bold text-[#FACC15] mb-4 leading-normal shadow-lg">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>
                    {isEn ? 'GLOBAL DAILY' : 'EDICIÓN GLOBAL'} • {todayKey}
                  </span>
                </span>
                <span className="text-slate-600 hidden sm:inline">|</span>
                <span className="inline-flex items-center gap-1.5 text-slate-200">
                  <Clock className="w-4 h-4 text-[#FACC15] shrink-0" />
                  <span>
                    {isEn ? 'Resets in ' : 'Reinicio en '}
                    <strong className="text-[#FACC15] font-mono tabular-nums">
                      {countdown}
                    </strong>{' '}
                    (UTC)
                  </span>
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                {isEn
                  ? "Choose today's Pokémon challenge"
                  : 'Elige tu reto Pokémon de hoy'}
              </h2>
              <p className="text-sm sm:text-base text-slate-400 mt-3 max-w-2xl mx-auto leading-relaxed">
                {isEn ? (
                  <>
                    7 unlocked daily puzzle games featuring all{' '}
                    <strong className="text-slate-200">1,025 species</strong>{' '}
                    across 9 generations,{' '}
                    <strong className="text-[#FACC15]">
                      {NATIONAL_CATEGORY_RULES.length} verified categories
                    </strong>{' '}
                    and over{' '}
                    <strong className="text-sky-300">
                      {totalBoardCombos.toLocaleString('en-US')} board
                      combinations
                    </strong>
                    .
                  </>
                ) : (
                  <>
                    7 minijuegos diarios desbloqueados con las{' '}
                    <strong className="text-slate-200">1,025 especies</strong> de
                    las 9 generaciones,{' '}
                    <strong className="text-[#FACC15]">
                      {NATIONAL_CATEGORY_RULES.length} categorías verificadas
                    </strong>{' '}
                    y más de{' '}
                    <strong className="text-sky-300">
                      {totalBoardCombos.toLocaleString('es-ES')} combinaciones
                    </strong>{' '}
                    de tableros.
                  </>
                )}
              </p>

              {/* Barra de Progreso Diario + Medallas + Compartir */}
              <div className="max-w-lg mx-auto mt-5 bg-[#0a1224] border border-slate-800 rounded-2xl p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-1.5">
                  <span className="text-slate-300 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
                    {isEn
                      ? `Daily progress${trainerName ? ` • ${trainerName}` : ''}`
                      : `Progreso diario${trainerName ? ` de ${trainerName}` : ''}`}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-black">
                      {completedTodayCount} / {totalGamesCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.click();
                        setShowLeaderboardModal(true);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-[#FACC15] text-[11px] font-black transition-colors"
                    >
                      <Trophy className="w-3 h-3" />
                      <span>{pointsSummary.totalPoints} pts</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.click();
                        setTempName(trainerName);
                        setShowAccountModal(true);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-[11px] font-black transition-colors"
                    >
                      <Award className="w-3 h-3" />
                      <span>
                        {unlockedBadges.length}/{GYM_BADGES.length}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShareHub}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FACC15]/15 hover:bg-[#FACC15]/25 border border-[#FACC15]/40 text-[#FACC15] text-[11px] font-black transition-colors"
                    >
                      <Share2 className="w-3 h-3" />
                      <span>
                        {hubCopied
                          ? isEn
                            ? 'Copied!'
                            : '¡Copiado!'
                          : isEn
                          ? 'Share'
                          : 'Compartir'}
                      </span>
                    </button>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-[#FACC15] via-emerald-400 to-sky-400 transition-all duration-500"
                    style={{
                      width: `${(completedTodayCount / totalGamesCount) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Grid de 7 Minijuegos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {HUB_GAMES.map((game) => {
                const doneToday = Boolean(dailyCompletion[game.id]);
                return (
                  <div
                    key={game.id}
                    onClick={() => {
                      soundFx.click();
                      setActiveView(game.id);
                    }}
                    className={`relative group rounded-2xl bg-[#0b1324] border border-slate-700/80 ${game.accentBorder} hover:-translate-y-1.5 transition-all duration-200 overflow-hidden cursor-pointer flex flex-col justify-between shadow-[0_12px_32px_rgba(0,0,0,0.45)]`}
                  >
                    <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between">
                      <span
                        className={`px-2.5 py-1 rounded-md text-[11px] font-black tracking-wider uppercase shadow ${game.badgeColor}`}
                      >
                        {isEn ? game.badgeEn : game.badgeEs}
                      </span>
                      {doneToday && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 text-[11px] font-black">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isEn ? 'DONE ✓' : 'HOY ✓'}</span>
                        </span>
                      )}
                    </div>

                    <div className="pt-14 pb-5 px-4 flex flex-col items-center justify-center min-h-[180px] bg-gradient-to-b from-[#101c35] to-[#0b1324] group-hover:from-[#152546] transition-colors">
                      {game.renderPreview(lang)}
                    </div>

                    <div className="py-4 px-5 text-center border-t border-slate-700/80 bg-[#11203a] group-hover:bg-[#172c4f] flex-1 flex flex-col justify-center transition-colors">
                      <div className="flex items-center justify-center gap-1.5 text-lg sm:text-xl font-black tracking-wider text-white uppercase">
                        <Play className="w-4 h-4 fill-[#FACC15] text-[#FACC15]" />
                        <span>
                          {doneToday
                            ? isEn
                              ? 'REPLAY / FREE'
                              : 'REPLAY / LIBRE'
                            : isEn
                            ? 'PLAY'
                            : 'JUGAR'}
                        </span>
                      </div>
                      <div className="text-base sm:text-lg font-extrabold text-sky-300 mt-1">
                        {isEn ? game.titleEn : game.titleEs}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                        {isEn ? game.subtitleEn : game.subtitleEs}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sección informativa discreta para jugadores y SEO */}
            <section className="mt-12 rounded-2xl bg-[#0a1224]/80 border border-slate-800/80 p-5 sm:p-6 text-left space-y-3">
              <h3 className="text-base sm:text-lg font-black text-white">
                {isEn
                  ? 'About PuzzleDex (PokePuzzle) — Daily Pokémon Puzzle Games'
                  : 'Sobre PuzzleDex (PokePuzzle) — Tu reto Pokémon diario en español'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {isEn ? (
                  <>
                    <strong className="text-slate-200">PuzzleDex</strong> is a
                    free collection of{' '}
                    <strong className="text-slate-200">
                      7 daily Pokémon puzzle games
                    </strong>{' '}
                    resetting globally every day at 00:00 UTC with all 1,025
                    species from Kanto to Paldea (Generations I–IX). Play{' '}
                    <strong className="text-slate-300">
                      Pokémon Connections
                    </strong>{' '}
                    (88 verified categories),{' '}
                    <strong className="text-slate-300">Statdle / Pokedle</strong>
                    , <strong className="text-slate-300">Stat Pyramid</strong>,{' '}
                    <strong className="text-slate-300">PokéGrid 3×3</strong>,{' '}
                    <strong className="text-slate-300">Impostor</strong>,{' '}
                    <strong className="text-slate-300">Squad of 6</strong>, and{' '}
                    <strong className="text-slate-300">Higher / Lower</strong>,
                    collect 8 Gym Badges, and share your results with friends.
                  </>
                ) : (
                  <>
                    <strong className="text-slate-200">PuzzleDex</strong>{' '}
                    (PokePuzzle) es una colección gratuita de{' '}
                    <strong className="text-slate-200">
                      7 juegos Pokémon puzzle diarios en español
                    </strong>{' '}
                    renovados globalmente cada día a las 00:00 UTC con las 1,025
                    especies de Kanto a Paldea (Generaciones I a IX). Disfruta
                    de{' '}
                    <strong className="text-slate-300">
                      Connections Pokémon
                    </strong>{' '}
                    (88 categorías verificadas),{' '}
                    <strong className="text-slate-300">Statdle / Pokedle</strong>
                    , <strong className="text-slate-300">Pirámide</strong>,{' '}
                    <strong className="text-slate-300">PokéGrid 3×3</strong>,{' '}
                    <strong className="text-slate-300">Impostor</strong>,{' '}
                    <strong className="text-slate-300">Equipo de 6</strong> y{' '}
                    <strong className="text-slate-300">Higher / Lower</strong>,
                    colecciona las 8 Medallas de Gimnasio y comparte tus
                    resultados sin registro.
                  </>
                )}
              </p>
            </section>
          </div>
        )}

        {activeView === 'connections' && (
          <ConnectionsGame
            setStats={setStats}
            selectedGens={selectedGens}
            onInspectPokemon={setInspectedPokemonId}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
            onUnlockBadge={unlockBadge}
            lang={lang}
          />
        )}

        {activeView === 'statdle' && (
          <StatdleGame
            setStats={setStats}
            selectedGens={selectedGens}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
            onUnlockBadge={unlockBadge}
            lang={lang}
          />
        )}

        {activeView === 'pyramid' && (
          <PyramidGame
            setStats={setStats}
            selectedGens={selectedGens}
            onInspectPokemon={setInspectedPokemonId}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
            onUnlockBadge={unlockBadge}
            lang={lang}
          />
        )}

        {activeView === 'grid' && (
          <GridGame
            setStats={setStats}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
            onUnlockBadge={unlockBadge}
            lang={lang}
          />
        )}

        {activeView === 'impostor' && (
          <ImpostorGame
            setStats={setStats}
            onInspectPokemon={setInspectedPokemonId}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
            onUnlockBadge={unlockBadge}
            lang={lang}
          />
        )}

        {activeView === 'squad' && (
          <SquadGame
            setStats={setStats}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
            onUnlockBadge={unlockBadge}
            lang={lang}
          />
        )}

        {activeView === 'higherlower' && (
          <HigherLowerGame
            setStats={setStats}
            selectedGens={selectedGens}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
            onUnlockBadge={unlockBadge}
            lang={lang}
          />
        )}
      </main>

      {/* PIE DE PÁGINA */}
      <footer className="w-full border-t border-slate-900 bg-[#04070f] py-4 px-4 pb-16 sm:pb-5 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>
            PUZZLEDEX {APP_VERSION} •{' '}
            {isEn
              ? '7 Daily Global Pokémon Games (Gen I–IX)'
              : '7 Minijuegos Pokémon Diarios Globales (Gen I–IX)'}
          </span>
          <span className="text-slate-700">•</span>
          <button
            type="button"
            onClick={() => {
              soundFx.click();
              setShowLegalModal(true);
            }}
            className="text-slate-400 hover:text-sky-300 underline underline-offset-2"
          >
            {isEn ? 'Privacy & Legal Notice' : 'Privacidad y Aviso Legal'}
          </button>
        </div>
      </footer>

      {/* BOTÓN FLOTANTE EN LA ESQUINA: CONTROL DE PARCHES */}
      <button
        type="button"
        onClick={() => {
          soundFx.click();
          setShowChangelogModal(true);
        }}
        title={isEn ? 'Patch Notes / Changelog' : 'Control de Parches'}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0d1629]/95 hover:bg-[#152342] border border-slate-700 hover:border-[#FACC15] text-xs font-extrabold text-slate-200 shadow-[0_8px_28px_rgba(0,0,0,0.6)] backdrop-blur-md transition-all"
      >
        <ScrollText className="w-3.5 h-3.5 text-[#FACC15]" />
        <span>{isEn ? 'Patches' : 'Parches'}</span>
        <span className="px-1.5 py-0.5 rounded-full bg-[#FACC15] text-slate-950 text-[10px] font-black leading-none">
          {APP_VERSION}
        </span>
      </button>

      {/* MODAL INSPECCIÓN RÁPIDA */}
      {inspectedPokemonId && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setInspectedPokemonId(null)}
        >
          <PokemonDetailContent
            pokemonId={inspectedPokemonId}
            onClose={() => setInspectedPokemonId(null)}
            lang={lang}
          />
        </div>
      )}

      {/* MODAL TABLA DE CLASIFICACIÓN GLOBAL */}
      {showLeaderboardModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowLeaderboardModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0d1526] border border-slate-700 p-5 sm:p-6 text-slate-200 shadow-2xl space-y-4 animate-popIn max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#FACC15]" />
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-white leading-tight">
                    {isEn ? 'Global Leaderboard' : 'Clasificación Global'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {isEn
                      ? '1 pt = 1 daily game completed • Max 7 pts/day (UTC)'
                      : '1 punto = 1 minijuego diario completado • Máx. 7 pts/día (UTC)'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowLeaderboardModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tu Resumen de Puntos */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-[#060b16] border border-slate-800">
                <div className="text-xl font-black text-[#FACC15]">
                  {pointsSummary.totalPoints}
                </div>
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  {isEn ? 'Total Pts' : 'Puntos Totales'}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#060b16] border border-slate-800">
                <div className="text-xl font-black text-emerald-400">
                  {pointsSummary.todayPoints}/7
                </div>
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  {isEn ? 'Today (UTC)' : 'Hoy (UTC)'}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#060b16] border border-slate-800">
                <div className="text-xl font-black text-sky-400">
                  #
                  {Math.max(
                    1,
                    sortedLeaderboardRows.findIndex((r) => r.isMe) + 1
                  )}
                </div>
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  {isEn ? 'Your Rank' : 'Tu Puesto'}
                </div>
              </div>
            </div>

            {/* Pestañas Global vs Hoy */}
            <div className="flex items-center gap-1.5 bg-[#060b16] p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setLeaderboardTab('global');
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-black transition-colors ${
                  leaderboardTab === 'global'
                    ? 'bg-[#FACC15] text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isEn ? 'Global All-Time' : 'Ranking Global'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setLeaderboardTab('today');
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-black transition-colors ${
                  leaderboardTab === 'today'
                    ? 'bg-[#4ADE80] text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isEn ? `Today (${todayKey})` : `Hoy (${todayKey})`}
              </button>
            </div>

            {/* Lista de Jugadores */}
            <div className="overflow-y-auto pr-1 space-y-1.5 flex-1">
              {sortedLeaderboardRows.slice(0, 25).map((row, idx) => {
                const rank = idx + 1;
                const medal =
                  rank === 1
                    ? '🥇'
                    : rank === 2
                    ? '🥈'
                    : rank === 3
                    ? '🥉'
                    : `#${rank}`;
                return (
                  <div
                    key={`${row.uid}-${idx}`}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border ${
                      row.isMe
                        ? 'bg-[#17284a] border-[#FACC15] shadow-[0_0_14px_rgba(250,204,21,0.2)]'
                        : 'bg-[#070d1a] border-slate-800/90'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 text-center text-sm font-black text-slate-300 shrink-0">
                        {medal}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-black text-white truncate flex items-center gap-1.5">
                          <span>{row.name}</span>
                          {row.isMe && (
                            <span className="px-1.5 py-0.5 rounded bg-[#FACC15] text-slate-950 text-[9px] font-black uppercase">
                              {isEn ? 'YOU' : 'TÚ'}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-bold">
                          🏅 {row.badges}/8 •{' '}
                          {isEn ? 'Today:' : 'Hoy:'} {row.todayPoints}/7
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm sm:text-base font-black text-[#FACC15]">
                        {leaderboardTab === 'today'
                          ? `${row.todayPoints}/7`
                          : `${row.totalPoints} pts`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-slate-800 pt-2.5">
              <span>
                {leaderboardData.isOnline
                  ? isEn
                    ? '🟢 Live global sync active'
                    : '🟢 Sincronización global en vivo activa'
                  : isEn
                  ? '⚡ Season League mode (ready for free Firebase sync)'
                  : '⚡ Liga de Temporada (listo para conectar Firebase gratis)'}
              </span>
              {!trainerName && (
                <button
                  type="button"
                  onClick={() => {
                    setShowLeaderboardModal(false);
                    setShowAccountModal(true);
                  }}
                  className="text-[#FACC15] font-bold hover:underline shrink-0"
                >
                  {isEn ? 'Set nickname' : 'Poner apodo'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONTROL DE PARCHES (CHANGELOG) */}
      {showChangelogModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowChangelogModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0d1526] border border-slate-700 p-5 sm:p-6 text-slate-200 shadow-2xl space-y-4 animate-popIn max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ScrollText className="w-5 h-5 text-[#FACC15]" />
                <h3 className="text-lg sm:text-xl font-black text-white">
                  {isEn
                    ? 'PuzzleDex — Patch Notes'
                    : 'Control de Parches • PuzzleDex'}
                </h3>
              </div>
              <button
                onClick={() => setShowChangelogModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {PATCH_NOTES.map((patch, idx) => (
                <div
                  key={patch.version}
                  className={`rounded-xl p-4 border ${
                    idx === 0
                      ? 'bg-[#111e38] border-[#FACC15]/50'
                      : 'bg-[#081020] border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-black ${
                          idx === 0
                            ? 'bg-[#FACC15] text-slate-950'
                            : 'bg-slate-800 text-sky-300'
                        }`}
                      >
                        {patch.version}
                      </span>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-emerald-300 border border-slate-700">
                        {isEn ? patch.badgeEn : patch.badgeEs}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                      {patch.date}
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-black text-white mb-2">
                    {isEn ? patch.titleEn : patch.titleEs}
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300 list-disc pl-4">
                    {(isEn ? patch.itemsEn : patch.itemsEs).map((item, i) => (
                      <li key={i} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRIVACIDAD Y AVISO LEGAL */}
      {showLegalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowLegalModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0d1526] border border-slate-700 p-6 text-slate-300 shadow-2xl space-y-3.5 animate-popIn text-xs sm:text-sm leading-relaxed"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-sky-400" />
                <h3 className="text-lg font-black text-white">
                  {isEn ? 'Privacy & Legal Notice' : 'Privacidad y Aviso Legal'}
                </h3>
              </div>
              <button
                onClick={() => setShowLegalModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p>
              <strong className="text-white">
                {isEn ? 'Fan-Made Disclaimer:' : 'Proyecto hecho por fans:'}
              </strong>{' '}
              {isEn
                ? 'PuzzleDex is an independent, free fan-made trivia and puzzle web app. Pokémon, Pokémon character names, and official artwork are trademarks of Nintendo, Creatures Inc., and GAME FREAK inc. This site is not affiliated with or endorsed by them.'
                : 'PuzzleDex es una aplicación web independiente y gratuita creada por fans. Pokémon, los nombres de las especies y las ilustraciones oficiales son marcas registradas de Nintendo, Creatures Inc. y GAME FREAK inc. Este sitio no está afiliado ni respaldado por ellos.'}
            </p>
            <p>
              <strong className="text-white">
                {isEn ? 'Privacy & Local Storage:' : 'Privacidad y datos locales:'}
              </strong>{' '}
              {isEn
                ? 'We do not collect personal data or require accounts. Your trainer nickname, daily locks, stats, gym badges, and language preference are stored locally in your own browser (localStorage). Species data and sprites are fetched from the public PokéAPI.'
                : 'No recopilamos datos personales ni pedimos registro. Tu apodo de entrenador, progreso diario, estadísticas, medallas e idioma se guardan únicamente en el almacenamiento local de tu propio navegador (localStorage). Los datos y sprites se consultan desde la API pública PokéAPI.'}
            </p>
          </div>
        </div>
      )}

      {/* MODAL PERFIL ENTRENADOR + 8 MEDALLAS DE GIMNASIO */}
      {showAccountModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowAccountModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0d1526] border border-slate-700 p-5 text-slate-200 shadow-2xl space-y-4 animate-popIn max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">
                {isEn
                  ? 'Trainer Card & Gym Badges'
                  : 'Ficha de Entrenador y Medallas'}
              </h3>
              <button
                onClick={() => setShowAccountModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                placeholder={
                  isEn ? 'Enter your nickname...' : 'Escribe tu apodo...'
                }
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#FACC15]"
              />
              <button
                onClick={() => {
                  const clean = tempName.trim();
                  setTrainerName(clean);
                  try {
                    localStorage.setItem(LOCAL_SESSION_KEY, clean);
                  } catch {}
                  soundFx.success();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-slate-950 font-black text-xs sm:text-sm shrink-0"
              >
                {isEn ? 'Save' : 'Guardar'}
              </button>
            </div>

            {/* Vitrina de 8 Medallas */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#FACC15] flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  {isEn ? 'Gym Badges' : 'Medallas de Gimnasio'}
                </span>
                <span className="text-xs font-bold text-slate-400">
                  {unlockedBadges.length} / {GYM_BADGES.length}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {GYM_BADGES.map((b) => {
                  const hasIt = unlockedBadges.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-all ${
                        hasIt
                          ? 'bg-[#101c36] border-[#FACC15]/50 shadow-md'
                          : 'bg-[#070d1a] border-slate-800/80 opacity-55'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 ${
                          hasIt
                            ? `bg-gradient-to-br ${b.color}`
                            : 'bg-slate-900 grayscale'
                        }`}
                      >
                        {b.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-black text-white truncate">
                          {isEn ? b.nameEn : b.nameEs}
                        </div>
                        <div className="text-[10px] text-slate-400 leading-snug mt-0.5">
                          {isEn ? b.descEn : b.descEs}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL AYUDA */}
      {showHelpModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0d1526] border border-slate-700 p-6 text-slate-200 shadow-2xl space-y-3 animate-popIn max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xl font-black text-white">
                {isEn
                  ? 'How to Play PuzzleDex'
                  : 'Cómo jugar a PuzzleDex'}
              </h3>
              <button
                onClick={() => setShowHelpModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {isEn ? (
              <>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-[#FACC15]">1. Connections:</strong>{' '}
                  Sort 16 Pokémon into 4 secret groups of 4 across 88+ lore,
                  ability, 4× weakness, Egg Group, and stat rules.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-[#4ADE80]">2. Statdle:</strong> Guess
                  the mystery Pokémon in 6 tries using generation, type (yellow
                  for swapped slot), height, weight, and BST clues. Unlocks a
                  silhouette hint after 3 misses.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-sky-400">3. Pyramid:</strong> Rank 10
                  Pokémon from highest (#1) to lowest (#10). In Free Practice,
                  choose BST, Attack, Speed, Defense, HP, Sp. Atk, or Weight.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-indigo-300">4. PokéGrid 3×3:</strong>{' '}
                  Fill all 9 squares with unique Pokémon matching both row and
                  column criteria.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-rose-400">5. Impostor:</strong> Spot
                  the 1 Pokémon out of 5 that breaks the shared rule. Toggle
                  “Hidden Rule” for extra challenge.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-purple-300">6. Squad of 6:</strong>{' '}
                  Build a 6-Pokémon team satisfying all 6 simultaneous rules.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-orange-300">7. Higher / Lower:</strong>{' '}
                  Pick which of the two Pokémon has the higher Speed, Attack,
                  Defense, HP, BST, Weight, or Height.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-[#FACC15]">1. Connections:</strong>{' '}
                  Agrupa los 16 Pokémon en 4 categorías ocultas de 4. Hay 88+
                  reglas de lore, tipos, habilidades, debilidades ×4 y
                  estadísticas.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-[#4ADE80]">2. Statdle:</strong>{' '}
                  Adivina el Pokémon secreto en 6 intentos usando pistas de
                  generación, tipos (amarillo si está en otro orden), altura,
                  peso y stats. Tras 3 fallos puedes ver su silueta.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-sky-400">3. Pirámide:</strong> Ordena
                  10 Pokémon del mayor (#1) al menor (#10). En práctica puedes
                  elegir Total, Ataque, Velocidad, Defensa, PS, At. Esp. o Peso.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-indigo-300">4. PokéGrid 3×3:</strong>{' '}
                  Completa las 9 casillas eligiendo un Pokémon que cumpla fila y
                  columna a la vez, sin repetir especies.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-rose-400">5. Impostor:</strong> Entre
                  5 Pokémon, descubre cuál es el único que NO cumple la regla
                  del grupo. Puedes activar “Regla Oculta”.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-purple-300">6. Equipo de 6:</strong>{' '}
                  Forma un equipo de 6 Pokémon que cumpla las 6 condiciones a la
                  vez.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-orange-300">7. Higher / Lower:</strong>{' '}
                  Duelos cara a cara eligiendo qué Pokémon tiene mayor
                  Velocidad, Ataque, Defensa, PS, Peso, Altura o Stats Totales.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODAL ESTADÍSTICAS */}
      {showStatsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowStatsModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0d1526] border border-slate-700 p-5 text-slate-200 shadow-2xl space-y-4 animate-popIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">
                {isEn ? 'Your Stats' : 'Tu Historial'}
                {trainerName ? ` • ${trainerName}` : ''}
              </h3>
              <button
                onClick={() => setShowStatsModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2.5 text-center">
              <div className="bg-[#050811] p-3 rounded-xl border border-slate-800">
                <div className="text-2xl font-black text-white">
                  {stats.played}
                </div>
                <div className="text-[11px] text-slate-400 uppercase font-bold">
                  {isEn ? 'Played' : 'Jugadas'}
                </div>
              </div>
              <div className="bg-[#050811] p-3 rounded-xl border border-slate-800">
                <div className="text-2xl font-black text-emerald-400">
                  {winRate}%
                </div>
                <div className="text-[11px] text-slate-400 uppercase font-bold">
                  {isEn ? 'Win %' : 'Victorias'}
                </div>
              </div>
              <div className="bg-[#050811] p-3 rounded-xl border border-slate-800">
                <div className="text-2xl font-black text-yellow-400">
                  {stats.currentStreak}
                </div>
                <div className="text-[11px] text-slate-400 uppercase font-bold">
                  {isEn ? 'Streak' : 'Racha'}
                </div>
              </div>
              <div className="bg-[#050811] p-3 rounded-xl border border-slate-800">
                <div className="text-2xl font-black text-sky-400">
                  {stats.bestScore}
                </div>
                <div className="text-[11px] text-slate-400 uppercase font-bold">
                  {isEn ? 'Best' : 'Récord'}
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-400 text-center">
              {isEn ? 'Completed today:' : 'Retos diarios hoy:'}{' '}
              <strong className="text-emerald-400">
                {completedTodayCount}/{totalGamesCount}
              </strong>{' '}
              • {isEn ? 'Badges:' : 'Medallas:'}{' '}
              <strong className="text-[#FACC15]">
                {unlockedBadges.length}/{GYM_BADGES.length}
              </strong>{' '}
              • {isEn ? 'Max streak:' : 'Mejor racha:'}{' '}
              <strong className="text-sky-400">{stats.maxStreak}</strong>
            </div>
          </div>
        </div>
      )}

      {/* MODAL POKÉDEX */}
      {showDbModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => {
            setPokedexDetailId(null);
            setShowDbModal(false);
          }}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl bg-[#0d1526] border border-slate-700 p-5 text-slate-200 shadow-2xl flex flex-col max-h-[88vh] overflow-hidden animate-popIn"
            onClick={(e) => e.stopPropagation()}
          >
            {pokedexDetailId && (
              <div
                className="absolute inset-0 z-30 flex items-center justify-center bg-[#060913]/90 backdrop-blur-md p-4"
                onClick={() => setPokedexDetailId(null)}
              >
                <PokemonDetailContent
                  pokemonId={pokedexDetailId}
                  onClose={() => setPokedexDetailId(null)}
                  lang={lang}
                />
              </div>
            )}

            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  {isEn
                    ? 'National Pokédex (1,025 Pokémon)'
                    : 'Pokédex Nacional (1,025 Pokémon)'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isEn
                    ? `Showing ${Math.min(dbLimit, filteredPokedex.length)} of ${filteredPokedex.length} results`
                    : `Mostrando ${Math.min(dbLimit, filteredPokedex.length)} de ${filteredPokedex.length} resultados`}
                </p>
              </div>
              <button
                onClick={() => {
                  setPokedexDetailId(null);
                  setShowDbModal(false);
                }}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-3">
              <input
                type="text"
                value={dbSearch}
                onChange={(e) => {
                  setDbSearch(e.target.value);
                  setDbLimit(120);
                }}
                placeholder={
                  isEn
                    ? 'Search by name, #, or type...'
                    : 'Buscar por nombre, # o tipo...'
                }
                className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
              />
              <select
                value={dbGenFilter}
                onChange={(e) => {
                  setDbGenFilter(Number(e.target.value));
                  setDbLimit(120);
                }}
                className="px-3 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-xs sm:text-sm font-bold text-slate-200"
              >
                <option value={0}>
                  {isEn ? 'All Generations' : 'Todas las Gens'}
                </option>
                {GENERATION_RANGES.map((g) => (
                  <option key={g.gen} value={g.gen}>
                    {localizeGenName(g, lang)}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={dbTypeFilter}
                  onChange={(e) => setDbTypeFilter(e.target.value)}
                  className="px-2 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-xs font-bold text-slate-200"
                >
                  <option value="">{isEn ? 'Type' : 'Tipo'}</option>
                  {ALL_TYPES_ES.map((t) => (
                    <option key={t} value={t}>
                      {localizeType(t, lang)}
                    </option>
                  ))}
                </select>
                <select
                  value={dbSort}
                  onChange={(e) => setDbSort(e.target.value)}
                  className="px-2 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-xs font-bold text-slate-200"
                >
                  <option value="id"># Dex</option>
                  <option value="name">A–Z</option>
                  <option value="total">{isEn ? 'BST' : 'Stats'}</option>
                  <option value="spe">{isEn ? 'Spe.' : 'Vel.'}</option>
                  <option value="atk">{isEn ? 'Atk.' : 'Atq.'}</option>
                </select>
              </div>
            </div>

            <div className="overflow-y-auto pr-1 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {filteredPokedex.slice(0, dbLimit).map((p) => {
                  const pName = localizePokemonName(p, lang);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPokedexDetailId(p.id)}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#050811] hover:bg-slate-800 border border-slate-800 hover:border-sky-500/50 text-left transition-colors"
                    >
                      <img
                        src={p.spriteUrl}
                        alt={pName}
                        loading="lazy"
                        className="w-11 h-11 object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-slate-400">
                          #{String(p.id).padStart(3, '0')} • G{p.generation}
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-white truncate">
                          {pName}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {filteredPokedex.length > dbLimit && (
                <div className="text-center pb-2">
                  <button
                    onClick={() => setDbLimit((l) => l + 120)}
                    className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-sky-300"
                  >
                    {isEn
                      ? `Load more Pokémon (${filteredPokedex.length - dbLimit} left)`
                      : `Cargar más Pokémon (${filteredPokedex.length - dbLimit} restantes)`}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
