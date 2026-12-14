/* eslint-disable */
import React, { useState, useEffect, useRef } from 'react';
import { armory } from '../data/armory';

const safeArmory = (Array.isArray(armory) && armory.length > 0) ? armory : [{ id: 'w01', name: 'Standard Line Repeater', range: '1-3', baseDmg: 3 }];
const CLASS_COLORS = { Paragon: '#38bdf8', Vanguard: '#ef4444', Paladin: '#eab308', Sniper: '#22c55e', Conduit: '#a855f7', Skirmisher: '#f97316', Saboteur: '#ec4899', Rookie: '#d1d5db' };
const ELEMENT_COLORS = { 'Thermal': '#ef4444', 'Cryo': '#3b82f6', 'Electro': '#eab308', 'Toxic': '#22c55e', 'Radiant': '#fcd34d', 'Void': '#a855f7', 'Kinetic': '#94a3b8', 'Steam': '#cbd5e1' };

const ELEMENT_DICTIONARY = { 'thermal': ['fire', 'heat', 'magma', 'lava', 'ash', 'plasma', 'steam', 'solar', 'sun', 'flame', 'pyro', 'scorch', 'burn', 'inferno', 'ignition'], 'cryo': ['ice', 'cold', 'frost', 'snow', 'water', 'liquid', 'ocean', 'glacier', 'hydro', 'aqua', 'chill', 'blizzard', 'freeze', 'arctic'], 'electro': ['lightning', 'electric', 'spark', 'thunder', 'magnetic', 'storm', 'volt', 'shock', 'galvanic', 'energy', 'emp'], 'toxic': ['poison', 'acid', 'venom', 'decay', 'rot', 'radiation', 'bio', 'gas', 'smog', 'plague', 'blight', 'corrosive', 'noxious', 'viral', 'chemical'], 'radiant': ['light', 'holy', 'divine', 'healing', 'spirit', 'luminous', 'glow', 'life', 'order', 'sacred', 'blessed', 'purify', 'stellar'], 'void': ['dark', 'shadow', 'space', 'gravity', 'time', 'cosmic', 'null', 'psychic', 'mind', 'mental', 'chaos', 'entropy', 'abyss', 'astral', 'telekinetic', 'warp'], 'kinetic': ['physical', 'force', 'bludgeoning', 'piercing', 'slashing', 'earth', 'stone', 'rock', 'wind', 'air', 'pressure', 'metal', 'steel', 'sand', 'dust', 'aero', 'geo', 'sound', 'sonic', 'acoustic', 'seismic', 'blood'] };
const STATE_DICTIONARY = { 'Downed': ['downed', 'incapacitated', 'ko'], 'Hijacked': ['hijack', 'mind control', 'dominate', 'possess', 'control'], 'Execute': ['execute', 'erase', 'delete'], 'Bleed': ['bleed', 'hemorrhage', 'lacerate'], 'Burn': ['burn', 'ignite', 'scorch'], 'Poisoned': ['poison', 'venom', 'decay'], 'Immobilized': ['immobilize', 'root', 'snare'], 'Stunned': ['stun', 'paralyze', 'petrify'], 'Shielded': ['shield', 'protect', 'barrier'], 'Vulnerable': ['vulnerable', 'expose', 'sunder'], 'Knockdown': ['knockdown', 'trip', 'shove'], 'Blind': ['blind', 'obscure', 'smoke'], 'Haste': ['haste', 'speed', 'quick'], 'Slowed': ['slow', 'sluggish', 'chill'], 'Shocked': ['shock', 'glitch', 'jolt'], 'Evasive': ['evade', 'dodge', 'blur'], 'Invulnerable': ['invulnerable', 'stasis', 'immune'] };
const MOBILITY_DICTIONARY = { 'Blink': ['blink', 'teleport', 'jump'], 'Push': ['push', 'repel', 'throw'], 'Pull': ['pull', 'attract', 'draw'] };
const STATE_DESCRIPTIONS = { 'Downed': 'Incapacitated at 0 HP. Cannot move, act, or defend until healed above 0 HP.', 'Hijacked': 'Unit is controlled by opposing network.', 'Execute': 'Instantly reduces Barriers and HP to 0. Bypasses Invulnerable/Shields.', 'Bleed': 'Deals 1 True Damage at End of Turn (3 Turns). Cleansed by Restorative payloads.', 'Burn': 'Deals 2 Thermal Damage at End of Turn (3 Turns). Extinguished by Cryo or Restorative payloads.', 'Poisoned': 'Halves healing received. Deals 1 Toxic Damage at End of Turn (3 Turns). Cleansed by Restorative payloads.', 'Immobilized': 'Movement reduced to 0. Anchored against Push/Pull.', 'Stunned': 'Movement reduced to 0. Cannot act. Defenses drop to 0.', 'Shielded': 'Energy barrier mitigating 5 incoming damage on next hit.', 'Vulnerable': 'Takes 1.5x damage from next hit and triggers Exploit.', 'Knockdown': 'Movement halved. Adjacent melee attacks against unit gain Flanking.', 'Blind': 'Targeting range restricted to 1. AoE radius becomes 0.', 'Haste': '+2 Movement Points until End of Turn.', 'Slowed': '-2 Movement Points until End of Turn.', 'Shocked': 'Cannot use abilities costing more than 2 Res.', 'Evasive': 'Automatically triggers Backline Evasion against next non-Flanking/non-AoE hit.', 'Invulnerable': 'Negates all incoming damage from next non-Execute hit.' };

const TURN_EXPIRE_STATES = ['Stunned', 'Immobilized', 'Blind', 'Shocked', 'Knockdown', 'Haste', 'Slowed'];
const DOT_DAMAGE_MAP = { 'Bleed': 1, 'Burn': 2, 'Poisoned': 1 };
const BENEFICIAL_STATES = ['Shielded', 'Haste', 'Evasive', 'Invulnerable'];

const safeInt = (val) => isNaN(parseInt(val, 10)) ? 0 : parseInt(val, 10);
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));
const safeArray = (arr) => { if (!arr) return []; if (Array.isArray(arr)) return arr.filter(i => i !== null && i !== undefined); if (typeof arr === 'object') return Object.values(arr).filter(i => i !== null && i !== undefined); return []; };

const getPoolValue = (enc) => {
    if (enc && typeof enc.enemyPoolTotal === 'number' && !isNaN(enc.enemyPoolTotal)) return Math.max(0, Math.floor(enc.enemyPoolTotal));
    if (enc && enc.enemyPoolTotal !== undefined && enc.enemyPoolTotal !== null && !isNaN(parseInt(enc.enemyPoolTotal, 10))) return Math.max(0, parseInt(enc.enemyPoolTotal, 10));
    return 10;
};

const getSafeGrid = (g) => {
    const blankGrid = Array.from({ length: 150 }, () => ({ type: 'empty', terrain: null, terrainElement: null, steamTTL: 0 }));
    if (!g) return blankGrid;
    if (Array.isArray(g)) { g.forEach((cell, i) => { if (cell && i < 150) blankGrid[i] = { ...blankGrid[i], ...cell }; }); return blankGrid; }
    if (typeof g === 'object') { Object.keys(g).forEach(key => { const i = parseInt(key, 10); if (!isNaN(i) && i >= 0 && i < 150 && g[key]) blankGrid[i] = { ...blankGrid[i], ...g[key] }; }); return blankGrid; }
    return blankGrid;
};

const getCoreState = (input) => {
    if (!input) return '';
    const stripped = String(input).replace(/\(\s*\d+T\s*\)/gi, '').replace(/\[\s*\d+(?:\/\d+)?\s*\]/g, '').replace(/[\[\]]/g, '').toLowerCase().trim();
    for (const [core, synonyms] of Object.entries(STATE_DICTIONARY)) {
        if (core.toLowerCase() === stripped || synonyms.some(s => stripped.includes(s))) return core;
    }
    return stripped ? String(input).trim() : '';
};
const getCoreElement = (input) => { if (!input) return 'Kinetic'; const clean = String(input).toLowerCase().trim(); for (const [core, synonyms] of Object.entries(ELEMENT_DICTIONARY)) { if (core === clean || synonyms.includes(clean)) return core.charAt(0).toUpperCase() + core.slice(1); } return 'Kinetic'; };
const getCoreMobility = (input) => { if (!input) return ''; const clean = String(input).toLowerCase().trim(); for (const [core, synonyms] of Object.entries(MOBILITY_DICTIONARY)) { if (core.toLowerCase() === clean || synonyms.some(s => clean.includes(s))) return core; } return String(input); };

const getDerivedMaxHp = (p) => 20 + (safeInt(p?.dpFront) * 3) + (safeInt(p?.dpSupport) * 2) + (safeInt(p?.dpBack) * 1);
const getAgentClass = (fDP, sDP, bDP) => {
    if (fDP >= 6 && sDP >= 6 && bDP >= 6) return 'Paragon';
    if (fDP >= 10) return 'Vanguard';
    if (sDP >= 10) return 'Conduit';
    if (bDP >= 10) return 'Sniper';
    if (fDP >= 5 && sDP >= 5) return 'Paladin';
    if (fDP >= 5 && bDP >= 5) return 'Skirmisher';
    if (sDP >= 5 && bDP >= 5) return 'Saboteur';
    return 'Rookie';
};

const isAgentDowned = (p) => {
    if (!p) return false;
    const maxHp = getDerivedMaxHp(p);
    const curHp = p.currentHp !== undefined ? safeInt(p.currentHp) : maxHp;
    return curHp <= 0 || safeArray(p.statuses).some(st => getCoreState(st) === 'Downed');
};

const syncDownedStatus = (p) => {
    if (!p) return false;
    p.statuses = safeArray(p.statuses);
    const maxHp = getDerivedMaxHp(p);
    const curHp = p.currentHp !== undefined ? safeInt(p.currentHp) : maxHp;
    const hasDowned = p.statuses.some(st => getCoreState(st) === 'Downed');
    if (curHp <= 0 && !hasDowned) {
        p.currentHp = 0;
        p.statuses.push('Downed');
        return true;
    }
    if (curHp > 0 && hasDowned) {
        p.statuses = p.statuses.filter(st => getCoreState(st) !== 'Downed');
    }
    return false;
};

const applyFormattedStatus = (statusList, rawEffect) => {
    if (!rawEffect) return safeArray(statusList);
    const list = [...safeArray(statusList)];
    const core = getCoreState(rawEffect);
    const label = DOT_DAMAGE_MAP[core] && !/\(\d+T\)/i.test(String(rawEffect)) ? `${core} (3T)` : String(rawEffect);
    const existingIdx = list.findIndex(st => getCoreState(st) === core);
    if (existingIdx !== -1) list[existingIdx] = label;
    else list.push(label);
    return list;
};

const cleanseOneDoT = (statusList) => {
    const list = [...safeArray(statusList)];
    const idx = list.findIndex(st => Boolean(DOT_DAMAGE_MAP[getCoreState(st)]));
    if (idx === -1) return { nextList: list, cleansed: null };
    const [removed] = list.splice(idx, 1);
    return { nextList: list, cleansed: removed };
};

const normalizeAbility = (ability) => {
    if (!ability) return { name: 'Ability', cost: 1, payload: 'damage', value: 0, element: 'Kinetic', range: '1-2', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' };
    if (typeof ability === 'object') {
        return {
            name: String(ability.name || 'Ability'),
            cost: safeInt(ability.cost ?? 1),
            payload: String(ability.payload || 'damage'),
            value: safeInt(ability.value ?? ability.d ?? ability.dmg ?? ability.damage ?? 0),
            element: String(ability.element || 'Kinetic'),
            range: String(ability.range || '1-2'),
            aoe: ability.aoe !== undefined ? ability.aoe : 0,
            effect: String(ability.effect || ability.effectName || ''),
            terrain: ability.terrain ? String(ability.terrain).toLowerCase() : '',
            m: safeInt(ability.m ?? 0),
            mobility: String(ability.mobility || ability.mobilityName || '')
        };
    }
    const str = String(ability);
    const parts = str.split(':');
    const cleanName = (parts[0] || 'Ability').replace(/\[\d+\s*Res\]/i, '').replace(/\(\d+\s*Res\)/i, '').trim();
    const desc = parts.length > 1 ? parts.slice(1).join(':') : str;
    const healMatch = desc.match(/(?:heals?|restores?)\s+(\d+)\s*(?:([a-zA-Z]+)\s+)?hp/i);
    const batMatch = desc.match(/(?:transfers?|energizes?|grants?)\s+(\d+)\s*res/i);
    const dmgMatch = desc.match(/deals\s+(\d+)\s+(?:([a-zA-Z]+)\s+)?damage/i);
    let payload = 'damage'; let parsedVal = 0; let parsedElement = 'Kinetic';
    if (healMatch) { payload = 'heal'; parsedVal = safeInt(healMatch[1]); parsedElement = healMatch[2] || 'Radiant'; }
    else if (batMatch) { payload = 'battery'; parsedVal = safeInt(batMatch[1]); parsedElement = 'Electro'; }
    else if (dmgMatch) { parsedVal = safeInt(dmgMatch[1]); parsedElement = dmgMatch[2] || 'Kinetic'; }
    const aoeMatch = desc.match(/(\d+)-hex\s+radius/i) || desc.match(/radius\s+of\s+(\d+)/i);
    const shapeMatch = desc.match(/(line|cluster)/i);
    let parsedAoe = aoeMatch ? safeInt(aoeMatch[1]) : 0;
    if (shapeMatch) parsedAoe = shapeMatch[1].toLowerCase() === 'line' ? 'line3' : 'cluster3';
    const costMatch = str.match(/\((\d+)\s*Res\)/i) || str.match(/\[(\d+)\s*Res\]/i);
    const effMatch = desc.match(/applies\s+\[(.*?)\]/i);
    const terrMatch = desc.match(/terrain:\s*(minor|major|severe|clear)/i);
    const mobMatch = desc.match(/(blink|push|pull)s?\s+(\d+)/i);
    let eRange = '1-2';
    const rangeMatch = desc.match(/range\s+(\d+)(?:-(\d+))?/i);
    if (rangeMatch) eRange = rangeMatch[2] ? `${rangeMatch[1]}-${rangeMatch[2]}` : rangeMatch[1];
    else if (parsedAoe === 'line3' || parsedAoe === 'cluster3' || parsedAoe > 0) eRange = '0-6';
    return {
        name: cleanName,
        cost: costMatch ? safeInt(costMatch[1]) : 1,
        payload,
        value: parsedVal,
        element: parsedElement,
        range: eRange,
        aoe: parsedAoe,
        effect: effMatch ? effMatch[1] : '',
        terrain: terrMatch ? terrMatch[1].toLowerCase() : '',
        m: mobMatch ? safeInt(mobMatch[2]) : 0,
        mobility: mobMatch ? mobMatch[1] : ''
    };
};

const getAffinityMultiplier = (atkElem, defElem) => {
    if (!defElem || !atkElem) return 1.0; const a = String(atkElem).toLowerCase(); const d = String(defElem).toLowerCase();
    if (a === 'thermal' && d === 'cryo') return 1.5; if (a === 'cryo' && d === 'toxic') return 1.5; if (a === 'toxic' && d === 'thermal') return 1.5;
    if (a === 'radiant' && d === 'void') return 1.5; if (a === 'void' && d === 'radiant') return 1.5; if (a === 'electro' && d === 'kinetic') return 1.5; if (a === 'kinetic' && d === 'electro') return 1.5;
    if (a === 'cryo' && d === 'thermal') return 0.5; if (a === 'toxic' && d === 'cryo') return 0.5; if (a === 'thermal' && d === 'toxic') return 0.5; return 1.0;
};

const COLS = 15; const ROWS = 10;
const HEX_DIRS = [{q:1,r:0,s:-1}, {q:0,r:1,s:-1}, {q:-1,r:1,s:0}, {q:-1,r:0,s:1}, {q:0,r:-1,s:1}, {q:1,r:-1,s:0}];
const getCubeCoords = (idx) => { const col = idx % COLS; const row = Math.floor(idx / COLS); return { q: col, r: row - Math.floor(col / 2), s: -col - (row - Math.floor(col / 2)) }; };
const getIndexFromCube = (q, r) => { const col = q; const row = r + Math.floor(col / 2); if (col >= 0 && col < COLS && row >= 0 && row < ROWS) return row * COLS + col; return null; };
const getHexDistance = (idxA, idxB) => { const a = getCubeCoords(idxA); const b = getCubeCoords(idxB); return Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.s - b.s)); };
const lerp = (a, b, t) => a + (b - a) * t; const cubeLerp = (a, b, t) => ({ q: lerp(a.q, b.q, t), r: lerp(a.r, b.r, t), s: lerp(a.s, b.s, t) });
const cubeRound = (cube) => { let rx = Math.round(cube.q); let ry = Math.round(cube.r); let rz = Math.round(cube.s); const dq = Math.abs(rx - cube.q); const dr = Math.abs(ry - cube.r); const ds = Math.abs(rz - cube.s); if (dq > dr && dq > ds) rx = -ry - rz; else if (dr > ds) ry = -rx - rz; else rz = -rx - ry; return { q: rx, r: ry, s: rz }; };

const checkLineOfSight = (startIdx, endIdx, grid) => {
    if (startIdx === endIdx) return true; let a = getCubeCoords(startIdx); let b = getCubeCoords(endIdx); a = { q: a.q + 1e-6, r: a.r + 1e-6, s: a.s - 2e-6 }; b = { q: b.q + 1e-6, r: b.r + 1e-6, s: b.s - 2e-6 }; const dist = Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.s - b.s));
    for (let i = 1; i < dist; i++) { const c = cubeRound(cubeLerp(a, b, (1.0 / dist) * i)); const idx = getIndexFromCube(c.q, c.r); if (idx !== null && grid[idx] && (grid[idx].terrain === 'severe' || grid[idx].terrain === 'steam')) return false; } return true;
};
const getAdjacentHexes = (idx) => { const c = getCubeCoords(idx); const hexes = []; HEX_DIRS.forEach(d => { const nIdx = getIndexFromCube(c.q + d.q, c.r + d.r); if (nIdx !== null) hexes.push(nIdx); }); return hexes; };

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

const calculateReachableHexes = (startIdx, maxCost, grid, tokens, isEnemy, enemiesList) => {
    const costs = new Map(); costs.set(startIdx, 0); const queue = [startIdx]; const tokenMap = new Map();
    safeArray(tokens).forEach(t => {
        if (!t || t.pos === undefined || t.pos === null) return;
        if (t.type === 'enemy') {
            const e = safeArray(enemiesList).find(en => en && String(en.uid) === String(t.refId));
            if (e && !e.isActive) return;
        }
        tokenMap.set(t.pos, t.type);
    });
    while (queue.length > 0) {
        const curr = queue.shift(); const currCost = costs.get(curr);
        getAdjacentHexes(curr).forEach(n => {
            if (!grid[n] || grid[n].terrain === 'severe') return;
            const occ = tokenMap.get(n);
            if (occ === 'echo' || (occ && ((isEnemy && occ === 'player') || (!isEnemy && occ === 'enemy')))) return;
            const stepCost = grid[n].terrain === 'minor' ? 2 : 1;
            const nextCost = currCost + stepCost;
            if (nextCost <= maxCost && (!costs.has(n) || nextCost < costs.get(n))) { costs.set(n, nextCost); queue.push(n); }
        });
    }
    const reachable = new Map();
    for (const [idx, cost] of costs.entries()) { if (idx === startIdx || !tokenMap.has(idx)) reachable.set(idx, cost); }
    return reachable;
};

const stepDoTStatuses = (statuses) => {
    let dotDmg = 0; const dotLogs = []; const expiredStates = []; const nextStatuses = []; const seenDots = new Set();
    safeArray(statuses).forEach(rawSt => {
        const core = getCoreState(rawSt);
        if (TURN_EXPIRE_STATES.includes(core)) { expiredStates.push(core); return; }
        if (DOT_DAMAGE_MAP[core]) {
            const dmgVal = DOT_DAMAGE_MAP[core];
            if (!seenDots.has(core)) { seenDots.add(core); dotDmg += dmgVal; dotLogs.push(`[${core}] ${dmgVal} Dmg`); }
            const durMatch = String(rawSt).match(/\((\d+)T\)/i) || String(rawSt).match(/\[(\d+)\]/);
            const remaining = (durMatch ? safeInt(durMatch[1]) : 3) - 1;
            if (remaining > 0) nextStatuses.push(`${core} (${remaining}T)`);
            else expiredStates.push(core);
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

    let dmg = 0; const logParts = [];
    if (t.pos !== null && t.pos !== undefined && grid[t.pos]?.terrain === 'major') { dmg += 5; logParts.push('[Major Terrain] 5 Dmg'); }

    let statuses = []; let entName = 'Entity';
    if (t.type === 'player' && s.players?.[t.refId]) { statuses = safeArray(s.players[t.refId].statuses); entName = s.players[t.refId].name || 'Agent'; }
    else if (t.type === 'enemy') { const e = s.encounter.enemies.find(en => en && en.uid === t.refId); if (e) { statuses = safeArray(e.statuses); entName = e.name || 'Hostile'; } }
    else if (t.type === 'echo') entName = 'Tactical Echo';

    let crushFatal = false;
    if (t.type === 'player' && s.players?.[t.refId]) {
        const stillCrushed = isCrushedHex(t.pos, grid);
        const crushIdx = statuses.findIndex(st => String(st).startsWith('Crushed'));
        if (stillCrushed && crushIdx !== -1) {
            const match = String(statuses[crushIdx]).match(/\[(\d+)\/3\]/);
            const stage = match ? safeInt(match[1]) : 1;
            if (stage >= 3) { crushFatal = true; statuses.splice(crushIdx, 1); logParts.push('[Entombment 3/3] FATAL CRUSH'); }
            else { statuses[crushIdx] = `Crushed [${stage + 1}/3]`; logParts.push(`Entombment -> [${stage + 1}/3]`); }
        } else if (!stillCrushed && crushIdx !== -1) statuses.splice(crushIdx, 1);
    }

    const { dotDmg, dotLogs, expiredStates, nextStatuses } = stepDoTStatuses(statuses);
    dmg += dotDmg;
    logParts.push(...dotLogs);
    if (expiredStates.length > 0) logParts.push(`Expired: [${expiredStates.join(', ')}]`);

    let isDead = false; let agentDownedNow = false; let expGained = 0;

    if (t.type === 'player' && s.players?.[t.refId]) {
        const p = s.players[t.refId];
        p.statuses = nextStatuses;
        const derivedMaxHp = getDerivedMaxHp(p);
        if (crushFatal) { p.currentHp = 0; agentDownedNow = true; }
        else if (dmg > 0) { p.currentHp = Math.max(0, (p.currentHp ?? derivedMaxHp) - dmg); if (p.currentHp <= 0) agentDownedNow = true; }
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
                if (en.currentHp <= 0) { isDead = true; expGained = safeInt(en.exp || (safeInt(en.tier || 1) * 10)); }
            }
        }
    } else if (t.type === 'echo' && dmg > 0) {
        t.currentHp = Math.max(0, safeInt(t.currentHp) - dmg);
        if (t.currentHp <= 0) isDead = true;
    }

    if (logParts.length > 0 || agentDownedNow) {
        let finalLog = `>> END OF TURN [${entName}]: ${logParts.join(' | ')}.`;
        if (dmg > 0) finalLog += ` (-${dmg} HP)`;
        if (agentDownedNow) finalLog += ` => AGENT DOWNED [0 HP]! Awaiting Restorative revival.`;
        else if (isDead) {
            finalLog += ` => FATAL. Entity erased.`;
            if (t.type === 'enemy') {
                s.encounter.enemies = s.encounter.enemies.filter(en => en.uid !== t.refId);
                s.tokens = s.tokens.filter(tok => tok.id !== t.id);
                s.encounter.pendingExp = safeInt(s.encounter.pendingExp) + expGained;
            } else if (t.type === 'echo') s.tokens = s.tokens.filter(tok => tok.id !== t.id);
        }
        s.encounter.logFeed = [...safeArray(s.encounter.logFeed), { id: Date.now().toString() + Math.random().toString(), text: finalLog }].slice(-50);
    }
    return s;
};

class GridBoardErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { hasError: false, error: null }; }
    static getDerivedStateFromError(error) { return { hasError: true, error }; }
    componentDidCatch(error, errorInfo) { console.error("Grid Error:", error, errorInfo); }
    render() {
        if (this.state.hasError) return ( <div className="bg-[#0f172a] border border-red-600 p-8 font-mono text-slate-200 flex flex-col items-center justify-center text-center space-y-4 m-10"> <h2 className="text-2xl font-bold text-red-500 uppercase tracking-widest">⚠ Tactical Terminal Recovered</h2> <p className="text-xs text-gray-400 max-w-md">The Slate grid experienced a telemetry sync anomaly: {String(this.state.error?.message || 'Data stream interrupted')}</p> <button className="bg-red-600 text-black font-bold px-6 py-3 uppercase text-xs hover:bg-white transition-colors" onClick={() => this.setState({ hasError: false })}> Re-initialize Grid View </button> </div> );
        return this.props.children;
    }
}

