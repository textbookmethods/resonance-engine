/* eslint-disable */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, onValue, set, update } from 'firebase/database';

import GridBoard from './components/GridBoard';
import PlayerHUD from './components/PlayerHUD';
import Spellbook from './components/Spellbook';
import GMDashboard from './components/GMDashboard';
import Rulebook from './components/Rulebook';
import Reference from './components/Reference';

// Optional discovery of an existing src/firebase.js module without failing builds if absent
const legacyFirebaseModules = import.meta.glob('./firebase.{js,ts,jsx}', { eager: true });

const safeInt = (val) => (isNaN(parseInt(val, 10)) ? 0 : parseInt(val, 10));
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

const safeArray = (arr) => {
    if (!arr) return [];
    if (Array.isArray(arr)) return arr.filter(i => i !== null && i !== undefined);
    if (typeof arr === 'object') return Object.values(arr).filter(i => i !== null && i !== undefined);
    return [];
};

const createBlankGrid = () =>
    Array.from({ length: 150 }, () => ({
        type: 'empty',
        terrain: null,
        terrainElement: null,
        steamTTL: 0
    }));

const createDefaultSessionState = () => ({
    grid: createBlankGrid(),
    tokens: [],
    players: {},
    encounter: {
        round: 0,
        activeTokenId: null,
        activeTurn: 'player',
        initiativeQueue: [],
        enemyPoolTotal: 10,
        pendingExp: 0,
        enemies: [],
        logFeed: []
    },
    activeAction: null
});

const createDefaultAgent = (callsign = 'Agent') => ({
    name: callsign || 'Agent',
    weaponId: 'w01',
    xp: 0,
    exp: 0,
    currentHp: 20,
    dpFront: 0,
    dpSupport: 0,
    dpBack: 0,
    resPool: 3,
    usedBasicAttack: false,
    usedParry: false,
    usedIntercept: false,
    usedEvade: false,
    customCards: [],
    savedSkills: [],
    statuses: [],
    affinityRaw: 'Kinetic',
    affinity: 'Kinetic',
    affinityLocked: false
});

const normalizeGrid = (rawGrid) => {
    const base = createBlankGrid();
    if (!rawGrid) return base;
    if (Array.isArray(rawGrid)) {
        rawGrid.forEach((cell, idx) => {
            if (cell && idx >= 0 && idx < 150) {
                base[idx] = {
                    type: cell.type || 'empty',
                    terrain: cell.terrain || null,
                    terrainElement: cell.terrainElement || null,
                    steamTTL: safeInt(cell.steamTTL)
                };
            }
        });
        return base;
    }
    if (typeof rawGrid === 'object') {
        Object.keys(rawGrid).forEach(k => {
            const idx = parseInt(k, 10);
            if (!isNaN(idx) && idx >= 0 && idx < 150 && rawGrid[k]) {
                const cell = rawGrid[k];
                base[idx] = {
                    type: cell.type || 'empty',
                    terrain: cell.terrain || null,
                    terrainElement: cell.terrainElement || null,
                    steamTTL: safeInt(cell.steamTTL)
                };
            }
        });
    }
    return base;
};

const normalizePlayerRecord = (rawP, fallbackName = 'Agent') => {
    const p = rawP || {};
    const xpVal = Math.max(safeInt(p.xp), safeInt(p.exp));
    const fDP = safeInt(p.dpFront);
    const sDP = safeInt(p.dpSupport);
    const bDP = safeInt(p.dpBack);
    const maxHp = 20 + (fDP * 3) + (sDP * 2) + (bDP * 1);
    return {
        ...createDefaultAgent(fallbackName),
        ...p,
        name: String(p.name || fallbackName),
        weaponId: String(p.weaponId || 'w01'),
        xp: xpVal,
        exp: xpVal,
        dpFront: fDP,
        dpSupport: sDP,
        dpBack: bDP,
        currentHp: p.currentHp !== undefined && p.currentHp !== null ? safeInt(p.currentHp) : maxHp,
        resPool: p.resPool !== undefined && p.resPool !== null ? safeInt(p.resPool) : 3,
        usedBasicAttack: Boolean(p.usedBasicAttack),
        usedParry: Boolean(p.usedParry),
        usedIntercept: Boolean(p.usedIntercept),
        usedEvade: Boolean(p.usedEvade),
        customCards: safeArray(p.customCards),
        savedSkills: safeArray(p.savedSkills),
        statuses: safeArray(p.statuses),
        affinityRaw: String(p.affinityRaw || p.affinity || 'Kinetic'),
        affinity: String(p.affinity || 'Kinetic'),
        affinityLocked: Boolean(p.affinityLocked)
    };
};

