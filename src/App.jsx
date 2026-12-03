import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  HelpCircle,
  BarChart2,
  BookOpen,
  Home,
  Play,
  Filter,
  Globe,
  Clock,
  User,
  Calendar,
  X,
  CheckCircle2,
  Volume2,
  VolumeX,
  Sparkles,
} from 'lucide-react';
import {
  GENERATION_RANGES,
  ALL_TYPES_ES,
  getOfficialArtworkUrl,
} from './data/pokemonConstants';
import { PokemonRepository } from './data/pokemonRepository';
import {
  NATIONAL_CATEGORY_RULES,
  getTotalPossibleBoardsEstimate,
} from './data/connectionsData';
import {
  STORAGE_KEY,
  LOCAL_SESSION_KEY,
  DEFAULT_PLAYER_STATS,
  usePeruDailyClock,
  getDailyCompletionMap,
} from './utils/dailyClock';
import { isSoundEnabled, setSoundEnabled, soundFx } from './utils/soundFx';
import { PokeballLogo, PokemonDetailContent } from './components/CommonUI';
import ConnectionsGame from './components/ConnectionsGame';
import StatdleGame from './components/StatdleGame';
import PyramidGame from './components/PyramidGame';
import GridGame from './components/GridGame';
import ImpostorGame from './components/ImpostorGame';
import SquadGame from './components/SquadGame';