function GridBoardInner({ players = {}, grid = [], tokens = [], encounter = {}, activeAction = null, pushUpdate, role, localId }) {
    const [paintBrush, setPaintBrush] = useState(null);
    const [brushElement, setBrushElement] = useState('');
    const [selectedToken, setSelectedToken] = useState(null);
    const [hoveredHex, setHoveredHex] = useState(null);
    const [draftPlayerId, setDraftPlayerId] = useState('');
    const [draftEnemyId, setDraftEnemyId] = useState('');
    const [aoeRotation, setAoeRotation] = useState(0);
    const [floatingTexts, setFloatingTexts] = useState([]);
    const logContainerRef = useRef(null);
    
    const isGM = role === 'gm';
    const safePlayers = players || {};
    const safeEnc = encounter || {};
    const activeGrid = getSafeGrid(grid);
    const activeTokens = safeArray(tokens);
    const activeEnemies = safeArray(safeEnc.enemies);
    const currentRound = safeInt(safeEnc.round);
    const poolDisplay = getPoolValue(safeEnc);
    const pendingExp = safeInt(safeEnc.pendingExp);

    const deployedPlayerTokens = activeTokens.filter(t => t && t.type === 'player');
    const isSectorClear = currentRound > 0 && activeEnemies.length === 0;
    const isSquadWipe = currentRound > 0 && deployedPlayerTokens.length > 0 && deployedPlayerTokens.every(t => isAgentDowned(safePlayers[t.refId]));

    const R = 36; const hexWidth = R * 2; const hexHeight = R * Math.sqrt(3); 
    const stepX = hexWidth * 0.75; const stepY = hexHeight; 
    const boardWidth = (COLS - 1) * stepX + hexWidth; const boardHeight = (ROWS - 1) * stepY + hexHeight + (stepY / 2);

    useEffect(() => {
        if (logContainerRef.current) logContainerRef.current.scrollTop = 0;
    }, [safeEnc.logFeed?.length]);

    const findActiveTokenIndex = (action, tokenList) => {
        if (!action) return -1;
        if (action.casterTokenId) return safeArray(tokenList).findIndex(t => t && String(t.id) === String(action.casterTokenId));
        if (action.isTokenId) return safeArray(tokenList).findIndex(t => t && String(t.id) === String(action.sourceId));
        return safeArray(tokenList).findIndex(t => t && t.type === (action.isEnemy ? 'enemy' : 'player') && String(t.refId) === String(action.sourceId));
    };

    const reachableCache = (() => {
        const cache = new Map();
        if (activeAction?.type !== 'move') return cache;
        const tIdx = findActiveTokenIndex(activeAction, activeTokens);
        if (tIdx === -1) return cache;
        const t = activeTokens[tIdx]; const rem = t.movementRemaining ?? t.speed ?? 3;
        if (currentRound === 0) {
            activeGrid.forEach((_, idx) => {
                const targetRow = Math.floor(idx / COLS);
                if (t.type === 'player' && targetRow >= 5) cache.set(idx, 1);
                if (t.type === 'enemy' && targetRow < 5) cache.set(idx, 1);
            });
            return cache;
        }
        return calculateReachableHexes(t.pos, rem, activeGrid, activeTokens, t.type === 'enemy', activeEnemies);
    })();

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!e || !e.target) return;
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
            if (activeAction && (activeAction.a === 'line3' || activeAction.a === 'cluster3' || activeAction.coreMobility === 'Push' || activeAction.coreMobility === 'Pull')) { 
                if (e.key.toLowerCase() === 'r') setAoeRotation(r => (r + 1) % 6); 
                if (e.key.toLowerCase() === 'q') setAoeRotation(r => (r - 1 + 6) % 6); 
            }
        };
        window.addEventListener('keydown', handleKeyDown); return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeAction]);

    const getHexCoords = (idx) => { const col = idx % COLS; const row = Math.floor(idx / COLS); return { x: col * stepX, y: row * stepY + (col % 2 === 1 ? stepY / 2 : 0) }; };

    const getHexDirFromCoords = (originIdx, targetIdx, rotOffset = 0) => {
        let baseDir = 0;
        if (originIdx !== null && originIdx !== undefined && originIdx !== targetIdx) {
            const tCoords = getHexCoords(targetIdx); const aCoords = getHexCoords(originIdx);
            let angle = Math.atan2(tCoords.y - aCoords.y, tCoords.x - aCoords.x) * (180 / Math.PI);
            if (isNaN(angle)) angle = 0; if (angle < 0) angle += 360;
            baseDir = ((Math.round((angle - 30) / 60) % 6) + 6) % 6;
        } else {
            const tok = activeTokens.find(t => t && t.pos === targetIdx);
            if (tok && tok.facing !== undefined) baseDir = (safeInt(tok.facing) + 4) % 6;
        }
        return ((baseDir + rotOffset) % 6 + 6) % 6;
    };

    const getFacingTowardsHex = (originIdx, targetIdx, currentFacing = 0) => {
        if (originIdx === null || originIdx === undefined || targetIdx === null || targetIdx === undefined || originIdx === targetIdx) return currentFacing;
        const oCoords = getHexCoords(originIdx); const tCoords = getHexCoords(targetIdx);
        const angle = Math.atan2(tCoords.y - oCoords.y, tCoords.x - oCoords.x) * (180 / Math.PI);
        if (isNaN(angle)) return currentFacing;
        return ((Math.round((angle + 90) / 60) % 6) + 6) % 6;
    };

    const evaluateCrush = (tokensList, currentGrid, playersObj, enemiesList, deadEnemyUids, logStr) => {
        let evLog = logStr; const pObj = { ...(playersObj || {}) }; let eList = safeArray(enemiesList);
        safeArray(tokensList).forEach(t => {
            if (!t || t.type === 'echo') return;
            const crushed = isCrushedHex(t.pos, currentGrid);
            if (t.type === 'enemy' && crushed) {
                const eIndex = eList.findIndex(e => e && String(e.uid) === String(t.refId));
                if (eIndex !== -1 && eList[eIndex].currentHp > 0) {
                    eList[eIndex].currentHp = 0;
                    deadEnemyUids.add(String(t.refId));
                    evLog += `\n>> HOSTILE CRUSHED! [Entombed in Severe Terrain]`;
                }
            } else if (t.type === 'player') {
                const p = pObj[t.refId];
                if (p && !isAgentDowned(p)) {
                    p.statuses = safeArray(p.statuses);
                    if (crushed) {
                        if (!p.statuses.some(st => String(st).startsWith('Crushed'))) {
                            p.statuses.push('Crushed [1/3]');
                            evLog += `\n>> AGENT TRAPPED: ${p.name || 'Agent'} is Entombed [1/3]. Evacuate immediately!`;
                        }
                    } else if (p.statuses.some(st => String(st).startsWith('Crushed'))) {
                        p.statuses = p.statuses.filter(st => !String(st).startsWith('Crushed ['));
                        evLog += `\n>> AGENT ESCAPED: ${p.name || 'Agent'} broke free from Entombment.`;
                    }
                }
            }
        });
        const activeEnemiesLeft = eList.filter(e => e && e.isActive && e.currentHp > 0 && !deadEnemyUids.has(String(e.uid))).length;
        if (activeEnemiesLeft === 0) {
            let newlyActivated = 0;
            eList = eList.map(e => {
                if (e && !e.isActive && e.spawnMode === 'clear' && e.currentHp > 0 && !deadEnemyUids.has(String(e.uid))) {
                    newlyActivated++;
                    return { ...e, isActive: true, usedBasicStrike: false };
                }
                return e;
            });
            if (newlyActivated > 0) evLog += `\n>> PHASE SHIFT: ${newlyActivated} delayed Hostile(s) entered the battlefield!`;
        }
        return { pObj, eList, logStr: evLog };
    };

    const endEncounterFromGrid = (distributeRewards = true) => {
        if (!isGM) return;
        const msg = distributeRewards
            ? `Conclude encounter, distribute +${pendingExp} EXP to all Agents, and reset the grid to Deployment Phase?`
            : "Abort encounter WITHOUT distributing banked EXP and reset the grid?";
        if (!window.confirm(msg)) return;
        const finalExp = distributeRewards ? pendingExp : 0;
        pushUpdate(s => {
            const pClone = deepClone(s.players || {});
            const expAward = distributeRewards ? safeInt(s.encounter?.pendingExp) : 0;
            Object.values(pClone).forEach(p => {
                if (!p) return;
                p.usedBasicAttack = false; p.usedParry = false; p.usedIntercept = false; p.usedEvade = false;
                p.statuses = []; p.resPool = 3;
                if (expAward > 0) {
                    const baseXp = Math.max(safeInt(p.xp), safeInt(p.exp));
                    p.xp = baseXp + expAward; p.exp = p.xp;
                }
                p.currentHp = getDerivedMaxHp(p);
            });
            return {
                ...s,
                tokens: [],
                grid: Array.from({ length: 150 }, () => ({ type: 'empty', terrain: null, terrainElement: null, steamTTL: 0 })),
                activeAction: null,
                players: pClone,
                encounter: { ...s.encounter, round: 0, enemies: [], initiativeQueue: [], activeTokenId: null, enemyPoolTotal: 10, pendingExp: 0, logFeed: [] }
            };
        });
        if (finalExp > 0) alert(`Encounter Secure. Distributed +${finalExp} EXP to all Agents.`);
    };

    const stabilizeSquadFromGrid = () => {
        if (!isGM) return;
        pushUpdate(s => {
            const pClone = deepClone(s.players || {});
            const nextQueue = [...safeArray(s.encounter?.initiativeQueue)];
            let revived = 0;
            Object.entries(pClone).forEach(([pid, p]) => {
                if (p && isAgentDowned(p)) {
                    p.currentHp = Math.max(1, Math.floor(getDerivedMaxHp(p) * 0.25));
                    p.statuses = safeArray(p.statuses).filter(st => getCoreState(st) !== 'Downed');
                    revived++;
                    const tok = safeArray(s.tokens).find(t => t && t.type === 'player' && String(t.refId) === String(pid));
                    if (tok && safeInt(s.encounter?.round) > 0 && !nextQueue.includes(tok.id)) nextQueue.unshift(tok.id);
                }
            });
            if (revived === 0) return s;
            const logEntry = { id: Date.now().toString() + Math.random().toString(), text: `>> GM STABILIZATION: ${revived} Downed Agent(s) revived at 25% HP!` };
            return { ...s, players: pClone, encounter: { ...(s.encounter || {}), initiativeQueue: nextQueue, activeTokenId: s.encounter?.activeTokenId || nextQueue[0] || null, logFeed: [...safeArray(s.encounter?.logFeed), logEntry].slice(-50) } };
        });
    };

    const advanceTurn = () => {
        pushUpdate(rawS => {
            const prevActiveId = rawS.encounter?.activeTokenId;
            const oldQueue = safeArray(rawS.encounter?.initiativeQueue);
            const oldIdx = oldQueue.indexOf(prevActiveId);

            const s = processEOT(rawS, prevActiveId);
            const enc = s.encounter || {};
            const pClone = deepClone(s.players || {});
            let newTokens = deepClone(safeArray(s.tokens));
            let currentEnemies = deepClone(safeArray(enc.enemies));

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

            // Roll over into the Next Round if the final unit finished its turn
            if (remainingAfterCurrent.length === 0) {
                const nextRound = safeInt(enc.round) + 1;
                let dissipatedSteam = 0;
                const updatedGrid = getSafeGrid(s.grid).map(cell => {
                    if (cell.terrain === 'steam') {
                        const nextTTL = (cell.steamTTL && safeInt(cell.steamTTL) > 0 ? safeInt(cell.steamTTL) : 2) - 1;
                        if (nextTTL <= 0) { dissipatedSteam++; return { ...cell, terrain: null, terrainElement: null, steamTTL: 0 }; }
                        return { ...cell, steamTTL: nextTTL };
                    }
                    return cell;
                });

                let spawnedCount = 0;
                currentEnemies = currentEnemies.map(e => {
                    if (!e) return e;
                    let nowActive = e.isActive;
                    if (!nowActive && e.spawnMode === 'round' && safeInt(e.spawnRound) <= nextRound) { nowActive = true; spawnedCount++; }
                    return { ...e, isActive: nowActive, usedBasicStrike: false };
                });

                Object.values(pClone).forEach(p => {
                    if (p) {
                        p.usedBasicAttack = false; p.usedParry = false; p.usedIntercept = false; p.usedEvade = false;
                        if (safeInt(p.resPool) > 10) p.resPool = 10;
                        syncDownedStatus(p);
                    }
                });

                let destroyedEchoes = 0;
                newTokens = newTokens.filter(t => {
                    if (!t) return false;
                    if (t.type === 'echo' && t.pos !== null && t.pos !== undefined && updatedGrid[t.pos]?.terrain === 'major') {
                        t.currentHp = Math.max(0, safeInt(t.currentHp) - 5);
                        if (t.currentHp <= 0) { destroyedEchoes++; return false; }
                    }
                    return true;
                });

                const playerTokens = newTokens.filter(t => t && t.type === 'player' && !isAgentDowned(pClone[t.refId]));
                const enemyTokens = newTokens.filter(t => {
                    if (!t || t.type !== 'enemy') return false;
                    const linked = currentEnemies.find(en => en && String(en.uid) === String(t.refId));
                    return linked && linked.isActive && safeInt(linked.currentHp) > 0;
                });

                for (let i = playerTokens.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [playerTokens[i], playerTokens[j]] = [playerTokens[j], playerTokens[i]]; }
                for (let i = enemyTokens.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [enemyTokens[i], enemyTokens[j]] = [enemyTokens[j], enemyTokens[i]]; }
                const nextQueue = [...playerTokens.map(t => t.id), ...enemyTokens.map(t => t.id)].filter(Boolean);

                const activeEnemyList = currentEnemies.filter(e => e && e.isActive && safeInt(e.currentHp) > 0);
                const totalTiers = activeEnemyList.reduce((sum, e) => sum + safeInt(e.tier), 0);
                const prevPool = getPoolValue(enc);
                let resGain = activeEnemyList.length > 0 ? Math.max(1, Math.floor(totalTiers / 2)) : 0;
                if (nextRound >= 4) resGain *= 2;
                const newPool = Math.min(100, prevPool + resGain);

                newTokens.forEach(t => {
                    if (!t) return;
                    let statuses = [];
                    if (t.type === 'player' && pClone[t.refId]) statuses = pClone[t.refId].statuses;
                    else if (t.type === 'enemy') { const e = currentEnemies.find(en => en && en.uid === t.refId); if (e) statuses = e.statuses; }
                    t.movementRemaining = computeSpeedFromStatuses(t.speed ?? 3, statuses);
                });

                let roundMsg = `=== ROUND ${nextRound} INITIALIZED === (+${resGain} Hostile Res)`;
                if (spawnedCount > 0) roundMsg += `\n>> REINFORCEMENTS: ${spawnedCount} Delayed Hostile(s) activated!`;
                if (dissipatedSteam > 0) roundMsg += `\n>> ATMOSPHERE CLEAR: ${dissipatedSteam} Steam cloud(s) dissipated.`;
                if (destroyedEchoes > 0) roundMsg += `\n>> CONSTRUCT COLLAPSE: ${destroyedEchoes} Tactical Echo(es) destroyed by Major Terrain.`;
                if (nextRound === 4) roundMsg += `\n>> ⚡ SYSTEM ALERT: RESONANCE SURGE ACTIVE! All Resonance generation is now DOUBLED (2x)!`;
                const nextLogs = [...safeArray(enc.logFeed), { id: Date.now().toString() + Math.random().toString(), text: roundMsg }].slice(-50);

                return { ...s, grid: updatedGrid, tokens: newTokens, players: pClone, activeAction: null, encounter: { ...enc, round: nextRound, enemies: currentEnemies, enemyPoolTotal: newPool, initiativeQueue: nextQueue, activeTokenId: nextQueue[0] || null, logFeed: nextLogs } };
            }

            // Standard Mid-Round Turn Advance
            const nextId = remainingAfterCurrent[0];
            const nTIdx = newTokens.findIndex(t => t && t.id === nextId);
            if (nTIdx !== -1) {
                const nextToken = newTokens[nTIdx];
                let statuses = [];
                if (nextToken.type === 'player' && pClone[nextToken.refId]) {
                    syncDownedStatus(pClone[nextToken.refId]);
                    statuses = safeArray(pClone[nextToken.refId].statuses);
                    pClone[nextToken.refId].usedBasicAttack = false;
                    pClone[nextToken.refId].usedParry = false;
                    pClone[nextToken.refId].usedIntercept = false;
                    pClone[nextToken.refId].usedEvade = false;
                } else if (nextToken.type === 'enemy') {
                    const eIdx = currentEnemies.findIndex(en => en && en.uid === nextToken.refId);
                    if (eIdx !== -1) {
                        statuses = safeArray(currentEnemies[eIdx].statuses);
                        currentEnemies[eIdx].usedBasicStrike = false;
                    }
                }
                newTokens[nTIdx].movementRemaining = computeSpeedFromStatuses(nextToken.speed ?? 3, statuses);
            }
            return { ...s, tokens: newTokens, players: pClone, activeAction: null, encounter: { ...enc, enemies: currentEnemies, initiativeQueue: filteredQueue, activeTokenId: nextId } };
        });
    };

    const getAoEHexes = (targetIdx, originPosIdx, aType, rotOffset = 0, gridData) => {
        if (targetIdx === null || targetIdx === undefined || targetIdx === -1) return [];
        const hexes = [targetIdx];
        if (!aType || aType === 0 || aType === '0') return hexes;
        if (aType === 1 || aType === '1') { for (let i = 0; i < 150; i++) if (getHexDistance(targetIdx, i) === 1) hexes.push(i); return hexes; }
        if (aType === 2 || aType === '2') { for (let i = 0; i < 150; i++) if (getHexDistance(targetIdx, i) <= 2 && i !== targetIdx) hexes.push(i); return hexes; }
        const tCube = getCubeCoords(targetIdx);
        const dirIdx = getHexDirFromCoords(originPosIdx, targetIdx, rotOffset);
        const d = HEX_DIRS[dirIdx] || HEX_DIRS[0];
        if (aType === 'line3') {
            for (let step = 1; step <= 2; step++) {
                const nIdx = getIndexFromCube(tCube.q + d.q * step, tCube.r + d.r * step);
                if (nIdx !== null) { hexes.push(nIdx); if (gridData && gridData[nIdx] && (gridData[nIdx].terrain === 'severe' || gridData[nIdx].terrain === 'steam')) break; }
            }
        } else if (aType === 'cluster3') {
            const d1 = HEX_DIRS[dirIdx] || HEX_DIRS[0]; const d2 = HEX_DIRS[(dirIdx + 1) % 6] || HEX_DIRS[1];
            const idx1 = getIndexFromCube(tCube.q + d1.q, tCube.r + d1.r); const idx2 = getIndexFromCube(tCube.q + d2.q, tCube.r + d2.r);
            if (idx1 !== null) hexes.push(idx1); if (idx2 !== null) hexes.push(idx2);
        }
        return hexes;
    };

    const authorizeActionExecution = () => {
        if (!activeAction) return true;
        if (activeAction.isHijacked && String(activeAction.hijackControllerId) === String(localId)) return true;
        if (isGM) return true;
        const tIdx = findActiveTokenIndex(activeAction, activeTokens);
        if (tIdx !== -1) {
            const actionOwnerToken = activeTokens[tIdx];
            if (actionOwnerToken.type === 'enemy') { alert("Access Denied: Only the GM can execute or cancel Hostile actions."); return false; }
            if (actionOwnerToken.type === 'player' && String(actionOwnerToken.refId) !== String(localId)) { alert("Access Denied: You cannot resolve or cancel an action primed by another Agent."); return false; }
        }
        return true;
    };

    const clearActiveAction = () => { if (typeof pushUpdate === 'function') pushUpdate(s => ({ ...s, activeAction: null })); };

    const rotateToken = (e, id, dir) => {
        e.stopPropagation();
        const tok = activeTokens.find(t => t && String(t.id) === String(id));
        if (!tok) return;
        if (!isGM) {
            if (tok.type !== 'player' || String(tok.refId) !== String(localId)) return alert("Access Denied: Cannot rotate another unit.");
            if (isAgentDowned(safePlayers[tok.refId])) return alert("System Locked: Downed Agents cannot adjust facing.");
            if (currentRound > 0 && safeEnc.activeTokenId !== String(id)) return alert("System Locked: Facing can only be adjusted during your active turn or Deployment.");
        }
        pushUpdate(s => {
            const newTokens = deepClone(safeArray(s.tokens));
            const idx = newTokens.findIndex(tk => tk && String(tk.id) === String(id));
            if (idx !== -1) newTokens[idx].facing = ((safeInt(newTokens[idx].facing) + dir) % 6 + 6) % 6;
            return { ...s, tokens: newTokens };
        });
    };

    const deleteToken = (e, id) => {
        e.stopPropagation();
        const tok = activeTokens.find(t => t && String(t.id) === String(id));
        const canDelete = isGM || (tok && tok.type === 'echo' && String(tok.refId) === String(localId));
        if (!canDelete) return alert("Access Denied.");
        pushUpdate(s => {
            const tList = safeArray(s.tokens).filter(tk => tk && String(tk.id) !== String(id));
            const q = safeArray(s.encounter?.initiativeQueue).filter(tid => tList.some(tk => tk && tk.id === tid));
            return { ...s, tokens: tList, encounter: { ...s.encounter, initiativeQueue: q } };
        });
        if (selectedToken === id) setSelectedToken(null);
    };

    const primeTokenMove = (t) => {
        if (!t) return;
        if (!isGM && t.type === 'enemy') return alert("Access Denied: Cannot move Hostile entities.");
        if (!isGM && t.type === 'player' && String(t.refId) !== String(localId)) return alert("Access Denied: Cannot reposition other Agents.");
        if (t.type === 'echo') return alert("Access Denied: Tactical Echoes are static constructs and cannot move.");
        if (!isGM && currentRound > 0 && safeEnc.activeTokenId !== String(t.id)) return alert("System Locked: You can only move on your active turn.");
        let srcName = 'Unknown'; let coreStates = [];
        if (t.type === 'enemy') {
            const e = activeEnemies.find(en => en && String(en.uid) === String(t.refId));
            if (e) { srcName = e.name; coreStates = safeArray(e.statuses).map(st => getCoreState(st)); }
        } else if (t.type === 'player') {
            const p = safePlayers[t.refId];
            if (isAgentDowned(p)) return alert("System Locked: Agent is DOWNED at 0 HP.");
            if (p) { srcName = p.name; coreStates = safeArray(p.statuses).map(st => getCoreState(st)); }
        }
        if (coreStates.includes('Stunned') || coreStates.includes('Immobilized')) return alert("System Locked: Entity is STUNNED or IMMOBILIZED.");
        const rem = t.movementRemaining ?? t.speed ?? 3;
        if (rem <= 0 && currentRound !== 0) return alert("Movement points expended for this turn.");
        pushUpdate(s => ({ ...s, activeAction: { type: 'move', source: String(srcName), sourceId: String(t.id), isEnemy: t.type === 'enemy', isTokenId: true } }));
    };

    const primeCard = (c, isImprovised = false, originalCost = 0, targetTokenOverride = null) => {
        const activeT = targetTokenOverride || activeTokens.find(t => t && t.id === selectedToken);
        if (!activeT) return;
        const p = safePlayers[activeT.refId] || {};
        if (!isGM && isAgentDowned(p)) return alert("System Locked: Downed Agents cannot activate skills.");
        const currentRes = p.resPool ?? 3;
        const requiredRes = isImprovised ? 1 : safeInt(c.cost);
        if (!isGM && currentRes < requiredRes) return alert(`System Locked: Insufficient Resonance. Required: ${requiredRes}.`);
        const activeCoreStates = safeArray(p.statuses).map(st => getCoreState(st));
        const isBlind = activeCoreStates.includes('Blind');
        const isStunned = activeCoreStates.includes('Stunned');
        const isShocked = activeCoreStates.includes('Shocked');
        if (!isGM && isStunned) return alert("System Locked: Agent is STUNNED.");
        if (!isGM && isShocked && requiredRes > 2) return alert("System Locked: SHOCKED state blocks abilities costing more than 2 Resonance.");

        const wpn = safeArmory.find(w => String(w.id) === String(p.weaponId || 'w01')) || safeArmory[0];
        let finalRange = c.rangeMode === 'self' ? '0' : c.rangeMode === 'custom' ? `0-${c.customRange || 1}` : (wpn.range || '1-3');
        let finalAoe = (c.isEcho && activeT.type !== 'echo') ? 0 : (c.a !== undefined ? c.a : 0);

        const mobilityRaw = c.mobilityName || c.mobility || '';
        const coreMobility = getCoreMobility(mobilityRaw);
        const isBlinkCast = activeT.type !== 'echo' && safeInt(c.m) > 0 && coreMobility === 'Blink';

        if (isBlinkCast) finalRange = String(c.m);
        if (isBlind) {
            finalRange = c.rangeMode === 'self' ? '0' : '1';
            finalAoe = 0;
            alert("Warning: BLIND state active. Targeting optics restricted to adjacent hexes and AoE is zeroed.");
        }

        pushUpdate(s => ({
            ...s,
            activeAction: {
                type: 'target',
                source: activeT.type === 'echo' ? `Echo of ${p.name || 'Player'}` : String(p.name || 'Player'),
                sourceId: String(activeT.refId),
                casterTokenId: activeT.type === 'echo' ? String(activeT.id) : null,
                isEnemy: false,
                isBasic: false,
                isImprovised: isImprovised || false,
                originalCost: safeInt(originalCost),
                cost: safeInt(requiredRes),
                name: String(c.name || 'Custom Action'),
                payload: String(c.payload || 'damage'),
                d: safeInt(c.d),
                a: finalAoe,
                u: safeInt(c.u),
                m: safeInt(c.m),
                coreMobility: String(coreMobility || ''),
                range: String(finalRange),
                effectName: String(c.effectName || ''),
                effectCore: String(c.effectCore || getCoreState(c.effectName) || ''),
                elementRaw: String(c.elementRaw || 'Kinetic'),
                elementCore: String(c.elementCore || getCoreElement(c.elementRaw || 'Kinetic')),
                terrain: String(c.terrain || ''),
                desc: String(c.desc || ''),
                cardId: c.id ? String(c.id) : null,
                isEcho: c.isEcho || false,
                isEchoSpellCast: activeT.type === 'echo',
                isBlinkCast: isBlinkCast,
                blinkRange: isBlinkCast ? safeInt(c.m) : 0
            }
        }));
    };

    const primeHostileAbility = (enemy, ab, isHijacked = false, hijackControllerId = null, isBasicStrike = false) => {
        if (!enemy) return;
        const eCoreStates = safeArray(enemy.statuses).map(st => getCoreState(st));
        const isBlind = eCoreStates.includes('Blind');
        const coreMobility = getCoreMobility(ab.mobility || '');
        const isBlinkCast = safeInt(ab.m) > 0 && coreMobility === 'Blink';
        let finalRange = isBlinkCast ? String(ab.m) : String(ab.range || '1-2');
        let finalAoe = ab.aoe || 0;
        if (isBlind) {
            finalRange = '1';
            finalAoe = 0;
            alert("Warning: BLIND state active on Hostile. Range restricted to 1 and AoE zeroed.");
        }
        pushUpdate(s => ({
            ...s,
            activeAction: {
                type: 'target',
                source: isHijacked ? `Hijacked ${enemy.name}` : String(enemy.name),
                sourceId: String(enemy.uid),
                isEnemy: true,
                isEnemyBasic: isBasicStrike,
                isHijacked: isHijacked,
                hijackControllerId: hijackControllerId,
                name: String(ab.name),
                payload: String(ab.payload || 'damage'),
                cost: isHijacked || isBasicStrike ? 0 : safeInt(ab.cost),
                d: safeInt(ab.value),
                a: finalAoe,
                range: finalRange,
                effectName: String(ab.effect || ''),
                effectCore: String(getCoreState(ab.effect) || ''),
                elementRaw: String(ab.element || enemy.affinity || 'Kinetic'),
                elementCore: String(getCoreElement(ab.element || enemy.affinity || 'Kinetic')),
                terrain: String(ab.terrain || ''),
                isBasic: false,
                isImprovised: false,
                originalCost: safeInt(ab.cost),
                m: safeInt(ab.m),
                coreMobility: String(coreMobility),
                u: 0,
                desc: '',
                isEcho: false,
                isBlinkCast: isBlinkCast,
                blinkRange: isBlinkCast ? safeInt(ab.m) : 0
            }
        }));
    };

    const executeMove = (index) => {
        const targetRow = Math.floor(index / COLS);
        pushUpdate(s => {
            const action = s.activeAction || activeAction;
            const newTokens = deepClone(safeArray(s.tokens));
            const tIdx = findActiveTokenIndex(action, newTokens);
            if (tIdx !== -1) {
                const t = newTokens[tIdx];
                if (safeInt(s.encounter?.round) === 0) {
                    if (t.type === 'player' && targetRow < 5) { alert("Agents must be deployed in the southern sector (Rows 6-10)."); return s; }
                    if (t.type === 'enemy' && targetRow >= 5) { alert("Hostiles must be deployed in the northern sector (Rows 1-5)."); return s; }
                    if (newTokens.some((other, oIdx) => oIdx !== tIdx && other && other.pos === index)) { alert("Destination hex is already occupied."); return s; }
                    t.pos = index;
                    return { ...s, tokens: newTokens, activeAction: null };
                }
                if (!reachableCache.has(index)) { alert("System Locked: Destination hex is out of range or blocked."); return s; }
                const moveCost = reachableCache.get(index);
                const prevPos = t.pos;
                t.movementRemaining = Math.max(0, (t.movementRemaining ?? t.speed ?? 3) - moveCost);
                t.pos = index;
                t.facing = getFacingTowardsHex(prevPos, index, t.facing);
                const gridState = getSafeGrid(s.grid);
                const targetCell = gridState[index] || {};
                if (targetCell.terrain === 'major') alert("⚠️ HAZARD WARNING: Token entered Major Terrain (5 EOT Dmg).");
                let finalPlayers = deepClone(s.players || {});
                let finalEnemies = deepClone(safeArray(s.encounter?.enemies));
                const entName = t.type === 'player' ? String(finalPlayers[t.refId]?.name || 'Agent') : String(finalEnemies.find(e => e && e.uid === t.refId)?.name || 'Hostile');
                let moveText = `>> MOVEMENT: ${entName} repositioned to Hex ${index}.`;

                if (targetCell.terrainElement === 'Cryo') {
                    if (t.type === 'player' && finalPlayers[t.refId]) {
                        const hadBurn = safeArray(finalPlayers[t.refId].statuses).some(st => getCoreState(st) === 'Burn');
                        if (hadBurn) { finalPlayers[t.refId].statuses = safeArray(finalPlayers[t.refId].statuses).filter(st => getCoreState(st) !== 'Burn'); moveText += `\n>> [Burn] extinguished by Cryo terrain!`; }
                    } else if (t.type === 'enemy') {
                        const eIdx = finalEnemies.findIndex(e => e && e.uid === t.refId);
                        if (eIdx !== -1 && safeArray(finalEnemies[eIdx].statuses).some(st => getCoreState(st) === 'Burn')) {
                            finalEnemies[eIdx].statuses = safeArray(finalEnemies[eIdx].statuses).filter(st => getCoreState(st) !== 'Burn');
                            moveText += `\n>> [Burn] extinguished by Cryo terrain!`;
                        }
                    }
                }

                const newLogFeed = [...safeArray(s.encounter?.logFeed), { id: Date.now().toString() + Math.random().toString(), text: moveText }].slice(-50);
                const deadSet = new Set();
                const res = evaluateCrush(newTokens, gridState, finalPlayers, finalEnemies, deadSet, "");
                if (res.logStr) { finalPlayers = res.pObj; finalEnemies = res.eList.filter(e => e && !deadSet.has(String(e.uid))); newLogFeed.push({ id: Date.now().toString() + Math.random().toString(), text: String(res.logStr).trim() }); }
                const remTokens = newTokens.filter(tk => !(tk && tk.type === 'enemy' && deadSet.has(String(tk.refId))));
                return { ...s, tokens: remTokens, players: finalPlayers, activeAction: null, encounter: { ...(s.encounter || {}), enemies: finalEnemies, logFeed: newLogFeed } };
            }
            return s;
        });
    };

    const resolveCombat = (targetHex) => {
        pushUpdate(s => {
            const action = s.activeAction || activeAction;
            if (!action) return s;
            let newGrid = deepClone(getSafeGrid(s.grid));
            let newTokens = deepClone(safeArray(s.tokens));
            const fctQueue = [];
            const attIdx = findActiveTokenIndex(action, newTokens);
            const preBlinkOriginIdx = attIdx !== -1 ? newTokens[attIdx].pos : null;
            let originPosIdx = preBlinkOriginIdx;
            
            let log = ``;
            let newPlayers = deepClone(s.players || {});
            let newEnemies = deepClone(safeArray(s.encounter?.enemies));
            let newEnemyPoolTotal = getPoolValue(s.encounter);
            const isSurge = safeInt(s.encounter?.round) >= 4;
            const sMult = isSurge ? 2 : 1;

            if (action.isBlinkCast) {
                const maxBlink = safeInt(action.blinkRange || action.m || 1);
                if (originPosIdx !== null && getHexDistance(originPosIdx, targetHex) > maxBlink) { alert("Target hex is out of Blink range."); return s; }
                if (newGrid[targetHex]?.terrain === 'severe') { alert("Cannot blink into Severe Terrain."); return s; }
                const tokenOccupied = newTokens.find(t => t && t.pos === targetHex && t.id !== newTokens[attIdx]?.id);
                if (tokenOccupied && (!action.isEcho || action.isEchoSpellCast)) { alert("Target hex is occupied. Cannot blink here."); return s; }
                if (attIdx !== -1) {
                    newTokens[attIdx].facing = getFacingTowardsHex(originPosIdx, targetHex, newTokens[attIdx].facing);
                    newTokens[attIdx].pos = targetHex;
                    originPosIdx = targetHex;
                    log += `>> BLINK CAST: Relocated to Hex ${targetHex} before resolving payload.\n`;
                }
            } else {
                if (originPosIdx !== null && !checkLineOfSight(originPosIdx, targetHex, newGrid)) {
                    alert("Target hex is obstructed by Line of Sight.");
                    return s;
                }
                if (attIdx !== -1 && originPosIdx !== null && targetHex !== originPosIdx && newTokens[attIdx].type !== 'echo') {
                    newTokens[attIdx].facing = getFacingTowardsHex(originPosIdx, targetHex, newTokens[attIdx].facing);
                }
            }

            const payloadType = action.payload || 'damage';
            const rawDmg = safeInt(action.d);
            const dispCore = action.elementCore || action.element || 'Kinetic';
            const showType = (action.elementRaw && String(action.elementRaw).toLowerCase() !== String(dispCore).toLowerCase()) ? `${action.elementRaw} [Core: ${dispCore}]` : dispCore;
            let hitCount = 0;
            let actualTargetHex = targetHex;
            log += `--- COMBAT LOG: ${action.name || 'Action'} [${showType}] ---\n`;

            if (action.isImprovised) {
                const roll = Math.floor(Math.random() * 6) + 1;
                log += `>> IMPROVISED ROLL: [${roll}]\n`;
                if (roll >= 5) log += `>> CASCADE: Reality bent to Agent's will.\n`;
                else if (roll >= 3) {
                    const fbDmg = safeInt(action.originalCost);
                    log += `>> SURGE: Action succeeds, but Agent suffers ${fbDmg} feedback damage.\n`;
                    if (!action.isEnemy && action.sourceId && newPlayers[action.sourceId]) {
                        const casterP = newPlayers[action.sourceId];
                        casterP.currentHp = Math.max(0, (casterP.currentHp ?? getDerivedMaxHp(casterP)) - fbDmg);
                        if (syncDownedStatus(casterP)) {
                            if (attIdx !== -1) newTokens[attIdx].movementRemaining = 0;
                            log += `>> FEEDBACK OVERLOAD: ${casterP.name || 'Agent'} knocked DOWNED [0 HP]!\n`;
                        }
                        fctQueue.push({ pos: originPosIdx, text: `-${fbDmg}`, color: '#ef4444', id: Math.random() });
                    }
                } else {
                    log += `>> BACKLASH: Catastrophic failure! Trajectory inverted!\n`;
                    if (attIdx !== -1) actualTargetHex = originPosIdx;
                }
            }
            
            // Tactical Echo Manifestation (Max 2 per Agent)
            if (action.isEcho && !action.isEchoSpellCast && !action.isBlinkCast) {
                if (newTokens.some(t => t && t.pos === actualTargetHex)) { alert("Target hex occupied. Manifestation failed."); return s; }
                const ownedEchoes = newTokens.filter(t => t && t.type === 'echo' && String(t.refId) === String(action.sourceId));
                if (ownedEchoes.length >= 2) {
                    const oldestId = ownedEchoes[0].id;
                    newTokens = newTokens.filter(t => t && t.id !== oldestId);
                    log += `>> ECHO CAP (2): Oldest Echo construct deconstructed.\n`;
                }
                if (action.sourceId && !action.isHijacked && newPlayers[action.sourceId]) {
                    const p = newPlayers[action.sourceId];
                    const costDeduction = action.isImprovised ? 1 : safeInt(action.cost);
                    p.resPool = Math.max(0, (p.resPool ?? 3) - costDeduction);
                    log += `>> [-${costDeduction} Res] Echo Manifested.\n`;
                }
                newTokens.push({
                    id: `echo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    type: 'echo',
                    pos: actualTargetHex,
                    facing: originPosIdx !== null && newTokens[attIdx] ? newTokens[attIdx].facing : 0,
                    speed: 0,
                    movementRemaining: 0,
                    refId: action.sourceId,
                    currentHp: 10,
                    maxHp: 10,
                    statuses: [],
                    spell: { ...action, isEcho: false, isEchoSpellCast: true }
                });
                log += `>> ECHO MANIFESTED: Deployable anchored at Hex ${actualTargetHex}.\n`;
                const nextQueue = safeArray(s.encounter?.initiativeQueue).filter(tid => {
                    const tk = newTokens.find(t => t && t.id === tid);
                    return tk && (tk.type !== 'player' || !isAgentDowned(newPlayers[tk.refId]));
                });
                const logEntry = { id: Date.now().toString() + Math.random().toString(), text: log.trim() };
                return { ...s, players: newPlayers, tokens: newTokens, encounter: { ...(s.encounter || {}), initiativeQueue: nextQueue, logFeed: [...safeArray(s.encounter?.logFeed), logEntry].slice(-50) }, activeAction: null };
            }

            log += `Payload Value: ${rawDmg}\n`;
            const effectiveAoe = (action.isEcho && !action.isEchoSpellCast) ? 0 : action.a;
            const aoeOrigin = action.isBlinkCast ? preBlinkOriginIdx : originPosIdx;
            const aoeHexes = getAoEHexes(actualTargetHex, aoeOrigin, effectiveAoe, aoeRotation, newGrid);
            const isExecute = getCoreState(action.effectName) === 'Execute';
            const deadEnemyUids = new Set();
            const deadEchoIds = new Set();
            const consumeStates = ['Invulnerable', 'Shielded', 'Vulnerable', 'Evasive'];
            let hijackedEnemyId = null;
            let triggeredExploit = false;
            let triggeredTagTeam = false;
            let triggeredAssist = false;
            const revivedPlayerTokenIds = [];

            newTokens.forEach(t => {
                if (!t || !aoeHexes.includes(t.pos)) return;
                if (action.isBlinkCast && attIdx !== -1 && t.id === newTokens[attIdx]?.id && payloadType === 'damage' && effectiveAoe !== 0 && effectiveAoe !== '0') return;

                hitCount++;
                const targetCoords = getHexCoords(t.pos);
                let isFlanking = false;
                let targetStatuses = [];
                if (t.type === 'enemy') { const en = newEnemies.find(e => e && String(e.uid) === String(t.refId)); if (en) targetStatuses = safeArray(en.statuses); }
                else if (t.type === 'player' && newPlayers[t.refId]) targetStatuses = safeArray(newPlayers[t.refId].statuses);
                const targetCoreStates = targetStatuses.map(st => getCoreState(st));

                if ((!effectiveAoe || effectiveAoe === '0' || effectiveAoe === 0) && originPosIdx !== null && originPosIdx !== t.pos) { 
                    const aCoords = getHexCoords(originPosIdx); 
                    const dx = aCoords.x - targetCoords.x; const dy = aCoords.y - targetCoords.y; 
                    let angle = Math.atan2(dy, dx) * (180 / Math.PI); if (isNaN(angle)) angle = 0; if (angle < 0) angle += 360; 
                    const facingAngle = (((t.facing || 0) * 60) - 90 + 360) % 360; 
                    let diff = Math.abs(angle - facingAngle); if (isNaN(diff)) diff = 0; if (diff > 180) diff = 360 - diff; 
                    if (diff > 89) isFlanking = true; 
                }
                if (originPosIdx !== null && originPosIdx !== t.pos && getHexDistance(originPosIdx, t.pos) === 1 && targetCoreStates.includes('Knockdown')) {
                    isFlanking = true;
                }
                
                const baseCellElem = newGrid[t.pos]?.terrainElement;
                const isOnSteamReact = baseCellElem === 'Cryo' && dispCore === 'Thermal';
                const isOnCombustReact = baseCellElem === 'Toxic' && dispCore === 'Thermal';
                const isOnConductReact = (baseCellElem === 'Cryo' || baseCellElem === 'Steam') && dispCore === 'Electro';
                const isOnAnnihilateReact = (baseCellElem === 'Void' && dispCore === 'Radiant') || (baseCellElem === 'Radiant' && dispCore === 'Void');
                
                if (t.type === 'echo') {
                    let incomingDmg = rawDmg;
                    if (payloadType === 'damage') {
                        if (isFlanking) incomingDmg = Math.ceil(incomingDmg * 1.5);
                        if (isOnSteamReact || isOnCombustReact || isOnConductReact || isOnAnnihilateReact) incomingDmg += 5;
                        if (isExecute) incomingDmg = t.currentHp;
                        const finalDmg = Math.max(0, incomingDmg);
                        t.currentHp = Math.max(0, t.currentHp - finalDmg);
                        log += `Echo Construct: Took ${finalDmg} HP dmg. HP is now ${t.currentHp}.\n`;
                        fctQueue.push({ pos: t.pos, text: `-${finalDmg}`, color: '#a855f7', id: Math.random() });
                        if (t.currentHp <= 0) { log += `>> ECHO DESTROYED! Construct collapsed.\n`; deadEchoIds.add(t.id); }
                    } else if (payloadType === 'heal') {
                        t.currentHp = Math.min(10, t.currentHp + rawDmg);
                        log += `Echo Construct: Repaired ${rawDmg} HP.\n`;
                        fctQueue.push({ pos: t.pos, text: `+${rawDmg}`, color: '#22c55e', id: Math.random() });
                    }
                } else if (t.type === 'enemy') {
                    const eIndex = newEnemies.findIndex(e => e && String(e.uid) === String(t.refId));
                    if (eIndex !== -1 && newEnemies[eIndex].isActive) {
                        const enemy = newEnemies[eIndex];
                        let newHp = safeInt(enemy.currentHp);
                        let staggered = Boolean(enemy.staggered);
                        let barriers = [...safeArray(enemy.currentBarriers)];
                        let updatedStatuses = [...safeArray(enemy.statuses)];
                        const coreStates = updatedStatuses.map(st => getCoreState(st));
                        let incomingDmg = rawDmg;
                        const rpsMult = getAffinityMultiplier(dispCore, enemy.affinity);

                        if (payloadType === 'heal') {
                            let incomingHeal = Math.ceil(rawDmg * rpsMult);
                            if (coreStates.includes('Poisoned') && incomingHeal > 0) { incomingHeal = Math.max(1, Math.floor(incomingHeal * 0.5)); log += `>> [Poisoned] halved healing received.\n`; }
                            newHp = Math.min(safeInt(enemy.maxHp || newHp + incomingHeal), newHp + incomingHeal);
                            const { nextList, cleansed } = cleanseOneDoT(updatedStatuses);
                            updatedStatuses = nextList;
                            log += `Hostile [${enemy.name}]: Restored ${incomingHeal} HP. HP is now ${newHp}.\n`;
                            if (cleansed) log += `>> CLEANSED: [${cleansed}] purged from ${enemy.name}.\n`;
                            fctQueue.push({ pos: t.pos, text: `+${incomingHeal}`, color: '#22c55e', id: Math.random() });
                        } else if (payloadType === 'battery') {
                            const transfer = rawDmg * (action.isEnemy ? 1 : sMult);
                            newEnemyPoolTotal = Math.min(100, newEnemyPoolTotal + transfer);
                            log += `Hostile [${enemy.name}]: Transferred +${transfer} Resonance to Global Hostile Pool.\n`;
                            fctQueue.push({ pos: t.pos, text: `+${transfer} RES`, color: '#ff6600', id: Math.random() });
                        } else {
                            if (rpsMult === 1.5) { incomingDmg = Math.ceil(incomingDmg * 1.5); log += `>> AFFINITY ADVANTAGE: 1.5x Dmg\n`; }
                            if (rpsMult === 0.5) { incomingDmg = Math.ceil(incomingDmg * 0.5); log += `>> AFFINITY DISADVANTAGE: 0.5x Dmg\n`; }
                            if (isFlanking) { incomingDmg = Math.ceil(incomingDmg * 1.5); log += `>> FLANKING BONUS: 1.5x Dmg\n`; }
                            if (enemy.staggered) { incomingDmg = Math.ceil(incomingDmg * 1.5); log += `>> STAGGERED TARGET: 1.5x Dmg\n`; }
                            if (!action.isEnemy && (rpsMult === 1.5 || coreStates.includes('Vulnerable') || enemy.staggered)) triggeredExploit = true;
                            if (!action.isEnemy && isFlanking) triggeredTagTeam = true;
                            if (isOnSteamReact) { incomingDmg += 5; log += `>> STEAM BLAST: (+5 Dmg)\n`; }
                            if (isOnCombustReact) { incomingDmg += 5; log += `>> COMBUSTION: (+5 Dmg)\n`; }
                            if (isOnConductReact) { incomingDmg += 5; log += `>> CONDUCTION: (+5 Dmg)\n`; }
                            if (isOnAnnihilateReact) { incomingDmg += 5; log += `>> ANNIHILATION: (+5 Dmg)\n`; }
                            if (coreStates.includes('Vulnerable')) incomingDmg = Math.ceil(incomingDmg * 1.5);
                            if (coreStates.includes('Shielded')) { incomingDmg = Math.max(0, incomingDmg - 5); log += `>> [Shielded] mitigated 5 damage.\n`; }
                            if (coreStates.includes('Evasive') && !isExecute && !isFlanking && (!effectiveAoe || effectiveAoe === 0 || effectiveAoe === '0')) { incomingDmg = Math.max(0, incomingDmg - 4); log += `>> [Evasive] mitigated 4 damage.\n`; }
                            if (coreStates.includes('Invulnerable')) { incomingDmg = 0; log += `>> [Invulnerable] negated the attack.\n`; }

                            if (isExecute) {
                                barriers = barriers.map(() => 0);
                                newHp = 0;
                                staggered = true;
                                log += `>> HOSTILE EXECUTED! [Instant Erasure]\n`;
                                fctQueue.push({ pos: t.pos, text: 'FATAL', color: '#ef4444', id: Math.random() });
                            } else {
                                // Segmented Phase Barriers: Hit ONLY the first active barrier segment; gate overflow
                                const activeGateIdx = barriers.findIndex(b => safeInt(b) > 0);
                                if (activeGateIdx !== -1) {
                                    const gatePrev = safeInt(barriers[activeGateIdx]);
                                    const absorbed = Math.min(gatePrev, incomingDmg);
                                    const gatedOverflow = Math.max(0, incomingDmg - gatePrev);
                                    barriers[activeGateIdx] = gatePrev - absorbed;
                                    if (barriers[activeGateIdx] <= 0) {
                                        const allBroken = barriers.every(b => safeInt(b) <= 0);
                                        log += `Hostile [${enemy.name}]: Phase Gate #${activeGateIdx + 1} SHATTERED! (${absorbed} absorbed${gatedOverflow > 0 ? `, ${gatedOverflow} overflow gated` : ''}).\n`;
                                        if (allBroken) {
                                            staggered = true;
                                            log += `>> TARGET STAGGERED! All Phase Gates broken (+50% Dmg vulnerability)!\n`;
                                            fctQueue.push({ pos: t.pos, text: 'STAGGERED!', color: '#38bdf8', id: Math.random() });
                                        } else {
                                            fctQueue.push({ pos: t.pos, text: 'GATE BROKEN', color: '#38bdf8', id: Math.random() });
                                        }
                                    } else {
                                        log += `Hostile [${enemy.name}]: Phase Gate #${activeGateIdx + 1} absorbed ${absorbed} dmg (${barriers[activeGateIdx]} remaining).\n`;
                                        fctQueue.push({ pos: t.pos, text: `-${absorbed} BAR`, color: '#38bdf8', id: Math.random() });
                                    }
                                } else {
                                    newHp = Math.max(0, newHp - incomingDmg);
                                    log += `Hostile [${enemy.name}]: Took ${incomingDmg} HP dmg. HP is now ${newHp}.\n`;
                                    fctQueue.push({ pos: t.pos, text: `-${incomingDmg}`, color: '#ef4444', id: Math.random() });
                                }
                            }
                        }

                        if (payloadType === 'damage') {
                            updatedStatuses = updatedStatuses.filter(st => !consumeStates.includes(getCoreState(st)));
                        }
                        if (dispCore === 'Cryo' && updatedStatuses.some(st => getCoreState(st) === 'Burn')) {
                            updatedStatuses = updatedStatuses.filter(st => getCoreState(st) !== 'Burn');
                            log += `>> [Burn] extinguished by Cryo!\n`;
                        }
                        if (action.effectName && (!isExecute || payloadType !== 'damage')) {
                            const newlyAppliedCore = action.effectCore || getCoreState(action.effectName);
                            updatedStatuses = applyFormattedStatus(updatedStatuses, action.effectName);
                            log += `>> State [${newlyAppliedCore}] applied to ${enemy.name}!\n`;
                            if (newlyAppliedCore === 'Haste') t.movementRemaining = (t.movementRemaining || 0) + 2;
                            else if (newlyAppliedCore === 'Slowed') t.movementRemaining = Math.max(0, (t.movementRemaining || 0) - 2);
                            else if (newlyAppliedCore === 'Immobilized' || newlyAppliedCore === 'Stunned') t.movementRemaining = 0;
                            else if (newlyAppliedCore === 'Knockdown') t.movementRemaining = Math.floor((t.movementRemaining || 0) / 2);
                            else if (newlyAppliedCore === 'Hijacked' && newHp > 0 && !coreStates.includes('Invulnerable')) hijackedEnemyId = String(enemy.uid);
                        }
                        if (newHp <= 0) {
                            log += `>> TARGET DESTROYED! Entity purged from grid.\n`;
                            deadEnemyUids.add(String(enemy.uid));
                        } else {
                            newEnemies[eIndex] = { ...enemy, currentBarriers: safeArray(barriers), currentHp: newHp, staggered, statuses: safeArray(updatedStatuses) };
                        }
                    }
                } else if (t.type === 'player') {
                    const p = newPlayers[t.refId];
                    if (p) {
                        const fDP = safeInt(p.dpFront); const sDP = safeInt(p.dpSupport); const bDP = safeInt(p.dpBack);
                        const wpn = safeArmory.find(w => String(w.id) === String(p.weaponId || 'w01')) || safeArmory[0];
                        const isSynergy = fDP >= (wpn.reqF || 0) && sDP >= (wpn.reqS || 0) && bDP >= (wpn.reqB || 0);
                        const wpnBonusF = isSynergy ? (wpn.bonusFront || 0) : 0;
                        const wpnBonusS = isSynergy ? (wpn.bonusSupp || 0) : 0;
                        const wpnBonusB = isSynergy ? (wpn.bonusBack || 0) : 0;
                        const wasDowned = isAgentDowned(p);
                        const coreStates = safeArray(p.statuses).map(st => getCoreState(st));
                        const isDefIncapacitated = coreStates.includes('Stunned') || wasDowned;
                        const forcedEvasion = coreStates.includes('Evasive');
                        let incomingDmg = rawDmg;
                        const rpsMult = getAffinityMultiplier(dispCore, p.affinity || 'Kinetic');
                        const derivedMaxHp = getDerivedMaxHp(p);

                        if (payloadType === 'heal') {
                            let incomingHeal = Math.ceil(rawDmg * rpsMult);
                            if (rpsMult === 1.5) log += `>> AFFINITY ADVANTAGE: 1.5x Healing\n`;
                            if (rpsMult === 0.5) log += `>> AFFINITY DISADVANTAGE: 0.5x Healing\n`;
                            if (coreStates.includes('Poisoned') && incomingHeal > 0) { incomingHeal = Math.max(1, Math.floor(incomingHeal * 0.5)); log += `>> [Poisoned] halved healing received.\n`; }
                            p.currentHp = Math.min(derivedMaxHp, safeInt(p.currentHp ?? derivedMaxHp) + incomingHeal);
                            syncDownedStatus(p);
                            const { nextList, cleansed } = cleanseOneDoT(p.statuses);
                            p.statuses = nextList;
                            log += `Agent [${p.name || 'P1'}]: Restored ${incomingHeal} HP. HP is now ${p.currentHp}.\n`;
                            if (wasDowned && p.currentHp > 0) {
                                revivedPlayerTokenIds.push(t.id);
                                log += `>> AGENT REVIVED: ${p.name || 'Agent'} recovered from [Downed]!\n`;
                                fctQueue.push({ pos: t.pos, text: `REVIVED +${incomingHeal}`, color: '#22c55e', id: Math.random() });
                            } else {
                                fctQueue.push({ pos: t.pos, text: `+${incomingHeal}`, color: '#22c55e', id: Math.random() });
                            }
                            if (cleansed) log += `>> CLEANSED: [${cleansed}] purged from ${p.name || 'Agent'}.\n`;
                            if (!action.isEnemy && action.sourceId && String(t.refId) !== String(action.sourceId)) triggeredAssist = true;
                        } else if (payloadType === 'battery') {
                            const transfer = rawDmg * sMult;
                            p.resPool = Math.min(10, (p.resPool ?? 3) + transfer);
                            log += `Agent [${p.name || 'P1'}]: Energized for +${transfer} Resonance.\n`;
                            if (!action.isEnemy && action.sourceId && String(t.refId) !== String(action.sourceId)) triggeredAssist = true;
                            fctQueue.push({ pos: t.pos, text: `+${transfer} RES`, color: '#d1d5db', id: Math.random() });
                        } else {
                            if (wasDowned) {
                                log += `Agent [${p.name || 'P1'}]: Already [Downed] at 0 HP.\n`;
                            } else {
                                if (rpsMult === 1.5) { incomingDmg = Math.ceil(incomingDmg * 1.5); log += `>> AFFINITY ADVANTAGE: 1.5x Dmg\n`; }
                                if (rpsMult === 0.5) { incomingDmg = Math.ceil(incomingDmg * 0.5); log += `>> AFFINITY DISADVANTAGE: 0.5x Dmg\n`; }
                                if (isFlanking) { incomingDmg = Math.ceil(incomingDmg * 1.5); log += `>> FLANKING BONUS: 1.5x Dmg\n`; }
                                if (isOnSteamReact) { incomingDmg += 5; log += `>> STEAM BLAST: (+5 Dmg)\n`; }
                                if (isOnCombustReact) { incomingDmg += 5; log += `>> COMBUSTION: (+5 Dmg)\n`; }
                                if (isOnConductReact) { incomingDmg += 5; log += `>> CONDUCTION: (+5 Dmg)\n`; }
                                if (isOnAnnihilateReact) { incomingDmg += 5; log += `>> ANNIHILATION: (+5 Dmg)\n`; }
                                if (coreStates.includes('Vulnerable')) incomingDmg = Math.ceil(incomingDmg * 1.5);
                                if (coreStates.includes('Shielded')) { incomingDmg = Math.max(0, incomingDmg - 5); log += `>> [Shielded] mitigated 5 damage.\n`; }
                                if (coreStates.includes('Invulnerable')) { incomingDmg = 0; log += `>> [Invulnerable] negated the attack.\n`; }

                                if (isExecute) {
                                    p.currentHp = 0;
                                    syncDownedStatus(p);
                                    t.movementRemaining = 0;
                                    log += `>> AGENT EXECUTED! ${p.name || 'Agent'} knocked [Downed]!\n`;
                                    fctQueue.push({ pos: t.pos, text: 'DOWNED', color: '#ef4444', id: Math.random() });
                                } else {
                                    let mitigation = 0; let mitName = "None";
                                    const isAoEHit = effectiveAoe !== undefined && effectiveAoe !== 0 && effectiveAoe !== '0';
                                    const trueFlank = isFlanking || isAoEHit;

                                    if (isDefIncapacitated) {
                                        mitigation = 0; mitName = "Incapacitated [DEF 0]";
                                    } else if (forcedEvasion && !isFlanking && !isAoEHit) {
                                        mitigation = bDP + 3 + wpnBonusB; mitName = "Evasive [State]";
                                    } else if (trueFlank) {
                                        if (p.usedEvade) { mitigation = 0; mitName = "Evade [EXHAUSTED]"; }
                                        else { mitigation = bDP + 3 + wpnBonusB; mitName = "Backline Evasion"; p.usedEvade = true; }
                                    } else {
                                        if (p.usedParry) { mitigation = 0; mitName = "Parry [EXHAUSTED]"; }
                                        else { mitigation = fDP + (wpn.baseDmg || 0) + wpnBonusF; mitName = "Front Parry"; p.usedParry = true; }
                                    }

                                    let remDmg = Math.max(0, incomingDmg - mitigation);

                                    if (remDmg > 0) {
                                        const adjAllies = newTokens.filter(other => {
                                            if (!other || other.type !== 'player' || other.id === t.id) return false;
                                            if (getHexDistance(other.pos, t.pos) !== 1) return false;
                                            const allyP = newPlayers[other.refId];
                                            if (!allyP || allyP.usedIntercept || isAgentDowned(allyP)) return false;
                                            return !safeArray(allyP.statuses).some(st => getCoreState(st) === 'Stunned');
                                        });

                                        let bestAllyTok = null;
                                        let bestIntVal = -1;
                                        adjAllies.forEach(cand => {
                                            const ap = newPlayers[cand.refId];
                                            const aF = safeInt(ap.dpFront); const aS = safeInt(ap.dpSupport); const aB = safeInt(ap.dpBack);
                                            const aWpn = safeArmory.find(w => String(w.id) === String(ap.weaponId || 'w01')) || safeArmory[0];
                                            const aSyn = aF >= (aWpn.reqF || 0) && aS >= (aWpn.reqS || 0) && aB >= (aWpn.reqB || 0);
                                            const val = aS + 3 + (aSyn ? (aWpn.bonusSupp || 0) : 0);
                                            if (val > bestIntVal) { bestIntVal = val; bestAllyTok = cand; }
                                        });

                                        if (bestAllyTok && bestIntVal > 0) {
                                            const allyP = newPlayers[bestAllyTok.refId];
                                            const blocked = Math.min(remDmg, bestIntVal);
                                            remDmg -= blocked;
                                            allyP.usedIntercept = true;
                                            allyP.resPool = (allyP.resPool ?? 3) + (2 * sMult);
                                            log += `>> SUPPORT INTERCEPT: ${allyP.name || 'Ally'} intercepted ${blocked} dmg (+${2 * sMult} Assist Res)!\n`;
                                        } else if (!isDefIncapacitated && !p.usedIntercept && mitigation === 0) {
                                            const selfInt = sDP + 3 + wpnBonusS;
                                            const blocked = Math.min(remDmg, selfInt);
                                            remDmg -= blocked;
                                            p.usedIntercept = true;
                                            mitigation += blocked;
                                            mitName = "Support Intercept";
                                        }
                                    }

                                    p.currentHp = Math.max(0, safeInt(p.currentHp ?? derivedMaxHp) - remDmg);
                                    const newlyDowned = syncDownedStatus(p);
                                    log += `Agent [${p.name || 'P1'}]: ${mitName} blocked ${mitigation} dmg. Took ${remDmg} HP dmg. HP is now ${p.currentHp}.\n`;
                                    if (newlyDowned) {
                                        t.movementRemaining = 0;
                                        log += `>> AGENT DOWNED: ${p.name || 'Agent'} incapacitated at 0 HP!\n`;
                                        fctQueue.push({ pos: t.pos, text: 'DOWNED', color: '#ef4444', id: Math.random() });
                                    } else {
                                        fctQueue.push({ pos: t.pos, text: `-${remDmg}`, color: '#ef4444', id: Math.random() });
                                    }
                                }
                            }
                        }

                        if (!action.isEnemy && action.sourceId && String(t.refId) !== String(action.sourceId) && action.effectName) {
                            const core = action.effectCore || getCoreState(action.effectName);
                            if (BENEFICIAL_STATES.includes(core)) triggeredAssist = true;
                        }
                        if (payloadType === 'damage') {
                            p.statuses = safeArray(p.statuses).filter(st => !consumeStates.includes(getCoreState(st)));
                        }
                        if (dispCore === 'Cryo' && safeArray(p.statuses).some(st => getCoreState(st) === 'Burn')) {
                            p.statuses = safeArray(p.statuses).filter(st => getCoreState(st) !== 'Burn');
                            log += `>> [Burn] extinguished by Cryo!\n`;
                        }
                        if (action.effectName && !isAgentDowned(p) && (!isExecute || payloadType !== 'damage')) {
                            const newlyAppliedCore = action.effectCore || getCoreState(action.effectName);
                            p.statuses = applyFormattedStatus(p.statuses, action.effectName);
                            log += `>> State [${newlyAppliedCore}] applied to ${p.name}!\n`;
                            if (newlyAppliedCore === 'Haste') t.movementRemaining = (t.movementRemaining || 0) + 2;
                            else if (newlyAppliedCore === 'Slowed') t.movementRemaining = Math.max(0, (t.movementRemaining || 0) - 2);
                            else if (newlyAppliedCore === 'Immobilized' || newlyAppliedCore === 'Stunned') t.movementRemaining = 0;
                            else if (newlyAppliedCore === 'Knockdown') t.movementRemaining = Math.floor((t.movementRemaining || 0) / 2);
                        }
                    }
                }

                // Forced Movement (Push / Pull) with Immobilized check & Unit Collision
                if (safeInt(action.m) > 0 && (action.coreMobility === 'Push' || action.coreMobility === 'Pull')) {
                    if (attIdx !== -1 && t.id === newTokens[attIdx]?.id) return;
                    if (targetCoreStates.includes('Immobilized')) {
                        log += `>> [Immobilized] anchored entity against ${action.coreMobility}!\n`;
                    } else {
                        const baseDir = getHexDirFromCoords(preBlinkOriginIdx, t.pos, aoeRotation);
                        const moveDirIdx = action.coreMobility === 'Pull' ? (baseDir + 3) % 6 : baseDir;
                        const pushVector = HEX_DIRS[moveDirIdx];

                        let pushPos = t.pos; let collisionDmg = 0; let collidedToken = null;
                        const mobDist = safeInt(action.m);
                        for (let step = 0; step < mobDist; step++) {
                            const cCube = getCubeCoords(pushPos);
                            const nextIdx = getIndexFromCube(cCube.q + pushVector.q, cCube.r + pushVector.r);
                            if (nextIdx === null || (newGrid[nextIdx] && newGrid[nextIdx].terrain === 'severe')) { collisionDmg = (mobDist - step); break; }
                            const blocker = newTokens.find(other => {
                                if (!other || other.id === t.id || other.pos !== nextIdx) return false;
                                if (other.type === 'enemy') {
                                    const en = newEnemies.find(e => e && String(e.uid) === String(other.refId));
                                    if (!en || !en.isActive || deadEnemyUids.has(String(en.uid))) return false;
                                }
                                if (other.type === 'echo' && deadEchoIds.has(String(other.id))) return false;
                                return true;
                            });
                            if (blocker) { collisionDmg = (mobDist - step); collidedToken = blocker; break; }
                            pushPos = nextIdx;
                        }
                        t.pos = pushPos;
                        log += `>> FORCED MOVEMENT: Entity ${action.coreMobility === 'Push' ? 'pushed' : 'pulled'} to Hex ${pushPos}.\n`;
                        if (collisionDmg > 0) {
                            const applySlam = (tok) => {
                                if (tok.type === 'enemy') {
                                    const eIdx = newEnemies.findIndex(e => e && String(e.uid) === String(tok.refId));
                                    if (eIdx !== -1 && newEnemies[eIdx].isActive) {
                                        newEnemies[eIdx].currentHp = Math.max(0, newEnemies[eIdx].currentHp - collisionDmg);
                                        if (newEnemies[eIdx].currentHp <= 0) deadEnemyUids.add(String(tok.refId));
                                    }
                                } else if (tok.type === 'player' && newPlayers[tok.refId]) {
                                    const slP = newPlayers[tok.refId];
                                    slP.currentHp = Math.max(0, (slP.currentHp ?? getDerivedMaxHp(slP)) - collisionDmg);
                                    if (syncDownedStatus(slP)) tok.movementRemaining = 0;
                                } else if (tok.type === 'echo') {
                                    tok.currentHp = Math.max(0, safeInt(tok.currentHp) - collisionDmg);
                                    if (tok.currentHp <= 0) deadEchoIds.add(tok.id);
                                }
                            };
                            applySlam(t);
                            if (collidedToken) { applySlam(collidedToken); log += `>> UNIT COLLISION: Both entities suffered ${collisionDmg} True slam damage!\n`; }
                            else log += `>> SLAM COLLISION: Entity struck obstacle for ${collisionDmg} True slam damage!\n`;
                        }
                    }
                }
            });

            if (hitCount === 0) log += `No valid targets in payload array.\n`;
            
            if (action.isEnemy && !action.isHijacked) {
                if (action.isEnemyBasic) {
                    const attEIdx = newEnemies.findIndex(e => e && String(e.uid) === String(action.sourceId));
                    if (attEIdx !== -1) newEnemies[attEIdx].usedBasicStrike = true;
                    log += `>> [0 Res] Hostile Basic Strike executed.\n`;
                } else {
                    newEnemyPoolTotal = Math.max(0, newEnemyPoolTotal - safeInt(action.cost));
                    log += `>> [-${safeInt(action.cost)} Res] Hostile Action executed.\n`;
                }
            } else if (action.sourceId && !action.isHijacked && newPlayers[action.sourceId]) {
                const p = newPlayers[action.sourceId];
                let pRes = p.resPool ?? 3;
                if (action.isBasic) { p.usedBasicAttack = true; pRes += (2 * sMult); log += `>> [+${2 * sMult} Res] Basic Attack executed.\n`; }
                else if (action.isImprovised) { pRes = Math.max(0, pRes - 1); log += `>> [-1 Res] Improvised Skill Matrix engaged.\n`; }
                else { const costDeduction = safeInt(action.cost); pRes = Math.max(0, pRes - costDeduction); if (costDeduction > 0) log += `>> [-${costDeduction} Res] ${action.isEchoSpellCast ? 'Echo ' : ''}Skill executed.\n`; }
                const syncLogs = [];
                if (triggeredExploit) { pRes += (4 * sMult); syncLogs.push(`EXPLOIT (+${4 * sMult} Res)`); }
                if (triggeredTagTeam) { pRes += (4 * sMult); syncLogs.push(`TAG-TEAM (+${4 * sMult} Res)`); }
                if (triggeredAssist) { pRes += (2 * sMult); syncLogs.push(`ASSIST (+${2 * sMult} Res)`); }
                if (syncLogs.length > 0) log += `>> AUTOMATED SYNERGY: ${syncLogs.join(', ')}\n`;
                p.resPool = pRes;
            }

            if (action.isHijacked) {
                const eIdx = newEnemies.findIndex(e => e && String(e.uid) === String(action.sourceId));
                if (eIdx !== -1) {
                    newEnemies[eIdx].statuses = safeArray(newEnemies[eIdx].statuses).filter(st => getCoreState(st) !== 'Hijacked');
                    log += `>> HIJACK TERMINATED: Target released from Neural Link.\n`;
                }
            }

            let steamCount = 0; let combustCount = 0; let conductCount = 0; let annihilateCount = 0; let changedCount = 0;
            newGrid = newGrid.map((cell, idx) => {
                if (aoeHexes.includes(idx)) {
                    let cellChanged = false; let newTerrain = cell.terrain; let newElem = cell.terrainElement; let newSteamTTL = cell.steamTTL || 0;
                    if (action.terrain && action.terrain.trim() !== '') {
                        const tCast = action.terrain.trim().toLowerCase();
                        if (cell.terrain !== 'severe' || tCast === 'clear') {
                            newTerrain = tCast === 'clear' ? null : tCast;
                            newElem = tCast === 'clear' ? null : dispCore;
                            newSteamTTL = 0;
                            cellChanged = true; changedCount++;
                        }
                    }
                    const baseCellElem = cell.terrainElement || newElem;
                    if (baseCellElem === 'Cryo' && dispCore === 'Thermal') { newTerrain = 'steam'; newElem = 'Steam'; newSteamTTL = 2; steamCount++; cellChanged = true; }
                    else if (baseCellElem === 'Toxic' && dispCore === 'Thermal') { newTerrain = null; newElem = null; newSteamTTL = 0; combustCount++; cellChanged = true; }
                    else if ((baseCellElem === 'Cryo' || baseCellElem === 'Steam') && dispCore === 'Electro') { newTerrain = 'minor'; newElem = 'Electro'; newSteamTTL = 0; conductCount++; cellChanged = true; }
                    else if ((baseCellElem === 'Void' && dispCore === 'Radiant') || (baseCellElem === 'Radiant' && dispCore === 'Void')) { newTerrain = null; newElem = null; newSteamTTL = 0; annihilateCount++; cellChanged = true; }
                    if (cellChanged) return { ...cell, terrain: newTerrain, terrainElement: newElem, steamTTL: newSteamTTL };
                }
                return cell;
            });

            if (changedCount > 0) log += `>> TERRAIN SHIFT: ${changedCount} hex(es) painted.\n`;
            if (steamCount > 0) log += `>> ELEMENTAL REACTION: ${steamCount} hex(es) formed Steam Clouds (2-Round LoS Block)!\n`;
            if (combustCount > 0) log += `>> ELEMENTAL REACTION: ${combustCount} hex(es) ignited in Toxic Combustion!\n`;
            if (conductCount > 0) log += `>> ELEMENTAL REACTION: ${conductCount} hex(es) conducted Chain Lightning!\n`;
            if (annihilateCount > 0) log += `>> ELEMENTAL REACTION: ${annihilateCount} hex(es) underwent Matter Annihilation!\n`;

            let newPendingExp = safeInt(s.encounter?.pendingExp);
            const res = evaluateCrush(newTokens, newGrid, newPlayers, newEnemies, deadEnemyUids, "");
            if (res.logStr) log += res.logStr + '\n';
            newPlayers = res.pObj;
            newEnemies = res.eList;

            if (deadEnemyUids.size > 0) { 
                let expGain = 0;
                safeArray(s.encounter?.enemies).forEach(e => { if (e && deadEnemyUids.has(String(e.uid))) expGain += safeInt(e.exp || (safeInt(e.tier || 1) * 10)); });
                newEnemies = newEnemies.filter(e => e && !deadEnemyUids.has(String(e.uid))); 
                newTokens = newTokens.filter(t => t && !(t.type === 'enemy' && deadEnemyUids.has(String(t.refId))));
                if (expGain > 0) {
                    newPendingExp += expGain;
                    log += `>> TEAM REWARD PENDING: +${expGain} EXP banked in encounter pool.\n`;
                }
            }
            if (deadEchoIds.size > 0) newTokens = newTokens.filter(t => !deadEchoIds.has(String(t.id)));
            
            setFloatingTexts(prev => [...prev, ...fctQueue]);
            setTimeout(() => { setFloatingTexts(prev => prev.filter(f => !fctQueue.find(x => x.id === f.id))); }, 2500);

            const logEntry = { id: Date.now().toString() + Math.random().toString(), text: log.trim() };
            let newQueue = safeArray(s.encounter?.initiativeQueue).filter(id => {
                const tk = newTokens.find(t => t && t.id === id);
                if (!tk) return false;
                if (tk.type === 'player' && isAgentDowned(newPlayers[tk.refId])) return false;
                return true;
            });
            revivedPlayerTokenIds.forEach(rTid => {
                if (safeInt(s.encounter?.round) > 0 && !newQueue.includes(rTid)) newQueue.push(rTid);
            });
            let nextActiveId = s.encounter?.activeTokenId;
            if (nextActiveId && !newQueue.includes(nextActiveId)) nextActiveId = newQueue[0] || null;

            if (hijackedEnemyId && !deadEnemyUids.has(hijackedEnemyId)) {
                const hEnemy = newEnemies.find(e => e && String(e.uid) === hijackedEnemyId);
                if (hEnemy) {
                    logEntry.text += `\n>> NEURAL HIJACK SUCCESSFUL! Agent seized control of Hostile [${hEnemy.name}].`;
                    return { ...s, players: newPlayers, encounter: { ...(s.encounter || {}), enemies: newEnemies, enemyPoolTotal: newEnemyPoolTotal, pendingExp: newPendingExp, initiativeQueue: newQueue, activeTokenId: nextActiveId, logFeed: [...safeArray(s.encounter?.logFeed), logEntry].slice(-50) }, tokens: newTokens, grid: newGrid, activeAction: { type: 'hijack_select', enemy: hEnemy, hijackControllerId: action.sourceId } };
                }
            }

            return { ...s, players: newPlayers, encounter: { ...(s.encounter || {}), enemies: newEnemies, enemyPoolTotal: newEnemyPoolTotal, pendingExp: newPendingExp, initiativeQueue: newQueue, activeTokenId: nextActiveId, logFeed: [...safeArray(s.encounter?.logFeed), logEntry].slice(-50) }, tokens: newTokens, grid: newGrid, activeAction: null };
        });
        setAoeRotation(0);
    };

    const handleHexClick = (index) => {
        if (activeAction) { if (!authorizeActionExecution()) return; if (activeAction.type === 'move') executeMove(index); else if (activeAction.type === 'target') resolveCombat(index); } 
        else if (isGM && currentRound === 0) { const targetRow = Math.floor(index / COLS); if (targetRow < 5 && draftEnemyId) handleDeployClick(index, 'enemy', draftEnemyId); else if (targetRow >= 5 && draftPlayerId) handleDeployClick(index, 'player', draftPlayerId); else setSelectedToken(null); } 
        else if (paintBrush) {
            if (!isGM) return alert("Access Denied: Only the GM can overwrite grid terrain.");
            pushUpdate(s => {
                const newGrid = deepClone(getSafeGrid(s.grid));
                const isClear = paintBrush === 'clear';
                newGrid[index] = {
                    ...newGrid[index],
                    terrain: isClear ? null : paintBrush,
                    terrainElement: isClear ? null : (brushElement || null),
                    steamTTL: paintBrush === 'steam' ? 2 : 0
                };
                const deadSet = new Set();
                const res = evaluateCrush(safeArray(s.tokens), newGrid, s.players || {}, s.encounter?.enemies || [], deadSet, "");
                const remEnemies = res.eList.filter(e => e && !deadSet.has(String(e.uid)));
                const remTokens = safeArray(s.tokens).filter(t => !(t && t.type === 'enemy' && deadSet.has(String(t.refId))));
                return { ...s, grid: newGrid, encounter: { ...s.encounter, enemies: remEnemies }, players: res.pObj, tokens: remTokens };
            });
        } else { setSelectedToken(null); }
    };

    const handleDeployClick = (idx, type, refId) => {
        if (!refId) return alert("Please select a valid unit from the dropdown menu first.");
        const targetRow = Math.floor(idx / COLS);
        if (!isGM && currentRound > 0) return alert("Deployment phase has ended.");
        if (type === 'player' && targetRow < 5) return alert("Agents must be deployed in the southern sector (Rows 6-10).");
        if (type === 'enemy' && targetRow >= 5) return alert("Hostiles must be deployed in the northern sector (Rows 1-5).");
        pushUpdate(s => {
            const currentTokens = safeArray(s.tokens);
            if (currentTokens.some(t => t && String(t.refId) === String(refId))) { alert("System Locked: This entity instance is already deployed on the grid."); return s; }
            if (currentTokens.some(t => t && t.pos === idx)) { alert("Destination hex is already occupied."); return s; }
            let unitSpeed = 3;
            if (type === 'enemy') {
                const en = safeArray(s.encounter?.enemies).find(e => e && String(e.uid) === String(refId));
                if (en && en.speed) unitSpeed = safeInt(en.speed);
            }
            const newToken = { id: `token-${Date.now()}-${Math.floor(Math.random() * 1000)}`, type, pos: idx, facing: type === 'enemy' ? 3 : 0, speed: unitSpeed, movementRemaining: unitSpeed, refId };
            const nextQueue = [...safeArray(s.encounter?.initiativeQueue)];
            if (safeInt(s.encounter?.round) > 0) {
                if (type === 'player' && !isAgentDowned(s.players?.[refId])) nextQueue.push(newToken.id);
                if (type === 'enemy') {
                    const en = safeArray(s.encounter?.enemies).find(e => e && String(e.uid) === String(refId));
                    if (en && en.isActive) nextQueue.push(newToken.id);
                }
            }
            return { ...s, tokens: [...currentTokens, newToken], encounter: { ...(s.encounter || {}), initiativeQueue: nextQueue } };
        });
    };

    const handleHexDrop = (e, idx) => {
        if (!e) return; e.preventDefault(); setHoveredHex(null);
        try {
            const dataStr = e.dataTransfer.getData('text/plain'); if (!dataStr) return;
            const data = JSON.parse(dataStr); const targetRow = Math.floor(idx / COLS);
            if (data.action === 'deploy') { if (!data.refId) return alert("Please select a unit from the dropdown menu first."); handleDeployClick(idx, data.type, data.refId); } 
            else if (data.action === 'moveToken' && currentRound === 0) {
                pushUpdate(s => {
                    const newTokens = deepClone(safeArray(s.tokens));
                    const tIdx = newTokens.findIndex(t => t && t.id === data.tokenId);
                    if (tIdx !== -1) {
                        if (!isGM && newTokens[tIdx].type === 'player' && targetRow < 5) { alert("Agents must stay in southern sector."); return s; }
                        if (!isGM && newTokens[tIdx].type === 'enemy' && targetRow >= 5) { alert("Hostiles must stay in northern sector."); return s; }
                        if (newTokens.some((other, oIdx) => oIdx !== tIdx && other && other.pos === idx)) return s;
                        newTokens[tIdx].pos = idx;
                        return { ...s, tokens: newTokens };
                    }
                    return s;
                });
            }
        } catch (err) {}
    };

    const renderInitiativeTracker = () => {
        if (currentRound === 0 || safeArray(safeEnc?.initiativeQueue).length === 0) return null;
        return (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 bg-[#0f172a]/90 border border-gray-700 p-2 shadow-lg max-w-[90vw] overflow-x-auto">
                {safeArray(safeEnc.initiativeQueue).map((tid) => {
                    const isAct = tid === safeEnc.activeTokenId; const qT = activeTokens.find(t => t && t.id === tid); if (!qT) return null;
                    let name = 'Unknown'; let tColor = '#555';
                    if (qT.type === 'player') { name = safePlayers[qT.refId]?.name || 'Agent'; tColor = isAgentDowned(safePlayers[qT.refId]) ? '#ef4444' : '#d1d5db'; } 
                    else if (qT.type === 'echo') { name = 'Tactical Echo'; tColor = '#e9d5ff'; }
                    else { name = activeEnemies.find(e => e && e.uid === qT.refId)?.name || 'Hostile'; tColor = '#a855f7'; }
                    return (
                        <div key={tid} onClick={() => setSelectedToken(tid)} className={`flex items-center gap-2 px-3 py-1.5 cursor-pointer transition-all border ${isAct ? 'border-[#d1d5db] bg-white/10 scale-110 mx-2 shadow-[0_0_10px_rgba(209,213,219,0.3)]' : 'border-gray-700 bg-[#1e293b] hover:border-gray-500'}`}>
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tColor }}></div>
                            <span className={`text-[10px] font-bold uppercase whitespace-nowrap ${isAct ? 'text-white' : 'text-gray-400'}`}>{String(name).substring(0, 10)}</span>
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderTargetPreviews = () => {
        if (!activeAction || activeAction.type !== 'target' || hoveredHex === null) return null;
        const originTokenIdx = findActiveTokenIndex(activeAction, activeTokens); 
        const preBlinkPos = originTokenIdx !== -1 ? activeTokens[originTokenIdx].pos : null;
        const originPosIdx = activeAction.isBlinkCast ? hoveredHex : preBlinkPos;
        
        if (!activeAction.isBlinkCast && originPosIdx !== null && activeAction.a === 0 && !checkLineOfSight(originPosIdx, hoveredHex, activeGrid)) return null;
        
        const effectiveAoe = (activeAction.isEcho && !activeAction.isEchoSpellCast) ? 0 : activeAction.a;
        const aoeHexes = getAoEHexes(hoveredHex, preBlinkPos, effectiveAoe, aoeRotation, activeGrid);
        const payloadType = activeAction.payload || 'damage'; const rawDmg = safeInt(activeAction.d); const dispCore = activeAction.elementCore || activeAction.elementRaw || 'Kinetic'; const isExecute = getCoreState(activeAction.effectName) === 'Execute';
        
        return activeTokens.map(t => {
            if (!t || t.pos === null || t.pos === undefined || t.pos < 0 || t.pos >= 150) return null;
            const isCasterBlinking = activeAction.isBlinkCast && originTokenIdx !== -1 && t.id === activeTokens[originTokenIdx]?.id;
            const evalPos = isCasterBlinking ? hoveredHex : t.pos;
            if (!aoeHexes.includes(evalPos)) return null;
            if (isCasterBlinking && payloadType === 'damage' && effectiveAoe !== 0 && effectiveAoe !== '0') return null;

            let isInactive = false; let enemyRef = null;
            if (t.type === 'enemy') { enemyRef = activeEnemies.find(e => e && String(e.uid) === String(t.refId)); if (enemyRef && !enemyRef.isActive) isInactive = true; }
            if (isInactive) return null;

            let entAffinity = 'Kinetic'; let entStates = []; const isEnemy = t.type === 'enemy'; let pObj = null;
            if (isEnemy && enemyRef) { entAffinity = enemyRef.affinity; entStates = safeArray(enemyRef.statuses).map(st => getCoreState(st)); }
            else if (t.type === 'player') { pObj = safePlayers[t.refId]; if (pObj) { entAffinity = pObj.affinity; entStates = safeArray(pObj.statuses).map(st => getCoreState(st)); } }

            let isFlanking = false;
            if ((!effectiveAoe || effectiveAoe === '0' || effectiveAoe === 0) && originPosIdx !== null && originPosIdx !== evalPos) { 
                const tCoords = getHexCoords(evalPos); const aCoords = getHexCoords(originPosIdx); 
                const dx = aCoords.x - tCoords.x; const dy = aCoords.y - tCoords.y; 
                let angle = Math.atan2(dy, dx) * (180 / Math.PI); if (isNaN(angle)) angle = 0; if (angle < 0) angle += 360; 
                const facingAngle = (((t.facing || 0) * 60) - 90 + 360) % 360; 
                let diff = Math.abs(angle - facingAngle); if (isNaN(diff)) diff = 0; if (diff > 180) diff = 360 - diff; 
                if (diff > 89) isFlanking = true; 
            }
            if (originPosIdx !== null && originPosIdx !== evalPos && getHexDistance(originPosIdx, evalPos) === 1 && entStates.includes('Knockdown')) isFlanking = true;

            const baseCellElem = activeGrid[evalPos]?.terrainElement;
            const hasReaction = (baseCellElem === 'Cryo' && dispCore === 'Thermal') || (baseCellElem === 'Toxic' && dispCore === 'Thermal') || ((baseCellElem === 'Cryo' || baseCellElem === 'Steam') && dispCore === 'Electro') || (baseCellElem === 'Void' && dispCore === 'Radiant') || (baseCellElem === 'Radiant' && dispCore === 'Void');

            let incomingDmg = rawDmg; const rpsMult = getAffinityMultiplier(dispCore, entAffinity); let mitigation = 0; let mitName = ""; let finalReadout = String(rawDmg); let reactionBonus = 0; let isGateHit = false;
            if (payloadType === 'damage') {
                if (rpsMult === 1.5) incomingDmg = Math.ceil(incomingDmg * 1.5); if (rpsMult === 0.5) incomingDmg = Math.ceil(incomingDmg * 0.5); if (isFlanking) incomingDmg = Math.ceil(incomingDmg * 1.5);
                if (isEnemy && enemyRef?.staggered) incomingDmg = Math.ceil(incomingDmg * 1.5);
                if (hasReaction) { incomingDmg += 5; reactionBonus = 5; }
                if (entStates.includes('Vulnerable')) incomingDmg = Math.ceil(incomingDmg * 1.5); if (entStates.includes('Shielded')) incomingDmg = Math.max(0, incomingDmg - 5); if (entStates.includes('Invulnerable')) incomingDmg = 0;
                if (isExecute) { finalReadout = 'FATAL'; } 
                else if (!isEnemy && pObj) {
                    const fDP = safeInt(pObj.dpFront); const sDP = safeInt(pObj.dpSupport); const bDP = safeInt(pObj.dpBack); const wpn = safeArmory.find(w => String(w.id) === String(pObj.weaponId || 'w01')) || safeArmory[0]; const isSynergy = fDP >= (wpn.reqF || 0) && sDP >= (wpn.reqS || 0) && bDP >= (wpn.reqB || 0);
                    const isAoEHit = effectiveAoe !== undefined && effectiveAoe !== 0 && effectiveAoe !== '0';
                    const trueFlank = isFlanking || isAoEHit;
                    if (isAgentDowned(pObj)) { mitigation = 0; mitName = "Already Downed"; }
                    else if (entStates.includes('Stunned')) { mitigation = 0; mitName = "Stunned [DEF 0]"; }
                    else if (entStates.includes('Evasive') && !isFlanking && !isAoEHit) { mitigation = bDP + 3 + (isSynergy ? (wpn.bonusBack || 0) : 0); mitName = "Evasive [State]"; }
                    else if (trueFlank) { if (pObj.usedEvade) { mitigation = 0; mitName = "Evade [EXHAUSTED]"; } else { mitigation = bDP + 3 + (isSynergy ? (wpn.bonusBack || 0) : 0); mitName = "Backline Evasion"; } }
                    else { if (pObj.usedParry) { mitigation = 0; mitName = "Parry [EXHAUSTED]"; } else { mitigation = fDP + (wpn.baseDmg || 0) + (isSynergy ? (wpn.bonusFront || 0) : 0); mitName = "Front Parry"; } }
                    finalReadout = `${Math.max(0, incomingDmg - mitigation)} DMG`;
                } else if (isEnemy && enemyRef) {
                    const bars = safeArray(enemyRef.currentBarriers);
                    const activeGateIdx = bars.findIndex(b => safeInt(b) > 0);
                    if (activeGateIdx !== -1) {
                        isGateHit = true;
                        const gateVal = safeInt(bars[activeGateIdx]);
                        const remGates = bars.filter(b => safeInt(b) > 0).length;
                        mitName = `Phase Gate #${activeGateIdx + 1}`;
                        mitigation = gateVal;
                        if (incomingDmg >= gateVal) finalReadout = remGates === 1 ? 'STAGGER BREAK!' : `BREAK GATE #${activeGateIdx + 1}`;
                        else finalReadout = `-${incomingDmg} BAR (${gateVal - incomingDmg} left)`;
                    } else {
                        finalReadout = `${Math.max(0, incomingDmg)} DMG`;
                    }
                } else if (t.type === 'echo') { finalReadout = `${Math.max(0, incomingDmg)} DMG`; }
            } else if (payloadType === 'heal') {
                let hVal = Math.ceil(rawDmg * rpsMult);
                if (entStates.includes('Poisoned') && hVal > 0) hVal = Math.max(1, Math.floor(hVal * 0.5));
                finalReadout = pObj && isAgentDowned(pObj) && hVal > 0 ? `REVIVE (+${hVal} HP)` : `+${hVal} HP`;
            } else if (payloadType === 'battery') {
                const rVal = rawDmg * (currentRound >= 4 && (!activeAction.isEnemy || !isEnemy) ? 2 : 1);
                finalReadout = `+${rVal} RES`;
            }

            const { x, y } = getHexCoords(evalPos); const isImprovised = activeAction.isImprovised;
            return (
                <div key={`preview-${t.id}`} className="absolute z-[120] bg-[#0f172a]/95 border border-[#d1d5db] p-2 flex flex-col text-[10px] w-52 shadow-[0_0_15px_rgba(209,213,219,0.4)] pointer-events-none transition-all duration-200" style={{ left: `${x + hexWidth + 5}px`, top: `${y - 10}px` }}>
                    <div className="text-[#d1d5db] font-bold border-b border-gray-700 pb-1 mb-1 uppercase flex justify-between"><span>Target Math</span><span>{t.type === 'player' ? String(pObj?.name || 'Agent') : (t.type === 'echo' ? 'Construct' : 'Hostile')}</span></div>
                    {isImprovised ? ( <div className="text-orange-400 font-bold text-center py-2 animate-pulse">⚠ IMPROVISED (1d6) ⚠<br/>Math Unknown</div> ) : (
                        <>
                            <div className="flex justify-between"><span>Base {payloadType === 'heal' ? 'Heal' : payloadType === 'battery' ? 'Energize' : 'Dmg'}:</span><span>{rawDmg}</span></div>
                            {payloadType === 'damage' && (
                                <>
                                    {rpsMult !== 1.0 && <div className="flex justify-between text-yellow-400"><span>Affinity:</span><span>x{rpsMult}</span></div>}
                                    {isFlanking && <div className="flex justify-between text-red-400"><span>Flanking:</span><span>x1.5</span></div>}
                                    {isEnemy && enemyRef?.staggered && <div className="flex justify-between text-orange-300"><span>Staggered:</span><span>x1.5</span></div>}
                                    {reactionBonus > 0 && <div className="flex justify-between text-orange-400"><span>Reaction:</span><span>+{reactionBonus}</span></div>}
                                    {entStates.includes('Vulnerable') && <div className="flex justify-between text-pink-400"><span>Vulnerable:</span><span>x1.5</span></div>}
                                    {entStates.includes('Shielded') && <div className="flex justify-between text-blue-400"><span>Shielded:</span><span>-5</span></div>}
                                    {entStates.includes('Invulnerable') && <div className="flex justify-between text-yellow-300"><span>Invulnerable:</span><span>BLOCKED</span></div>}
                                    {mitName && <div className={`flex justify-between ${isGateHit ? 'text-[#38bdf8]' : 'text-gray-400'}`}><span>{mitName}:</span><span>{isGateHit ? `${mitigation} HP` : `-${mitigation}`}</span></div>}
                                </>
                            )}
                            {payloadType === 'heal' && entStates.includes('Poisoned') && <div className="flex justify-between text-green-400"><span>Poisoned:</span><span>x0.5 (+Cleanse)</span></div>}
                            <div className="border-t border-gray-700 mt-1 pt-1 flex justify-between font-bold text-white text-xs">
                                <span>{payloadType === 'damage' ? 'OUTCOME:' : payloadType === 'heal' ? 'RECOVERY:' : 'TRANSFER:'}</span>
                                <span className={isGateHit ? 'text-[#38bdf8]' : payloadType === 'damage' ? 'text-red-400' : payloadType === 'heal' ? 'text-[#22c55e]' : 'text-[#d1d5db]'}>{finalReadout}</span>
                            </div>
                            {activeAction.effectName && <div className="text-purple-400 mt-1">Applies: [{String(activeAction.effectName)}]</div>}
                            {safeInt(activeAction.m) > 0 && !activeAction.isBlinkCast && <div className="text-sky-400 mt-0.5">Vector: {String(activeAction.coreMobility)} {activeAction.m} (Q/R)</div>}
                        </>
                    )}
                </div>
            );
        });
    };

    const renderHexBackgrounds = () => {
        let originToken = null; let minR = 1; let maxR = 1;
        if (activeAction) {
            const tIdx = findActiveTokenIndex(activeAction, activeTokens); if (tIdx !== -1) originToken = activeTokens[tIdx];
            if (activeAction.type === 'move' || activeAction.isBlinkCast) { minR = 1; maxR = 1; } 
            else if (activeAction.range !== undefined) {
                const parts = String(activeAction.range).split('-');
                if (parts.length === 2) { minR = safeInt(parts[0]); maxR = safeInt(parts[1]); }
                else { const singleR = safeInt(parts[0]); minR = singleR === 0 ? 0 : 1; maxR = singleR; }
            }
        }
        
        const effectiveAoe = (activeAction && activeAction.isEcho && !activeAction.isEchoSpellCast) ? 0 : (activeAction ? activeAction.a : 0);
        const aoeHexes = activeAction ? getAoEHexes(hoveredHex !== null ? hoveredHex : -1, originToken ? originToken.pos : null, effectiveAoe, aoeRotation, activeGrid) : [];
        const validTargetsMap = new Set(); const validMoveMap = new Set(); const pushTrajectoryMap = new Set(); let showTargetMask = false;
        
        if (activeAction && originToken) {
            if (activeAction.type === 'target') {
                showTargetMask = true;
                if (activeAction.isBlinkCast) {
                    const maxBlink = safeInt(activeAction.blinkRange || activeAction.m || 1);
                    activeGrid.forEach((c, idx) => { 
                        const dist = getHexDistance(originToken.pos, idx); 
                        if (dist <= maxBlink && c.terrain !== 'severe') {
                            const isOcc = activeTokens.some(t => t && t.pos === idx && t.id !== originToken.id);
                            if (!isOcc || activeAction.isEcho) validTargetsMap.add(idx); 
                        }
                    });
                } else {
                    const allowSelfCast = !activeAction.isEcho && (
                        activeAction.payload === 'heal' ||
                        activeAction.payload === 'battery' ||
                        BENEFICIAL_STATES.includes(activeAction.effectCore || getCoreState(activeAction.effectName))
                    );
                    activeGrid.forEach((c, idx) => {
                        const dist = getHexDistance(originToken.pos, idx);
                        const inRange = (dist >= minR && dist <= maxR) || (dist === 0 && allowSelfCast);
                        if (inRange && c.terrain !== 'severe' && (dist === 0 || c.terrain !== 'steam') && checkLineOfSight(originToken.pos, idx, activeGrid)) {
                            validTargetsMap.add(idx);
                        }
                    });
                }

                if (hoveredHex !== null && safeInt(activeAction.m) > 0 && (activeAction.coreMobility === 'Push' || activeAction.coreMobility === 'Pull')) {
                    const baseDir = getHexDirFromCoords(originToken.pos, hoveredHex, aoeRotation);
                    const moveDirIdx = activeAction.coreMobility === 'Pull' ? (baseDir + 3) % 6 : baseDir;
                    const vec = HEX_DIRS[moveDirIdx];
                    let currPos = hoveredHex;
                    for (let step = 0; step < safeInt(activeAction.m); step++) {
                        const cCube = getCubeCoords(currPos);
                        const nextIdx = getIndexFromCube(cCube.q + vec.q, cCube.r + vec.r);
                        if (nextIdx === null || activeGrid[nextIdx]?.terrain === 'severe') break;
                        pushTrajectoryMap.add(nextIdx);
                        currPos = nextIdx;
                    }
                }
            } else if (activeAction.type === 'move') {
                showTargetMask = true;
                activeGrid.forEach((_, idx) => {
                    if (currentRound === 0) {
                        const targetRow = Math.floor(idx / COLS);
                        if (originToken.type === 'player' && targetRow >= 5) validMoveMap.add(idx);
                        if (originToken.type === 'enemy' && targetRow < 5) validMoveMap.add(idx);
                    } else if (reachableCache.has(idx)) validMoveMap.add(idx);
                });
            }
        }

        return activeGrid.map((cell, idx) => {
            if (!cell) return null; const { x, y } = getHexCoords(idx); const row = Math.floor(idx / COLS);
            let bgColor = '#1e293b'; let hexBorder = '1px solid rgba(255,255,255,0.05)'; let hexZ = 1;
            
            if (currentRound === 0) { if (row < 5) { bgColor = 'rgba(168, 85, 247, 0.08)'; hexBorder = '1px dashed rgba(168, 85, 247, 0.2)'; } else { bgColor = 'rgba(209, 213, 219, 0.08)'; hexBorder = '1px dashed rgba(209, 213, 219, 0.2)'; } }
            if (cell.terrain === 'minor') bgColor = 'rgba(234, 179, 8, 0.4)'; if (cell.terrain === 'major') bgColor = 'rgba(168, 85, 247, 0.4)'; if (cell.terrain === 'severe') bgColor = 'rgba(59, 130, 246, 0.4)'; if (cell.terrain === 'steam') bgColor = 'rgba(203, 213, 225, 0.45)';

            let isTargetable = false; let isMovable = false; let isAoETarget = false; const isPushPath = pushTrajectoryMap.has(idx); let isBlockedByLoS = false; let isDimmedByMask = false;

            if (activeAction) {
                if (activeAction.type === 'move') { if (validMoveMap.has(idx)) isMovable = true; else isDimmedByMask = true; } 
                else if (activeAction.type === 'target') { if (validTargetsMap.has(idx)) isTargetable = true; else isDimmedByMask = true; if (hoveredHex !== null && aoeHexes.includes(idx)) { isAoETarget = true; isDimmedByMask = false; } if (isPushPath) isDimmedByMask = false; if (!isTargetable && !isAoETarget && !isPushPath) isBlockedByLoS = true; }
            }

            if (isPushPath) { bgColor = 'rgba(56, 189, 248, 0.45)'; hexBorder = '2px dashed #38bdf8'; hexZ = 12; }
            else if (isAoETarget) { bgColor = 'rgba(255, 0, 0, 0.6)'; hexBorder = '2px solid #ff0000'; hexZ = 10; }
            else if (isTargetable) { bgColor = 'rgba(168, 85, 247, 0.3)'; hexBorder = '2px dashed rgba(168, 85, 247, 0.8)'; hexZ = 5; }
            else if (isMovable) { bgColor = 'rgba(34, 197, 94, 0.35)'; hexBorder = '2px dashed rgba(34, 197, 94, 0.8)'; hexZ = 5; }
            else if (showTargetMask && isDimmedByMask) { bgColor = 'rgba(0,0,0,0.85)'; hexBorder = '1px solid rgba(255,255,255,0.05)'; }

            return (
                <div key={`bg-${idx}`} onClick={() => handleHexClick(idx)} onMouseEnter={() => setHoveredHex(idx)} onMouseLeave={() => setHoveredHex(null)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleHexDrop(e, idx)} className="absolute transition-all duration-150" style={{ zIndex: hexZ, left: `${x}px`, top: `${y}px`, width: `${hexWidth}px`, height: `${hexHeight}px`, backgroundColor: bgColor, border: hexBorder, clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)', transform: 'scale(0.95)', cursor: activeAction && activeAction.type !== 'hijack_select' ? 'crosshair' : 'pointer' }}>
                    {isPushPath && <div className="absolute inset-0 flex items-center justify-center text-sky-200 font-bold text-xs pointer-events-none">⇥</div>}
                    {isBlockedByLoS && !isAoETarget && showTargetMask && <div className="absolute inset-0 flex items-center justify-center text-red-500 opacity-20 text-[10px]">✕</div>}
                    {cell.terrainElement && !isBlockedByLoS && (
                        <div className="absolute bottom-2 w-full text-center pointer-events-none opacity-85">
                            <span className="text-[7px] font-bold uppercase tracking-widest px-1 bg-black/80 rounded" style={{ color: ELEMENT_COLORS[cell.terrainElement] || '#ffffff', border: `1px solid ${ELEMENT_COLORS[cell.terrainElement] || '#ffffff'}` }}>
                                {cell.terrainElement}{cell.terrain === 'steam' && cell.steamTTL ? ` (${cell.steamTTL}R)` : ''}
                            </span>
                        </div>
                    )}
                </div>
            );
        });
    };

    const renderTokens = () => {
        const hexGroups = {}; activeTokens.forEach(t => { if (t && t.pos !== undefined && t.pos !== null) { if (!hexGroups[t.pos]) hexGroups[t.pos] = []; hexGroups[t.pos].push(t); } });
        return activeTokens.map(t => {
            if (!t || t.pos === undefined || t.pos === null || t.pos < 0 || t.pos >= 150) return null;
            const { x, y } = getHexCoords(t.pos); const orderInHex = hexGroups[t.pos] ? hexGroups[t.pos].findIndex(tok => tok && String(tok.id) === String(t.id)) : 0; const offsetX = orderInHex > 0 ? orderInHex * 10 : 0; const offsetY = orderInHex > 0 ? orderInHex * 10 : 0;
            let displayChar = t.type === 'enemy' ? 'E' : (t.type === 'echo' ? '✧' : 'P');
            let tBg = t.type === 'enemy' ? '#a855f7' : (t.type === 'echo' ? '#e9d5ff' : '#d1d5db');
            let isDownedTok = false;
            if (t.type === 'player') {
                const p = safePlayers[t.refId] || {};
                isDownedTok = isAgentDowned(p);
                if (p.name) displayChar = isDownedTok ? 'KO' : String(p.name).substring(0, 2).toUpperCase();
                if (isDownedTok) tBg = '#7f1d1d';
            } else if (t.type === 'enemy') {
                const e = activeEnemies.find(en => en && String(en.uid) === String(t.refId));
                if (e && e.name) displayChar = String(e.name).substring(0, 2).toUpperCase();
            }
            const canControlThisTok = isGM || (t.type === 'player' && String(t.refId) === String(localId) && !isDownedTok && (currentRound === 0 || safeEnc?.activeTokenId === String(t.id)));
            const showHoverControls = selectedToken === t.id && (isGM || (t.type === 'player' && String(t.refId) === String(localId)));
            const isAct = safeEnc?.activeTokenId === String(t.id);
            const tokZ = isAct ? 50 : (selectedToken === t.id ? 40 : 30);
            return (
                <div key={`tok-${t.id}`} draggable={currentRound === 0 && t.type !== 'echo'} onDragStart={(e) => { if (e) { e.stopPropagation(); e.dataTransfer.setData('text/plain', JSON.stringify({ action: 'moveToken', tokenId: t.id })); } }} className={`absolute w-10 h-10 rounded-full flex flex-col items-center justify-center font-bold shadow-lg cursor-pointer transition-transform hover:scale-110 ${isAct ? 'ring-4 ring-white' : isDownedTok ? 'ring-2 ring-red-500 opacity-80' : ''}`} onClick={(e) => { e.stopPropagation(); if (activeAction) { if (!authorizeActionExecution()) return; if (activeAction.type === 'move') return executeMove(t.pos); if (activeAction.type === 'target') return resolveCombat(t.pos); } setSelectedToken(selectedToken === t.id ? null : t.id); }} style={{ zIndex: tokZ, backgroundColor: tBg, color: isDownedTok ? '#fecaca' : '#000000', left: `${x + (hexWidth / 2 - 20) + offsetX}px`, top: `${y + (hexHeight / 2 - 20) + offsetY}px`, border: t.type === 'echo' ? '2px solid black' : 'none' }}>
                    <div className="absolute inset-0 pointer-events-none transition-transform duration-300" style={{ transform: `rotate(${(t.facing || 0) * 60}deg)` }}><div className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[8px] border-l-transparent border-r-transparent border-b-black absolute top-1 left-1/2 -translate-x-1/2"></div></div>
                    <span className="text-[11px] z-10 relative">{displayChar}</span>
                    {showHoverControls && (
                        <div className="absolute -bottom-14 flex gap-1 bg-[#0f172a]/95 p-1 border border-gray-600 rounded shadow-lg pointer-events-auto" style={{ zIndex: 50 }}>
                            <button className={`w-6 h-6 flex items-center justify-center text-xs font-bold border border-black ${canControlThisTok ? 'bg-[#1e293b] text-white hover:bg-white hover:text-black' : 'bg-gray-900 text-gray-600 cursor-not-allowed'}`} disabled={!canControlThisTok} onClick={(e) => rotateToken(e, t.id, -1)} title="Rotate Left">↶</button>
                            <button className={`w-6 h-6 flex items-center justify-center text-xs font-bold border border-black ${canControlThisTok ? 'bg-[#22c55e] text-black hover:bg-white' : 'bg-gray-900 text-gray-600 cursor-not-allowed'}`} disabled={!canControlThisTok} onClick={(e) => { e.stopPropagation(); primeTokenMove(t); }} title="Move Token">M</button>
                            <button className={`w-6 h-6 flex items-center justify-center text-xs font-bold border border-black ${canControlThisTok ? 'bg-[#1e293b] text-white hover:bg-white hover:text-black' : 'bg-gray-900 text-gray-600 cursor-not-allowed'}`} disabled={!canControlThisTok} onClick={(e) => rotateToken(e, t.id, 1)} title="Rotate Right">↷</button>
                            {isGM && <button className="bg-red-600 text-white w-6 h-6 flex items-center justify-center text-xs font-bold border border-black hover:bg-white hover:text-red-600 ml-1" onClick={(e) => deleteToken(e, t.id)} title="Delete Token">✕</button>}
                        </div>
                    )}
                </div>
            );
        });
    };

    const renderTokenLabels = () => {
        const hexGroups = {}; activeTokens.forEach(t => { if (t && t.pos !== undefined && t.pos !== null) { if (!hexGroups[t.pos]) hexGroups[t.pos] = []; hexGroups[t.pos].push(t); } });
        return activeTokens.map((t) => {
            if (!t || t.pos === undefined || t.pos === null || t.pos < 0 || t.pos >= 150) return null;
            const { x, y } = getHexCoords(t.pos); const orderInHex = hexGroups[t.pos] ? hexGroups[t.pos].findIndex(tok => tok && String(tok.id) === String(t.id)) : 0; const baseOffsetX = orderInHex > 0 ? orderInHex * 10 : 0; const baseOffsetY = orderInHex > 0 ? orderInHex * 10 : 0; const labelFanOffsetY = orderInHex > 0 ? (orderInHex * -42) : 0;
            let hpDisplay = null; let tBg = '#a855f7'; let activeStatusList = []; let isInactive = false;
            const isHovered = hoveredHex === t.pos;

            if (t.type === 'enemy') {
                const linkedEnemy = activeEnemies.find(e => e && String(e.uid) === String(t.refId));
                if (linkedEnemy) {
                    activeStatusList = [...safeArray(linkedEnemy.statuses)];
                    if (linkedEnemy.staggered) activeStatusList.push('STAGGERED');
                    let maxRange = 2; if (!linkedEnemy.isActive) isInactive = true;
                    safeArray(linkedEnemy.abilities).forEach(ability => { const ab = normalizeAbility(ability); if (ab.range) { const parts = String(ab.range).split('-'); const r = parts.length === 2 ? safeInt(parts[1]) : safeInt(parts[0]); if (r > maxRange) maxRange = r; } });
                    const activeGates = safeArray(linkedEnemy.currentBarriers).filter(b => safeInt(b) > 0);
                    const gateLabel = activeGates.length > 0 ? ` | GATES [${activeGates.join('][')}]` : '';
                    hpDisplay = ( <div className={`bg-[#0f172a]/95 text-[10px] font-bold px-2 py-1 border rounded flex flex-col items-center leading-none shadow-lg whitespace-nowrap ${isInactive ? 'opacity-40 grayscale' : ''}`} style={{ borderColor: '#a855f7', color: '#a855f7' }}> <span className="text-white mb-0.5">{String(linkedEnemy.name || 'Hostile')}</span> <span>T{linkedEnemy.tier || 1} | {String(linkedEnemy.affinity || 'Kinetic')} | RNG {maxRange} | {linkedEnemy.currentHp}/{linkedEnemy.maxHp || linkedEnemy.currentHp} HP{gateLabel}</span> </div> );
                }
            } else if (t.type === 'player') {
                const p = safePlayers[t.refId] || {};
                const downed = isAgentDowned(p);
                activeStatusList = safeArray(p.statuses);
                const fDP = safeInt(p.dpFront); const sDP = safeInt(p.dpSupport); const bDP = safeInt(p.dpBack);
                const pClass = getAgentClass(fDP, sDP, bDP);
                const derivedMaxHp = getDerivedMaxHp(p);
                tBg = downed ? '#ef4444' : (CLASS_COLORS[pClass] || '#d1d5db');
                const wpn = safeArmory.find(w => String(w.id) === String(p.weaponId || 'w01')) || safeArmory[0];
                hpDisplay = ( <div className="bg-[#0f172a]/95 text-[10px] font-bold px-2 py-1 border rounded flex flex-col items-center leading-none shadow-lg whitespace-nowrap" style={{ borderColor: tBg, color: tBg }}> <span className="text-white mb-0.5">{String(p.name || 'Agent')}{downed ? ' [DOWNED]' : ''}</span> <span>{pClass} | {String(p.affinity || 'Kinetic')} | RNG {wpn?.range || '1-3'} | {p.currentHp ?? derivedMaxHp}/{derivedMaxHp} HP | {p.resPool ?? 3} RES</span> </div> );
            } else if (t.type === 'echo') {
                tBg = '#e9d5ff';
                hpDisplay = ( <div className="bg-[#0f172a]/95 text-[10px] font-bold px-2 py-1 border rounded flex flex-col items-center leading-none shadow-lg whitespace-nowrap" style={{ borderColor: tBg, color: tBg }}> <span className="text-white mb-0.5">Tactical Echo</span> <span>{t.currentHp}/10 HP | Spell: {t.spell?.name || 'Action'}</span> </div> );
            }
            
            if (!hpDisplay) return null;
            return ( <div key={`label-${t.id}`} className={`absolute pointer-events-none flex flex-col items-center transition-opacity duration-300 ${isHovered ? 'opacity-20' : 'opacity-100'}`} style={{ zIndex: 100, left: `${x + (hexWidth / 2) + baseOffsetX}px`, top: `${y + (hexHeight / 2) - 30 + baseOffsetY + labelFanOffsetY}px`, transform: 'translate(-50%, -100%)' }}> {hpDisplay} {activeStatusList.length > 0 && !isInactive && ( <div className="mt-1 flex gap-1 flex-wrap justify-center"> {activeStatusList.map((st, i) => ( <span key={i} className={`text-white text-[8px] font-bold px-1 py-0.5 border shadow-md whitespace-nowrap ${getCoreState(st) === 'Downed' ? 'bg-red-900 border-red-400' : 'bg-purple-900 border-purple-500'}`}>{String(st)}</span> ))} </div> )} </div> );
        });
    };

    const renderSidebar = () => {
        if (selectedToken !== null) {
            const activeT = activeTokens.find(t => t && t.id === selectedToken);
            if (!activeT) return null;
            const isThisActiveToken = safeEnc.activeTokenId === String(activeT.id);
            const amIOwner = String(activeT.refId) === String(localId);
            const ownerIsActiveTurn = safeArray(safeEnc.initiativeQueue).length > 0
                ? activeTokens.some(tk => tk && tk.id === safeEnc.activeTokenId && tk.type === 'player' && String(tk.refId) === String(activeT.refId))
                : (safeEnc?.activeTurn === 'player' || currentRound === 0);

            if (activeT.type === 'echo') {
                const pObj = safePlayers[activeT.refId] || {};
                const ownerDowned = isAgentDowned(pObj);
                const canCommandEcho = isGM || (amIOwner && !ownerDowned && ownerIsActiveTurn && currentRound > 0);
                return (
                    <div className="w-full md:w-64 bg-[#1e293b] p-4 border border-[#e9d5ff] font-mono flex flex-col gap-3 shrink-0 h-full overflow-y-auto">
                        <div className="flex justify-between items-center border-b border-gray-700 pb-2 mb-2"> <span className="text-[#e9d5ff] font-bold tracking-widest uppercase">Tactical Echo</span> <button className="text-gray-400 hover:text-white" onClick={() => setSelectedToken(null)}>✕</button> </div>
                        <div className="text-white text-lg font-bold uppercase">Echo of {pObj.name || 'Agent'}</div>
                        <div className="bg-[#0f172a] border border-gray-700 p-2 text-center font-bold text-[#e9d5ff]"> <div className="text-gray-500 text-[10px] uppercase">Hit Points</div> <div className="flex items-center justify-center gap-2"> {isGM && <button className="text-gray-400 hover:text-white px-2 text-xl" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const newT = deepClone(safeArray(s.tokens)); const tIdx = newT.findIndex(tok => tok && tok.id === activeT.id); if (tIdx !== -1) newT[tIdx].currentHp = Math.max(0, newT[tIdx].currentHp - 1); return { ...s, tokens: newT }; }); }}>-</button>} <div className="text-2xl text-white">{activeT.currentHp}</div> {isGM && <button className="text-gray-400 hover:text-white px-2 text-xl" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const newT = deepClone(safeArray(s.tokens)); const tIdx = newT.findIndex(tok => tok && tok.id === activeT.id); if (tIdx !== -1) newT[tIdx].currentHp = Math.min(10, newT[tIdx].currentHp + 1); return { ...s, tokens: newT }; }); }}>+</button>} </div> </div>
                        <div className="mt-2 text-gray-400 text-xs uppercase font-bold tracking-wider">Loaded Spell</div>
                        <div className="bg-[#0f172a] border border-[#e9d5ff] p-2 text-xs relative flex flex-col">
                            <div className="font-bold text-[#e9d5ff] truncate">{activeT.spell?.name || 'Action'}</div>
                            <div className="text-white font-bold mb-1 mt-1 text-[10px]">Cost: -{activeT.spell?.cost || 0} Res (From Owner)</div>
                            <button className={`mt-2 w-full font-bold py-2 uppercase transition-colors ${!canCommandEcho ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-[#e9d5ff] text-black hover:bg-white'}`} disabled={!canCommandEcho} onClick={() => primeCard({ ...activeT.spell, name: `[Echo] ${activeT.spell.name}` }, false, activeT.spell.cost, activeT)}>
                                {ownerDowned ? 'OWNER DOWNED' : 'COMMAND ECHO: CAST'}
                            </button>
                        </div>
                        {(isGM || amIOwner) && ( <button className="w-full font-bold py-2 mt-4 uppercase text-xs border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors" onClick={(e) => deleteToken(e, activeT.id)}> Deconstruct Echo </button> )}
                    </div>
                );
            }

            if (activeT.type === 'player') {
                const p = safePlayers[activeT.refId] || {};
                const downed = isAgentDowned(p);
                const activeWeapon = safeArmory.find(w => String(w.id) === String(p.weaponId || 'w01')) || safeArmory[0];
                const fDP = safeInt(p.dpFront); const sDP = safeInt(p.dpSupport); const bDP = safeInt(p.dpBack);
                const pClass = getAgentClass(fDP, sDP, bDP);
                const pColor = downed ? '#ef4444' : (CLASS_COLORS[pClass] || '#d1d5db');
                const isSynergy = fDP >= (activeWeapon.reqF || 0) && sDP >= (activeWeapon.reqS || 0) && bDP >= (activeWeapon.reqB || 0);
                const calcBaseDmg = fDP + (activeWeapon.baseDmg || 0) + (isSynergy ? (activeWeapon.bonusDmg || 0) : 0);
                const derivedMaxHp = getDerivedMaxHp(p);
                const activeCoreStates = safeArray(p.statuses).map(st => getCoreState(st));
                const isStunned = activeCoreStates.includes('Stunned'); const isShocked = activeCoreStates.includes('Shocked'); const isImmobilized = activeCoreStates.includes('Immobilized'); const isBlind = activeCoreStates.includes('Blind');
                const canActNow = isGM || isThisActiveToken || currentRound === 0;
                const disableMovement = downed || isStunned || isImmobilized || !canActNow;
                const disableAttacks = downed || isStunned || !canActNow || currentRound === 0;
                
                return (
                    <div className="w-full md:w-64 bg-[#1e293b] p-4 border font-mono flex flex-col gap-3 shrink-0 h-full overflow-y-auto" style={{ borderColor: pColor }}>
                        {isThisActiveToken && (isGM || amIOwner) && currentRound > 0 && ( <button className="w-full bg-[#22c55e] text-black font-bold py-3 text-sm uppercase tracking-widest hover:bg-white transition-colors border-2 border-[#22c55e] animate-pulse mb-2" onClick={(e) => { e.stopPropagation(); advanceTurn(); }}> End Turn </button> )}
                        <div className="flex justify-between items-center border-b border-gray-700 pb-2 mb-2"><span className="font-bold tracking-widest uppercase" style={{ color: pColor }}>Player Uplink</span><button className="text-gray-400 hover:text-white" onClick={() => setSelectedToken(null)}>✕</button></div>
                        <div className="text-white text-xl font-bold uppercase flex justify-between items-center">{String(p.name || 'Agent')}<span className="text-[10px] px-2 py-0.5 bg-[#0f172a] border font-bold" style={{ borderColor: pColor, color: pColor }}>{pClass}</span></div>
                        {downed && <div className="bg-red-950 border border-red-500 text-red-300 text-[10px] font-bold uppercase text-center py-1 tracking-widest">⚠ Agent Downed (Heal to Revive)</div>}
                        
                        <div className="bg-[#0f172a] border border-gray-700 p-2 text-center font-bold flex flex-col gap-2" style={{ color: pColor }}>
                            <div className="flex items-center justify-between"> <div className="text-gray-500 text-[10px] uppercase">Hit Points</div> <div className="flex items-center gap-1"> {isGM && <button className="text-gray-400 hover:text-white px-2" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const pClone = deepClone(s.players || {}); if (pClone[activeT.refId]) { pClone[activeT.refId].currentHp = Math.max(0, (pClone[activeT.refId].currentHp ?? derivedMaxHp) - 1); syncDownedStatus(pClone[activeT.refId]); } return { ...s, players: pClone }; }); }}>-</button>} <div className="text-xl" style={{ color: pColor }}>{p.currentHp ?? derivedMaxHp} <span className="text-gray-600 text-sm">/</span> <span className="text-sm text-gray-500">{derivedMaxHp}</span></div> {isGM && <button className="text-gray-400 hover:text-white px-2" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const pClone = deepClone(s.players || {}); if (pClone[activeT.refId]) { pClone[activeT.refId].currentHp = Math.min(derivedMaxHp, (pClone[activeT.refId].currentHp ?? derivedMaxHp) + 1); syncDownedStatus(pClone[activeT.refId]); } return { ...s, players: pClone }; }); }}>+</button>} </div> </div>
                            <div className="w-full h-px bg-gray-700"></div>
                            <div className="flex items-center justify-between"> <div className="text-gray-500 text-[10px] uppercase" title="Remaining / Speed">Move Pts</div> <div className="flex items-center gap-1"> {isGM && <button className="text-gray-400 hover:text-white px-2" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const newT = deepClone(safeArray(s.tokens)); const tIdx = newT.findIndex(tok => tok && tok.id === activeT.id); if (tIdx !== -1) newT[tIdx].movementRemaining = Math.max(0, (newT[tIdx].movementRemaining ?? 3) - 1); return { ...s, tokens: newT }; }); }}>-</button>} <div className="text-xl" style={{ color: pColor }}>{downed ? 0 : (activeT.movementRemaining ?? activeT.speed ?? 3)} <span className="text-gray-600 text-sm">/</span> <span className="text-sm text-gray-500">{activeT.speed ?? 3}</span></div> {isGM && <button className="text-gray-400 hover:text-white px-2" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const newT = deepClone(safeArray(s.tokens)); const tIdx = newT.findIndex(tok => tok && tok.id === activeT.id); if (tIdx !== -1) newT[tIdx].movementRemaining = (newT[tIdx].movementRemaining ?? 3) + 1; return { ...s, tokens: newT }; }); }}>+</button>} </div> </div>
                        </div>

                        <div className="bg-[#1e293b] border border-gray-700 p-2 mt-1">
                            <div className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-1">Active States</div>
                            <div className="flex flex-wrap gap-1 mb-2"> {safeArray(p.statuses).length === 0 && <span className="text-xs text-gray-600">None.</span>} {safeArray(p.statuses).map((st, i) => ( <span key={i} title={STATE_DESCRIPTIONS[getCoreState(st)] || 'Active Status Check'} className="bg-purple-900 text-white text-[10px] px-1.5 py-0.5 border border-purple-500 flex items-center gap-1 cursor-help">{String(st)} {isGM && ( <button className="text-red-400 hover:text-white" onClick={() => pushUpdate(state => { const pClone = deepClone(state.players || {}); if (pClone[activeT.refId] && pClone[activeT.refId].statuses) { const removed = pClone[activeT.refId].statuses[i]; pClone[activeT.refId].statuses.splice(i, 1); if (getCoreState(removed) === 'Downed' && safeInt(pClone[activeT.refId].currentHp) <= 0) pClone[activeT.refId].currentHp = 1; } return { ...state, players: pClone }; })}>✕</button> )}</span> ))} </div>
                            {isGM && ( <div className="flex gap-1"> <select id="pState" className="flex-1 bg-[#0f172a] border border-gray-600 text-white text-xs p-1 outline-none"> <option value="">-- Add State --</option> {Object.keys(STATE_DESCRIPTIONS).filter(st => st !== 'Downed').map(st => <option key={st} value={st}>{st}</option>)} </select> <button className="bg-purple-600 text-white px-2 font-bold text-xs hover:bg-purple-500" onClick={() => { const el = document.getElementById('pState'); const val = el ? el.value : ''; if (val) { pushUpdate(state => { const pClone = deepClone(state.players || {}); if (pClone[activeT.refId]) pClone[activeT.refId].statuses = applyFormattedStatus(pClone[activeT.refId].statuses, val); return { ...state, players: pClone }; }); if (el) el.value = ''; } }}>+</button> </div> )}
                        </div>

                        {(isGM || amIOwner) && (
                            <div className="flex gap-2 mt-2">
                                <button className={`flex-1 font-bold py-1 uppercase text-xs transition-colors ${disableMovement ? 'bg-gray-800 text-gray-600 cursor-not-allowed' : 'bg-[#22c55e] text-black hover:bg-white'}`} disabled={disableMovement} onClick={() => primeTokenMove(activeT)}>Move</button>
                                <button className={`flex-1 font-bold py-1 uppercase text-[10px] border transition-colors ${(p.usedBasicAttack || disableAttacks || !isSynergy) ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-[#0f172a] text-white hover:bg-white hover:text-black'}`} style={{ borderColor: (p.usedBasicAttack || disableAttacks || !isSynergy) ? 'gray' : pColor }} disabled={p.usedBasicAttack || disableAttacks || !isSynergy} onClick={() => {
                                    if (!isGM && !isThisActiveToken) return alert("System Locked: It is not your turn.");
                                    if (!isGM && disableAttacks) return alert("System Locked: Agent is incapacitated.");
                                    if (!isGM && p.usedBasicAttack) return alert("System Locked: Basic attack already executed this turn.");
                                    if (!isGM && !isSynergy) return alert("System Locked: DP Requirements not met for equipped weapon.");
                                    const finalRange = isBlind ? '1' : (activeWeapon.range || '1-2');
                                    if (isBlind && !isGM) alert("Warning: BLIND state active. Targeting optics restricted to adjacent hexes.");
                                    pushUpdate(s => ({ ...s, activeAction: { type: 'target', isBasic: true, isImprovised: false, originalCost: 0, m: 0, coreMobility: '', effectName: '', terrain: '', desc: '', a: 0, u: 0, source: String(p.name || 'Player'), sourceId: String(activeT.refId), isEnemy: false, name: String(activeWeapon.name || 'Weapon Attack'), payload: 'damage', d: safeInt(calcBaseDmg), range: String(finalRange), elementRaw: String(activeWeapon.element || 'Kinetic'), elementCore: String(getCoreElement(activeWeapon.element || 'Kinetic')), effectCore: '', cost: 0, isEcho: false, isBlinkCast: false } }));
                                }}>{downed ? 'DOWNED' : (!isSynergy && !isGM) ? 'DP REQ FAILED' : disableAttacks ? 'LOCKED' : (p.usedBasicAttack ? 'EXHAUSTED' : 'BASIC ATTACK')}</button>
                            </div>
                        )}
                        
                        <div className="mt-2 text-gray-400 text-xs uppercase font-bold tracking-wider">Active Custom Cards</div>
                        {safeArray(p.customCards).length === 0 ? <div className="text-gray-600 text-xs">No cards loaded in HUD.</div> : null}
                        {safeArray(p.customCards).map(c => {
                            if (!c) return null; const dispRaw = c.elementRaw || c.element || 'Kinetic'; const dispCore = c.elementCore || getCoreElement(c.elementRaw || 'Kinetic'); const showType = (String(dispRaw).toLowerCase() !== String(dispCore).toLowerCase()) ? `${dispRaw} [Core: ${dispCore}]` : dispCore; const cardCost = safeInt(c.cost); const isNoFuel = (p.resPool ?? 3) < cardCost; const isShockBlocked = !isGM && isShocked && cardCost > 2; const coreMob = getCoreMobility(c.mobilityName || c.mobility || ''); const isBlinkCast = !c.isEcho && safeInt(c.m) > 0 && coreMob === 'Blink';
                            return (
                                <div key={c.id || Math.random()} className="bg-[#0f172a] border border-[#d1d5db] p-2 text-xs relative group flex flex-col">
                                    <div className="flex-1 pr-6 pb-2">
                                        <div className="font-bold text-[#d1d5db] truncate">{String(c.name || 'Custom Action')}</div>
                                        <div className="text-[9px] text-gray-400 uppercase tracking-widest mb-1 border-b border-gray-800 pb-1 truncate" title={showType}>Type: {showType}</div>
                                        <div className="text-white font-bold mb-1 mt-1 text-[10px]">Cost: -{cardCost} Res</div>
                                        {c.payload === 'heal' && <div className="text-[#22c55e] text-[10px] font-bold mt-1">Restorative (+Cleanse)</div>} {c.payload === 'battery' && <div className="text-[#d1d5db] text-[10px] font-bold mt-1">Energize</div>} {c.isEcho && <div className="text-[#a855f7] text-[10px] font-bold mt-1">Tactical Echo</div>} {c.effectName && <div title={STATE_DESCRIPTIONS[getCoreState(c.effectName)] || 'Active Status Check'} className="absolute top-2 right-2 text-purple-400 text-[10px] font-bold cursor-help">[{String(c.effectName)}]</div>} {c.terrain && <div className="text-yellow-500 text-[10px] font-bold mt-1">Terrain: [{String(c.terrain).toUpperCase()}]</div>} {safeInt(c.m) > 0 && <div className="text-blue-400 text-[10px] font-bold mt-1">Mobility: {safeInt(c.m)} [{coreMob.toUpperCase()}]</div>} {c.rangeMode === 'custom' && <div className="text-gray-400 text-[10px] font-bold mt-1">Range: {c.customRange} Hexes</div>}
                                        <button className={`mt-2 w-full font-bold py-1 uppercase transition-colors ${(isNoFuel || disableAttacks || isShockBlocked) ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-white hover:text-black'}`} disabled={isNoFuel || disableAttacks || isShockBlocked} onClick={() => primeCard(c, false, 0, activeT)}>{downed ? 'DOWNED' : isShockBlocked ? 'SHOCKED' : disableAttacks ? 'LOCKED' : (isNoFuel ? 'NO FUEL' : (isBlinkCast ? 'BLINK CAST' : 'TARGET SKILL'))}</button>
                                    </div>
                                    {(isGM || amIOwner) && <button className="absolute top-0 right-0 w-6 h-6 flex items-center justify-center bg-[#1e293b] border-l border-b border-gray-700 text-gray-400 hover:text-white hover:bg-red-800 transition-colors" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const pClone = deepClone(s.players || {}); if (pClone[activeT.refId]) pClone[activeT.refId].customCards = safeArray(pClone[activeT.refId].customCards).filter(item => item && String(item.id) !== String(c.id)); return { ...s, players: pClone }; }); }}>✕</button>}
                                </div>
                            );
                        })}
                    </div>
                );
            }

            if (activeT.type === 'enemy') {
                const linkedEnemy = activeEnemies.find(e => e && String(e.uid) === String(activeT.refId));
                if (!linkedEnemy) return <div className="w-full md:w-64 bg-[#1e293b] p-4 border border-red-500 font-mono text-red-500">Unlinked Enemy Token</div>;

                const isInactive = !linkedEnemy.isActive;
                const eCoreStates = safeArray(linkedEnemy.statuses).map(st => getCoreState(st));
                const isEnemyShocked = eCoreStates.includes('Shocked');
                const disableMovement = eCoreStates.includes('Stunned') || eCoreStates.includes('Immobilized');
                const disableAttacks = eCoreStates.includes('Stunned') || isInactive || currentRound === 0;
                const basicStrikeDmg = (safeInt(linkedEnemy.tier) || 1) * 2 + 2;
                const basicStrikeObj = { name: 'Basic Strike', cost: 0, payload: 'damage', value: basicStrikeDmg, element: linkedEnemy.affinity || 'Kinetic', range: '1-2', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' };
                const barSegments = safeArray(linkedEnemy.currentBarriers);
                const hasTemplateBarriers = safeArray(linkedEnemy.barriers).length > 0;

                return (
                    <div className="w-full md:w-64 bg-[#1e293b] p-4 border border-[#a855f7] font-mono flex flex-col gap-3 shrink-0 h-full overflow-y-auto">
                        {isThisActiveToken && isGM && currentRound > 0 && ( <button className="w-full bg-[#a855f7] text-black font-bold py-3 text-sm uppercase tracking-widest hover:bg-white transition-colors border-2 border-[#a855f7] animate-pulse mb-2" onClick={(e) => { e.stopPropagation(); advanceTurn(); }}> End Turn </button> )}
                        <div className="flex justify-between items-center border-b border-gray-700 pb-2 mb-2"><span className="text-[#a855f7] font-bold tracking-widest uppercase">Hostile Bio-Scan</span><button className="text-gray-400 hover:text-white" onClick={() => setSelectedToken(null)}>✕</button></div>
                        <div className="text-white text-lg font-bold uppercase">{String(linkedEnemy.name || 'Enemy')}</div>
                        {isInactive && <div className="text-[10px] bg-red-900/50 text-red-400 font-bold px-2 py-1 text-center uppercase tracking-widest border border-red-800">Delayed Phase Token</div>}
                        {linkedEnemy.staggered && <div className="text-[10px] bg-orange-950 text-orange-300 font-bold px-2 py-1 text-center uppercase tracking-widest border border-orange-500">Staggered (+50% Dmg Taken)</div>}
                        
                        <div className="bg-[#0f172a] border border-gray-700 p-2 text-center font-bold flex flex-col gap-2 text-[#a855f7]">
                            <div className="flex items-center justify-between"> <div className="text-gray-500 text-[10px] uppercase">Hit Points</div> <div className="flex items-center gap-1"> {isGM && <button className="text-gray-400 hover:text-white px-2" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const newE = deepClone(safeArray(s.encounter?.enemies)); const eIdx = newE.findIndex(en => en && String(en.uid) === String(activeT.refId)); if (eIdx !== -1) newE[eIdx].currentHp = Math.max(0, newE[eIdx].currentHp - 1); return { ...s, encounter: { ...s.encounter, enemies: newE } }; }); }}>-</button>} <div className="text-xl text-white">{linkedEnemy.currentHp}</div> {isGM && <button className="text-gray-400 hover:text-white px-2" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const newE = deepClone(safeArray(s.encounter?.enemies)); const eIdx = newE.findIndex(en => en && String(en.uid) === String(activeT.refId)); if (eIdx !== -1) newE[eIdx].currentHp += 1; return { ...s, encounter: { ...s.encounter, enemies: newE } }; }); }}>+</button>} </div> </div>
                            {(hasTemplateBarriers || barSegments.length > 0) && (
                                <>
                                    <div className="w-full h-px bg-gray-700"></div>
                                    <div className="flex flex-col gap-1">
                                        <div className="flex justify-between items-center text-[10px]">
                                            <span className="text-gray-500 uppercase">Phase Gates</span>
                                            {isGM && (
                                                <button className="text-[#38bdf8] hover:text-white uppercase text-[9px]" onClick={() => pushUpdate(s => { const newE = deepClone(safeArray(s.encounter?.enemies)); const eIdx = newE.findIndex(en => en && String(en.uid) === String(activeT.refId)); if (eIdx !== -1) { newE[eIdx].currentBarriers = [...safeArray(newE[eIdx].barriers)]; newE[eIdx].staggered = false; } return { ...s, encounter: { ...s.encounter, enemies: newE } }; })}>
                                                    ↻ Reset
                                                </button>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap gap-1 justify-center">
                                            {barSegments.map((bVal, bIdx) => (
                                                <div key={bIdx} className={`flex items-center gap-1 px-1.5 py-0.5 border text-[10px] ${safeInt(bVal) > 0 ? 'border-[#38bdf8] text-[#38bdf8] bg-[#1e293b]' : 'border-gray-800 text-gray-600 line-through'}`}>
                                                    {isGM && <button className="hover:text-white" onClick={() => pushUpdate(s => { const newE = deepClone(safeArray(s.encounter?.enemies)); const eIdx = newE.findIndex(en => en && String(en.uid) === String(activeT.refId)); if (eIdx !== -1 && newE[eIdx].currentBarriers) newE[eIdx].currentBarriers[bIdx] = Math.max(0, safeInt(newE[eIdx].currentBarriers[bIdx]) - 1); return { ...s, encounter: { ...s.encounter, enemies: newE } }; })}>-</button>}
                                                    <span>G{bIdx + 1}:{bVal}</span>
                                                    {isGM && <button className="hover:text-white" onClick={() => pushUpdate(s => { const newE = deepClone(safeArray(s.encounter?.enemies)); const eIdx = newE.findIndex(en => en && String(en.uid) === String(activeT.refId)); if (eIdx !== -1 && newE[eIdx].currentBarriers) { newE[eIdx].currentBarriers[bIdx] = safeInt(newE[eIdx].currentBarriers[bIdx]) + 1; newE[eIdx].staggered = false; } return { ...s, encounter: { ...s.encounter, enemies: newE } }; })}>+</button>}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                            <div className="w-full h-px bg-gray-700"></div>
                            <div className="flex items-center justify-between"> <div className="text-gray-500 text-[10px] uppercase" title="Remaining / Speed">Move Pts</div> <div className="flex items-center gap-1"> {isGM && <button className="text-gray-400 hover:text-white px-2" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const newT = deepClone(safeArray(s.tokens)); const tIdx = newT.findIndex(tok => tok && tok.id === activeT.id); if (tIdx !== -1) newT[tIdx].movementRemaining = Math.max(0, (newT[tIdx].movementRemaining ?? 3) - 1); return { ...s, tokens: newT }; }); }}>-</button>} <div className="text-xl text-[#a855f7]">{activeT.movementRemaining ?? activeT.speed ?? 3} <span className="text-gray-600 text-sm">/</span> <span className="text-sm text-gray-500">{activeT.speed ?? 3}</span></div> {isGM && <button className="text-gray-400 hover:text-white px-2" onClick={(e) => { e.stopPropagation(); pushUpdate(s => { const newT = deepClone(safeArray(s.tokens)); const tIdx = newT.findIndex(tok => tok && tok.id === activeT.id); if (tIdx !== -1) newT[tIdx].movementRemaining = (newT[tIdx].movementRemaining ?? 3) + 1; return { ...s, tokens: newT }; }); }}>+</button>} </div> </div>
                        </div>

                        <div className="bg-[#0f172a] border border-gray-700 p-2 mt-1">
                            <div className="flex justify-between items-center mb-1"><span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Active States</span>{linkedEnemy.affinity && <span className="text-[#a855f7] text-[10px] font-bold uppercase border border-[#a855f7] px-1">Type: {String(linkedEnemy.affinity)}</span>}</div>
                            <div className="flex flex-wrap gap-1 mb-2"> {safeArray(linkedEnemy.statuses).length === 0 && <span className="text-xs text-gray-600">None.</span>} {safeArray(linkedEnemy.statuses).map((st, i) => ( <span key={i} title={STATE_DESCRIPTIONS[getCoreState(st)] || 'Active Status Check'} className="bg-purple-900 text-white text-[10px] px-1.5 py-0.5 border border-purple-500 flex items-center gap-1 cursor-help">{String(st)} {isGM && ( <button className="text-red-400 hover:text-white" onClick={() => pushUpdate(s => { const newE = deepClone(safeArray(s.encounter?.enemies)); const eIdx = newE.findIndex(en => en && String(en.uid) === String(linkedEnemy.uid)); if (eIdx !== -1) { newE[eIdx].statuses = safeArray(newE[eIdx].statuses); newE[eIdx].statuses.splice(i, 1); } return { ...s, encounter: { ...s.encounter, enemies: newE } }; })}>✕</button> )}</span> ))} </div>
                            {isGM && ( <div className="flex gap-1"> <select id="eState" className="flex-1 bg-[#1e293b] border border-gray-600 text-white text-[10px] p-1 outline-none"> <option value="">-- Add State --</option> {Object.keys(STATE_DESCRIPTIONS).filter(st => st !== 'Downed').map(st => <option key={st} value={st}>{st}</option>)} </select> <button className="bg-gray-800 text-white px-2 text-[10px] font-bold border border-gray-600 hover:bg-[#d1d5db] hover:text-black transition-colors" onClick={() => { const el = document.getElementById('eState'); const val = el ? el.value : ''; if (val) { pushUpdate(s => { const newE = deepClone(safeArray(s.encounter?.enemies)); const eIdx = newE.findIndex(en => en && String(en.uid) === String(linkedEnemy.uid)); if (eIdx !== -1) newE[eIdx].statuses = applyFormattedStatus(newE[eIdx].statuses, val); return { ...s, encounter: { ...s.encounter, enemies: newE } }; }); if (el) el.value = ''; } }}>+</button> </div> )}
                        </div>

                        {isGM && ( <button className={`w-full font-bold py-2 mt-1 uppercase text-xs transition-colors ${disableMovement ? 'bg-gray-800 text-gray-600 cursor-not-allowed' : 'bg-[#22c55e] text-black hover:bg-white'}`} disabled={disableMovement} onClick={() => primeTokenMove(activeT)}>{disableMovement ? 'LOCKED' : 'Prime Movement'}</button> )}

                        <div className="mt-2 text-gray-400 text-xs uppercase font-bold tracking-wider">Actions &amp; Abilities</div>
                        <div className="bg-[#0f172a] border border-[#a855f7]/60 p-2 text-xs flex justify-between items-center">
                            <div>
                                <span className="text-white font-bold block">Basic Strike (0 RES)</span>
                                <span className="text-[10px] text-gray-400">{basicStrikeDmg} {linkedEnemy.affinity || 'Kinetic'} Dmg • RNG 1-2</span>
                            </div>
                            {isGM && (
                                <button
                                    className={`font-bold px-2 py-1 uppercase text-[10px] border transition-colors ${(disableAttacks || linkedEnemy.usedBasicStrike) ? 'bg-gray-800 text-gray-500 border-gray-700 cursor-not-allowed' : 'bg-[#d1d5db] text-black border-[#d1d5db] hover:bg-white'}`}
                                    disabled={disableAttacks || Boolean(linkedEnemy.usedBasicStrike)}
                                    onClick={() => primeHostileAbility(linkedEnemy, basicStrikeObj, false, null, true)}
                                >
                                    {disableAttacks ? 'LOCKED' : linkedEnemy.usedBasicStrike ? 'EXHAUSTED' : 'STRIKE'}
                                </button>
                            )}
                        </div>

                        {safeArray(linkedEnemy.abilities).map((ability, aIdx) => {
                            if (!ability) return null; const ab = normalizeAbility(ability);
                            const shockLock = isEnemyShocked && ab.cost > 2;
                            return (
                                <div key={aIdx} className="bg-[#0f172a] border border-gray-700 p-2 text-sm flex justify-between items-center relative gap-2">
                                    <div className="truncate">
                                        <span className="text-[#d1d5db] font-bold text-xs block truncate">{String(ab.name)}</span>
                                        <span className="text-[10px] text-gray-400 block">{ab.payload === 'heal' ? `Heal ${ab.value}` : ab.payload === 'battery' ? `+${ab.value} Res` : `${ab.value} ${ab.element} Dmg`} • RNG {ab.range}</span>
                                        {ab.effect && <span title={STATE_DESCRIPTIONS[getCoreState(ab.effect)] || 'State'} className="block text-purple-400 text-[10px] mt-0.5 cursor-help">[{String(ab.effect)}]</span>}
                                        {ab.terrain && <span className="block text-yellow-500 text-[10px] mt-0.5">Terrain: [{String(ab.terrain).toUpperCase()}]</span>}
                                        {safeInt(ab.m) > 0 && <span className="block text-sky-400 text-[10px] mt-0.5">{String(ab.mobility).toUpperCase()} {ab.m}</span>}
                                    </div>
                                    {isGM && (
                                        <button
                                            className={`font-bold px-2 py-1 uppercase text-[10px] border transition-colors shrink-0 ${(disableAttacks || shockLock) ? 'bg-gray-800 text-gray-500 border-gray-600 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-[#a855f7] hover:text-black border-gray-600'}`}
                                            disabled={disableAttacks || shockLock}
                                            onClick={() => {
                                                if (disableAttacks) return alert("System Locked: Entity is STUNNED or not yet active in this phase.");
                                                if (shockLock) return alert("System Locked: Hostile is SHOCKED (abilities over 2 Res blocked).");
                                                if (poolDisplay < ab.cost) return alert(`System Locked: Insufficient Hostile Resonance.\nRequired: ${ab.cost} RES\nCurrent Pool: ${poolDisplay} RES`);
                                                primeHostileAbility(linkedEnemy, ab, false, null, false);
                                            }}
                                        >
                                            {shockLock ? 'SHOCKED' : disableAttacks ? 'LOCKED' : `TARGET (${ab.cost}R)`}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                );
            }
        }

        if (!isGM) { return ( <div className="w-full md:w-56 bg-[#1e293b] p-4 border border-slate-700 font-mono flex flex-col gap-3 shrink-0 h-full"> <div className="text-gray-500 text-xs text-center mt-10 p-4 border border-dashed border-gray-700">Select a token on the grid to view its bio-scan.</div> </div> ); }

        return (
            <div className="w-full md:w-56 bg-[#1e293b] p-4 border border-slate-700 font-mono flex flex-col gap-2.5 shrink-0 h-full overflow-y-auto">
                <div className="text-[#d1d5db] font-bold tracking-widest uppercase">Terrain Brush</div>
                <div className="bg-[#0f172a] border border-gray-700 p-2">
                    <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Element Tag</label>
                    <select className="w-full bg-[#1e293b] border border-gray-600 p-1 text-white text-xs outline-none" value={brushElement} onChange={e => setBrushElement(e.target.value)}>
                        <option value="">Neutral (None)</option>
                        {Object.keys(ELEMENT_COLORS).filter(el => el !== 'Steam').map(el => <option key={el} value={el}>{el}</option>)}
                    </select>
                </div>
                <button className={`p-2 border text-xs text-left transition-colors ${paintBrush === 'minor' ? 'border-[#a855f7] bg-[#0f172a] text-white font-bold' : 'border-gray-700 text-gray-300 hover:bg-[#0f172a]'}`} onClick={() => setPaintBrush(paintBrush === 'minor' ? null : 'minor')}>🟨 Minor (2 Move)</button>
                <button className={`p-2 border text-xs text-left transition-colors ${paintBrush === 'major' ? 'border-[#a855f7] bg-[#0f172a] text-white font-bold' : 'border-gray-700 text-gray-300 hover:bg-[#0f172a]'}`} onClick={() => setPaintBrush(paintBrush === 'major' ? null : 'major')}>🟪 Major (5 EOT Dmg)</button>
                <button className={`p-2 border text-xs text-left transition-colors ${paintBrush === 'severe' ? 'border-[#a855f7] bg-[#0f172a] text-white font-bold' : 'border-gray-700 text-gray-300 hover:bg-[#0f172a]'}`} onClick={() => setPaintBrush(paintBrush === 'severe' ? null : 'severe')}>🟦 Severe (Wall/LoS)</button>
                <button className={`p-2 border text-xs text-left transition-colors ${paintBrush === 'clear' ? 'border-red-500 text-red-400 font-bold' : 'border-gray-700 text-gray-400 hover:bg-[#0f172a]'}`} onClick={() => setPaintBrush(paintBrush === 'clear' ? null : 'clear')}>✕ Clear Hex Tile</button>
                
                <div className="text-[#a855f7] font-bold mt-4 tracking-widest uppercase">Deploy Tokens</div>
                
                <div className="bg-[#0f172a] border border-gray-700 p-2 flex flex-col gap-2">
                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Deploy Linked Agent</div>
                    <select className="w-full bg-[#1e293b] border border-gray-600 p-1 text-white outline-none text-xs" value={draftPlayerId} onChange={e => setDraftPlayerId(e.target.value)}> <option value="">-- Select Player --</option> {Object.entries(safePlayers).map(([id, p]) => <option key={id} value={id}>{String(p?.name || 'Unnamed Agent')}</option>)} </select>
                    <div draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', JSON.stringify({ action: 'deploy', type: 'player', refId: draftPlayerId }))} className="w-full bg-[#d1d5db] text-black p-2 font-bold text-xs uppercase text-center cursor-grab active:cursor-grabbing hover:bg-white transition-colors">≡ Drag to Grid ≡</div>
                </div>

                <div className="bg-[#0f172a] border border-gray-700 p-2 flex flex-col gap-2 mt-1">
                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Deploy Hostile</div>
                    <select className="w-full bg-[#1e293b] border border-gray-600 p-1 text-white outline-none text-xs" value={draftEnemyId} onChange={e => setDraftEnemyId(e.target.value)}> <option value="">-- Select Hostile --</option> {activeEnemies.map(e => e && <option key={e.uid} value={e.uid}>{String(e.name)} (T{e.tier})</option>)} </select>
                    <div draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', JSON.stringify({ action: 'deploy', type: 'enemy', refId: draftEnemyId }))} className="w-full bg-[#a855f7] text-white p-2 font-bold text-xs uppercase text-center cursor-grab active:cursor-grabbing hover:bg-white hover:text-black transition-colors">≡ Drag to Grid ≡</div>
                </div>
            </div>
        );
    };

    const renderFCT = () => {
        return floatingTexts.map(fct => {
            if (!fct || fct.pos === undefined || fct.pos === null) return null;
            const { x, y } = getHexCoords(fct.pos);
            return ( <div key={fct.id} className="absolute z-[300] font-bold text-2xl pointer-events-none fct-anim whitespace-nowrap drop-shadow-xl" style={{ left: `${x + hexWidth / 2}px`, top: `${y}px`, color: fct.color, textShadow: '0px 0px 8px rgba(0,0,0,1), 0px 0px 4px rgba(0,0,0,1)' }}> {fct.text} </div> );
        });
    };

    return (
        <div className="flex flex-col md:flex-row gap-6 h-[75vh] relative">
            <style>{`
                @keyframes fctFloat { 0% { opacity: 0; transform: translate(-50%, -20%) scale(0.8); } 15% { opacity: 1; transform: translate(-50%, -80%) scale(1.2); } 80% { opacity: 1; transform: translate(-50%, -100%) scale(1); } 100% { opacity: 0; transform: translate(-50%, -120%) scale(0.9); } }
                .fct-anim { animation: fctFloat 2.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
                .telemetry-scroll::-webkit-scrollbar { width: 6px; }
                .telemetry-scroll::-webkit-scrollbar-track { background: #0f172a; }
                .telemetry-scroll::-webkit-scrollbar-thumb { background: #a855f7; border-radius: 3px; }
            `}</style>

            {renderSidebar()}
            
            <div className="flex-1 bg-[#05080a] border border-slate-700 overflow-hidden relative shadow-inner flex flex-col">
                
                {currentRound >= 4 && (
                    <div className="absolute top-20 right-4 bg-[#a855f7]/20 border border-[#a855f7] px-4 py-2 z-50 text-xs font-mono uppercase text-[#e9d5ff] shadow-[0_0_15px_rgba(168,85,247,0.5)] animate-pulse">
                        ⚡ RESONANCE SURGE ACTIVE (2X GEN)
                    </div>
                )}

                {isSectorClear && !activeAction && (
                    <div className="absolute bottom-4 right-4 z-50 bg-[#064e3b]/95 border-2 border-[#22c55e] p-3 font-mono shadow-[0_0_20px_rgba(34,197,94,0.35)] flex items-center gap-4">
                        <div>
                            <div className="text-[#4ade80] font-bold text-xs uppercase tracking-widest">✓ Sector Clear</div>
                            <div className="text-[10px] text-white">Banked Pool: +{pendingExp} EXP</div>
                        </div>
                        {isGM ? (
                            <button className="bg-[#22c55e] text-black font-bold px-3 py-1.5 text-[10px] uppercase hover:bg-white transition-colors" onClick={() => endEncounterFromGrid(true)}>
                                Release +{pendingExp} EXP
                            </button>
                        ) : (
                            <span className="text-[10px] text-gray-300 uppercase">Awaiting GM Debrief</span>
                        )}
                    </div>
                )}

                {isSquadWipe && !activeAction && (
                    <div className="absolute bottom-4 right-4 z-50 bg-red-950/95 border-2 border-red-500 p-3 font-mono shadow-[0_0_20px_rgba(239,68,68,0.4)] flex items-center gap-3 animate-pulse">
                        <div>
                            <div className="text-red-400 font-bold text-xs uppercase tracking-widest">⚠ Squad Wipe</div>
                            <div className="text-[10px] text-gray-200">All Deployed Agents Downed</div>
                        </div>
                        {isGM && (
                            <div className="flex gap-1.5">
                                <button className="bg-[#a855f7] text-black font-bold px-2.5 py-1.5 text-[10px] uppercase hover:bg-white" onClick={stabilizeSquadFromGrid}>Stabilize</button>
                                <button className="bg-red-600 text-white font-bold px-2.5 py-1.5 text-[10px] uppercase hover:bg-white hover:text-red-600" onClick={() => endEncounterFromGrid(false)}>Abort</button>
                            </div>
                        )}
                    </div>
                )}

                <div className="absolute bottom-4 left-4 w-72 md:max-w-[340px] flex flex-col z-50 h-56 pointer-events-auto">
                    <div className="bg-[#0f172a]/95 border border-gray-700 flex flex-col h-full shadow-[0_0_15px_rgba(0,0,0,0.6)]">
                        <div className="bg-[#1e293b] text-gray-300 text-[10px] font-bold uppercase px-3 py-1.5 tracking-widest border-b border-gray-700 shrink-0 flex justify-between">
                            <span>Combat Telemetry Log</span>
                            <span className="text-[#a855f7]">{safeArray(safeEnc.logFeed).length} Events</span>
                        </div>
                        <div ref={logContainerRef} className="telemetry-scroll flex-1 overflow-y-scroll p-3 space-y-2 text-[10px] text-gray-300 font-mono flex flex-col pointer-events-auto">
                            {safeArray(safeEnc.logFeed).slice().reverse().map(l => ( <div key={l.id} className="whitespace-pre-wrap border-b border-gray-800/70 pb-2">{l.text}</div> ))}
                            {safeArray(safeEnc.logFeed).length === 0 && <div className="text-gray-600 italic">Awaiting tactical events...</div>}
                        </div>
                    </div>
                </div>

                {renderInitiativeTracker()}

                <div className="absolute top-4 right-4 bg-[#0f172a] border border-gray-700 px-4 py-2 z-50 text-xs font-mono uppercase text-gray-400 shadow-md">
                    <div className="mb-1">Phase: <span className="font-bold text-white">{currentRound === 0 ? 'Deployment Phase' : `Round ${currentRound}`}</span></div>
                    <div className="border-t border-gray-700 pt-1 mt-1">Hostile Res: <span className="font-bold text-[#a855f7]">{poolDisplay}</span> | Banked: <span className="font-bold text-[#22c55e]">{pendingExp} XP</span></div>
                </div>

                {activeAction && activeAction.type === 'hijack_select' && activeAction.enemy && (
                    <div className="absolute top-14 left-1/2 -translate-x-1/2 border-2 px-6 py-3 z-50 flex items-center gap-6 shadow-lg bg-purple-950 border-purple-500 text-purple-200">
                        <div className="font-mono">
                            <span className="text-xs uppercase tracking-widest mb-1 text-purple-400 flex items-center gap-2">NEURAL LINK ESTABLISHED // Target: {String(activeAction.enemy.name)}</span>
                            <span className="font-bold text-xl uppercase tracking-wider block mb-1">Select Hostile Payload (0 RES)</span>
                            <div className="flex gap-2 mt-2 flex-wrap">
                                <button
                                    className="bg-black text-white px-3 py-2 text-[10px] font-bold border border-purple-500 hover:bg-purple-500 hover:text-white transition-colors uppercase"
                                    onClick={() => primeHostileAbility(activeAction.enemy, { name: 'Basic Strike', cost: 0, payload: 'damage', value: (safeInt(activeAction.enemy.tier) || 1) * 2 + 2, element: activeAction.enemy.affinity || 'Kinetic', range: '1-2', aoe: 0 }, true, activeAction.hijackControllerId, true)}
                                >
                                    Basic Strike
                                </button>
                                {safeArray(activeAction.enemy.abilities).map((ability, aIdx) => {
                                    if (!ability) return null; const ab = normalizeAbility(ability);
                                    return (
                                        <button key={aIdx} className="bg-black text-white px-3 py-2 text-[10px] font-bold border border-purple-500 hover:bg-purple-500 hover:text-white transition-colors uppercase" onClick={() => primeHostileAbility(activeAction.enemy, ab, true, activeAction.hijackControllerId, false)}>
                                            {String(ab.name)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <button className="font-bold px-4 py-2 uppercase tracking-wider text-sm border bg-red-600 text-white border-red-500 hover:bg-white hover:text-red-600 transition-colors" onClick={clearActiveAction}>Abort</button>
                    </div>
                )}

                {activeAction && activeAction.type !== 'hijack_select' && (
                    <div className={`absolute top-14 left-1/2 -translate-x-1/2 border-2 px-6 py-3 z-50 flex items-center gap-6 shadow-lg ${activeAction.isHijacked ? 'bg-purple-950 border-purple-500 text-purple-200 shadow-[0_0_20px_rgba(168,85,247,0.3)]' : activeAction.type === 'move' || activeAction.isBlinkCast ? 'bg-[#064e3b] border-[#22c55e] text-[#bbf7d0] shadow-[0_0_20px_rgba(34,197,94,0.3)]' : 'bg-red-950 border-red-500 text-red-200 shadow-[0_0_20px_rgba(255,0,0,0.3)]'}`}>
                        <div className="font-mono">
                            <span className={`text-xs uppercase tracking-widest mb-1 ${activeAction.isHijacked ? 'text-purple-400' : activeAction.type === 'move' || activeAction.isBlinkCast ? 'text-[#4ade80]' : 'text-red-400'} flex items-center gap-2`}>{activeAction.isHijacked ? 'Neural Hijack Active' : activeAction.type === 'move' ? 'Movement Array Active' : activeAction.isBlinkCast ? 'Blink Cast Array Active' : 'Targeting Array Active'} // Source: {String(activeAction.source || 'Player')}</span>
                            <span className="font-bold text-xl uppercase tracking-wider block mb-1">{activeAction.type === 'move' ? 'Repositioning' : activeAction.isBlinkCast ? `${String(activeAction.name)} [Blink ${safeInt(activeAction.blinkRange) || 1}]` : String(activeAction.name || 'Action')}</span>
                            {activeAction.type !== 'move' && (
                                <div className="text-[10px] mt-1 flex gap-3 flex-wrap font-bold text-gray-300 items-center">
                                    {activeAction.isImprovised && <span className="text-[#ff6600] animate-pulse uppercase">⚠ IMPROVISED (1d6) ⚠</span>}
                                    {activeAction.payload === 'heal' && <span className="text-[#22c55e]">PAYLOAD: RESTORATIVE (+CLEANSE)</span>}
                                    {activeAction.payload === 'battery' && <span className="text-[#d1d5db]">PAYLOAD: ENERGIZE</span>}
                                    {activeAction.isEcho && !activeAction.isEchoSpellCast && <span className="text-[#a855f7]">TACTICAL ECHO DEPLOYMENT</span>}
                                    {activeAction.d !== undefined && <span>VAL: {safeInt(activeAction.d)}</span>}
                                    {activeAction.elementCore && <span className="text-[#d1d5db]">TYPE: {(activeAction.elementRaw && String(activeAction.elementRaw).toLowerCase() !== String(activeAction.elementCore).toLowerCase()) ? `${activeAction.elementRaw} [Core: ${activeAction.elementCore}]` : String(activeAction.elementCore)}</span>}
                                    {activeAction.a !== undefined && <span>AoE: {(activeAction.isEcho && !activeAction.isEchoSpellCast) ? '0 (SINGLE TILE ANCHOR)' : (activeAction.a === 'line3' ? '3-HEX LINE' : activeAction.a === 'cluster3' ? '3-HEX CLUSTER' : `${activeAction.a} RADIUS`)}</span>}
                                    {activeAction.effectName && <span className="text-purple-400">STATE: [{String(activeAction.effectName)}]</span>}
                                    {activeAction.terrain && <span className="text-yellow-400">TERRAIN: [{String(activeAction.terrain).toUpperCase()}]</span>}
                                    {safeInt(activeAction.m) > 0 && !activeAction.isBlinkCast && <span className="text-sky-400">VECTOR: {safeInt(activeAction.m)} [{String(activeAction.coreMobility || '').toUpperCase()}]</span>}
                                    {(activeAction.a === 'line3' || activeAction.a === 'cluster3' || activeAction.coreMobility === 'Push' || activeAction.coreMobility === 'Pull') && (
                                        <div className="flex gap-2 ml-2"> <button className="bg-gray-800 text-white px-2 py-1 text-[10px] font-bold border border-gray-600 hover:bg-white hover:text-black uppercase cursor-pointer pointer-events-auto" onClick={(e) => { e.stopPropagation(); setAoeRotation(r => (r - 1 + 6) % 6); }}>↶ Rotate (Q)</button> <button className="bg-gray-800 text-white px-2 py-1 text-[10px] font-bold border border-gray-600 hover:bg-white hover:text-black uppercase cursor-pointer pointer-events-auto" onClick={(e) => { e.stopPropagation(); setAoeRotation(r => (r + 1) % 6); }}>↷ Rotate (R)</button> </div>
                                    )}
                                </div>
                            )}
                        </div>
                        <button className={`font-bold px-4 py-2 uppercase tracking-wider text-sm border transition-colors cursor-pointer pointer-events-auto ${activeAction.type === 'move' || activeAction.isBlinkCast ? 'bg-[#166534] text-white border-[#22c55e] hover:bg-white hover:text-[#166534]' : 'bg-red-600 text-white border-red-500 hover:bg-white hover:text-red-600'}`} onClick={clearActiveAction}>Clear</button>
                    </div>
                )}
                
                <div className="flex-1 overflow-auto p-4 md:p-10 relative">
                    <div className="relative mx-auto mt-10" style={{ width: boardWidth, height: boardHeight }}>
                        {renderHexBackgrounds()}
                        {renderTargetPreviews()}
                        {renderTokens()}
                        {renderTokenLabels()}
                        {renderFCT()}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function GridBoard(props) { return ( <GridBoardErrorBoundary> <GridBoardInner {...props} /> </GridBoardErrorBoundary> ); }