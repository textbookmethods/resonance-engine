/* eslint-disable */
import React, { useState } from 'react';
import { bestiary } from '../data/bestiary';

const safeBestiary = (Array.isArray(bestiary) && bestiary.length > 0)
    ? bestiary
    : [{ id: 'e01', name: 'Fallback Drone', tier: 1, exp: 10, speed: 3, affinity: 'Kinetic', hp: 12, barriers: [], abilities: [] }];

const STATE_DICTIONARY = {
    'Downed': ['downed', 'incapacitated', 'ko'],
    'Hijacked': ['hijack', 'mind control', 'dominate', 'possess', 'control'],
    'Execute': ['execute', 'erase', 'delete'],
    'Bleed': ['bleed', 'hemorrhage', 'lacerate'],
    'Burn': ['burn', 'ignite', 'scorch'],
    'Poisoned': ['poison', 'venom', 'decay'],
    'Immobilized': ['immobilize', 'root', 'snare'],
    'Stunned': ['stun', 'paralyze', 'petrify'],
    'Shielded': ['shield', 'protect', 'barrier'],
    'Vulnerable': ['vulnerable', 'expose', 'sunder'],
    'Knockdown': ['knockdown', 'trip', 'shove'],
    'Blind': ['blind', 'obscure', 'smoke'],
    'Haste': ['haste', 'speed', 'quick'],
    'Slowed': ['slow', 'sluggish', 'chill'],
    'Shocked': ['shock', 'glitch', 'jolt'],
    'Evasive': ['evade', 'dodge', 'blur'],
    'Invulnerable': ['invulnerable', 'stasis', 'immune']
};

const TURN_EXPIRE_STATES = ['Stunned', 'Immobilized', 'Blind', 'Shocked', 'Knockdown', 'Haste', 'Slowed'];
const DOT_DAMAGE_MAP = { 'Bleed': 1, 'Burn': 2, 'Poisoned': 1 };

const COLS = 15;
const ROWS = 10;

const safeArray = (arr) => {
    if (!arr) return [];
    if (Array.isArray(arr)) return arr.filter(i => i !== null && i !== undefined);
    if (typeof arr === 'object') return Object.values(arr).filter(i => i !== null && i !== undefined);
    return [];
};
const safeInt = (val) => isNaN(parseInt(val, 10)) ? 0 : parseInt(val, 10);
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

const getPoolValue = (enc) => {
    if (enc && typeof enc.enemyPoolTotal === 'number' && !isNaN(enc.enemyPoolTotal)) {
        return Math.max(0, Math.floor(enc.enemyPoolTotal));
    }
    if (enc && enc.enemyPoolTotal !== undefined && enc.enemyPoolTotal !== null && !isNaN(parseInt(enc.enemyPoolTotal, 10))) {
        return Math.max(0, parseInt(enc.enemyPoolTotal, 10));
    }
    return 10;
};

const getSafeGrid = (g) => {
    const blankGrid = Array.from({ length: 150 }, () => ({ type: 'empty', terrain: null, terrainElement: null, steamTTL: 0 }));
    if (!g) return blankGrid;
    if (Array.isArray(g)) {
        g.forEach((cell, i) => { if (cell && i < 150) blankGrid[i] = { ...blankGrid[i], ...cell }; });
        return blankGrid;
    }
    if (typeof g === 'object') {
        Object.keys(g).forEach(key => {
            const i = parseInt(key, 10);
            if (!isNaN(i) && i >= 0 && i < 150 && g[key]) blankGrid[i] = { ...blankGrid[i], ...g[key] };
        });
        return blankGrid;
    }
    return blankGrid;
};

const getCoreState = (input) => {
    if (!input) return '';
    const stripped = String(input)
        .replace(/\(\s*\d+T\s*\)/gi, '')
        .replace(/\[\s*\d+(?:\/\d+)?\s*\]/g, '')
        .replace(/[\[\]]/g, '')
        .toLowerCase()
        .trim();
    for (const [core, synonyms] of Object.entries(STATE_DICTIONARY)) {
        if (core.toLowerCase() === stripped || synonyms.some(s => stripped.includes(s))) return core;
    }
    return stripped ? String(input).trim() : '';
};

const getDerivedMaxHp = (p) => {
    const fDP = safeInt(p?.dpFront);
    const sDP = safeInt(p?.dpSupport);
    const bDP = safeInt(p?.dpBack);
    return 20 + (fDP * 3) + (sDP * 2) + (bDP * 1);
};

const isAgentDowned = (p) => {
    if (!p) return false;
    const maxHp = getDerivedMaxHp(p);
    const curHp = p.currentHp !== undefined ? safeInt(p.currentHp) : maxHp;
    return curHp <= 0 || safeArray(p.statuses).some(st => getCoreState(st) === 'Downed');
};

const syncDownedStatus = (p) => {
    if (!p) return;
    p.statuses = safeArray(p.statuses);
    const maxHp = getDerivedMaxHp(p);
    const curHp = p.currentHp !== undefined ? safeInt(p.currentHp) : maxHp;
    const hasDowned = p.statuses.some(st => getCoreState(st) === 'Downed');
    if (curHp <= 0 && !hasDowned) {
        p.currentHp = 0;
        p.statuses.push('Downed');
    } else if (curHp > 0 && hasDowned) {
        p.statuses = p.statuses.filter(st => getCoreState(st) !== 'Downed');
    }
};

const getCubeCoords = (idx) => {
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    return { q: col, r: row - Math.floor(col / 2), s: -col - (row - Math.floor(col / 2)) };
};
const getIndexFromCube = (q, r) => {
    const col = q;
    const row = r + Math.floor(col / 2);
    if (col >= 0 && col < COLS && row >= 0 && row < ROWS) return row * COLS + col;
    return null;
};

const isCrushedHex = (pos, currentGrid) => {
    if (pos === null || pos === undefined || pos < 0 || pos >= 150) return false;
    const centerCube = getCubeCoords(pos);
    for (let dq = -2; dq <= 2; dq++) {
        for (let dr = -2; dr <= 2; dr++) {
            const ds = -dq - dr;
            if (Math.max(Math.abs(dq), Math.abs(dr), Math.abs(ds)) <= 2) {
                const nIdx = getIndexFromCube(centerCube.q + dq, centerCube.r + dr);
                if (nIdx !== null && currentGrid[nIdx]?.terrain !== 'severe') return false;
            }
        }
    }
    return true;
};

const computeSpeedFromStatuses = (baseSpeed, statuses) => {
    let finalSpeed = baseSpeed;
    const coreStates = safeArray(statuses).map(st => getCoreState(st));
    if (coreStates.includes('Downed') || coreStates.includes('Stunned') || coreStates.includes('Immobilized')) return 0;
    if (coreStates.includes('Knockdown')) finalSpeed = Math.floor(baseSpeed / 2);
    if (coreStates.includes('Slowed')) finalSpeed = Math.max(0, finalSpeed - 2);
    if (coreStates.includes('Haste')) finalSpeed += 2;
    return finalSpeed;
};