const HUB_GAMES = [
  {
    id: 'connections',
    title: 'Connections',
    shortName: 'Connections',
    subtitle:
      'Agrupa 16 Pokémon de las 9 generaciones en 4 categorías secretas (88+ reglas).',
    badge: 'DIARIO',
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
    title: 'Statdle',
    shortName: 'Statdle',
    subtitle:
      'Adivina el Pokémon oculto entre las 1,025 especies con pistas y silueta.',
    badge: 'DIARIO',
    badgeColor: 'bg-[#4ADE80] text-slate-950',
    accentBorder: 'hover:border-[#4ADE80]',
    renderPreview: () => (
      <div className="w-44 mx-auto space-y-1.5">
        <div className="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5">
          <span className="text-xs font-black text-white">KORAIDON</span>
          <span className="text-xs font-bold text-amber-400">Stats 670</span>
        </div>
        <div className="grid grid-cols-3 gap-1 text-[10px] font-extrabold text-center">
          <div className="bg-emerald-500/30 border border-emerald-400 text-emerald-200 rounded py-1">
            LUCHA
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
    title: 'Pirámide',
    shortName: 'Pirámide',
    subtitle:
      'Ordena 10 Pokémon de mayor (#1) a menor (#10) por suma total o stat clave.',
    badge: 'DIARIO',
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
    title: 'PokéGrid 3×3',
    shortName: 'Grid 3×3',
    subtitle:
      'Completa la cuadrícula 3×3 cruzando tipos, generaciones, rasgos y stats.',
    badge: 'NUEVO',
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
    title: 'Impostor',
    shortName: 'Impostor',
    subtitle:
      'Detecta en 5 rondas cuál de los 5 Pokémon NO cumple la regla del grupo.',
    badge: 'NUEVO',
    badgeColor: 'bg-rose-400 text-slate-950',
    accentBorder: 'hover:border-rose-400',
    renderPreview: () => (
      <div className="relative w-36 h-24 mx-auto flex items-center justify-center">
        <div className="px-2.5 py-1 rounded bg-sky-950/90 border border-sky-500/50 text-[10px] font-bold text-sky-200 text-center">
          Paradoja
          <br />
          Pasado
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
    title: 'Equipo de 6',
    shortName: 'Equipo',
    subtitle:
      'Construye un equipo de 6 Pokémon cumpliendo 6 condiciones simultáneas.',
    badge: 'NUEVO',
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
];

export default function App() {
  const { todayKey, countdown } = usePeruDailyClock();
  const [activeView, setActiveView] = useState('hub');
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const [dailyProgressTick, setDailyProgressTick] = useState(0);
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
  const [inspectedPokemonId, setInspectedPokemonId] = useState(null);
  const [pokedexDetailId, setPokedexDetailId] = useState(null);
  const [dbSearch, setDbSearch] = useState('');
  const [dbGenFilter, setDbGenFilter] = useState(0);
  const [dbTypeFilter, setDbTypeFilter] = useState('');
  const [dbSort, setDbSort] = useState('id');
  const [dbLimit, setDbLimit] = useState(120);
  const [dexIndexReady, setDexIndexReady] = useState(false);
  const dexLoadStartedRef = useRef(false);

  const dailyCompletion = useMemo(
    () => getDailyCompletionMap(todayKey),
    [todayKey, dailyProgressTick]
  );

  const completedTodayCount = useMemo(
    () => Object.values(dailyCompletion).filter(Boolean).length,
    [dailyCompletion]
  );

  const totalBoardCombos = useMemo(() => getTotalPossibleBoardsEstimate(), []);

  useEffect(() => {
    document.title = 'PuzzleDex — 6 Minijuegos Pokémon Diarios en Español';
  }, []);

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

  const filteredPokedex = useMemo(() => {
    const q = dbSearch.trim().toLowerCase().replace('#', '');
    const list = [];
    for (let id = 1; id <= 1025; id++) {
      const p = PokemonRepository.byId[id];
      if (!p) continue;
      if (dbGenFilter !== 0 && p.generation !== dbGenFilter) continue;
      if (dbTypeFilter && !p.types.includes(dbTypeFilter)) continue;
      if (
        !q ||
        p.name.toLowerCase().includes(q) ||
        String(id) === q ||
        p.types.some((t) => t.toLowerCase().includes(q))
      ) {
        list.push(p);
      }
    }
    if (dbSort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (dbSort === 'total') list.sort((a, b) => (b.totalStats || 0) - (a.totalStats || 0));
    else if (dbSort === 'spe') list.sort((a, b) => (b.stats?.spe || 0) - (a.stats?.spe || 0));
    else if (dbSort === 'atk') list.sort((a, b) => (b.stats?.atk || 0) - (a.stats?.atk || 0));
    return list;
  }, [dbSearch, dbGenFilter, dbTypeFilter, dbSort, dexIndexReady]);

  const winRate =
    stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;

  const activeTitleSuffix =
    activeView === 'connections'
      ? 'CONNECTIONS'
      : activeView === 'statdle'
      ? 'STATDLE'
      : activeView === 'pyramid'
      ? 'PIRÁMIDE'
      : activeView === 'grid'
      ? 'GRID'
      : activeView === 'impostor'
      ? 'IMPOSTOR'
      : activeView === 'squad'
      ? 'EQUIPO'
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
                title="Volver al inicio"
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
                <p className="text-[11px] sm:text-xs text-slate-400 font-medium mt-1">
                  6 Minijuegos Diarios • 1,025 Especies (Gen I–IX)
                </p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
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
              <span className="max-w-[95px] truncate hidden sm:inline">
                {trainerName || 'Entrenador'}
              </span>
            </button>

            <button
              onClick={() => {
                soundFx.click();
                setShowGenFilter((prev) => !prev);
              }}
              title="Filtrar Generaciones (I–IX)"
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
                soundFx.click();
                setPokedexDetailId(null);
                setShowDbModal(true);
              }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs sm:text-sm font-bold text-sky-300 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden md:inline">Pokédex</span>
            </button>

            <button
              onClick={toggleSound}
              title={soundOn ? 'Silenciar efectos' : 'Activar efectos'}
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
                setShowStatsModal(true);
              }}
              title="Estadísticas"
              className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 transition-colors"
            >
              <BarChart2 className="w-4 h-4 text-emerald-400" />
            </button>

            <button
              onClick={() => {
                soundFx.click();
                setShowHelpModal(true);
              }}
              title="Cómo jugar"
              className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-[#FACC15]" />
            </button>
          </div>
        </div>

        {/* Barra de cambio rápido de minijuego */}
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
                    <span>{g.shortName}</span>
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
                  Generaciones activas en modos libres (I — IX):
                </span>
                <button
                  onClick={() => {
                    soundFx.click();
                    setSelectedGens([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                  }}
                  className="text-xs font-bold text-sky-400 hover:underline"
                >
                  Marcar todas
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
                    {g.name}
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
              {/* Badge Diario + Reloj sin recortes */}
              <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-4 py-2 rounded-full bg-slate-900/90 border border-slate-700/80 text-xs sm:text-sm font-bold text-[#FACC15] mb-4 leading-normal shadow-lg">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>EDICIÓN DIARIA • {todayKey}</span>
                </span>
                <span className="text-slate-600 hidden sm:inline">|</span>
                <span className="inline-flex items-center gap-1.5 text-slate-200">
                  <Clock className="w-4 h-4 text-[#FACC15] shrink-0" />
                  <span>
                    Reinicio en{' '}
                    <strong className="text-[#FACC15] font-mono tabular-nums">
                      {countdown}
                    </strong>{' '}
                    (Hora Perú)
                  </span>
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                Elige tu reto Pokémon de hoy
              </h2>
              <p className="text-sm sm:text-base text-slate-400 mt-3 max-w-2xl mx-auto leading-relaxed">
                6 minijuegos diarios desbloqueados con las{' '}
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
              </p>

              {/* Barra de Progreso Diario */}
              <div className="max-w-md mx-auto mt-5 bg-[#0a1224] border border-slate-800 rounded-2xl p-3">
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-300 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
                    Progreso diario{trainerName ? ` de ${trainerName}` : ''}
                  </span>
                  <span className="text-emerald-400 font-black">
                    {completedTodayCount} / 6 completados
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-[#FACC15] via-emerald-400 to-sky-400 transition-all duration-500"
                    style={{ width: `${(completedTodayCount / 6) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Grid de 6 Minijuegos */}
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
                        {game.badge}
                      </span>
                      {doneToday && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 text-[11px] font-black">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>HOY ✓</span>
                        </span>
                      )}
                    </div>

                    <div className="pt-14 pb-5 px-4 flex flex-col items-center justify-center min-h-[180px] bg-gradient-to-b from-[#101c35] to-[#0b1324] group-hover:from-[#152546] transition-colors">
                      {game.renderPreview()}
                    </div>

                    <div className="py-4 px-5 text-center border-t border-slate-700/80 bg-[#11203a] group-hover:bg-[#172c4f] flex-1 flex flex-col justify-center transition-colors">
                      <div className="flex items-center justify-center gap-1.5 text-lg sm:text-xl font-black tracking-wider text-white uppercase">
                        <Play className="w-4 h-4 fill-[#FACC15] text-[#FACC15]" />
                        <span>{doneToday ? 'REPLAY / LIBRE' : 'JUGAR'}</span>
                      </div>
                      <div className="text-base sm:text-lg font-extrabold text-sky-300 mt-1">
                        {game.title}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                        {game.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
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
          />
        )}

        {activeView === 'statdle' && (
          <StatdleGame
            setStats={setStats}
            selectedGens={selectedGens}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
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
          />
        )}

        {activeView === 'grid' && (
          <GridGame
            setStats={setStats}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
          />
        )}

        {activeView === 'impostor' && (
          <ImpostorGame
            setStats={setStats}
            onInspectPokemon={setInspectedPokemonId}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
          />
        )}

        {activeView === 'squad' && (
          <SquadGame
            setStats={setStats}
            todayKey={todayKey}
            countdown={countdown}
            onDailyUpdate={refreshDailyProgress}
          />
        )}
      </main>

      {/* PIE DE PÁGINA */}
      <footer className="w-full border-t border-slate-900 bg-[#04070f] py-4 px-4 text-center text-xs text-slate-500">
        <p>
          PUZZLEDEX • 6 Minijuegos Pokémon Diarios en Español (Generaciones I a
          IX) • Datos potenciados por PokéAPI.
        </p>
      </footer>

      {/* MODAL INSPECCIÓN RÁPIDA */}
      {inspectedPokemonId && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setInspectedPokemonId(null)}
        >
          <PokemonDetailContent
            pokemonId={inspectedPokemonId}
            onClose={() => setInspectedPokemonId(null)}
          />
        </div>
      )}

      {/* MODAL PERFIL ENTRENADOR */}
      {showAccountModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setShowAccountModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#0d1526] border border-slate-700 p-5 text-slate-200 shadow-2xl space-y-4 animate-popIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">
                Ficha de Entrenador
              </h3>
              <button
                onClick={() => setShowAccountModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              placeholder="Escribe tu apodo..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-sm sm:text-base text-white focus:outline-none focus:border-[#FACC15]"
            />
            <button
              onClick={() => {
                const clean = tempName.trim();
                setTrainerName(clean);
                try {
                  localStorage.setItem(LOCAL_SESSION_KEY, clean);
                } catch {}
                soundFx.success();
                setShowAccountModal(false);
              }}
              className="w-full py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-slate-950 font-black text-sm"
            >
              Guardar Nombre
            </button>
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
                Cómo jugar a PuzzleDex
              </h3>
              <button
                onClick={() => setShowHelpModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong className="text-[#FACC15]">1. Connections:</strong>{' '}
              Agrupa los 16 Pokémon en 4 categorías ocultas de 4. Hay 88+ reglas
              de lore, tipos, habilidades, debilidades ×4 y estadísticas.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong className="text-[#4ADE80]">2. Statdle:</strong> Adivina el
              Pokémon secreto en 6 intentos usando pistas de generación, tipos
              (amarillo si está en otro orden), altura, peso y stats. Tras 3
              fallos puedes ver su silueta.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong className="text-sky-400">3. Pirámide:</strong> Ordena 10
              Pokémon del mayor (#1) al menor (#10). En práctica puedes elegir
              ordenar por Total, Ataque, Velocidad, Defensa, PS, At. Esp. o Peso.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong className="text-indigo-300">4. PokéGrid 3×3:</strong>{' '}
              Completa las 9 casillas eligiendo un Pokémon que cumpla fila y
              columna a la vez, sin repetir especies.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong className="text-rose-400">5. Impostor:</strong> Entre 5
              Pokémon, descubre cuál es el único que NO cumple la regla del
              grupo. Puedes activar “Regla Oculta” para mayor dificultad.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong className="text-purple-300">6. Equipo de 6:</strong>{' '}
              Forma un equipo de 6 Pokémon que cumpla las 6 condiciones de
              tipos, regiones, stats y restricciones a la vez.
            </p>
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
                Tu Historial{trainerName ? ` • ${trainerName}` : ''}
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
                  Jugadas
                </div>
              </div>
              <div className="bg-[#050811] p-3 rounded-xl border border-slate-800">
                <div className="text-2xl font-black text-emerald-400">
                  {winRate}%
                </div>
                <div className="text-[11px] text-slate-400 uppercase font-bold">
                  Victorias
                </div>
              </div>
              <div className="bg-[#050811] p-3 rounded-xl border border-slate-800">
                <div className="text-2xl font-black text-yellow-400">
                  {stats.currentStreak}
                </div>
                <div className="text-[11px] text-slate-400 uppercase font-bold">
                  Racha
                </div>
              </div>
              <div className="bg-[#050811] p-3 rounded-xl border border-slate-800">
                <div className="text-2xl font-black text-sky-400">
                  {stats.bestScore}
                </div>
                <div className="text-[11px] text-slate-400 uppercase font-bold">
                  Récord
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-400 text-center">
              Retos diarios completados hoy:{' '}
              <strong className="text-emerald-400">
                {completedTodayCount}/6
              </strong>{' '}
              • Mejor racha:{' '}
              <strong className="text-[#FACC15]">{stats.maxStreak}</strong>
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
                />
              </div>
            )}

            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Pokédex Nacional (1,025 Pokémon)
                </h3>
                <p className="text-xs text-slate-400">
                  Mostrando {Math.min(dbLimit, filteredPokedex.length)} de{' '}
                  {filteredPokedex.length} resultados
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
                placeholder="Buscar por nombre, # o tipo..."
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
                <option value={0}>Todas las Gens</option>
                {GENERATION_RANGES.map((g) => (
                  <option key={g.gen} value={g.gen}>
                    {g.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={dbTypeFilter}
                  onChange={(e) => setDbTypeFilter(e.target.value)}
                  className="px-2 py-2.5 rounded-xl bg-[#050811] border border-slate-700 text-xs font-bold text-slate-200"
                >
                  <option value="">Tipo</option>
                  {ALL_TYPES_ES.map((t) => (
                    <option key={t} value={t}>
                      {t}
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
                  <option value="total">Stats</option>
                  <option value="spe">Vel.</option>
                  <option value="atk">Atq.</option>
                </select>
              </div>
            </div>

            <div className="overflow-y-auto pr-1 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {filteredPokedex.slice(0, dbLimit).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPokedexDetailId(p.id)}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#050811] hover:bg-slate-800 border border-slate-800 hover:border-sky-500/50 text-left transition-colors"
                  >
                    <img
                      src={p.spriteUrl}
                      alt={p.name}
                      loading="lazy"
                      className="w-11 h-11 object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-slate-400">
                        #{String(p.id).padStart(3, '0')} • G{p.generation}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-white truncate">
                        {p.name}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              {filteredPokedex.length > dbLimit && (
                <div className="text-center pb-2">
                  <button
                    onClick={() => setDbLimit((l) => l + 120)}
                    className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-sky-300"
                  >
                    Cargar más Pokémon ({filteredPokedex.length - dbLimit}{' '}
                    restantes)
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