const normalizeSessionState = (raw) => {
    const defaults = createDefaultSessionState();
    if (!raw || typeof raw !== 'object') return defaults;

    const normPlayers = {};
    if (raw.players && typeof raw.players === 'object') {
        Object.entries(raw.players).forEach(([pid, pObj]) => {
            if (pObj) normPlayers[pid] = normalizePlayerRecord(pObj, pObj.name || 'Agent');
        });
    }

    const rawEnc = raw.encounter || {};
    let enemyPool = 10;
    if (typeof rawEnc.enemyPoolTotal === 'number' && !isNaN(rawEnc.enemyPoolTotal)) {
        enemyPool = Math.max(0, Math.floor(rawEnc.enemyPoolTotal));
    } else if (rawEnc.enemyPoolTotal !== undefined && rawEnc.enemyPoolTotal !== null && !isNaN(parseInt(rawEnc.enemyPoolTotal, 10))) {
        enemyPool = Math.max(0, parseInt(rawEnc.enemyPoolTotal, 10));
    }

    const normEnemies = safeArray(rawEnc.enemies).map(en => {
        const templateBars = safeArray(en.barriers);
        return {
            ...en,
            tier: safeInt(en.tier) || 1,
            exp: safeInt(en.exp) || ((safeInt(en.tier) || 1) * 10),
            speed: safeInt(en.speed) || 3,
            maxHp: safeInt(en.maxHp || en.hp) || 10,
            currentHp: en.currentHp !== undefined && en.currentHp !== null ? safeInt(en.currentHp) : (safeInt(en.maxHp || en.hp) || 10),
            barriers: templateBars,
            currentBarriers: en.currentBarriers !== undefined ? safeArray(en.currentBarriers) : [...templateBars],
            abilities: safeArray(en.abilities),
            statuses: safeArray(en.statuses),
            isActive: en.isActive !== undefined ? Boolean(en.isActive) : true,
            staggered: Boolean(en.staggered),
            usedBasicStrike: Boolean(en.usedBasicStrike)
        };
    });

    return {
        grid: normalizeGrid(raw.grid),
        tokens: safeArray(raw.tokens),
        players: normPlayers,
        encounter: {
            round: safeInt(rawEnc.round),
            activeTokenId: rawEnc.activeTokenId || null,
            activeTurn: rawEnc.activeTurn || 'player',
            initiativeQueue: safeArray(rawEnc.initiativeQueue),
            enemyPoolTotal: enemyPool,
            pendingExp: safeInt(rawEnc.pendingExp),
            enemies: normEnemies,
            logFeed: safeArray(rawEnc.logFeed)
        },
        activeAction: raw.activeAction || null
    };
};

const sanitizeForStorage = (value) => JSON.parse(JSON.stringify(value));

const buildFirebasePatches = (prev, next) => {
    const patches = {};
    const cleanNext = sanitizeForStorage(next);

    if (JSON.stringify(prev.grid) !== JSON.stringify(cleanNext.grid)) {
        patches['grid'] = cleanNext.grid;
    }
    if (JSON.stringify(prev.tokens) !== JSON.stringify(cleanNext.tokens)) {
        patches['tokens'] = cleanNext.tokens.length > 0 ? cleanNext.tokens : null;
    }
    if (JSON.stringify(prev.encounter) !== JSON.stringify(cleanNext.encounter)) {
        patches['encounter'] = {
            ...cleanNext.encounter,
            enemies: cleanNext.encounter.enemies.length > 0 ? cleanNext.encounter.enemies : null,
            initiativeQueue: cleanNext.encounter.initiativeQueue.length > 0 ? cleanNext.encounter.initiativeQueue : null,
            logFeed: cleanNext.encounter.logFeed.length > 0 ? cleanNext.encounter.logFeed : null,
            activeTokenId: cleanNext.encounter.activeTokenId || null
        };
    }
    if (JSON.stringify(prev.activeAction) !== JSON.stringify(cleanNext.activeAction)) {
        patches['activeAction'] = cleanNext.activeAction || null;
    }

    const allPlayerIds = new Set([
        ...Object.keys(prev.players || {}),
        ...Object.keys(cleanNext.players || {})
    ]);
    allPlayerIds.forEach(pid => {
        const oldP = prev.players?.[pid] || null;
        const newP = cleanNext.players?.[pid] || null;
        if (JSON.stringify(oldP) !== JSON.stringify(newP)) {
            patches[`players/${pid}`] = newP;
        }
    });

    return patches;
};