const stepDoTStatuses = (statuses) => {
    let dotDmg = 0;
    const dotLogs = [];
    const expiredStates = [];
    const nextStatuses = [];
    const seenDots = new Set();

    safeArray(statuses).forEach(rawSt => {
        const core = getCoreState(rawSt);
        if (TURN_EXPIRE_STATES.includes(core)) {
            expiredStates.push(core);
            return;
        }
        if (DOT_DAMAGE_MAP[core]) {
            const dmgVal = DOT_DAMAGE_MAP[core];
            if (!seenDots.has(core)) {
                seenDots.add(core);
                dotDmg += dmgVal;
                dotLogs.push(`[${core}] ${dmgVal} Dmg`);
            }
            const durMatch = String(rawSt).match(/\((\d+)T\)/i) || String(rawSt).match(/\[(\d+)\]/);
            const currentTurns = durMatch ? safeInt(durMatch[1]) : 3;
            const remaining = currentTurns - 1;
            if (remaining > 0) {
                nextStatuses.push(`${core} (${remaining}T)`);
            } else {
                expiredStates.push(core);
            }
            return;
        }
        nextStatuses.push(rawSt);
    });

    return { dotDmg, dotLogs, expiredStates, nextStatuses };
};

const processEOT = (state, tokenId) => {
    if (!tokenId) return state;
    const s = deepClone(state);
    s.tokens = safeArray(s.tokens);
    s.encounter = s.encounter || {};
    s.encounter.enemies = safeArray(s.encounter.enemies);
    const tIdx = s.tokens.findIndex(t => t && t.id === tokenId);
    if (tIdx === -1) return s;
    const t = s.tokens[tIdx];
    const grid = getSafeGrid(s.grid);

    if (t.type === 'player' && s.players?.[t.refId] && isAgentDowned(s.players[t.refId])) {
        syncDownedStatus(s.players[t.refId]);
        return s;
    }

    let dmg = 0;
    const logParts = [];
    if (t.pos !== null && t.pos !== undefined && grid[t.pos]?.terrain === 'major') {
        dmg += 5;
        logParts.push('[Major Terrain] 5 Dmg');
    }

    let statuses = [];
    let entName = 'Entity';
    if (t.type === 'player' && s.players?.[t.refId]) {
        statuses = safeArray(s.players[t.refId].statuses);
        entName = s.players[t.refId].name || 'Agent';
    } else if (t.type === 'enemy') {
        const e = s.encounter.enemies.find(en => en && en.uid === t.refId);
        if (e) { statuses = safeArray(e.statuses); entName = e.name || 'Hostile'; }
    } else if (t.type === 'echo') {
        entName = 'Tactical Echo';
    }

    let crushFatal = false;
    if (t.type === 'player' && s.players?.[t.refId]) {
        const stillCrushed = isCrushedHex(t.pos, grid);
        const crushIdx = statuses.findIndex(st => String(st).startsWith('Crushed'));
        if (stillCrushed && crushIdx !== -1) {
            const match = String(statuses[crushIdx]).match(/\[(\d+)\/3\]/);
            const stage = match ? safeInt(match[1]) : 1;
            if (stage >= 3) {
                crushFatal = true;
                statuses.splice(crushIdx, 1);
                logParts.push('[Entombment 3/3] FATAL CRUSH');
            } else {
                statuses[crushIdx] = `Crushed [${stage + 1}/3]`;
                logParts.push(`Entombment -> [${stage + 1}/3]`);
            }
        } else if (!stillCrushed && crushIdx !== -1) {
            statuses.splice(crushIdx, 1);
        }
    }

    const { dotDmg, dotLogs, expiredStates, nextStatuses } = stepDoTStatuses(statuses);
    dmg += dotDmg;
    logParts.push(...dotLogs);
    if (expiredStates.length > 0) logParts.push(`Expired: [${expiredStates.join(', ')}]`);

    let isDead = false;
    let agentDownedNow = false;
    let expGained = 0;

    if (t.type === 'player' && s.players?.[t.refId]) {
        const p = s.players[t.refId];
        p.statuses = nextStatuses;
        const derivedMaxHp = getDerivedMaxHp(p);
        if (crushFatal) {
            p.currentHp = 0;
            agentDownedNow = true;
        } else if (dmg > 0) {
            p.currentHp = Math.max(0, (p.currentHp ?? derivedMaxHp) - dmg);
            if (p.currentHp <= 0) agentDownedNow = true;
        }
        syncDownedStatus(p);
        if (isAgentDowned(p)) t.movementRemaining = 0;
    } else if (t.type === 'enemy') {
        const eIdx = s.encounter.enemies.findIndex(en => en && en.uid === t.refId);
        if (eIdx !== -1) {
            const en = s.encounter.enemies[eIdx];
            en.statuses = nextStatuses;
            if (en.staggered) { en.staggered = false; logParts.push('Recovered from Stagger'); }
            if (dmg > 0) {
                en.currentHp = Math.max(0, safeInt(en.currentHp) - dmg);
                if (en.currentHp <= 0) {
                    isDead = true;
                    expGained = safeInt(en.exp || (safeInt(en.tier || 1) * 10));
                }
            }
        }
    } else if (t.type === 'echo' && dmg > 0) {
        t.currentHp = Math.max(0, safeInt(t.currentHp) - dmg);
        if (t.currentHp <= 0) isDead = true;
    }

    if (logParts.length > 0 || agentDownedNow) {
        let finalLog = `>> END OF TURN [${entName}]: ${logParts.join(' | ')}.`;
        if (dmg > 0) finalLog += ` (-${dmg} HP)`;
        if (agentDownedNow) {
            finalLog += ` => AGENT DOWNED [0 HP]! Awaiting Restorative revival.`;
        } else if (isDead) {
            finalLog += ` => FATAL. Entity erased.`;
            if (t.type === 'enemy') {
                s.encounter.enemies = s.encounter.enemies.filter(en => en.uid !== t.refId);
                s.tokens = s.tokens.filter(tok => tok.id !== t.id);
                s.encounter.pendingExp = safeInt(s.encounter.pendingExp) + expGained;
            } else if (t.type === 'echo') {
                s.tokens = s.tokens.filter(tok => tok.id !== t.id);
            }
        }
        s.encounter.logFeed = [...safeArray(s.encounter.logFeed), { id: Date.now().toString() + Math.random().toString(), text: finalLog }].slice(-50);
    }
    return s;
};

const refreshIncomingToken = (tokenId, tokensList, playersMap, enemiesList) => {
    const nTIdx = tokensList.findIndex(t => t && t.id === tokenId);
    if (nTIdx === -1) return;
    const nextToken = tokensList[nTIdx];
    let statuses = [];
    if (nextToken.type === 'player' && playersMap[nextToken.refId]) {
        const p = playersMap[nextToken.refId];
        syncDownedStatus(p);
        statuses = safeArray(p.statuses);
        p.usedBasicAttack = false;
        p.usedParry = false;
        p.usedIntercept = false;
        p.usedEvade = false;
    } else if (nextToken.type === 'enemy') {
        const e = enemiesList.find(en => en && en.uid === nextToken.refId);
        if (e) {
            statuses = safeArray(e.statuses);
            e.usedBasicStrike = false;
        }
    }
    tokensList[nTIdx].movementRemaining = computeSpeedFromStatuses(nextToken.speed ?? 3, statuses);
};