let cachedFirebaseDb = undefined;
const resolveFirebaseDatabase = () => {
    if (cachedFirebaseDb !== undefined) return cachedFirebaseDb;
    try {
        const legacyEntries = Object.values(legacyFirebaseModules);
        if (legacyEntries.length > 0) {
            const mod = legacyEntries[0];
            if (mod?.db) { cachedFirebaseDb = mod.db; return cachedFirebaseDb; }
            if (mod?.database) { cachedFirebaseDb = mod.database; return cachedFirebaseDb; }
            if (mod?.app) { cachedFirebaseDb = getDatabase(mod.app); return cachedFirebaseDb; }
            if (getApps().length > 0) { cachedFirebaseDb = getDatabase(getApp()); return cachedFirebaseDb; }
        }

        const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
        const dbUrl = env.VITE_FIREBASE_DATABASE_URL;
        const projectId = env.VITE_FIREBASE_PROJECT_ID;
        if (dbUrl || projectId) {
            const config = {
                apiKey: env.VITE_FIREBASE_API_KEY,
                authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
                databaseURL: dbUrl || `https://${projectId}-default-rtdb.firebaseio.com`,
                projectId: projectId,
                storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
                messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
                appId: env.VITE_FIREBASE_APP_ID
            };
            const app = getApps().length > 0 ? getApp() : initializeApp(config);
            cachedFirebaseDb = getDatabase(app);
            return cachedFirebaseDb;
        }
    } catch (err) {
        console.warn('Resonance Sync: Firebase unavailable, engaging Local Multi-Tab Sandbox.', err);
    }
    cachedFirebaseDb = null;
    return null;
};

const slugifyCallsign = (name) => {
    const slug = String(name || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return slug ? `agent-${slug}` : `agent-${Math.random().toString(36).slice(2, 8)}`;
};

const sanitizeRoomCode = (code) =>
    String(code || '')
        .toUpperCase()
        .replace(/[^A-Z0-9\-]/g, '')
        .slice(0, 16);

const generateRandomRoomCode = () => {
    const prefixes = ['SLATE', 'RIFT', 'NEXUS', 'APEX', 'VOID', 'PRISM'];
    const pick = prefixes[Math.floor(Math.random() * prefixes.length)];
    const num = Math.floor(100 + Math.random() * 900);
    return `${pick}-${num}`;
};

export default function App() {
    const firebaseDb = resolveFirebaseDatabase();

    // Restore active tab session if refreshed
    const getSavedSession = () => {
        try {
            const raw = sessionStorage.getItem('resonance_active_uplink');
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    };

    const savedUplink = getSavedSession();
    const urlRoomParam = (() => {
        try {
            const params = new URLSearchParams(window.location.search);
            return sanitizeRoomCode(params.get('room') || '');
        } catch {
            return '';
        }
    })();

    const [joined, setJoined] = useState(Boolean(savedUplink?.roomCode));
    const [roomInput, setRoomInput] = useState(urlRoomParam || savedUplink?.roomCode || localStorage.getItem('resonance_last_room') || 'SLATE-101');
    const [role, setRole] = useState(savedUplink?.role || 'player');
    const [callsignInput, setCallsignInput] = useState(savedUplink?.callsign || localStorage.getItem('resonance_last_callsign') || '');
    const [roomCode, setRoomCode] = useState(savedUplink?.roomCode || '');
    const [localId, setLocalId] = useState(savedUplink?.localId || '');

    const [activeTab, setActiveTab] = useState(savedUplink?.role === 'gm' ? 'gm' : 'grid');
    const [inspectedAgentId, setInspectedAgentId] = useState('');
    const [inspectorSubTab, setInspectorSubTab] = useState('hud');
    const [syncMode, setSyncMode] = useState(firebaseDb ? 'connecting' : 'local');
    const [copiedInvite, setCopiedInvite] = useState(false);

    const [sessionState, setSessionState] = useState(() => createDefaultSessionState());
    const latestStateRef = useRef(sessionState);
    const hasInitialSnapRef = useRef(false);
    const broadcastRef = useRef(null);
    const prevActionRef = useRef(null);

    useEffect(() => {
        latestStateRef.current = sessionState;
    }, [sessionState]);

    // Subscribe to Firebase RTDB or Local Multi-Tab BroadcastChannel
    useEffect(() => {
        if (!joined || !roomCode) return;
        hasInitialSnapRef.current = false;
        const storageKey = `resonance_room_state_${roomCode}`;

        if (firebaseDb) {
            setSyncMode('connecting');
            const roomRef = ref(firebaseDb, `rooms/${roomCode}`);
            const unsubscribe = onValue(
                roomRef,
                (snapshot) => {
                    const val = snapshot.val();
                    if (val) {
                        const normalized = normalizeSessionState(val);
                        latestStateRef.current = normalized;
                        setSessionState(normalized);
                    } else {
                        const fresh = createDefaultSessionState();
                        latestStateRef.current = fresh;
                        setSessionState(fresh);
                        set(roomRef, sanitizeForStorage(fresh)).catch(() => {});
                    }
                    hasInitialSnapRef.current = true;
                    setSyncMode('cloud');
                },
                (err) => {
                    console.error('Firebase RTDB listener error, switching to Local Sandbox:', err);
                    const cachedRaw = localStorage.getItem(storageKey);
                    const fallbackState = cachedRaw ? normalizeSessionState(JSON.parse(cachedRaw)) : createDefaultSessionState();
                    latestStateRef.current = fallbackState;
                    setSessionState(fallbackState);
                    hasInitialSnapRef.current = true;
                    setSyncMode('local');
                }
            );

            return () => unsubscribe();
        }

        // Local Multi-Tab Sync (BroadcastChannel + storage event)
        setSyncMode('local');
        try {
            const existingRaw = localStorage.getItem(storageKey);
            if (existingRaw) {
                const parsed = normalizeSessionState(JSON.parse(existingRaw));
                latestStateRef.current = parsed;
                setSessionState(parsed);
            } else {
                const fresh = createDefaultSessionState();
                localStorage.setItem(storageKey, JSON.stringify(fresh));
                latestStateRef.current = fresh;
                setSessionState(fresh);
            }
        } catch {
            const fresh = createDefaultSessionState();
            latestStateRef.current = fresh;
            setSessionState(fresh);
        }
        hasInitialSnapRef.current = true;

        let channel = null;
        if (typeof BroadcastChannel !== 'undefined') {
            channel = new BroadcastChannel(`resonance_channel_${roomCode}`);
            channel.onmessage = (ev) => {
                if (ev?.data?.type === 'STATE_SYNC' && ev.data.payload) {
                    const incoming = normalizeSessionState(ev.data.payload);
                    latestStateRef.current = incoming;
                    setSessionState(incoming);
                }
            };
            broadcastRef.current = channel;
        }

        const handleStorageEvent = (e) => {
            if (e.key === storageKey && e.newValue) {
                try {
                    const incoming = normalizeSessionState(JSON.parse(e.newValue));
                    latestStateRef.current = incoming;
                    setSessionState(incoming);
                } catch {}
            }
        };
        window.addEventListener('storage', handleStorageEvent);

        return () => {
            window.removeEventListener('storage', handleStorageEvent);
            if (channel) channel.close();
            broadcastRef.current = null;
        };
    }, [joined, roomCode, firebaseDb]);

    // Unified Atomic State Mutation Wrapper
    const pushUpdate = useCallback((updater) => {
        const current = normalizeSessionState(latestStateRef.current);
        const candidate = typeof updater === 'function' ? updater(deepClone(current)) : updater;
        if (!candidate) return;

        const nextNormalized = normalizeSessionState(sanitizeForStorage(candidate));
        if (JSON.stringify(current) === JSON.stringify(nextNormalized)) return;

        latestStateRef.current = nextNormalized;
        setSessionState(nextNormalized);

        if (!roomCode) return;
        const storageKey = `resonance_room_state_${roomCode}`;

        if (firebaseDb && syncMode !== 'local') {
            const roomRef = ref(firebaseDb, `rooms/${roomCode}`);
            const patches = buildFirebasePatches(current, nextNormalized);
            if (Object.keys(patches).length > 0) {
                update(roomRef, patches).catch(err => {
                    console.error('Firebase atomic update failed:', err);
                });
            }
        } else {
            try {
                const serialized = JSON.stringify(sanitizeForStorage(nextNormalized));
                localStorage.setItem(storageKey, serialized);
                if (broadcastRef.current) {
                    broadcastRef.current.postMessage({ type: 'STATE_SYNC', payload: nextNormalized });
                }
            } catch (err) {
                console.error('Local sandbox sync failed:', err);
            }
        }
    }, [roomCode, firebaseDb, syncMode]);

    // Ensure connected Player has an initialized Agent entry in sessionState.players
    useEffect(() => {
        if (!joined || role !== 'player' || !localId || !hasInitialSnapRef.current) return;
        if (!sessionState.players?.[localId]) {
            const desiredName = callsignInput.trim() || 'Agent';
            pushUpdate(s => ({
                ...s,
                players: {
                    ...(s.players || {}),
                    [localId]: createDefaultAgent(desiredName)
                }
            }));
        }
    }, [joined, role, localId, sessionState.players, callsignInput, pushUpdate]);

    // Auto-switch from Agent Uplink / Inspector to Tactical Grid when an action is primed
    useEffect(() => {
        const prevAct = prevActionRef.current;
        const nextAct = sessionState.activeAction;
        prevActionRef.current = nextAct;

        if (!prevAct && nextAct && (nextAct.type === 'target' || nextAct.type === 'move')) {
            const isLocalAgentAction = !nextAct.isEnemy && String(nextAct.sourceId) === String(localId);
            const isGmAction = role === 'gm';
            if ((activeTab === 'hud' && isLocalAgentAction) || (activeTab === 'inspector' && isGmAction)) {
                setActiveTab('grid');
            }
        }
    }, [sessionState.activeAction, activeTab, localId, role]);

    // Keep GM Agent Inspector pointed at a valid connected player
    useEffect(() => {
        const playerIds = Object.keys(sessionState.players || {});
        if (playerIds.length > 0 && (!inspectedAgentId || !sessionState.players[inspectedAgentId])) {
            setInspectedAgentId(playerIds[0]);
        }
    }, [sessionState.players, inspectedAgentId]);

    const handleJoinSession = (e) => {
        e.preventDefault();
        const cleanRoom = sanitizeRoomCode(roomInput);
        if (!cleanRoom) return alert('Enter a valid Room Code (e.g., SLATE-101).');

        let resolvedId = `gm-${cleanRoom}`;
        let cleanCallsign = callsignInput.trim();

        if (role === 'player') {
            if (!cleanCallsign) return alert('Enter your Agent Callsign to establish an Uplink.');
            resolvedId = slugifyCallsign(cleanCallsign);
            localStorage.setItem('resonance_last_callsign', cleanCallsign);
        }

        localStorage.setItem('resonance_last_room', cleanRoom);
        sessionStorage.setItem(
            'resonance_active_uplink',
            JSON.stringify({ roomCode: cleanRoom, role, callsign: cleanCallsign, localId: resolvedId })
        );

        try {
            const nextUrl = `${window.location.pathname}?room=${encodeURIComponent(cleanRoom)}`;
            window.history.replaceState({}, '', nextUrl);
        } catch {}

        setRoomCode(cleanRoom);
        setLocalId(resolvedId);
        setActiveTab(role === 'gm' ? 'gm' : 'hud');
        setJoined(true);
    };

    const handleLeaveSession = () => {
        sessionStorage.removeItem('resonance_active_uplink');
        setJoined(false);
        prevActionRef.current = null;
    };

    const hardResetSession = () => {
        if (!window.confirm('CRITICAL WARNING: Hard Reset Campaign?\n\nThis wipes the hex grid, purges all staged hostiles, and resets all connected Agents back to 0 EXP, Base DP, and empty HUD cards.')) {
            return;
        }
        const freshBase = createDefaultSessionState();
        const resetPlayers = {};
        Object.entries(latestStateRef.current.players || {}).forEach(([pid, p]) => {
            if (p) resetPlayers[pid] = createDefaultAgent(p.name || 'Agent');
        });
        const nextFullState = { ...freshBase, players: resetPlayers };

        latestStateRef.current = nextFullState;
        setSessionState(nextFullState);

        const storageKey = `resonance_room_state_${roomCode}`;
        if (firebaseDb && syncMode !== 'local') {
            const roomRef = ref(firebaseDb, `rooms/${roomCode}`);
            set(roomRef, sanitizeForStorage(nextFullState)).catch(err => {
                console.error('Firebase hard reset failed:', err);
            });
        } else {
            localStorage.setItem(storageKey, JSON.stringify(sanitizeForStorage(nextFullState)));
            if (broadcastRef.current) {
                broadcastRef.current.postMessage({ type: 'STATE_SYNC', payload: nextFullState });
            }
        }
    };

    const copyInviteLink = () => {
        const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomCode)}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(() => {
                setCopiedInvite(true);
                setTimeout(() => setCopiedInvite(false), 2000);
            });
        }
    };

    // =========================================================================
    // VIEW 1: MULTIPLAYER ROOM LOBBY
    // =========================================================================
    if (!joined) {
        return (
            <div className="min-h-screen bg-[#05080a] text-[#d1d5db] font-mono flex flex-col items-center justify-center p-6">
                <div className="w-full max-w-md bg-[#0f172a] border border-slate-700 p-8 shadow-[0_0_40px_rgba(168,85,247,0.12)]">
                    <div className="border-b border-gray-700 pb-4 mb-6 flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-bold text-[#a855f7] uppercase tracking-widest">Resonance</h1>
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Tactical Tabletop Engine // Multiplayer Uplink</p>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-1 border uppercase tracking-wider ${firebaseDb ? 'border-[#22c55e] text-[#22c55e] bg-[#22c55e]/10' : 'border-[#a855f7] text-[#e9d5ff] bg-[#a855f7]/15'}`}>
                            {firebaseDb ? '● Cloud Sync Ready' : '● Local Multi-Tab'}
                        </span>
                    </div>

                    <form onSubmit={handleJoinSession} className="space-y-5">
                        <div>
                            <div className="flex justify-between items-center mb-1.5">
                                <label className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Tactical Room Code</label>
                                <button
                                    type="button"
                                    onClick={() => setRoomInput(generateRandomRoomCode())}
                                    className="text-[10px] text-[#a855f7] hover:text-white uppercase font-bold"
                                >
                                    ↻ Generate Code
                                </button>
                            </div>
                            <input
                                type="text"
                                className="w-full bg-[#1e293b] border border-gray-600 p-3 text-white font-bold tracking-widest uppercase outline-none focus:border-[#a855f7]"
                                placeholder="SLATE-101"
                                value={roomInput}
                                onChange={e => setRoomInput(sanitizeRoomCode(e.target.value))}
                            />
                        </div>

                        <div>
                            <label className="text-[10px] text-gray-400 uppercase font-bold tracking-widest block mb-1.5">Terminal Authorization Role</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setRole('player')}
                                    className={`py-3 px-3 text-xs font-bold uppercase tracking-wider border transition-colors ${
                                        role === 'player'
                                            ? 'bg-[#d1d5db] text-black border-white'
                                            : 'bg-[#1e293b] text-gray-400 border-gray-700 hover:text-white'
                                    }`}
                                >
                                    ▶ Agent Uplink
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole('gm')}
                                    className={`py-3 px-3 text-xs font-bold uppercase tracking-wider border transition-colors ${
                                        role === 'gm'
                                            ? 'bg-[#a855f7] text-black border-[#e9d5ff]'
                                            : 'bg-[#1e293b] text-gray-400 border-gray-700 hover:text-white'
                                    }`}
                                >
                                    ⌘ GM Operations
                                </button>
                            </div>
                        </div>

                        {role === 'player' ? (
                            <div>
                                <label className="text-[10px] text-gray-400 uppercase font-bold tracking-widest block mb-1.5">Agent Callsign</label>
                                <input
                                    type="text"
                                    className="w-full bg-[#1e293b] border border-gray-600 p-3 text-white font-bold outline-none focus:border-[#d1d5db]"
                                    placeholder="E.g., Kestrel, Vex, Paladin-7..."
                                    value={callsignInput}
                                    onChange={e => setCallsignInput(e.target.value)}
                                />
                                <p className="text-[10px] text-gray-500 mt-1.5 leading-relaxed">
                                    Re-entering the same Callsign &amp; Room Code reconnects directly to your existing Agent sheet.
                                </p>
                            </div>
                        ) : (
                            <div className="bg-[#1e293b] border border-[#a855f7]/40 p-3 text-[11px] text-gray-300 leading-relaxed">
                                <strong className="text-[#e9d5ff] uppercase block mb-0.5">GM Command Clearance</strong>
                                Grants full Bestiary wave staging, Elemental Terrain Brush access, Phase Gate controls, and Encounter EXP release without adding a player unit to the squad roster.
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full bg-[#a855f7] text-black font-bold py-3.5 uppercase tracking-widest text-xs hover:bg-white transition-colors shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                        >
                            Establish Tactical Uplink
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // =========================================================================
    // VIEW 2: ACTIVE TACTICAL SESSION SHELL
    // =========================================================================
    const currentRound = safeInt(sessionState.encounter?.round);
    const isSurge = currentRound >= 4;
    const enemiesList = safeArray(sessionState.encounter?.enemies);
    const isSectorClear = currentRound > 0 && enemiesList.length === 0;

    const myAgent = role === 'player' ? sessionState.players?.[localId] : null;
    const myToken = role === 'player'
        ? safeArray(sessionState.tokens).find(t => t && t.type === 'player' && String(t.refId) === String(localId))
        : null;
    const isMyActiveTurn = Boolean(
        role === 'player' &&
        currentRound > 0 &&
        myToken &&
        sessionState.encounter?.activeTokenId === String(myToken.id)
    );

    const myAvailDp = (() => {
        if (!myAgent) return 0;
        const xp = Math.max(safeInt(myAgent.xp), safeInt(myAgent.exp));
        const earned = 5 + Math.floor(xp / 10);
        const spent = safeInt(myAgent.dpFront) + safeInt(myAgent.dpSupport) + safeInt(myAgent.dpBack);
        return Math.max(0, earned - spent);
    })();

    const connectedPlayerEntries = Object.entries(sessionState.players || {});

    const navTabs = role === 'gm'
        ? [
            { id: 'grid', label: 'Tactical Grid', badge: sessionState.activeAction ? 'PRIMED' : null },
            { id: 'gm', label: 'GM Command', badge: isSectorClear ? 'CLEAR' : `${enemiesList.length}` },
            { id: 'inspector', label: 'Agent Inspector', badge: `${connectedPlayerEntries.length}` },
            { id: 'rulebook', label: 'Rulebook' },
            { id: 'reference', label: 'Database' }
        ]
        : [
            { id: 'grid', label: 'Tactical Grid', badge: sessionState.activeAction ? 'TARGET' : (isMyActiveTurn ? 'TURN' : null) },
            { id: 'hud', label: 'Agent Uplink', badge: currentRound === 0 && myAvailDp > 0 ? `+${myAvailDp} DP` : null },
            { id: 'spellbook', label: 'Spellbook', badge: `${safeArray(myAgent?.savedSkills).length}` },
            { id: 'rulebook', label: 'Rulebook' },
            { id: 'reference', label: 'Database' }
        ];

    return (
        <div className="min-h-screen bg-[#05080a] text-[#d1d5db] font-mono flex flex-col">
            {/* TOP TELEMETRY & NAVIGATION HEADER */}
            <header className="bg-[#0f172a] border-b border-slate-700 px-4 md:px-8 py-3 shadow-md">
                <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
                    
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xl font-bold text-[#a855f7] uppercase tracking-widest">Resonance</span>

                        <button
                            onClick={copyInviteLink}
                            className="bg-[#1e293b] border border-gray-600 hover:border-[#a855f7] px-2.5 py-1 text-xs font-bold text-white uppercase tracking-wider transition-colors"
                            title="Click to copy invite URL"
                        >
                            {copiedInvite ? '✓ Invite URL Copied' : `Room: ${roomCode} ⧉`}
                        </button>

                        <span className={`text-[10px] font-bold px-2 py-1 border uppercase tracking-wider ${
                            syncMode === 'cloud'
                                ? 'border-[#22c55e]/60 text-[#22c55e] bg-[#22c55e]/10'
                                : syncMode === 'connecting'
                                    ? 'border-yellow-500/60 text-yellow-300 bg-yellow-950/30'
                                    : 'border-[#a855f7]/60 text-[#e9d5ff] bg-[#a855f7]/10'
                        }`}>
                            {syncMode === 'cloud' ? '● Live Cloud' : syncMode === 'connecting' ? '◌ Syncing...' : '● Local Multi-Tab'}
                        </span>

                        <span className="bg-[#1e293b] border border-gray-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-300">
                            {currentRound === 0 ? 'Phase: Deployment (R0)' : `Phase: Round ${currentRound}`}
                        </span>

                        {isSurge && (
                            <span className="bg-[#a855f7]/20 border border-[#a855f7] text-[#e9d5ff] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider animate-pulse">
                                ⚡ Surge 2x
                            </span>
                        )}

                        {isMyActiveTurn && (
                            <span className="bg-[#22c55e] text-black px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest animate-pulse">
                                ▶ Your Turn
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3 flex-wrap w-full lg:w-auto justify-between lg:justify-end">
                        {role === 'player' && myAgent ? (
                            <div className="bg-[#1e293b] border border-gray-700 px-3 py-1 text-xs flex items-center gap-3">
                                <span className="font-bold text-white uppercase">{myAgent.name}</span>
                                <span className="text-red-400 font-bold">
                                    {myAgent.currentHp}/{20 + (safeInt(myAgent.dpFront) * 3) + (safeInt(myAgent.dpSupport) * 2) + safeInt(myAgent.dpBack)} HP
                                </span>
                                <span className="text-[#a855f7] font-bold">{myAgent.resPool ?? 3} RES</span>
                            </div>
                        ) : (
                            <div className="bg-[#1e293b] border border-[#a855f7] px-3 py-1 text-xs font-bold text-[#e9d5ff] uppercase tracking-wider">
                                ⌘ GM Operations
                            </div>
                        )}

                        <button
                            onClick={handleLeaveSession}
                            className="bg-[#1e293b] border border-gray-600 text-gray-300 hover:bg-red-950 hover:text-red-300 hover:border-red-500 px-3 py-1 text-xs font-bold uppercase transition-colors"
                        >
                            Disconnect
                        </button>
                    </div>
                </div>

                {/* NAVIGATION TABS */}
                <nav className="max-w-[1600px] mx-auto mt-3 pt-2 border-t border-gray-800 flex gap-2 overflow-x-auto">
                    {navTabs.map(tab => {
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                                    isActive
                                        ? 'bg-[#1e293b] border-[#a855f7] text-white'
                                        : 'bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-[#1e293b]/50'
                                }`}
                            >
                                <span>{tab.label}</span>
                                {tab.badge && (
                                    <span className={`text-[9px] px-1.5 py-0.5 border font-bold ${
                                        tab.badge === 'TURN' || tab.badge === 'CLEAR' || String(tab.badge).includes('DP')
                                            ? 'bg-[#22c55e] text-black border-[#22c55e]'
                                            : tab.badge === 'TARGET' || tab.badge === 'PRIMED'
                                                ? 'bg-red-600 text-white border-red-400 animate-pulse'
                                                : 'bg-[#0f172a] text-[#e9d5ff] border-gray-600'
                                    }`}>
                                        {tab.badge}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>
            </header>

            {/* MAIN WORKSPACE */}
            <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6">
                {activeTab === 'grid' && (
                    <GridBoard
                        players={sessionState.players}
                        grid={sessionState.grid}
                        tokens={sessionState.tokens}
                        encounter={sessionState.encounter}
                        activeAction={sessionState.activeAction}
                        pushUpdate={pushUpdate}
                        role={role}
                        localId={localId}
                    />
                )}

                {activeTab === 'hud' && role === 'player' && (
                    <PlayerHUD
                        players={sessionState.players}
                        localId={localId}
                        encounter={sessionState.encounter}
                        tokens={sessionState.tokens}
                        pushUpdate={pushUpdate}
                    />
                )}

                {activeTab === 'spellbook' && role === 'player' && (
                    <Spellbook
                        players={sessionState.players}
                        localId={localId}
                        pushUpdate={pushUpdate}
                    />
                )}

                {activeTab === 'gm' && role === 'gm' && (
                    <GMDashboard
                        encounter={sessionState.encounter}
                        tokens={sessionState.tokens}
                        players={sessionState.players}
                        grid={sessionState.grid}
                        pushUpdate={pushUpdate}
                        hardResetSession={hardResetSession}
                    />
                )}

                {activeTab === 'inspector' && role === 'gm' && (
                    <div className="space-y-4">
                        <div className="bg-[#1e293b] border border-slate-700 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <div className="flex items-center gap-3 flex-wrap">
                                <span className="text-xs font-bold text-[#a855f7] uppercase tracking-widest">GM Agent Inspector:</span>
                                {connectedPlayerEntries.length === 0 ? (
                                    <span className="text-xs text-gray-500 italic">No Agents connected to Room {roomCode} yet.</span>
                                ) : (
                                    <select
                                        className="bg-[#0f172a] border border-gray-600 px-3 py-1.5 text-xs text-white font-bold outline-none focus:border-[#a855f7]"
                                        value={inspectedAgentId}
                                        onChange={e => setInspectedAgentId(e.target.value)}
                                    >
                                        {connectedPlayerEntries.map(([pid, p]) => (
                                            <option key={pid} value={pid}>{p?.name || pid} ({pid})</option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            {connectedPlayerEntries.length > 0 && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setInspectorSubTab('hud')}
                                        className={`px-3 py-1.5 text-xs font-bold uppercase border ${inspectorSubTab === 'hud' ? 'bg-[#a855f7] text-black border-[#e9d5ff]' : 'bg-[#0f172a] text-gray-400 border-gray-700'}`}
                                    >
                                        Character Uplink
                                    </button>
                                    <button
                                        onClick={() => setInspectorSubTab('spellbook')}
                                        className={`px-3 py-1.5 text-xs font-bold uppercase border ${inspectorSubTab === 'spellbook' ? 'bg-[#a855f7] text-black border-[#e9d5ff]' : 'bg-[#0f172a] text-gray-400 border-gray-700'}`}
                                    >
                                        Spellbook Archive
                                    </button>
                                </div>
                            )}
                        </div>

                        {connectedPlayerEntries.length > 0 && inspectedAgentId && sessionState.players?.[inspectedAgentId] && (
                            inspectorSubTab === 'hud' ? (
                                <PlayerHUD
                                    players={sessionState.players}
                                    localId={inspectedAgentId}
                                    encounter={sessionState.encounter}
                                    tokens={sessionState.tokens}
                                    pushUpdate={pushUpdate}
                                />
                            ) : (
                                <Spellbook
                                    players={sessionState.players}
                                    localId={inspectedAgentId}
                                    pushUpdate={pushUpdate}
                                />
                            )
                        )}
                    </div>
                )}

                {activeTab === 'rulebook' && <Rulebook />}
                {activeTab === 'reference' && <Reference />}
            </main>
        </div>
    );
}