const buildRoundAdvanceState = (s) => {
    const enc = s.encounter || {};
    const nextRound = safeInt(enc.round) + 1;

    // 1. Update Steam TTL across the grid
    let dissipatedSteam = 0;
    const updatedGrid = getSafeGrid(s.grid).map(cell => {
        if (cell.terrain === 'steam') {
            const nextTTL = (cell.steamTTL && safeInt(cell.steamTTL) > 0 ? safeInt(cell.steamTTL) : 2) - 1;
            if (nextTTL <= 0) {
                dissipatedSteam++;
                return { ...cell, terrain: null, terrainElement: null, steamTTL: 0 };
            }
            return { ...cell, steamTTL: nextTTL };
        }
        return cell;
    });

    // 2. Activate scheduled Round-X Hostiles & reset Hostile Basic Strikes
    let spawnedCount = 0;
    const currentEnemies = safeArray(enc.enemies).map(e => {
        if (!e) return e;
        let nowActive = e.isActive;
        if (!nowActive && e.spawnMode === 'round' && safeInt(e.spawnRound) <= nextRound) {
            nowActive = true;
            spawnedCount++;
        }
        return { ...e, isActive: nowActive, usedBasicStrike: false };
    });

    // 3. Refresh Players (Full heal + clear Downed on Round 1; enforce 10 RES soft cap)
    const pClone = deepClone(s.players || {});
    Object.values(pClone).forEach(p => {
        if (!p) return;
        p.usedBasicAttack = false;
        p.usedParry = false;
        p.usedIntercept = false;
        p.usedEvade = false;
        if (safeInt(p.resPool) > 10) p.resPool = 10;
        if (nextRound === 1) {
            p.currentHp = getDerivedMaxHp(p);
            p.statuses = safeArray(p.statuses).filter(st => getCoreState(st) !== 'Downed');
        } else {
            syncDownedStatus(p);
        }
    });

    // 4. Tick Major Terrain on Tactical Echoes & filter destroyed Echoes
    let destroyedEchoes = 0;
    let newTokens = deepClone(safeArray(s.tokens)).filter(t => {
        if (!t) return false;
        if (t.type === 'echo' && nextRound > 1 && t.pos !== null && t.pos !== undefined && updatedGrid[t.pos]?.terrain === 'major') {
            t.currentHp = Math.max(0, safeInt(t.currentHp) - 5);
            if (t.currentHp <= 0) {
                destroyedEchoes++;
                return false;
            }
        }
        return true;
    });

    // 5. Build Asymmetric Turn Blocks (Non-Downed Agents -> Active Hostiles)
    const playerTokens = newTokens.filter(t => t && t.type === 'player' && !isAgentDowned(pClone[t.refId]));
    const enemyTokens = newTokens.filter(t => {
        if (!t || t.type !== 'enemy') return false;
        const linked = currentEnemies.find(en => en && String(en.uid) === String(t.refId));
        return linked && linked.isActive && safeInt(linked.currentHp) > 0;
    });

    for (let i = playerTokens.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [playerTokens[i], playerTokens[j]] = [playerTokens[j], playerTokens[i]];
    }
    for (let i = enemyTokens.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [enemyTokens[i], enemyTokens[j]] = [enemyTokens[j], enemyTokens[i]];
    }
    const queue = [...playerTokens.map(t => t.id), ...enemyTokens.map(t => t.id)].filter(Boolean);

    // 6. Calculate Hostile Resonance Pool without 0-wrap bugs
    const activeEnemyList = currentEnemies.filter(e => e && e.isActive && safeInt(e.currentHp) > 0);
    const totalTiers = activeEnemyList.reduce((sum, e) => sum + safeInt(e.tier), 0);
    const prevPool = getPoolValue(enc);

    let newPool = prevPool;
    let resDetail = '';
    if (nextRound === 1) {
        newPool = Math.min(10, totalTiers);
        resDetail = `Hostile Pool initialized at ${newPool} RES`;
    } else if (activeEnemyList.length > 0) {
        let resGain = Math.max(1, Math.floor(totalTiers / 2));
        if (nextRound >= 4) resGain *= 2;
        newPool = Math.min(100, prevPool + resGain);
        resDetail = `+${resGain} Hostile Res`;
    } else {
        resDetail = 'No active Hostiles (+0 Res)';
    }

    // 7. Refresh Movement Points for all tokens
    newTokens.forEach(t => {
        if (!t) return;
        let statuses = [];
        if (t.type === 'player' && pClone[t.refId]) statuses = pClone[t.refId].statuses;
        else if (t.type === 'enemy') {
            const e = currentEnemies.find(en => en && en.uid === t.refId);
            if (e) statuses = e.statuses;
        }
        t.movementRemaining = computeSpeedFromStatuses(t.speed ?? 3, statuses);
    });

    let roundMsg = `=== ROUND ${nextRound} INITIALIZED === (${resDetail})`;
    if (spawnedCount > 0) roundMsg += `\n>> REINFORCEMENTS: ${spawnedCount} Delayed Hostile(s) activated!`;
    if (dissipatedSteam > 0) roundMsg += `\n>> ATMOSPHERE CLEAR: ${dissipatedSteam} Steam cloud(s) dissipated.`;
    if (destroyedEchoes > 0) roundMsg += `\n>> CONSTRUCT COLLAPSE: ${destroyedEchoes} Tactical Echo(es) destroyed by Major Terrain.`;
    if (nextRound === 4) roundMsg += `\n>> ⚡ SYSTEM ALERT: RESONANCE SURGE ACTIVE! All Resonance generation is now DOUBLED (2x)!`;

    const nextLogs = [...safeArray(enc.logFeed), { id: Date.now().toString() + Math.random().toString(), text: roundMsg }].slice(-50);

    return {
        ...s,
        grid: updatedGrid,
        tokens: newTokens,
        players: pClone,
        activeAction: null,
        encounter: {
            ...enc,
            round: nextRound,
            enemies: currentEnemies,
            enemyPoolTotal: newPool,
            initiativeQueue: queue,
            activeTokenId: queue[0] || null,
            logFeed: nextLogs
        }
    };
};

class GMDashboardErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { hasError: false, error: null }; }
    static getDerivedStateFromError(error) { return { hasError: true, error }; }
    componentDidCatch(error, errorInfo) { console.error("GM Dashboard Error:", error, errorInfo); }
    render() {
        if (this.state.hasError) {
            return (
                <div className="bg-[#0f172a] border border-red-600 p-8 font-mono text-slate-200 flex flex-col items-center justify-center text-center space-y-4 m-10">
                    <h2 className="text-2xl font-bold text-red-500 uppercase tracking-widest">⚠ GM Terminal Error</h2>
                    <p className="text-xs text-gray-400 max-w-md">The dashboard experienced a telemetry sync anomaly: {String(this.state.error?.message || 'Data stream interrupted')}</p>
                    <button className="bg-red-600 text-black font-bold px-6 py-3 uppercase text-xs hover:bg-white transition-colors" onClick={() => this.setState({ hasError: false })}>
                        Reboot Dashboard
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

function GMDashboardInner({ encounter = {}, tokens = [], players = {}, grid = [], pushUpdate, hardResetSession }) {
    const [selectedBestiaryId, setSelectedBestiaryId] = useState(safeBestiary[0]?.id || 'e01');
    const [spawnMode, setSpawnMode] = useState('immediate');
    const [spawnRound, setSpawnRound] = useState(2);
    const [autoPlaceNorth, setAutoPlaceNorth] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const safeEnc = encounter || {};
    const enemies = safeArray(safeEnc.enemies);
    const activeTokens = safeArray(tokens);
    const safePlayers = players || {};
    const currentRound = safeInt(safeEnc.round);
    const isSurge = currentRound >= 4;
    const poolDisplay = getPoolValue(safeEnc);
    const pendingExp = safeInt(safeEnc.pendingExp);

    const deployedPlayerTokens = activeTokens.filter(t => t && t.type === 'player');
    const isSectorClear = currentRound > 0 && enemies.length === 0;
    const isSquadWipe = currentRound > 0 && deployedPlayerTokens.length > 0 && deployedPlayerTokens.every(t => isAgentDowned(safePlayers[t.refId]));

    const findOpenNorthernHex = (gridData, tokensList) => {
        const occupied = new Set(safeArray(tokensList).map(t => t?.pos).filter(p => p !== null && p !== undefined));
        const candidates = [];
        for (let idx = 0; idx < 75; idx++) {
            if (!occupied.has(idx) && gridData[idx]?.terrain !== 'severe') {
                candidates.push(idx);
            }
        }
        if (candidates.length === 0) return null;
        return candidates[Math.floor(Math.random() * candidates.length)];
    };

    const endEncounter = (distributeRewards = true) => {
        const promptMsg = distributeRewards
            ? `End combat and wipe the grid for the next encounter?\n\nThis will distribute +${pendingExp} pending EXP, clear Downed/Clinical states, restore Agent HP & Resonance, and reset all terrain.`
            : "Abort encounter WITHOUT distributing banked EXP and reset the grid to Deployment Phase?";
        if (!window.confirm(promptMsg)) return;

        const finalExp = distributeRewards ? pendingExp : 0;
        pushUpdate(s => {
            const pClone = deepClone(s.players || {});
            const expAward = distributeRewards ? safeInt(s.encounter?.pendingExp) : 0;
            Object.values(pClone).forEach(p => {
                if (!p) return;
                p.usedBasicAttack = false;
                p.usedParry = false;
                p.usedIntercept = false;
                p.usedEvade = false;
                p.statuses = [];
                p.resPool = 3;
                if (expAward > 0) {
                    const baseXp = Math.max(safeInt(p.xp), safeInt(p.exp));
                    p.xp = baseXp + expAward;
                    p.exp = p.xp;
                }
                p.currentHp = getDerivedMaxHp(p);
            });
            return {
                ...s,
                tokens: [],
                grid: Array.from({ length: 150 }, () => ({ type: 'empty', terrain: null, terrainElement: null, steamTTL: 0 })),
                activeAction: null,
                players: pClone,
                encounter: {
                    ...s.encounter,
                    round: 0,
                    enemies: [],
                    initiativeQueue: [],
                    activeTokenId: null,
                    enemyPoolTotal: 10,
                    pendingExp: 0,
                    logFeed: []
                }
            };
        });
        if (finalExp > 0) alert(`Encounter Secure. Distributed +${finalExp} EXP to all Agents.`);
    };

    const emergencyStabilizeSquad = () => {
        pushUpdate(s => {
            const pClone = deepClone(s.players || {});
            const nextQueue = [...safeArray(s.encounter?.initiativeQueue)];
            let revivedCount = 0;

            Object.entries(pClone).forEach(([pid, p]) => {
                if (p && isAgentDowned(p)) {
                    p.currentHp = Math.max(1, Math.floor(getDerivedMaxHp(p) * 0.25));
                    p.statuses = safeArray(p.statuses).filter(st => getCoreState(st) !== 'Downed');
                    revivedCount++;
                    const tok = safeArray(s.tokens).find(t => t && t.type === 'player' && String(t.refId) === String(pid));
                    if (tok && safeInt(s.encounter?.round) > 0 && !nextQueue.includes(tok.id)) {
                        nextQueue.unshift(tok.id);
                    }
                }
            });

            if (revivedCount === 0) return s;
            const logEntry = { id: Date.now().toString() + Math.random().toString(), text: `>> GM STABILIZATION: ${revivedCount} Downed Agent(s) revived at 25% emergency power!` };
            return {
                ...s,
                players: pClone,
                encounter: {
                    ...(s.encounter || {}),
                    initiativeQueue: nextQueue,
                    activeTokenId: s.encounter?.activeTokenId || nextQueue[0] || null,
                    logFeed: [...safeArray(s.encounter?.logFeed), logEntry].slice(-50)
                }
            };
        });
    };

    const deployEnemy = () => {
        const template = safeBestiary.find(e => String(e.id) === String(selectedBestiaryId));
        if (!template) return alert("Select a valid hostile template.");
        const newUid = `enemy-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const shouldActivateNow = spawnMode === 'immediate' || (spawnMode === 'round' && currentRound >= safeInt(spawnRound) && currentRound > 0);
        const unitSpeed = safeInt(template.speed) || 3;
        const newHostile = {
            uid: newUid,
            name: template.name,
            tier: safeInt(template.tier) || 1,
            exp: safeInt(template.exp || (safeInt(template.tier || 1) * 10)),
            speed: unitSpeed,
            affinity: template.affinity || 'Kinetic',
            maxHp: safeInt(template.hp) || 10,
            currentHp: safeInt(template.hp) || 10,
            barriers: [...safeArray(template.barriers)],
            currentBarriers: [...safeArray(template.barriers)],
            abilities: safeArray(template.abilities),
            statuses: [],
            spawnMode: spawnMode,
            spawnRound: spawnMode === 'round' ? safeInt(spawnRound) : 0,
            isActive: shouldActivateNow,
            staggered: false,
            usedBasicStrike: false
        };

        pushUpdate(s => {
            const curTokens = [...safeArray(s.tokens)];
            const enc = s.encounter || {};
            const nextQueue = [...safeArray(enc.initiativeQueue)];
            let nextActiveId = enc.activeTokenId;

            if (autoPlaceNorth) {
                const openHex = findOpenNorthernHex(getSafeGrid(s.grid), curTokens);
                if (openHex !== null) {
                    const newTok = {
                        id: `token-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                        type: 'enemy',
                        pos: openHex,
                        facing: 3,
                        speed: unitSpeed,
                        movementRemaining: unitSpeed,
                        refId: newUid
                    };
                    curTokens.push(newTok);
                    if (safeInt(enc.round) > 0 && shouldActivateNow) {
                        nextQueue.push(newTok.id);
                        if (!nextActiveId) nextActiveId = newTok.id;
                    }
                }
            }

            return {
                ...s,
                tokens: curTokens,
                encounter: {
                    ...enc,
                    enemies: [...safeArray(enc.enemies), newHostile],
                    initiativeQueue: nextQueue,
                    activeTokenId: nextActiveId
                }
            };
        });
    };

    const autoDropExistingHostile = (enemy) => {
        if (!enemy) return;
        pushUpdate(s => {
            const curTokens = [...safeArray(s.tokens)];
            if (curTokens.some(t => t && t.type === 'enemy' && String(t.refId) === String(enemy.uid))) return s;
            const openHex = findOpenNorthernHex(getSafeGrid(s.grid), curTokens);
            if (openHex === null) {
                alert("No open non-severe hexes available in the Northern Sector (Rows 1–5).");
                return s;
            }
            const unitSpeed = safeInt(enemy.speed) || 3;
            const newTok = {
                id: `token-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                type: 'enemy',
                pos: openHex,
                facing: 3,
                speed: unitSpeed,
                movementRemaining: unitSpeed,
                refId: enemy.uid
            };
            curTokens.push(newTok);

            const enc = s.encounter || {};
            const nextQueue = [...safeArray(enc.initiativeQueue)];
            let nextActiveId = enc.activeTokenId;
            if (safeInt(enc.round) > 0 && enemy.isActive) {
                nextQueue.push(newTok.id);
                if (!nextActiveId) nextActiveId = newTok.id;
            }
            return {
                ...s,
                tokens: curTokens,
                encounter: { ...enc, initiativeQueue: nextQueue, activeTokenId: nextActiveId }
            };
        });
    };

    const forceActivateEnemy = (uid) => {
        pushUpdate(s => {
            const enc = s.encounter || {};
            let activatedName = 'Hostile';
            const updatedEnemies = safeArray(enc.enemies).map(e => {
                if (e && String(e.uid) === String(uid)) {
                    activatedName = e.name || 'Hostile';
                    return { ...e, isActive: true };
                }
                return e;
            });
            const nextQueue = [...safeArray(enc.initiativeQueue)];
            let nextActiveId = enc.activeTokenId;
            if (safeInt(enc.round) > 0) {
                const linkedTok = safeArray(s.tokens).find(t => t && t.type === 'enemy' && String(t.refId) === String(uid));
                if (linkedTok && !nextQueue.includes(linkedTok.id)) {
                    nextQueue.push(linkedTok.id);
                    if (!nextActiveId) nextActiveId = linkedTok.id;
                }
            }
            const nextLogs = [...safeArray(enc.logFeed), { id: Date.now().toString() + Math.random().toString(), text: `>> GM OVERRIDE: Hostile [${activatedName}] manually activated!` }].slice(-50);
            return { ...s, encounter: { ...enc, enemies: updatedEnemies, initiativeQueue: nextQueue, activeTokenId: nextActiveId, logFeed: nextLogs } };
        });
    };

    const resetEnemyBarriers = (uid) => {
        pushUpdate(s => {
            const enc = s.encounter || {};
            const updatedEnemies = safeArray(enc.enemies).map(e => {
                if (e && String(e.uid) === String(uid)) {
                    return { ...e, currentBarriers: [...safeArray(e.barriers)], staggered: false };
                }
                return e;
            });
            return { ...s, encounter: { ...enc, enemies: updatedEnemies } };
        });
    };

    const removeEnemy = (uid) => {
        if (!window.confirm("Permanently purge this hostile from the encounter?")) return;
        pushUpdate(s => {
            const enc = s.encounter || {};
            const oldQueue = safeArray(enc.initiativeQueue);
            const oldIdx = oldQueue.indexOf(enc.activeTokenId);

            const currentEnemies = safeArray(enc.enemies).filter(e => e && String(e.uid) !== String(uid));
            const currentTokens = safeArray(s.tokens).filter(t => !(t && t.type === 'enemy' && String(t.refId) === String(uid)));
            const currentQueue = oldQueue.filter(tid => currentTokens.some(tk => tk && tk.id === tid));

            let nextActiveId = enc.activeTokenId;
            if (nextActiveId && !currentQueue.includes(nextActiveId)) {
                const afterRemoved = oldIdx !== -1 ? oldQueue.slice(oldIdx + 1).find(tid => currentQueue.includes(tid)) : null;
                nextActiveId = afterRemoved || currentQueue[0] || null;
            }
            return { ...s, activeAction: null, tokens: currentTokens, encounter: { ...enc, enemies: currentEnemies, initiativeQueue: currentQueue, activeTokenId: nextActiveId } };
        });
    };

    const advanceRound = () => {
        const combatTokens = activeTokens.filter(t => t && (t.type === 'player' || t.type === 'enemy'));
        if (currentRound === 0 && combatTokens.length === 0) {
            if (!window.confirm("No Agent or Hostile tokens are placed on the hex grid yet. Start Round 1 anyway?")) return;
        }
        pushUpdate(rawS => {
            const sAfterEot = safeInt(rawS.encounter?.round) > 0
                ? processEOT(rawS, rawS.encounter?.activeTokenId)
                : deepClone(rawS);
            return buildRoundAdvanceState(sAfterEot);
        });
    };

    const nextTurn = () => {
        pushUpdate(rawS => {
            const prevActiveId = rawS.encounter?.activeTokenId;
            const oldQueue = safeArray(rawS.encounter?.initiativeQueue);
            if (oldQueue.length === 0) return rawS;
            const oldIdx = oldQueue.indexOf(prevActiveId);

            const s = processEOT(rawS, prevActiveId);
            const enc = s.encounter || {};
            const pClone = deepClone(s.players || {});
            const newTokens = deepClone(safeArray(s.tokens));
            const currentEnemies = deepClone(safeArray(enc.enemies));

            if (prevActiveId) {
                const oldToken = safeArray(rawS.tokens).find(t => t && t.id === prevActiveId);
                if (oldToken && oldToken.type === 'player' && pClone[oldToken.refId]) {
                    if (safeInt(pClone[oldToken.refId].resPool) > 10) pClone[oldToken.refId].resPool = 10;
                }
            }

            const isValidTurnToken = (tid) => {
                const tk = newTokens.find(t => t && t.id === tid);
                if (!tk) return false;
                if (tk.type === 'player') return !isAgentDowned(pClone[tk.refId]);
                if (tk.type === 'enemy') {
                    const en = currentEnemies.find(e => e && String(e.uid) === String(tk.refId));
                    return Boolean(en && en.isActive && safeInt(en.currentHp) > 0);
                }
                return false;
            };

            const remainingAfterCurrent = oldIdx !== -1 ? oldQueue.slice(oldIdx + 1).filter(isValidTurnToken) : [];
            const filteredQueue = oldQueue.filter(isValidTurnToken);

            if (remainingAfterCurrent.length === 0) {
                return buildRoundAdvanceState({ ...s, tokens: newTokens, players: pClone, encounter: { ...enc, enemies: currentEnemies } });
            }

            const nextId = remainingAfterCurrent[0];
            refreshIncomingToken(nextId, newTokens, pClone, currentEnemies);

            return {
                ...s,
                tokens: newTokens,
                players: pClone,
                activeAction: null,
                encounter: { ...enc, enemies: currentEnemies, initiativeQueue: filteredQueue, activeTokenId: nextId }
            };
        });
    };

    const prevTurn = () => {
        pushUpdate(s => {
            const enc = s.encounter || {};
            const q = safeArray(enc.initiativeQueue);
            if (q.length === 0) return s;
            const currentIdx = q.indexOf(enc.activeTokenId);
            const prevId = currentIdx > 0 ? q[currentIdx - 1] : q[q.length - 1];
            return { ...s, activeAction: null, encounter: { ...enc, activeTokenId: prevId } };
        });
    };

    const setActiveToken = (tokenId) => {
        pushUpdate(s => {
            const pClone = deepClone(s.players || {});
            const newTokens = deepClone(safeArray(s.tokens));
            const currentEnemies = deepClone(safeArray(s.encounter?.enemies));
            refreshIncomingToken(tokenId, newTokens, pClone, currentEnemies);
            return {
                ...s,
                tokens: newTokens,
                players: pClone,
                activeAction: null,
                encounter: { ...(s.encounter || {}), enemies: currentEnemies, activeTokenId: tokenId }
            };
        });
    };

    const moveInQueue = (idx, dir) => {
        pushUpdate(s => {
            const enc = s.encounter || {};
            const q = [...safeArray(enc.initiativeQueue)];
            if (idx + dir >= 0 && idx + dir < q.length) {
                const temp = q[idx];
                q[idx] = q[idx + dir];
                q[idx + dir] = temp;
            }
            return { ...s, encounter: { ...enc, initiativeQueue: q } };
        });
    };

    const adjustPendingExp = (delta) => {
        pushUpdate(s => ({
            ...s,
            encounter: {
                ...(s.encounter || {}),
                pendingExp: Math.max(0, safeInt(s.encounter?.pendingExp) + delta)
            }
        }));
    };

    const adjustEnemyPool = (delta) => {
        pushUpdate(s => ({
            ...s,
            encounter: {
                ...(s.encounter || {}),
                enemyPoolTotal: Math.min(100, Math.max(0, getPoolValue(s.encounter) + delta))
            }
        }));
    };

    const filteredBestiary = safeBestiary.filter(e =>
        String(e.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(e.tier || '').includes(searchTerm) ||
        String(e.affinity || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const playerEntries = Object.entries(safePlayers);

    return (
        <div className="bg-[#0f172a] border border-slate-700 p-6 md:p-10 font-mono text-gray-300 shadow-inner space-y-6">

            {isSectorClear && (
                <div className="bg-[#064e3b]/80 border-2 border-[#22c55e] p-4 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                    <div>
                        <div className="text-[#4ade80] font-bold text-sm uppercase tracking-widest">✓ Sector Clear — All Hostile Signatures Eliminated</div>
                        <div className="text-xs text-gray-200 mt-0.5">Banked Encounter Reward Ready: <span className="font-bold text-white">+{pendingExp} EXP</span> per Agent.</div>
                    </div>
                    <button className="bg-[#22c55e] text-black font-bold px-5 py-2.5 uppercase text-xs tracking-wider hover:bg-white transition-colors shrink-0" onClick={() => endEncounter(true)}>
                        Distribute +{pendingExp} EXP &amp; Reset Grid
                    </button>
                </div>
            )}

            {isSquadWipe && (
                <div className="bg-red-950/90 border-2 border-red-500 p-4 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-[0_0_20px_rgba(239,68,68,0.35)] animate-pulse">
                    <div>
                        <div className="text-red-400 font-bold text-sm uppercase tracking-widest">⚠ Squad Wipe — All Deployed Agents Downed</div>
                        <div className="text-xs text-gray-300 mt-0.5">All deployed Agents are incapacitated at 0 HP. Stabilize squad or terminate the encounter.</div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                        <button className="bg-[#a855f7] text-black font-bold px-4 py-2 uppercase text-xs hover:bg-white transition-colors" onClick={emergencyStabilizeSquad}>
                            Stabilize Squad (25% HP)
                        </button>
                        <button className="bg-red-600 text-white font-bold px-4 py-2 uppercase text-xs hover:bg-white hover:text-red-600 transition-colors" onClick={() => endEncounter(false)}>
                            Abort Encounter (0 EXP)
                        </button>
                    </div>
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-gray-700 pb-4 gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <h1 className="text-3xl font-bold text-[#a855f7] uppercase tracking-widest">GM Operations Command</h1>
                        {isSurge && (
                            <span className="bg-[#a855f7]/20 border border-[#a855f7] text-[#e9d5ff] text-[10px] font-bold px-2.5 py-1 uppercase tracking-widest animate-pulse">
                                ⚡ Surge 2x Active
                            </span>
                        )}
                    </div>
                    <p className="text-gray-500 text-xs tracking-wider uppercase">Hostile Deployment, Encounter Flow &amp; Global Resource Control</p>
                </div>

                <div className="flex gap-3 items-center flex-wrap">
                    <div className="bg-[#1e293b] border border-gray-700 px-3 py-2 text-right shadow-md">
                        <div className="text-[10px] text-gray-400 uppercase tracking-widest">Encounter EXP Pool</div>
                        <div className="flex items-center justify-end gap-2 mt-0.5">
                            <button className="bg-[#0f172a] border border-gray-600 text-gray-300 hover:text-white px-1.5 text-xs font-bold" onClick={() => adjustPendingExp(-10)} title="Subtract 10 Bonus EXP">-10</button>
                            <span className="text-lg font-bold text-[#22c55e] min-w-[68px] text-center">{pendingExp} EXP</span>
                            <button className="bg-[#0f172a] border border-gray-600 text-gray-300 hover:text-[#22c55e] px-1.5 text-xs font-bold" onClick={() => adjustPendingExp(10)} title="Add 10 Objective Bonus EXP">+10</button>
                        </div>
                    </div>
                    <div className="bg-[#1e293b] border border-gray-700 px-4 py-2 text-right shadow-md">
                        <div className="text-[10px] text-gray-400 uppercase tracking-widest">Global Hostile Res</div>
                        <div className="text-xl font-bold text-[#a855f7]">{poolDisplay} RES</div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <button className="bg-yellow-600 text-black font-bold px-4 py-1.5 uppercase text-xs hover:bg-white transition-colors" onClick={() => endEncounter(true)}>
                            ⏹ End Encounter &amp; Distribute EXP
                        </button>
                        <button className="bg-red-950 border border-red-600 text-red-400 font-bold px-4 py-1.5 uppercase text-xs hover:bg-red-600 hover:text-white transition-colors" onClick={hardResetSession}>
                            ⚠ Hard Reset Campaign
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* LEFT COLUMN: INITIATIVE & SQUAD TELEMETRY */}
                <div className="space-y-6">
                    <div className="bg-[#1e293b] border border-gray-700 p-5 space-y-4 shadow-md">
                        <h2 className="text-[#d1d5db] font-bold text-lg uppercase tracking-widest border-b border-gray-700 pb-2">Initiative &amp; Turn Flow</h2>
                        <div className="flex justify-between items-center bg-[#0f172a] p-3 border border-gray-700 shadow-inner">
                            <div>
                                <div className="text-xs text-gray-400 uppercase">Current Phase</div>
                                <div className="text-lg font-bold text-white">{currentRound === 0 ? 'Deployment Phase' : `Round ${currentRound}`}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-[10px] text-gray-500 uppercase tracking-widest">Hostile Pool Adjust</div>
                                <div className="flex gap-1.5 justify-end mt-1">
                                    <button className="bg-gray-800 text-white px-2 py-0.5 font-bold text-xs border border-gray-600 hover:bg-red-900 transition-colors" onClick={() => adjustEnemyPool(-5)}>-5</button>
                                    <button className="bg-gray-800 text-white px-2 py-0.5 font-bold text-xs border border-gray-600 hover:bg-red-900 transition-colors" onClick={() => adjustEnemyPool(-1)}>-1</button>
                                    <button className="bg-gray-800 text-white px-2 py-0.5 font-bold text-xs border border-gray-600 hover:bg-green-900 transition-colors" onClick={() => adjustEnemyPool(1)}>+1</button>
                                    <button className="bg-gray-800 text-white px-2 py-0.5 font-bold text-xs border border-gray-600 hover:bg-green-900 transition-colors" onClick={() => adjustEnemyPool(5)}>+5</button>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button className="flex-1 bg-gray-800 text-white font-bold py-2 text-xs uppercase hover:bg-[#a855f7] hover:text-white transition-colors disabled:opacity-40" disabled={safeArray(safeEnc.initiativeQueue).length === 0} onClick={prevTurn}>↶ Prev Turn</button>
                            <button className="flex-1 bg-[#d1d5db] text-black font-bold py-2 text-xs uppercase hover:bg-white transition-colors disabled:opacity-40" disabled={safeArray(safeEnc.initiativeQueue).length === 0} onClick={nextTurn}>Next Turn ↷</button>
                        </div>

                        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                            {safeArray(safeEnc.initiativeQueue).length === 0 && (
                                <div className="text-xs text-gray-600 italic">Queue uninitialized — place tokens on the Grid, then start the encounter.</div>
                            )}
                            {safeArray(safeEnc.initiativeQueue).map((tokenId, idx) => {
                                const t = activeTokens.find(tk => tk && tk.id === tokenId);
                                if (!t) return null;
                                const isAct = safeEnc.activeTokenId === tokenId;
                                let name = 'Unknown';
                                let tColor = '#555';
                                if (t.type === 'player') {
                                    name = safePlayers[t.refId]?.name || 'Agent';
                                    tColor = '#d1d5db';
                                } else if (t.type === 'echo') {
                                    name = 'Tactical Echo';
                                    tColor = '#e9d5ff';
                                } else {
                                    name = enemies.find(e => e && e.uid === t.refId)?.name || 'Hostile';
                                    tColor = '#a855f7';
                                }
                                return (
                                    <div key={tokenId} className={`flex items-center justify-between p-2 border transition-colors ${isAct ? 'bg-gray-800 border-[#d1d5db] shadow-[0_0_10px_rgba(209,213,219,0.3)]' : 'bg-[#0f172a] border-gray-700'}`}>
                                        <div className="flex items-center gap-2 cursor-pointer flex-1 truncate" onClick={() => setActiveToken(tokenId)}>
                                            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: tColor }}></div>
                                            <span className={`text-xs font-bold truncate ${isAct ? 'text-white' : 'text-gray-400'}`}>{idx + 1}. {name}</span>
                                        </div>
                                        <div className="flex gap-1 shrink-0">
                                            <button className="text-gray-500 hover:text-white px-1 font-bold" onClick={() => moveInQueue(idx, -1)}>▲</button>
                                            <button className="text-gray-500 hover:text-white px-1 font-bold" onClick={() => moveInQueue(idx, 1)}>▼</button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <button className="w-full bg-[#a855f7] text-white font-bold px-4 py-3 uppercase text-xs tracking-wider hover:bg-white hover:text-black transition-colors mt-2" onClick={advanceRound}>
                            {currentRound === 0 ? '▶ Deploy & Start Encounter' : 'Shuffle & Advance Round [+]'}
                        </button>
                    </div>

                    {/* DEPLOYED SQUAD TELEMETRY */}
                    <div className="bg-[#1e293b] border border-gray-700 p-5 shadow-md">
                        <div className="flex justify-between items-center border-b border-gray-700 pb-1.5 mb-2.5">
                            <span className="text-xs text-gray-400 uppercase font-bold">Agent Squad Telemetry ({playerEntries.length})</span>
                            {playerEntries.some(([, p]) => isAgentDowned(p)) && (
                                <button className="text-[9px] bg-[#a855f7] text-black font-bold px-2 py-0.5 uppercase hover:bg-white transition-colors" onClick={emergencyStabilizeSquad}>
                                    Revive Downed
                                </button>
                            )}
                        </div>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {playerEntries.length === 0 ? (
                                <div className="text-xs text-gray-600 italic">No Agents connected to room.</div>
                            ) : (
                                playerEntries.map(([pid, p]) => {
                                    if (!p) return null;
                                    const maxHp = getDerivedMaxHp(p);
                                    const curHp = p.currentHp !== undefined ? safeInt(p.currentHp) : maxHp;
                                    const downed = isAgentDowned(p);
                                    const pTok = activeTokens.find(t => t && t.type === 'player' && String(t.refId) === String(pid));
                                    return (
                                        <div key={pid} className={`p-2 border text-xs flex justify-between items-center ${downed ? 'bg-red-950/40 border-red-600' : 'bg-[#0f172a] border-gray-700'}`}>
                                            <div className="truncate pr-2">
                                                <div className="font-bold text-white flex items-center gap-1.5">
                                                    <span>{p.name || 'Agent'}</span>
                                                    {downed && <span className="text-[9px] bg-red-600 text-white px-1 uppercase">Downed</span>}
                                                </div>
                                                <div className="text-[10px] text-gray-400">
                                                    HP: <span className={downed ? 'text-red-400 font-bold' : 'text-white'}>{curHp}/{maxHp}</span> | RES: <span className="text-[#a855f7] font-bold">{p.resPool ?? 3}</span> | XP: {Math.max(safeInt(p.xp), safeInt(p.exp))}
                                                </div>
                                            </div>
                                            <span className={`text-[9px] px-1.5 py-0.5 border uppercase shrink-0 ${pTok ? 'border-[#22c55e]/50 text-[#22c55e]' : 'border-gray-700 text-gray-500'}`}>
                                                {pTok ? `Hex ${pTok.pos}` : 'Off-Grid'}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* RIGHT TWO COLUMNS: BESTIARY STAGING & ACTIVE HOSTILE ROSTER */}
                <div className="col-span-1 lg:col-span-2 space-y-6">
                    <div className="bg-[#1e293b] border border-gray-700 p-5 space-y-4 shadow-md">
                        <div className="flex justify-between items-center border-b border-gray-700 pb-2 flex-wrap gap-2">
                            <h2 className="text-[#a855f7] font-bold text-lg uppercase tracking-widest">Bestiary Staging ({safeBestiary.length} Units Available)</h2>
                            <input type="text" className="bg-[#0f172a] border border-gray-600 px-3 py-1 text-xs text-white outline-none w-56 focus:border-[#a855f7]" placeholder="Search name, tier, affinity..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <label className="text-xs text-gray-400 uppercase font-bold block">Select Hostile Template</label>
                                <select className="w-full bg-[#0f172a] border border-gray-600 p-2.5 text-white text-xs outline-none cursor-pointer focus:border-[#a855f7]" value={selectedBestiaryId} onChange={e => setSelectedBestiaryId(e.target.value)}>
                                    {filteredBestiary.map(e => (
                                        <option key={e.id} value={e.id}>[Tier {e.tier}] {e.name} ({e.affinity} - {e.hp} HP)</option>
                                    ))}
                                </select>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Spawn Protocol</label>
                                        <select className="w-full bg-[#0f172a] border border-gray-600 p-2 text-white text-xs outline-none cursor-pointer focus:border-[#a855f7]" value={spawnMode} onChange={e => setSpawnMode(e.target.value)}>
                                            <option value="immediate">Immediate Drop</option>
                                            <option value="clear">Deploy On Clear</option>
                                            <option value="round">Deploy On Round X</option>
                                        </select>
                                    </div>
                                    {spawnMode === 'round' ? (
                                        <div>
                                            <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Target Round</label>
                                            <div className="flex items-center justify-center bg-[#0f172a] border border-gray-600 p-1">
                                                <button className="text-white px-3 py-1 font-bold hover:bg-gray-800 transition-colors" onClick={() => setSpawnRound(v => Math.max(1, v - 1))}>-</button>
                                                <span className="text-white font-bold w-6 text-center text-xs">{spawnRound}</span>
                                                <button className="text-white px-3 py-1 font-bold hover:bg-gray-800 transition-colors" onClick={() => setSpawnRound(v => v + 1)}>+</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-end">
                                            <div className="text-[10px] text-gray-500 italic pb-2">
                                                {spawnMode === 'clear' ? 'Activates once current active wave hits 0.' : 'Hostile active upon deployment.'}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <label className="flex items-center gap-2 bg-[#0f172a] border border-gray-700 p-2 cursor-pointer select-none">
                                    <input type="checkbox" checked={autoPlaceNorth} onChange={e => setAutoPlaceNorth(e.target.checked)} className="cursor-pointer" />
                                    <span className="text-[10px] text-gray-300 uppercase font-bold tracking-wider">Auto-Drop Token into Northern Sector (Rows 1–5)</span>
                                </label>

                                <button className="w-full bg-[#a855f7] text-white font-bold p-3 uppercase text-xs tracking-wider hover:bg-white hover:text-black transition-colors" onClick={deployEnemy}>
                                    + Stage Hostile to Encounter
                                </button>
                            </div>

                            <div className="bg-[#0f172a] border border-gray-700 p-4 flex flex-col justify-between text-xs shadow-inner">
                                {(() => {
                                    const template = safeBestiary.find(e => String(e.id) === String(selectedBestiaryId)) || filteredBestiary[0];
                                    if (!template) return <div className="text-gray-500 italic">Select a template to view details.</div>;
                                    return (
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                                                <span className="font-bold text-white text-sm">{template.name}</span>
                                                <span className="bg-[#1e293b] px-2 py-0.5 border border-gray-600 text-[#a855f7] font-bold">Tier {template.tier}</span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 text-gray-400">
                                                <div>Affinity: <span className="text-white font-bold">{template.affinity}</span></div>
                                                <div>Base HP: <span className="text-white font-bold">{template.hp}</span></div>
                                                <div>Barriers: <span className="text-white font-bold">{template.barriers?.length ? template.barriers.map(b => `[${b}]`).join(' ') : 'None'}</span></div>
                                                <div>Reward: <span className="text-[#22c55e] font-bold">{template.exp || (safeInt(template.tier) * 10)} EXP</span></div>
                                            </div>
                                            <div className="border-t border-gray-700 pt-2">
                                                <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 font-bold">Ability Registry (+ Built-in 0-RES Basic Strike):</div>
                                                <div className="space-y-1 max-h-32 overflow-y-auto pr-2">
                                                    {safeArray(template.abilities).map((ab, idx) => {
                                                        const abName = typeof ab === 'object' ? ab.name : String(ab).split(':')[0];
                                                        const abCost = typeof ab === 'object' ? safeInt(ab.cost ?? 1) : 1;
                                                        return (
                                                            <div key={idx} className="text-gray-300 truncate border-b border-gray-800/50 pb-1 mb-1">
                                                                • {abName} <span className="text-[#a855f7]">({abCost} Res)</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>

                    {/* ACTIVE ENCOUNTER ROSTER */}
                    <div className="bg-[#1e293b] border border-gray-700 p-5 shadow-md">
                        <div className="flex justify-between items-center border-b border-gray-700 pb-2 mb-3">
                            <span className="text-xs text-[#d1d5db] uppercase font-bold tracking-widest">Active Encounter Roster ({enemies.length} Hostiles)</span>
                            <span className="text-[10px] text-gray-400 uppercase">
                                {enemies.filter(e => e && e.isActive).length} Active / {enemies.filter(e => e && !e.isActive).length} Delayed
                            </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                            {enemies.length === 0 ? (
                                <div className="text-xs text-gray-600 italic col-span-2 py-4 text-center border border-dashed border-gray-700">
                                    No hostiles staged in current encounter.
                                </div>
                            ) : (
                                enemies.map(e => {
                                    if (!e) return null;
                                    const linkedTok = activeTokens.find(t => t && t.type === 'enemy' && String(t.refId) === String(e.uid));
                                    const barSegments = safeArray(e.currentBarriers);
                                    const hasTemplateBarriers = safeArray(e.barriers).length > 0;
                                    return (
                                        <div key={e.uid} className={`p-3 border flex flex-col justify-between gap-2 text-xs ${e.isActive ? 'bg-[#0f172a] border-[#a855f7]' : 'bg-[#0f172a]/50 border-gray-700 opacity-80'}`}>
                                            <div className="flex justify-between items-start gap-2">
                                                <div className="truncate">
                                                    <div className="font-bold text-white truncate">
                                                        {e.name} <span className="text-[10px] text-[#a855f7]">[T{e.tier} • {e.affinity}]</span>
                                                    </div>
                                                    <div className="text-[10px] text-gray-400 mt-0.5">
                                                        HP: <span className="text-white font-bold">{e.currentHp}/{e.maxHp}</span> | {e.isActive ? 'Active Wave' : e.spawnMode === 'round' ? `Delayed (R${e.spawnRound})` : 'Delayed (On Clear)'}
                                                    </div>
                                                </div>
                                                <button className="text-gray-500 hover:text-red-500 font-bold px-1.5" onClick={() => removeEnemy(e.uid)} title="Purge Hostile">✕</button>
                                            </div>

                                            {(hasTemplateBarriers || e.staggered) && (
                                                <div className="flex items-center justify-between bg-[#1e293b] px-2 py-1 border border-gray-700 text-[10px]">
                                                    <div className="flex items-center gap-1 flex-wrap">
                                                        <span className="text-gray-400 uppercase">Gates:</span>
                                                        {e.staggered ? (
                                                            <span className="text-orange-400 font-bold uppercase">STAGGERED (1.5x)</span>
                                                        ) : (
                                                            barSegments.map((b, bIdx) => (
                                                                <span key={bIdx} className={`px-1 border font-bold ${b > 0 ? 'border-[#38bdf8] text-[#38bdf8]' : 'border-gray-700 text-gray-600 line-through'}`}>
                                                                    {b}
                                                                </span>
                                                            ))
                                                        )}
                                                    </div>
                                                    {hasTemplateBarriers && (
                                                        <button className="text-gray-400 hover:text-white uppercase text-[9px] font-bold" onClick={() => resetEnemyBarriers(e.uid)} title="Restore Phase Barriers">
                                                            ↻ Reset
                                                        </button>
                                                    )}
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between pt-1 border-t border-gray-800">
                                                {linkedTok ? (
                                                    <span className="text-[10px] text-[#22c55e] font-bold uppercase">On Grid (Hex {linkedTok.pos})</span>
                                                ) : (
                                                    <button className="bg-[#1e293b] border border-[#d1d5db] text-[#d1d5db] hover:bg-white hover:text-black px-2 py-0.5 text-[9px] font-bold uppercase transition-colors" onClick={() => autoDropExistingHostile(e)}>
                                                        + Auto-Drop North
                                                    </button>
                                                )}

                                                {!e.isActive && (
                                                    <button className="bg-[#1e293b] border border-[#22c55e] text-[#22c55e] hover:bg-[#22c55e] hover:text-black px-2 py-0.5 text-[9px] font-bold uppercase transition-colors" onClick={() => forceActivateEnemy(e.uid)}>
                                                        Activate Now
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function GMDashboard(props) {
    return (
        <GMDashboardErrorBoundary>
            <GMDashboardInner {...props} />
        </GMDashboardErrorBoundary>
    );
}