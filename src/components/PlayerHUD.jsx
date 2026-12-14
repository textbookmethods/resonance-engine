/* eslint-disable */
import React, { useState } from 'react';
import { armory } from '../data/armory';

const safeArmory = (Array.isArray(armory) && armory.length > 0)
    ? armory
    : [{ id: 'w01', name: 'Standard Line Repeater', range: '1-3', baseDmg: 3 }];

const CLASS_COLORS = {
    Paragon: '#38bdf8',
    Vanguard: '#ef4444',
    Paladin: '#eab308',
    Sniper: '#22c55e',
    Conduit: '#a855f7',
    Skirmisher: '#f97316',
    Saboteur: '#ec4899',
    Rookie: '#d1d5db'
};

const ELEMENT_DICTIONARY = {
    'thermal': ['fire', 'heat', 'magma', 'lava', 'ash', 'plasma', 'steam', 'solar', 'sun', 'flame', 'pyro', 'scorch', 'burn', 'inferno', 'ignition'],
    'cryo': ['ice', 'cold', 'frost', 'snow', 'water', 'liquid', 'ocean', 'glacier', 'hydro', 'aqua', 'chill', 'blizzard', 'freeze', 'arctic'],
    'electro': ['lightning', 'electric', 'spark', 'thunder', 'magnetic', 'storm', 'volt', 'shock', 'galvanic', 'energy', 'emp'],
    'toxic': ['poison', 'acid', 'venom', 'decay', 'rot', 'radiation', 'bio', 'gas', 'smog', 'plague', 'blight', 'corrosive', 'noxious', 'viral', 'chemical'],
    'radiant': ['light', 'holy', 'divine', 'healing', 'spirit', 'luminous', 'glow', 'life', 'order', 'sacred', 'blessed', 'purify', 'stellar'],
    'void': ['dark', 'shadow', 'space', 'gravity', 'time', 'cosmic', 'null', 'psychic', 'mind', 'mental', 'chaos', 'entropy', 'abyss', 'astral', 'telekinetic', 'warp'],
    'kinetic': ['physical', 'force', 'bludgeoning', 'piercing', 'slashing', 'earth', 'stone', 'rock', 'wind', 'air', 'pressure', 'metal', 'steel', 'sand', 'dust', 'aero', 'geo', 'sound', 'sonic', 'acoustic', 'seismic', 'blood']
};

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

const MOBILITY_DICTIONARY = {
    'Blink': ['blink', 'teleport', 'jump'],
    'Push': ['push', 'repel', 'throw'],
    'Pull': ['pull', 'attract', 'draw']
};

const CLASS_AFFINITIES = {
    'Paragon': { states: ['Shielded', 'Haste', 'Vulnerable'] },
    'Vanguard': { states: ['Knockdown', 'Bleed', 'Shielded', 'Burn', 'Execute'] },
    'Sniper': { states: ['Vulnerable', 'Blind', 'Bleed', 'Execute', 'Evasive'] },
    'Conduit': { states: ['Stunned', 'Shocked', 'Shielded', 'Haste', 'Immobilized'] },
    'Paladin': { states: ['Shielded', 'Burn', 'Knockdown', 'Invulnerable'] },
    'Saboteur': { states: ['Immobilized', 'Blind', 'Slowed', 'Shocked', 'Vulnerable', 'Poisoned'] },
    'Skirmisher': { states: ['Haste', 'Evasive', 'Bleed', 'Slowed'] },
    'Rookie': { states: ['Haste', 'Bleed'] }
};

const ELEMENT_DESCRIPTIONS = {
    'Kinetic': 'Physical force, bludgeoning, slashing, earth, wind, sonic.',
    'Thermal': 'Heat, fire, plasma, magma, solar.',
    'Cryo': 'Cold, ice, water, frost, glacier.',
    'Electro': 'Lightning, electricity, magnetic, EMP.',
    'Toxic': 'Poison, acid, radiation, viral decay.',
    'Radiant': 'Light, holy, restoration, luminous order.',
    'Void': 'Dark, gravity, space-time, psychic entropy.'
};

const STATE_DESCRIPTIONS = {
    'Downed': 'Incapacitated at 0 HP. Cannot move, act, or defend until healed above 0 HP.',
    'Hijacked': 'Unit is controlled by opposing network.',
    'Execute': 'Instantly reduces Barriers and HP to 0. Bypasses Invulnerable/Shields.',
    'Bleed': 'Deals 1 True Damage at End of Turn (3 Turns). Cleansed by Restorative payloads.',
    'Burn': 'Deals 2 Thermal Damage at End of Turn (3 Turns). Extinguished by Cryo or Restorative payloads.',
    'Poisoned': 'Halves healing received. Deals 1 Toxic Damage at End of Turn (3 Turns). Cleansed by Restorative payloads.',
    'Immobilized': 'Movement reduced to 0. Anchored against Push/Pull.',
    'Stunned': 'Movement reduced to 0. Cannot act. Defenses drop to 0.',
    'Shielded': 'Energy barrier mitigating 5 incoming damage on next hit.',
    'Vulnerable': 'Takes 1.5x damage from next hit and triggers Exploit.',
    'Knockdown': 'Movement halved. Adjacent melee attacks against unit gain Flanking.',
    'Blind': 'Targeting range restricted to 1. AoE radius becomes 0.',
    'Haste': '+2 Movement Points until End of Turn.',
    'Slowed': '-2 Movement Points until End of Turn.',
    'Shocked': 'Cannot use abilities costing more than 2 Res.',
    'Evasive': 'Automatically triggers Backline Evasion against next non-Flanking/non-AoE hit.',
    'Invulnerable': 'Negates all incoming damage from next non-Execute hit.'
};

const ELEMENT_STATE_MAP = {
    'Kinetic': ['Bleed', 'Immobilized', 'Stunned', 'Shielded', 'Vulnerable', 'Knockdown', 'Evasive'],
    'Thermal': ['Burn', 'Blind', 'Vulnerable', 'Execute'],
    'Cryo': ['Slowed', 'Immobilized', 'Stunned', 'Shielded'],
    'Electro': ['Shocked', 'Stunned', 'Haste', 'Blind', 'Hijacked'],
    'Toxic': ['Poisoned', 'Blind', 'Vulnerable'],
    'Radiant': ['Blind', 'Haste', 'Shielded', 'Invulnerable'],
    'Void': ['Execute', 'Evasive', 'Blind', 'Slowed', 'Immobilized', 'Hijacked']
};

const STATE_TIERS = {
    'Bleed': 1, 'Burn': 1, 'Poisoned': 1, 'Haste': 1, 'Slowed': 1,
    'Knockdown': 3, 'Blind': 3, 'Shielded': 3, 'Vulnerable': 3, 'Shocked': 3, 'Evasive': 3,
    'Immobilized': 5, 'Stunned': 5, 'Invulnerable': 5,
    'Execute': 10, 'Hijacked': 10
};

const safeInt = (val) => isNaN(parseInt(val, 10)) ? 0 : parseInt(val, 10);
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));
const safeArray = (arr) => {
    if (!arr) return [];
    if (Array.isArray(arr)) return arr.filter(i => i !== null && i !== undefined);
    if (typeof arr === 'object') return Object.values(arr).filter(i => i !== null && i !== undefined);
    return [];
};

const getPoolValue = (enc) => {
    if (enc && typeof enc.enemyPoolTotal === 'number' && !isNaN(enc.enemyPoolTotal)) return Math.max(0, Math.floor(enc.enemyPoolTotal));
    if (enc && enc.enemyPoolTotal !== undefined && enc.enemyPoolTotal !== null && !isNaN(parseInt(enc.enemyPoolTotal, 10))) return Math.max(0, parseInt(enc.enemyPoolTotal, 10));
    return 10;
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

const detectCoreElementFromText = (input) => {
    if (!input) return null;
    const clean = String(input).toLowerCase().trim();
    if (!clean) return null;
    const tokens = clean.split(/[\s\-_/]+/);
    for (const [core, synonyms] of Object.entries(ELEMENT_DICTIONARY)) {
        if (core === clean || tokens.includes(core) || synonyms.some(s => clean === s || tokens.includes(s) || clean.includes(s))) {
            return core.charAt(0).toUpperCase() + core.slice(1);
        }
    }
    return null;
};

const getCoreElement = (input, fallback = 'Kinetic') => detectCoreElementFromText(input) || fallback;

const getCoreMobility = (input) => {
    if (!input) return '';
    const clean = String(input).toLowerCase().trim();
    for (const [core, synonyms] of Object.entries(MOBILITY_DICTIONARY)) {
        if (core.toLowerCase() === clean || synonyms.some(s => clean.includes(s))) return core;
    }
    return String(input);
};

const getAgentClass = (front, supp, back) => {
    if (front >= 6 && supp >= 6 && back >= 6) return 'Paragon';
    if (front >= 10) return 'Vanguard';
    if (supp >= 10) return 'Conduit';
    if (back >= 10) return 'Sniper';
    if (front >= 5 && supp >= 5) return 'Paladin';
    if (front >= 5 && back >= 5) return 'Skirmisher';
    if (supp >= 5 && back >= 5) return 'Saboteur';
    return 'Rookie';
};

const getClassSynergyStates = (activeClass, playerAffinity) => {
    const baseStates = CLASS_AFFINITIES[activeClass]?.states || CLASS_AFFINITIES['Rookie'].states;
    if (activeClass === 'Paragon') {
        return Array.from(new Set([...baseStates, ...(ELEMENT_STATE_MAP[playerAffinity] || [])]));
    }
    return baseStates;
};

const getAutomatedAffinity = (playerAffinity, activeClass, wpnElement, spellElementCore, spellEffectCore, uValue) => {
    const allowedStates = getClassSynergyStates(activeClass, playerAffinity);
    const isWpnSyn = wpnElement === spellElementCore;
    const isEleSyn = playerAffinity === spellElementCore;
    const isStateSyn = Boolean(spellEffectCore && allowedStates.includes(spellEffectCore));
    const pElem = playerAffinity ? String(playerAffinity).toLowerCase() : 'kinetic';
    const sElem = spellElementCore ? String(spellElementCore).toLowerCase() : 'kinetic';
    const isOpposed =
        (sElem === 'toxic' && pElem === 'thermal') ||
        (sElem === 'thermal' && pElem === 'cryo') ||
        (sElem === 'cryo' && pElem === 'toxic') ||
        (sElem === 'radiant' && pElem === 'void') ||
        (sElem === 'void' && pElem === 'radiant') ||
        (sElem === 'electro' && pElem === 'kinetic') ||
        (sElem === 'kinetic' && pElem === 'electro');
    if (isOpposed) return { alpha: 2.0, label: 'Resistance (Opposed RPS Element)' };
    if (uValue >= 5 && !isStateSyn) return { alpha: 2.0, label: 'Resistance (Untrained High-Tier State)' };
    if (isEleSyn || isStateSyn || isWpnSyn) {
        return {
            alpha: 0.75,
            label: `Synergy (${isEleSyn ? 'Innate Affinity' : (isStateSyn ? `${activeClass} State Synergy` : 'Weapon Synergy')})`
        };
    }
    return { alpha: 1.0, label: 'Neutral (No Direct Alignment)' };
};

const getAoeCost = (a) => {
    if (a === 'line3' || a === 'cluster3') return 1;
    const n = parseInt(a, 10) || 0;
    return n * n;
};

const formatWeaponBonus = (w) => {
    if (!w) return 'None';
    if (w.bonusDesc) return w.bonusDesc;
    const parts = [];
    if (w.bonusDmg) parts.push(`+${w.bonusDmg} Dmg`);
    if (w.bonusFront) parts.push(`+${w.bonusFront} Parry`);
    if (w.bonusSupp) parts.push(`+${w.bonusSupp} Intercept`);
    if (w.bonusBack) parts.push(`+${w.bonusBack} Evade`);
    return parts.length > 0 ? parts.join(', ') : 'None';
};

class PlayerHUDErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { hasError: false, error: null }; }
    static getDerivedStateFromError(error) { return { hasError: true, error }; }
    componentDidCatch(error, errorInfo) { console.error("PlayerHUD Error:", error, errorInfo); }
    render() {
        if (this.state.hasError) {
            return (
                <div className="bg-[#0f172a] border border-red-600 p-8 font-mono text-slate-200 flex flex-col items-center justify-center text-center space-y-4 m-10">
                    <h2 className="text-2xl font-bold text-red-500 uppercase tracking-widest">⚠ Agent HUD Recovered</h2>
                    <p className="text-xs text-gray-400 max-w-md">Character Uplink experienced a sync anomaly: {String(this.state.error?.message || 'Data stream interrupted')}</p>
                    <button className="bg-red-600 text-black font-bold px-6 py-3 uppercase text-xs hover:bg-white transition-colors" onClick={() => this.setState({ hasError: false })}>
                        Reboot Agent Uplink
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

function PlayerHUDInner({ players = {}, localId, encounter = {}, tokens = [], pushUpdate }) {
    const [builder, setBuilder] = useState({
        name: '',
        elementCore: 'Kinetic',
        elementFlavor: '',
        payload: 'damage',
        d: 0,
        u: 0,
        a: 0,
        effectName: '',
        desc: '',
        terrain: '',
        m: 0,
        mobilityName: '',
        isEcho: false,
        rangeMode: 'weapon',
        customRange: 1
    });
    const [riftValue, setRiftValue] = useState(1);

    const rawPlayer = players[localId];
    const player = rawPlayer || {
        name: 'Agent',
        weaponId: 'w01',
        xp: 0,
        currentHp: 20,
        dpFront: 0,
        dpSupport: 0,
        dpBack: 0,
        resPool: 3,
        customCards: [],
        savedSkills: [],
        statuses: [],
        affinityRaw: 'Kinetic',
        affinity: 'Kinetic',
        affinityLocked: false
    };

    const safePush = (updater) => { if (typeof pushUpdate === 'function') pushUpdate(updater); };
    const updatePlayer = (key, val) => safePush(s => ({ ...s, players: { ...(s.players || {}), [localId]: { ...(s.players?.[localId] || {}), [key]: val } } }));
    
    const currentRound = safeInt(encounter?.round);
    const isDeploymentPhase = currentRound === 0;
    const isSurge = currentRound >= 4;
    const pendingExp = safeInt(encounter?.pendingExp);
    const hostilePool = getPoolValue(encounter);
    const isSectorClear = currentRound > 0 && safeArray(encounter?.enemies).length === 0;

    const currentRes = player.resPool !== undefined ? safeInt(player.resPool) : 3;
    const myToken = safeArray(tokens).find(t => t && t.type === 'player' && String(t.refId) === String(localId));

    const front = safeInt(player.dpFront);
    const supp = safeInt(player.dpSupport);
    const back = safeInt(player.dpBack);
    const xp = Math.max(safeInt(player.xp), safeInt(player.exp));
    const earnedDp = 5 + Math.floor(xp / 10);
    const spentDp = front + supp + back;
    const availDp = earnedDp - spentDp;

    const activeClass = getAgentClass(front, supp, back);
    const classColor = CLASS_COLORS[activeClass] || '#d1d5db';

    const derivedMaxHp = 20 + (front * 3) + (supp * 2) + (back * 1);
    const currentHpVal = player.currentHp !== undefined ? safeInt(player.currentHp) : derivedMaxHp;
    const statuses = safeArray(player.statuses);
    const activeCoreStates = statuses.map(st => getCoreState(st));
    const isDowned = currentHpVal <= 0 || activeCoreStates.includes('Downed');
    const isStunned = activeCoreStates.includes('Stunned');
    const isShocked = activeCoreStates.includes('Shocked');
    const isBlind = activeCoreStates.includes('Blind');

    let isMyTurn = false;
    const initQueueActive = safeArray(encounter?.initiativeQueue).length > 0;
    if (!isDowned) {
        if (initQueueActive) {
            if (myToken && encounter?.activeTokenId === String(myToken.id)) isMyTurn = true;
        } else {
            isMyTurn = encounter?.activeTurn === 'player' || isDeploymentPhase;
        }
    }

    const activeWeapon = safeArmory.find(w => String(w.id) === String(player.weaponId || 'w01')) || safeArmory[0];
    const isSynergy = front >= (activeWeapon.reqF || 0) && supp >= (activeWeapon.reqS || 0) && back >= (activeWeapon.reqB || 0);

    let bonusDmg = 0; let bonusFront = 0; let bonusSupp = 0; let bonusBack = 0;
    if (isSynergy) {
        bonusDmg = activeWeapon.bonusDmg || 0;
        bonusFront = activeWeapon.bonusFront || 0;
        bonusSupp = activeWeapon.bonusSupp || 0;
        bonusBack = activeWeapon.bonusBack || 0;
    }

    const calcBaseDmg = front + (activeWeapon.baseDmg || 0) + bonusDmg;
    const calcFrontParry = front + (activeWeapon.baseDmg || 0) + bonusFront;
    const calcSuppIntercept = supp + 3 + bonusSupp;
    const calcBackEvasion = back + 3 + bonusBack;

    const builderCoreElement = builder.elementCore || 'Kinetic';
    const trimmedFlavor = (builder.elementFlavor || '').trim();
    const builderElementRaw = trimmedFlavor || builderCoreElement;
    const builderCoreState = getCoreState(builder.effectName);
    const builderStateCost = builder.effectName ? (STATE_TIERS[builderCoreState] || 0) : 0;
    const weaponCoreElement = getCoreElement(activeWeapon.element || 'Kinetic', 'Kinetic');
    const activeAffinity = player.affinityLocked
        ? (player.affinity || 'Kinetic')
        : getCoreElement(player.affinityRaw || player.affinity || 'Kinetic', player.affinity || 'Kinetic');

    const affinityData = getAutomatedAffinity(activeAffinity, activeClass, weaponCoreElement, builderCoreElement, builderCoreState, builderStateCost);
    const tCost = builder.terrain === 'minor' ? 1 : builder.terrain === 'clear' ? 2 : builder.terrain === 'major' ? 3 : builder.terrain === 'severe' ? 5 : 0;
    const rCost = builder.rangeMode === 'custom' ? safeInt(builder.customRange) : 0;
    const calcCost = Math.ceil(affinityData.alpha * (safeInt(builder.d) + builderStateCost + tCost + safeInt(builder.m) + getAoeCost(builder.a) + rCost));
    
    const disableDefenses = isStunned || isDowned;
    const disableAttacks = isStunned || isDowned;
    const lockImprovise = disableAttacks || isDeploymentPhase || !isMyTurn || currentRes < 1;

    const resRoom = Math.max(0, 10 - currentRes);
    const hpRoom = Math.max(0, currentHpVal - 1);
    const maxRift = Math.min(10, resRoom, hpRoom);
    const effectiveRift = maxRift > 0 ? Math.min(riftValue, maxRift) : 1;
    const canRiftWalk = isMyTurn && !isDeploymentPhase && !disableAttacks && maxRift > 0;

    const adjustDP = (statKey, delta) => {
        if (!isDeploymentPhase) return alert("System Locked: Discipline Points can only be reallocated during the Deployment Phase (Round 0).");
        safePush(s => {
            const pObj = { ...(s.players?.[localId] || {}) };
            const curVal = safeInt(pObj[statKey]);
            const nextVal = Math.max(0, curVal + delta);
            if (delta > 0 && availDp <= 0) return s;
            pObj[statKey] = nextVal;
            const nF = safeInt(pObj.dpFront); const nS = safeInt(pObj.dpSupport); const nB = safeInt(pObj.dpBack);
            pObj.currentHp = 20 + (nF * 3) + (nS * 2) + (nB * 1);
            pObj.statuses = safeArray(pObj.statuses).filter(st => getCoreState(st) !== 'Downed');
            return { ...s, players: { ...(s.players || {}), [localId]: pObj } };
        });
    };

    const refreshTurn = () => {
        if (initQueueActive && !isDeploymentPhase) return;
        safePush(s => {
            const newP = { ...(s.players?.[localId] || {}), usedParry: false, usedIntercept: false, usedEvade: false, usedBasicAttack: false };
            const newT = deepClone(safeArray(s.tokens));
            const tIdx = newT.findIndex(t => t && t.type === 'player' && String(t.refId) === String(localId));
            if (tIdx !== -1) newT[tIdx].movementRemaining = isDowned ? 0 : (newT[tIdx].speed ?? 3);
            return { ...s, players: { ...(s.players || {}), [localId]: newP }, tokens: newT };
        });
    };

    const respecAgent = () => {
        if (window.confirm('Reset this Agent to Base Spec? (Clears all DP to 0, heals to 20, clears states, and purges active HUD cards)')) {
            safePush(s => ({
                ...s,
                players: {
                    ...(s.players || {}),
                    [localId]: { ...(s.players?.[localId] || {}), dpFront: 0, dpSupport: 0, dpBack: 0, currentHp: 20, resPool: 3, statuses: [], customCards: [] }
                }
            }));
        }
    };

    const executeRiftWalk = () => {
        if (isDowned) return alert("System Locked: Agent is DOWNED at 0 HP.");
        if (!isMyTurn || isDeploymentPhase) return alert("System Locked: Rift Walk requires an active combat turn.");
        if (isStunned) return alert("System Locked: Agent is STUNNED.");
        if (currentRes >= 10) return alert("Resonance pool is already at soft-cap capacity (10/10).");
        if (currentHpVal <= effectiveRift) return alert("Warning: Overclock sacrifice would be fatal. Rift Walk aborted.");
        safePush(s => {
            const pClone = deepClone(s.players || {});
            if (pClone[localId]) {
                const curHp = pClone[localId].currentHp ?? derivedMaxHp;
                if (curHp <= effectiveRift) return s;
                pClone[localId].currentHp = curHp - effectiveRift;
                pClone[localId].resPool = Math.min(10, (pClone[localId].resPool ?? 3) + effectiveRift);
            }
            const logEntry = {
                id: Date.now().toString() + Math.random().toString(),
                text: `>> RIFT WALK: ${pClone[localId]?.name || 'Agent'} sacrificed ${effectiveRift} HP to generate +${effectiveRift} Resonance!`
            };
            return { ...s, players: pClone, encounter: { ...(s.encounter || {}), logFeed: [...safeArray(s.encounter?.logFeed), logEntry].slice(-50) } };
        });
    };

    const handleCoreElementSelect = (newCore) => {
        const validStates = ELEMENT_STATE_MAP[newCore] || [];
        setBuilder(prev => {
            const detectedFromFlavor = detectCoreElementFromText(prev.elementFlavor);
            const nextFlavor = (detectedFromFlavor && detectedFromFlavor !== newCore) ? '' : prev.elementFlavor;
            const keepState = prev.effectName && validStates.includes(getCoreState(prev.effectName));
            return {
                ...prev,
                elementCore: newCore,
                elementFlavor: nextFlavor,
                effectName: keepState ? prev.effectName : '',
                u: keepState ? (STATE_TIERS[getCoreState(prev.effectName)] || 0) : 0
            };
        });
    };

    const handleFlavorElementInput = (flavorText) => {
        const detectedCore = detectCoreElementFromText(flavorText);
        setBuilder(prev => {
            const nextCore = detectedCore || prev.elementCore || 'Kinetic';
            const validStates = ELEMENT_STATE_MAP[nextCore] || [];
            const keepState = prev.effectName && validStates.includes(getCoreState(prev.effectName));
            return {
                ...prev,
                elementFlavor: flavorText,
                elementCore: nextCore,
                effectName: keepState ? prev.effectName : '',
                u: keepState ? (STATE_TIERS[getCoreState(prev.effectName)] || 0) : 0
            };
        });
    };

    const buildNormalizedSkill = (actionName) => {
        const cleanMob = safeInt(builder.m) > 0 ? (builder.mobilityName || (builder.isEcho ? 'Push' : 'Blink')) : '';
        const cleanRangeMode = (builder.isEcho && builder.rangeMode === 'self') ? 'weapon' : (builder.rangeMode || 'weapon');
        return {
            ...builder,
            name: actionName,
            u: builderStateCost,
            rangeMode: cleanRangeMode,
            mobilityName: cleanMob,
            payload: builder.payload || 'damage',
            elementRaw: builderElementRaw,
            elementCore: builderCoreElement,
            effectCore: builderCoreState,
            alpha: affinityData.alpha,
            cost: calcCost,
            isEcho: builder.isEcho || false
        };
    };

    const saveToHUD = () => {
        const cards = safeArray(player.customCards);
        const actionName = (builder.name || '').trim() || 'Custom Action';
        if (cards.length >= 4) return alert("HUD is full (Max 4). Remove an active skill first to make room.");
        if (cards.some(c => String(c.name).toLowerCase() === actionName.toLowerCase())) return alert(`"${actionName}" is already equipped in your HUD. Please give this ability a unique name.`);
        updatePlayer('customCards', [...cards, { ...buildNormalizedSkill(actionName), id: `card-${Date.now()}` }]);
    };
    
    const saveToSpellbook = () => {
        const archived = safeArray(player.savedSkills);
        const actionName = (builder.name || '').trim() || 'Custom Action';
        if (archived.some(s => String(s.name).toLowerCase() === actionName.toLowerCase())) return alert(`"${actionName}" is already in your Spellbook. Please give this ability a unique name.`);
        updatePlayer('savedSkills', [...archived, { ...buildNormalizedSkill(actionName), id: `spell-${Date.now()}` }]);
        alert("Ability archived to Spellbook!");
    };

    const editCardFromHUD = (card) => {
        const restoredCore = card.elementCore || getCoreElement(card.elementRaw || 'Kinetic', 'Kinetic');
        const restoredFlavor = (card.elementRaw && String(card.elementRaw).toLowerCase() !== String(restoredCore).toLowerCase())
            ? String(card.elementRaw)
            : (card.elementFlavor || '');
        const restoredState = card.effectName || '';
        setBuilder({
            name: card.name || '',
            elementCore: restoredCore,
            elementFlavor: restoredFlavor,
            payload: card.payload || 'damage',
            d: safeInt(card.d),
            u: restoredState ? (STATE_TIERS[getCoreState(restoredState)] || 0) : 0,
            a: card.a || 0,
            effectName: restoredState,
            desc: card.desc || '',
            terrain: card.terrain || '',
            m: safeInt(card.m),
            mobilityName: card.mobilityName || '',
            isEcho: card.isEcho || false,
            rangeMode: card.rangeMode || 'weapon',
            customRange: safeInt(card.customRange) || 1
        });
        updatePlayer('customCards', safeArray(player.customCards).filter(c => String(c.id) !== String(card.id)));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const primeWeapon = () => { 
        if (isDowned) return alert("System Locked: Agent is DOWNED at 0 HP.");
        if (!isMyTurn || isDeploymentPhase) return alert("System Locked: Basic Attacks require an active combat turn.");
        if (player.usedBasicAttack) return alert("System Locked: Basic attack already executed this turn.");
        if (isStunned) return alert("System Locked: Agent is STUNNED.");
        if (!isSynergy) return alert("System Locked: DP Requirements not met for equipped weapon.");
        const finalRange = isBlind ? '1' : (activeWeapon.range || '1-2');
        if (isBlind) alert("Warning: BLIND state active. Targeting optics restricted to adjacent hexes.");
        const rawWpn = activeWeapon.element || 'Kinetic';
        const coreWpn = getCoreElement(rawWpn, 'Kinetic');
        safePush(s => ({
            ...s,
            activeAction: {
                type: 'target',
                source: String(player.name || 'Player'),
                sourceId: String(localId),
                isEnemy: false,
                isBasic: true,
                isImprovised: false,
                originalCost: 0,
                cost: 0,
                name: String(activeWeapon.name || 'Weapon Attack'),
                payload: 'damage',
                d: safeInt(calcBaseDmg),
                a: 0,
                u: 0,
                m: 0,
                coreMobility: '',
                range: String(finalRange),
                effectName: '',
                effectCore: '',
                elementRaw: String(rawWpn),
                elementCore: String(coreWpn),
                terrain: '',
                desc: '',
                isEcho: false,
                isEchoSpellCast: false,
                isBlinkCast: false
            }
        }));
    };
    
    const primeCard = (c, isImprovised = false, originalCost = 0) => { 
        if (isDowned) return alert("System Locked: Agent is DOWNED at 0 HP.");
        if (!isMyTurn || isDeploymentPhase) return alert("System Locked: Skills require an active combat turn.");
        const requiredRes = isImprovised ? 1 : safeInt(c.cost);
        if (currentRes < requiredRes) return alert(`System Locked: Insufficient Resonance. Required: ${requiredRes}.`);
        if (isStunned) return alert("System Locked: Agent is STUNNED.");
        if (isShocked && requiredRes > 2) return alert("System Locked: SHOCKED state blocks abilities costing more than 2 Resonance.");
        
        let finalRange = c.rangeMode === 'self'
            ? '0'
            : c.rangeMode === 'custom'
                ? `0-${c.customRange || 1}`
                : (activeWeapon.range || '1-3');
        let finalAoe = c.isEcho ? 0 : (c.a !== undefined ? c.a : 0); 
        
        const mobilityRaw = c.mobilityName || c.mobility || (safeInt(c.m) > 0 ? (c.isEcho ? 'Push' : 'Blink') : '');
        const coreMobility = getCoreMobility(mobilityRaw); 
        const isBlinkCast = !c.isEcho && safeInt(c.m) > 0 && coreMobility === 'Blink';
        
        if (isBlinkCast) finalRange = String(c.m);
        if (isBlind) {
            finalRange = c.rangeMode === 'self' ? '0' : '1';
            finalAoe = 0;
            alert("Warning: BLIND state active. Targeting optics restricted to adjacent hexes and AoE is zeroed.");
        }

        const resolvedCoreElem = c.elementCore || getCoreElement(c.elementRaw || 'Kinetic', 'Kinetic');

        safePush(s => ({
            ...s,
            activeAction: { 
                type: 'target', 
                source: String(player.name || 'Player'), 
                sourceId: String(localId), 
                casterTokenId: null,
                isEnemy: false, 
                isBasic: false, 
                isImprovised: isImprovised || false, 
                originalCost: safeInt(originalCost), 
                cost: safeInt(requiredRes), 
                name: String(c.name || (isImprovised ? 'Improvised Action' : 'Custom Action')), 
                payload: String(c.payload || 'damage'), 
                d: safeInt(c.d), 
                a: finalAoe, 
                u: safeInt(c.u), 
                m: safeInt(c.m), 
                coreMobility: String(coreMobility || ''), 
                range: String(finalRange), 
                effectName: String(c.effectName || ''), 
                effectCore: String(c.effectCore || getCoreState(c.effectName) || ''), 
                elementRaw: String(c.elementRaw || resolvedCoreElem), 
                elementCore: String(resolvedCoreElem), 
                terrain: String(c.terrain || ''), 
                desc: String(c.desc || ''), 
                cardId: c.id ? String(c.id) : null,
                isEcho: c.isEcho || false,
                isEchoSpellCast: false,
                isBlinkCast: isBlinkCast,
                blinkRange: isBlinkCast ? safeInt(c.m) : 0
            }
        }));
    };

    const primeImprovised = () => { primeCard(buildNormalizedSkill((builder.name || '').trim() || 'Improvised Action'), true, calcCost); };
    const reqString = (w) => { if (!w.reqF && !w.reqS && !w.reqB) return 'No Req'; const r = []; if (w.reqF) r.push(`${w.reqF}F`); if (w.reqS) r.push(`${w.reqS}S`); if (w.reqB) r.push(`${w.reqB}B`); return `Req: ${r.join('/')}`; };

    const customCards = safeArray(player.customCards);
    const isOverload = currentRes >= 10;
    
    const usableWeapons = safeArmory.filter(w => front >= (w.reqF || 0) && supp >= (w.reqS || 0) && back >= (w.reqB || 0));
    const unusableWeapons = safeArmory.filter(w => !(front >= (w.reqF || 0) && supp >= (w.reqS || 0) && back >= (w.reqB || 0)));

    const unlockedAffinityCore = player.affinity || 'Kinetic';
    const unlockedAffinityFlavor = (player.affinityRaw && String(player.affinityRaw).toLowerCase() !== String(unlockedAffinityCore).toLowerCase()) ? player.affinityRaw : '';

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono text-sm">
            
            {isDowned ? (
                <div className="col-span-1 lg:col-span-3 bg-red-950 border-2 border-red-500 text-red-200 p-3 flex flex-col sm:flex-row justify-between items-center font-bold tracking-widest uppercase animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.35)] gap-2">
                    <span>⚠ CRITICAL SYSTEM FAILURE: AGENT DOWNED [0 HP] — AWAITING RESTORATIVE REVIVAL</span>
                    <span className="text-red-400">ROUND {currentRound} | BANKED EXP: +{pendingExp}</span>
                </div>
            ) : isSectorClear ? (
                <div className="col-span-1 lg:col-span-3 bg-[#064e3b] border-2 border-[#22c55e] text-[#bbf7d0] p-3 flex justify-between items-center font-bold tracking-widest uppercase shadow-md">
                    <span>✓ SECTOR CLEAR — ALL HOSTILES ELIMINATED (AWAITING GM EXP RELEASE)</span>
                    <span className="text-white">BANKED REWARD: +{pendingExp} EXP</span>
                </div>
            ) : !isMyTurn ? (
                <div className="col-span-1 lg:col-span-3 bg-red-950 border border-red-500 text-red-400 p-3 flex justify-between items-center font-bold tracking-widest uppercase animate-pulse shadow-md">
                    <span>⚠ STANDBY: {initQueueActive ? 'NOT YOUR TURN IN INITIATIVE QUEUE' : 'HOSTILE TURN IN PROGRESS'}</span>
                    <span>ROUND {currentRound} | HOSTILE RES: {hostilePool}</span>
                </div>
            ) : (
                <div className="col-span-1 lg:col-span-3 bg-[#0f172a] border border-[#d1d5db] text-[#d1d5db] p-3 flex justify-between items-center font-bold tracking-widest uppercase shadow-md">
                    <span>▶ {isDeploymentPhase ? 'DEPLOYMENT PHASE: CONFIGURE DP & LOADOUT' : `AGENT PHASE ACTIVE (ROUND ${currentRound})`}</span>
                    <span className="text-gray-500">HOSTILE RES: <span className="text-[#a855f7]">{hostilePool}</span></span>
                </div>
            )}

            {/* COLUMN 1: CHARACTER UPLINK */}
            <div className="bg-[#1e293b] p-4 border border-slate-700">
                <div className="flex justify-between items-center border-b border-gray-700 pb-2 mb-4">
                    <h2 className="text-[#d1d5db] font-bold text-xl uppercase">Character Uplink</h2>
                    <div className="text-gray-400 text-xs font-bold uppercase tracking-widest bg-[#0f172a] px-2 py-1 border border-gray-700">
                        Movement: <span className={isDowned ? 'text-red-500' : 'text-white'}>{myToken ? `${isDowned ? 0 : (myToken.movementRemaining ?? myToken.speed ?? 3)} / ${myToken.speed ?? 3}` : 'Off Grid'}</span>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex gap-2">
                            <input className="flex-1 bg-[#0f172a] border border-gray-600 p-2 text-white outline-none font-bold" placeholder="Callsign / Name" value={player.name || ''} onChange={e => updatePlayer('name', e.target.value)} />
                            {player.affinityLocked ? (
                                <div className="w-2/5 bg-[#0f172a] border border-[#d1d5db] text-[#d1d5db] px-2 py-1 flex flex-col items-center justify-center font-bold tracking-wider shadow-[0_0_10px_rgba(209,213,219,0.2)]" title={ELEMENT_DESCRIPTIONS[player.affinity]}>
                                    <span className="text-[10px] uppercase truncate w-full text-center leading-none mb-0.5">
                                        {player.affinityRaw && String(player.affinityRaw).toLowerCase() !== String(player.affinity).toLowerCase()
                                            ? `${player.affinityRaw} [${player.affinity}]`
                                            : player.affinity}
                                    </span>
                                    <span className="text-[7px] text-gray-400 leading-none">LOCKED AFFINITY</span>
                                </div>
                            ) : (
                                <div className="w-2/5 flex border border-[#a855f7]">
                                    <select
                                        className="flex-1 bg-[#0f172a] text-[#a855f7] text-[10px] font-bold px-1.5 outline-none uppercase w-full cursor-pointer"
                                        value={unlockedAffinityCore}
                                        onChange={e => {
                                            const nextCore = e.target.value;
                                            safePush(s => ({
                                                ...s,
                                                players: {
                                                    ...(s.players || {}),
                                                    [localId]: { ...(s.players?.[localId] || {}), affinity: nextCore, affinityRaw: nextCore }
                                                }
                                            }));
                                        }}
                                        title={ELEMENT_DESCRIPTIONS[unlockedAffinityCore]}
                                    >
                                        {Object.keys(ELEMENT_DESCRIPTIONS).map(el => <option key={el} value={el}>{el}</option>)}
                                    </select>
                                    <button
                                        className="bg-[#a855f7] text-black px-2 font-bold text-[10px] hover:bg-white transition-colors"
                                        onClick={() => {
                                            const coreVal = player.affinity || getCoreElement(player.affinityRaw || 'Kinetic', 'Kinetic');
                                            const rawVal = (player.affinityRaw || '').trim() || coreVal;
                                            const label = rawVal.toLowerCase() !== coreVal.toLowerCase() ? `${rawVal.toUpperCase()} [Core: ${coreVal.toUpperCase()}]` : coreVal.toUpperCase();
                                            if (window.confirm(`Lock in ${label} as your permanent Innate Affinity?`)) {
                                                safePush(s => ({
                                                    ...s,
                                                    players: {
                                                        ...(s.players || {}),
                                                        [localId]: { ...(s.players?.[localId] || {}), affinityRaw: rawVal, affinity: coreVal, affinityLocked: true }
                                                    }
                                                }));
                                            }
                                        }}
                                    >
                                        LOCK
                                    </button>
                                </div>
                            )}
                        </div>
                        {!player.affinityLocked && (
                            <input
                                type="text"
                                className="w-full bg-[#0f172a] border border-gray-700 px-2 py-1 text-[10px] text-[#e9d5ff] outline-none focus:border-[#a855f7]"
                                placeholder="Optional Innate Flavor Sub-Type (e.g., Gravity, Magma, Sonic, Blood)..."
                                value={unlockedAffinityFlavor}
                                onChange={e => {
                                    const val = e.target.value;
                                    const detected = detectCoreElementFromText(val);
                                    safePush(s => {
                                        const curP = s.players?.[localId] || {};
                                        const nextCore = detected || curP.affinity || 'Kinetic';
                                        return {
                                            ...s,
                                            players: {
                                                ...(s.players || {}),
                                                [localId]: { ...curP, affinityRaw: val || nextCore, affinity: nextCore }
                                            }
                                        };
                                    });
                                }}
                            />
                        )}
                    </div>

                    <div className={`bg-[#0f172a] border p-3 text-center w-full ${isDowned ? 'border-red-500 bg-red-950/30' : 'border-red-500'}`}>
                        <div className="text-[10px] text-red-500 uppercase tracking-widest mb-1 font-bold">
                            {isDowned ? '⚠ INCAPACITATED — HIT POINTS DEPLETED' : 'Hit Points'}
                        </div>
                        <div className="text-3xl font-bold text-white">
                            <span className={isDowned ? 'text-red-400' : 'text-white'}>{currentHpVal}</span> <span className="text-gray-600 text-2xl">/</span> <span className="text-gray-400 text-2xl">{derivedMaxHp}</span>
                        </div>
                    </div>

                    <div className="bg-[#0f172a] border border-gray-700 p-2.5 w-full">
                        <div className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-1.5 flex justify-between">
                            <span>Active Clinical States</span>
                            <span>{statuses.length} Active</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {statuses.length === 0 && !isDowned ? (
                                <span className="text-xs text-gray-600 italic">Nominal — No active status conditions.</span>
                            ) : (
                                <>
                                    {isDowned && !activeCoreStates.includes('Downed') && (
                                        <span title={STATE_DESCRIPTIONS['Downed']} className="bg-red-950 text-red-300 border border-red-500 px-2 py-0.5 text-[10px] font-bold uppercase cursor-help">
                                            [Downed]
                                        </span>
                                    )}
                                    {statuses.map((st, idx) => {
                                        const core = getCoreState(st);
                                        return (
                                            <span key={idx} title={STATE_DESCRIPTIONS[core] || 'Active Status'} className={`px-2 py-0.5 text-[10px] font-bold uppercase cursor-help border ${core === 'Downed' ? 'bg-red-950 text-red-300 border-red-500' : 'bg-purple-950 text-[#e9d5ff] border-[#a855f7]'}`}>
                                                [{String(st)}]
                                            </span>
                                        );
                                    })}
                                </>
                            )}
                        </div>
                    </div>

                    <div className="bg-[#0f172a]/50 border border-[#a855f7] p-3 text-center w-full mt-2">
                        <div className="text-[10px] text-[#a855f7] uppercase tracking-widest mb-2 font-bold">Rift Walk (1:1 HP Overclock)</div>
                        <div className="flex gap-2 items-center justify-center">
                            <div className="flex items-center justify-center gap-1 bg-[#1e293b] border border-[#a855f7]">
                                <button className="text-white px-3 py-1 font-bold hover:bg-[#a855f7] hover:text-black transition-colors disabled:opacity-40" disabled={!canRiftWalk} onClick={() => setRiftValue(v => Math.max(1, Math.min(v, maxRift) - 1))}>-</button>
                                <span className="text-white font-bold w-6 text-center text-sm">{effectiveRift}</span>
                                <button className="text-white px-3 py-1 font-bold hover:bg-[#a855f7] hover:text-black transition-colors disabled:opacity-40" disabled={!canRiftWalk} onClick={() => setRiftValue(v => Math.min(maxRift, v + 1))}>+</button>
                            </div>
                            <button className={`flex-1 font-bold uppercase text-[10px] py-2 transition-colors ${canRiftWalk ? 'bg-[#a855f7] text-black hover:bg-white' : 'bg-[#0f172a] text-gray-600 border border-gray-700 cursor-not-allowed'}`} disabled={!canRiftWalk} onClick={executeRiftWalk}>
                                {isDowned ? 'Agent Downed' : isDeploymentPhase ? 'Offline in Deployment' : currentRes >= 10 ? 'Resonance Full (10/10)' : currentHpVal <= 1 ? 'Critical HP (Locked)' : `Sacrifice ${effectiveRift} HP → +${effectiveRift} Res`}
                            </button>
                        </div>
                    </div>
                    
                    <div className="flex justify-between items-center font-bold text-lg bg-[#0f172a] p-2 border mt-2" style={{ borderColor: classColor }}>
                        <span className="text-[#d1d5db]">CLASS:</span>
                        <span style={{ color: classColor }}>{activeClass}</span>
                    </div>

                    <div className="bg-[#0f172a] border border-[#d1d5db] p-3 text-center">
                        <div className="flex justify-between items-center mb-2">
                            <div className="text-left">
                                <span className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">TOTAL XP</span>
                                <div className="text-[#d1d5db] font-bold text-lg">
                                    {xp} {pendingExp > 0 && <span className="text-[#22c55e] text-xs">(+{pendingExp} Banked)</span>}
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">AVAILABLE DP</span>
                                <div className={`font-bold text-lg ${availDp > 0 ? 'text-[#22c55e]' : 'text-gray-500'}`}>{Math.max(0, availDp)} / {earnedDp}</div>
                            </div>
                        </div>
                        <div className="text-[9px] text-gray-500 uppercase tracking-widest text-left">
                            {isDeploymentPhase ? 'Base DP: 5 | +1 DP per 10 XP (6F/6S/6B unlocks Paragon)' : '🔒 DP Allocation Locked During Active Combat'}
                        </div>
                    </div>

                    {isDeploymentPhase && (
                        <button className="w-full bg-red-950 border border-red-600 text-white font-bold py-2 text-[10px] mt-2 hover:bg-red-600 transition-colors uppercase" onClick={respecAgent}>
                            ⚠ Respec Agent
                        </button>
                    )}

                    <div className="flex gap-2 text-center text-xs mt-2">
                        <div className="flex-1 bg-[#0f172a] border border-gray-600 p-1.5 flex flex-col"><label className="text-gray-400 block mb-1 font-bold">Front DP</label><div className="flex items-center justify-between bg-[#1e293b] border border-gray-700 mt-auto"><button className="px-2 py-1 hover:text-white disabled:text-gray-700" disabled={!isDeploymentPhase || front <= 0} onClick={() => adjustDP('dpFront', -1)}>-</button><span className="font-bold text-white text-lg">{front}</span><button className="px-2 py-1 hover:text-[#22c55e] disabled:text-gray-700" disabled={!isDeploymentPhase || availDp <= 0} onClick={() => adjustDP('dpFront', 1)}>+</button></div></div>
                        <div className="flex-1 bg-[#0f172a] border border-gray-600 p-1.5 flex flex-col"><label className="text-gray-400 block mb-1 font-bold">Supp DP</label><div className="flex items-center justify-between bg-[#1e293b] border border-gray-700 mt-auto"><button className="px-2 py-1 hover:text-white disabled:text-gray-700" disabled={!isDeploymentPhase || supp <= 0} onClick={() => adjustDP('dpSupport', -1)}>-</button><span className="font-bold text-white text-lg">{supp}</span><button className="px-2 py-1 hover:text-[#22c55e] disabled:text-gray-700" disabled={!isDeploymentPhase || availDp <= 0} onClick={() => adjustDP('dpSupport', 1)}>+</button></div></div>
                        <div className="flex-1 bg-[#0f172a] border border-gray-600 p-1.5 flex flex-col"><label className="text-gray-400 block mb-1 font-bold">Back DP</label><div className="flex items-center justify-between bg-[#1e293b] border border-gray-700 mt-auto"><button className="px-2 py-1 hover:text-white disabled:text-gray-700" disabled={!isDeploymentPhase || back <= 0} onClick={() => adjustDP('dpBack', -1)}>-</button><span className="font-bold text-white text-lg">{back}</span><button className="px-2 py-1 hover:text-[#22c55e] disabled:text-gray-700" disabled={!isDeploymentPhase || availDp <= 0} onClick={() => adjustDP('dpBack', 1)}>+</button></div></div>
                    </div>

                    <div className="mt-4 border-t border-gray-700 pt-4">
                        <h3 className="text-gray-400 mb-2 font-bold uppercase tracking-widest text-xs">Loadout</h3>
                        <select className="w-full bg-[#0f172a] border border-gray-600 p-2 text-white outline-none mb-2 text-xs" value={player.weaponId || 'w01'} onChange={e => updatePlayer('weaponId', e.target.value)}>
                            {usableWeapons.length > 0 && (
                                <optgroup label="✓ SYNERGY ACTIVE (Reqs Met)" className="bg-[#1e293b] text-[#22c55e] font-bold">
                                    {usableWeapons.map(w => ( <option key={w.id} value={w.id} className="text-white font-normal">{w.name} [{reqString(w)}]</option> ))}
                                </optgroup>
                            )}
                            {unusableWeapons.length > 0 && (
                                <optgroup label="⚠ INSUFFICIENT DP" className="bg-[#1e293b] text-red-500 font-bold">
                                    {unusableWeapons.map(w => ( <option key={w.id} value={w.id} className="text-gray-400 font-normal">{w.name} [{reqString(w)}]</option> ))}
                                </optgroup>
                            )}
                        </select>
                        <div className={`p-2 text-xs border relative ${isSynergy ? 'bg-[#a855f7]/10 border-[#a855f7] text-[#e9d5ff]' : 'bg-red-950/30 border-red-500 text-red-200'}`}>
                            <div className="font-bold mb-1 uppercase tracking-wider">{isSynergy ? '✓ DP Req Met (Synergy Active)' : '⚠ DP Req Not Met'}</div>
                            <div className="flex justify-between items-center gap-2">
                                <div><div className="font-bold text-white mb-1">Base Dmg: {calcBaseDmg} ({activeWeapon.element || 'Kinetic'})</div><div>Range: {activeWeapon.range} Hexes</div>{isSynergy && <div className="text-[#a855f7] font-bold mt-1">Bonus: {formatWeaponBonus(activeWeapon)}</div>}</div>
                                <button className={`font-bold px-3 py-1.5 uppercase transition-colors shrink-0 ${(isMyTurn && !isDeploymentPhase && !player.usedBasicAttack && !disableAttacks && isSynergy) ? 'bg-[#d1d5db] text-black hover:bg-white' : 'bg-[#0f172a] text-gray-500 cursor-not-allowed'}`} disabled={!isMyTurn || isDeploymentPhase || player.usedBasicAttack || disableAttacks || !isSynergy} onClick={primeWeapon}>
                                    {isDowned ? 'DOWNED' : !isSynergy ? 'DP REQ FAILED' : isDeploymentPhase ? 'OFFLINE' : (isStunned ? 'STUNNED' : (player.usedBasicAttack ? 'EXHAUSTED' : 'BASIC ATTACK'))}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 border-t border-gray-700 pt-4 space-y-3">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-gray-400 font-bold uppercase tracking-widest text-xs">Defensive Matrix</h3>
                            {initQueueActive && !isDeploymentPhase ? (
                                <span className="text-[9px] text-[#22c55e] bg-[#0f172a] border border-gray-700 px-2 py-0.5 uppercase font-bold">Auto-Refresh On Turn</span>
                            ) : (
                                <button className="text-[10px] bg-[#0f172a] border border-gray-600 px-2 py-0.5 text-white hover:bg-[#d1d5db] hover:text-black transition-colors" onClick={refreshTurn}>↻ Sandbox Reset</button>
                            )}
                        </div>
                        <div className="flex items-center justify-between border-l-2 border-gray-700 pl-2">
                            <div><span className={(player.usedParry || disableDefenses) ? "text-red-500 line-through mr-2" : "text-[#d1d5db] mr-2"}>Front Parry:</span><span className={(player.usedParry || disableDefenses) ? "text-gray-600" : (bonusFront > 0 ? "font-bold text-[#a855f7]" : "font-bold text-white")}>{disableDefenses ? 0 : calcFrontParry}</span></div>
                            <button className={`text-[10px] px-2 py-1 font-bold border ${(player.usedParry || disableDefenses) ? 'bg-red-900 border-red-500 text-red-200 cursor-not-allowed' : 'bg-transparent border-gray-600 text-gray-400 hover:text-white'}`} disabled={player.usedParry || disableDefenses} onClick={() => updatePlayer('usedParry', true)}>{isDowned ? 'DOWNED [0]' : isStunned ? 'STUNNED [0]' : (player.usedParry ? 'EXHAUSTED' : 'AVAILABLE')}</button>
                        </div>
                        <div className="flex items-center justify-between border-l-2 border-gray-700 pl-2">
                            <div><span className={(player.usedIntercept || disableDefenses) ? "text-red-500 line-through mr-2" : "text-[#d1d5db] mr-2"}>Support Intercept:</span><span className={(player.usedIntercept || disableDefenses) ? "text-gray-600" : (bonusSupp > 0 ? "font-bold text-[#a855f7]" : "font-bold text-white")}>{disableDefenses ? 0 : calcSuppIntercept}</span></div>
                            <button className={`text-[10px] px-2 py-1 font-bold border ${(player.usedIntercept || disableDefenses) ? 'bg-red-900 border-red-500 text-red-200 cursor-not-allowed' : 'bg-transparent border-gray-600 text-gray-400 hover:text-white'}`} disabled={player.usedIntercept || disableDefenses} onClick={() => updatePlayer('usedIntercept', true)}>{isDowned ? 'DOWNED [0]' : isStunned ? 'STUNNED [0]' : (player.usedIntercept ? 'EXHAUSTED' : 'AVAILABLE')}</button>
                        </div>
                        <div className="flex items-center justify-between border-l-2 border-gray-700 pl-2">
                            <div><span className={(player.usedEvade || disableDefenses) ? "text-red-500 line-through mr-2" : "text-[#d1d5db] mr-2"}>Backline Evasion:</span><span className={(player.usedEvade || disableDefenses) ? "text-gray-600" : (bonusBack > 0 ? "font-bold text-[#a855f7]" : "font-bold text-white")}>{disableDefenses ? 0 : calcBackEvasion}</span></div>
                            <button className={`text-[10px] px-2 py-1 font-bold border ${(player.usedEvade || disableDefenses) ? 'bg-red-900 border-red-500 text-red-200 cursor-not-allowed' : 'bg-transparent border-gray-600 text-gray-400 hover:text-white'}`} disabled={player.usedEvade || disableDefenses} onClick={() => updatePlayer('usedEvade', true)}>{isDowned ? 'DOWNED [0]' : isStunned ? 'STUNNED [0]' : (player.usedEvade ? 'EXHAUSTED' : 'AVAILABLE')}</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* COLUMN 2: RESONANCE CORE */}
            <div className={`bg-[#1e293b] p-4 border flex flex-col items-center justify-center relative overflow-hidden transition-colors ${isDowned ? 'border-red-700 opacity-80' : isOverload ? 'border-red-500 shadow-[0_0_30px_rgba(255,0,0,0.2)]' : 'border-slate-700'}`}>
                {isOverload && !isDowned && <div className="absolute inset-0 bg-red-900/20 animate-pulse pointer-events-none"></div>}
                <h2 className={`font-bold text-2xl tracking-widest mb-4 z-10 ${isDowned ? 'text-red-500' : isOverload ? 'text-red-500' : 'text-[#d1d5db]'}`}>{isDowned ? 'CORE OFFLINE' : isOverload ? 'SOFT CAP REACHED' : 'RESONANCE'}</h2>
                <div className={`text-8xl mb-6 z-10 transition-colors ${isDowned ? 'text-gray-600' : isOverload ? 'text-red-400 drop-shadow-[0_0_25px_rgba(255,0,0,0.8)] animate-pulse' : 'text-white drop-shadow-[0_0_15px_rgba(209,213,219,0.5)]'}`}>{currentRes}<span className="text-3xl text-gray-500">/10</span></div>
                
                {isSurge && (
                    <div className="bg-[#a855f7]/20 border border-[#a855f7] text-[#e9d5ff] px-3 py-2 text-xs font-bold uppercase tracking-widest text-center w-full mb-3 z-10 animate-pulse shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                        ⚡ RESONANCE SURGE ACTIVE (2X GEN)
                    </div>
                )}

                {isShocked && !isDowned && (
                    <div className="bg-yellow-950/60 border border-yellow-500 text-yellow-300 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-center w-full mb-3 z-10">
                        ⚡ SHOCKED: SKILLS OVER 2 RES LOCKED
                    </div>
                )}

                {activeClass === 'Paragon' && (
                    <div className="bg-sky-950/60 border border-[#38bdf8] text-[#38bdf8] px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-center w-full mb-3 z-10">
                        ★ PARAGON OMNI-SYNERGY ACTIVE ({activeAffinity.toUpperCase()} + TRIAD)
                    </div>
                )}

                <div className="text-[10px] text-gray-400 mb-2 uppercase tracking-widest text-center z-10">System Status:</div>
                <div className={`bg-[#0f172a] border border-gray-700 p-2 text-xs text-center font-bold w-full z-10 ${isDowned ? 'text-red-400' : 'text-[#22c55e] shadow-inner shadow-[#22c55e]/10'}`}>
                    {isDowned ? 'AWAITING ALLY RESTORATIVE PAYLOAD' : `AUTOMATED SYNERGY TRACKING (${isSurge ? '+4/+8 RES' : '+2/+4 RES'})`}
                </div>
            </div>

            {/* COLUMN 3: SYNTHESIS MATRIX */}
            <div className="bg-[#1e293b] p-4 border border-slate-700 flex flex-col h-full">
                <h2 className="text-[#d1d5db] font-bold text-xl mb-4 border-b border-gray-700 pb-2 uppercase">Synthesis Matrix</h2>
                <div className="space-y-3 mb-4 flex-1 overflow-y-auto pr-1">
                    
                    <div className="flex flex-col gap-1">
                        <span className="text-gray-300 text-[10px] uppercase font-bold tracking-wider">Skill Name:</span>
                        <input type="text" className="w-full bg-[#0f172a] border border-[#d1d5db] p-2 text-white outline-none font-bold text-xs" placeholder="Custom Action" value={builder.name} onChange={e => setBuilder({ ...builder, name: e.target.value })} />
                    </div>

                    <div className="flex flex-col gap-1 mt-2">
                        <span className="text-gray-300 text-[10px] uppercase font-bold tracking-wider">Payload Type:</span>
                        <select className="w-full bg-[#0f172a] border border-[#a855f7] p-2 text-[#e9d5ff] text-[10px] font-bold outline-none cursor-pointer shadow-[0_0_10px_rgba(168,85,247,0.2)]" value={builder.payload || 'damage'} onChange={e => setBuilder({ ...builder, payload: e.target.value })}>
                            <option value="damage">[OFFENSIVE] - Inflict Elemental Damage</option>
                            <option value="heal">[RESTORATIVE] - Heal HP, Revive &amp; Cleanse 1 DoT</option>
                            <option value="battery">[ENERGIZE] - Transfer Resonance</option>
                        </select>
                    </div>
                    
                    <div className="flex flex-col gap-1 mt-2">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-300 text-[10px] uppercase font-bold tracking-wider">Core Element &amp; Flavor Sub-Type:</span>
                            {trimmedFlavor && (
                                <span className="text-[9px] text-[#e9d5ff] bg-[#0f172a] border border-[#a855f7] px-1.5 py-0.5 font-bold">
                                    {trimmedFlavor} [Core: {builderCoreElement}]
                                </span>
                            )}
                        </div>
                        <select className="w-full bg-[#0f172a] border border-gray-600 p-2 text-white text-[10px] outline-none focus:border-[#d1d5db] cursor-pointer" value={builderCoreElement} onChange={e => handleCoreElementSelect(e.target.value)}>
                            {Object.keys(ELEMENT_DESCRIPTIONS).map(el => <option key={el} value={el}>{el.toUpperCase()} - {ELEMENT_DESCRIPTIONS[el]}</option>)}
                        </select>
                        <input
                            type="text"
                            className="w-full bg-[#0f172a] border border-gray-700 p-1.5 text-[#e9d5ff] text-[10px] outline-none focus:border-[#a855f7]"
                            placeholder="Optional Flavor Sub-Type (e.g., Magma, Gravity, Sonic, Frost)..."
                            value={builder.elementFlavor || ''}
                            onChange={e => handleFlavorElementInput(e.target.value)}
                        />
                    </div>

                    <div className="flex flex-col gap-1 mt-2">
                        <span className="text-gray-300 text-[10px] uppercase font-bold tracking-wider">Targeting Range (r):</span>
                        <select className="w-full bg-[#0f172a] border border-gray-600 p-2 text-white outline-none text-[10px] cursor-pointer" value={builder.rangeMode || 'weapon'} onChange={e => setBuilder({ ...builder, rangeMode: e.target.value })}>
                            <option value="weapon">Weapon Optics: {activeWeapon.range} Hexes (Free • Auto-Self on Heals/Buffs)</option>
                            {!builder.isEcho && <option value="self">Self-Cast Only: Range 0 (Free • Center on Self)</option>}
                            <option value="custom">Custom Optics: 0–{builder.customRange || 1} Hexes (+1u per Hex)</option>
                        </select>
                        {builder.rangeMode === 'custom' && (
                            <div className="flex items-center justify-center gap-1 bg-[#0f172a] border border-gray-600 p-1 mt-1">
                                <button className="text-white px-3 py-1 font-bold hover:bg-gray-800 transition-colors" onClick={() => setBuilder({ ...builder, customRange: Math.max(1, (builder.customRange || 1) - 1) })}>-</button>
                                <span className="text-white font-bold w-12 text-center text-xs">0–{builder.customRange || 1}</span>
                                <button className="text-white px-3 py-1 font-bold hover:bg-gray-800 transition-colors" onClick={() => setBuilder({ ...builder, customRange: Math.min(10, (builder.customRange || 1) + 1) })}>+</button>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-between items-center mt-2">
                        <span className="text-gray-300 text-[10px] uppercase font-bold tracking-wider">Payload Value (v):</span>
                        <div className="flex items-center justify-center gap-1 bg-[#0f172a] border border-gray-600 p-1">
                            <button className="text-white px-2 hover:bg-gray-800 transition-colors" onClick={() => setBuilder({ ...builder, d: Math.max(0, safeInt(builder.d) - 1) })}>-</button>
                            <span className="text-white font-bold w-6 text-center text-xs">{builder.d}</span>
                            <button className="text-white px-2 hover:bg-gray-800 transition-colors" onClick={() => setBuilder({ ...builder, d: safeInt(builder.d) + 1 })}>+</button>
                        </div>
                    </div>
                    
                    <div className="flex justify-between items-center mt-2">
                        <span className="text-gray-300 text-[10px] uppercase font-bold tracking-wider">Target Area (a):</span>
                        <select className="w-44 bg-[#0f172a] border border-gray-600 p-1 text-white text-[10px] cursor-pointer" value={String(builder.a)} onChange={e => setBuilder({ ...builder, a: e.target.value })}>
                            <option value="0">Single Target (0u)</option>
                            <option value="1">Small Radius: 1-Hex (+1u)</option>
                            <option value="line3">Line: 3-Hex Beam (+1u)</option>
                            <option value="cluster3">Cluster: 3-Hex Triangle (+1u)</option>
                            <option value="2">Large Radius: 2-Hex (+4u)</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1 mt-2">
                        <div className="flex justify-between items-center">
                            <span className="text-purple-400 text-[10px] uppercase font-bold tracking-wider">Clinical State Utility (u):</span>
                            <span className="bg-[#0f172a] border border-purple-500 text-[#e9d5ff] font-bold px-2 py-0.5 text-[10px]">
                                +{builderStateCost}u
                            </span>
                        </div>
                        <select 
                            className="w-full bg-[#0f172a] border border-purple-500 p-2 text-white outline-none text-[10px] cursor-pointer mt-1" 
                            value={builder.effectName || ''} 
                            onChange={e => {
                                const st = e.target.value;
                                setBuilder({ ...builder, effectName: st, u: st ? STATE_TIERS[st] : 0 });
                            }}
                        >
                            <option value="">-- NO STATUS EFFECT (0u) --</option>
                            {(ELEMENT_STATE_MAP[builderCoreElement] || []).map(st => (
                                <option key={st} value={st}>[{st.toUpperCase()}] (+{STATE_TIERS[st]}u) - {STATE_DESCRIPTIONS[st]}</option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="flex flex-col gap-1 mt-2">
                        <span className="text-yellow-500 text-[10px] uppercase font-bold tracking-wider">Terrain Gen (t):</span>
                        <select className="w-full bg-[#0f172a] border border-yellow-600 p-2 text-white text-[10px] cursor-pointer" value={builder.terrain || ''} onChange={e => setBuilder({ ...builder, terrain: e.target.value })}>
                            <option value="">-- NO TERRAIN MODIFICATION (0u) --</option>
                            <option value="minor">[MINOR] - Movement costs 2 pts (+1u)</option>
                            <option value="clear">[CLEAR] - Removes existing terrain (+2u)</option>
                            <option value="major">[MAJOR] - Deals 5 dmg at EOT (+3u)</option>
                            <option value="severe">[SEVERE] - Impassable &amp; blocks LoS (+5u)</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1 mt-2">
                        <div className="flex justify-between items-center">
                            <span className="text-blue-400 text-[10px] uppercase font-bold tracking-wider">Mobility Dist (m):</span>
                            <div className="flex items-center justify-center gap-1 bg-[#0f172a] border border-blue-500 p-1">
                                <button className="text-white px-2 hover:bg-blue-900 transition-colors" onClick={() => {
                                    const nextM = Math.max(0, safeInt(builder.m) - 1);
                                    setBuilder({ ...builder, m: nextM, mobilityName: nextM === 0 ? '' : builder.mobilityName });
                                }}>-</button>
                                <span className="text-white font-bold w-6 text-center text-xs">{builder.m}</span>
                                <button className="text-white px-2 hover:bg-blue-900 transition-colors" onClick={() => {
                                    const nextM = safeInt(builder.m) + 1;
                                    setBuilder({ ...builder, m: nextM, mobilityName: builder.mobilityName || (builder.isEcho ? 'Push' : 'Blink') });
                                }}>+</button>
                            </div>
                        </div>
                        {safeInt(builder.m) > 0 && (
                            <select className="w-full bg-[#0f172a] border border-blue-500 p-2 text-white outline-none text-[10px] cursor-pointer animate-fade-in mt-1" value={builder.mobilityName || (builder.isEcho ? 'Push' : 'Blink')} onChange={e => setBuilder({ ...builder, mobilityName: e.target.value })}>
                                {!builder.isEcho && <option value="Blink">[BLINK] - Teleport Self + Detonate Payload at Dest.</option>}
                                <option value="Push">[PUSH] - Force target away (Q/R vector)</option>
                                <option value="Pull">[PULL] - Force target closer (Q/R vector)</option>
                            </select>
                        )}
                    </div>

                    <div className="flex items-center gap-2 mt-3 bg-[#0f172a] border border-gray-700 p-2">
                        <input
                            type="checkbox"
                            id="echoToggle"
                            className="cursor-pointer"
                            checked={builder.isEcho || false}
                            onChange={e => {
                                const checked = e.target.checked;
                                const nextMob = (checked && builder.mobilityName === 'Blink') ? 'Push' : builder.mobilityName;
                                const nextRange = (checked && builder.rangeMode === 'self') ? 'weapon' : builder.rangeMode;
                                setBuilder({ ...builder, isEcho: checked, mobilityName: nextMob, rangeMode: nextRange });
                            }}
                        />
                        <label htmlFor="echoToggle" className="text-gray-300 text-[10px] uppercase font-bold tracking-wider cursor-pointer select-none">
                            Manifest as Echo (Static proxy construct • Max 2 active)
                        </label>
                    </div>

                    <div className="bg-[#0f172a] border border-gray-700 p-2 mt-4">
                        <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-1 block">Affinity Calculation (α)</span>
                        <div className={`text-xs font-bold ${affinityData.alpha === 0.75 ? 'text-[#22c55e]' : affinityData.alpha === 2.0 ? 'text-red-500' : 'text-[#d1d5db]'}`}>{affinityData.alpha}x | {affinityData.label}</div>
                    </div>

                    <div className="mt-2">
                        <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mb-1 block">Flavor Text:</span>
                        <textarea className="w-full bg-[#0f172a] border border-gray-600 text-gray-300 p-2 text-[10px] outline-none resize-none" rows="2" placeholder="E.g., A searing lance..." value={builder.desc || ''} onChange={e => setBuilder({ ...builder, desc: e.target.value })}></textarea>
                    </div>
                </div>

                <div className="bg-[#0f172a] p-3 border border-[#a855f7] flex justify-between items-center text-[#a855f7] font-bold text-xl mb-4 mt-auto"><span>COST:</span><span>{calcCost} RES</span></div>
                <div className="flex gap-2 mb-2">
                    <button className="flex-1 bg-[#d1d5db] text-black font-bold border border-[#d1d5db] p-2 hover:bg-white text-xs uppercase transition-colors" onClick={saveToHUD}>Equip</button>
                    <button className="flex-1 bg-gray-800 border border-gray-600 p-2 hover:bg-gray-700 text-white text-xs uppercase transition-colors" onClick={saveToSpellbook}>Archive</button>
                </div>
                <button 
                    className={`w-full font-bold p-3 uppercase transition-colors mb-4 ${lockImprovise ? 'bg-[#0f172a] text-gray-600 cursor-not-allowed border border-gray-700' : 'bg-[#a855f7] text-black hover:bg-white'}`} 
                    disabled={lockImprovise} 
                    onClick={primeImprovised}
                >
                    {isDowned ? 'AGENT DOWNED: AWAITING REVIVAL' : isDeploymentPhase ? 'DEPLOYMENT PHASE: COMBAT OFFLINE' : (!isMyTurn ? 'STANDBY: NOT YOUR TURN' : (isStunned ? 'STUNNED: SYSTEM LOCKED' : currentRes < 1 ? 'INSUFFICIENT RESONANCE' : 'Improvise Directly to Grid (1 Res)'))}
                </button>
                
                <div className="grid grid-cols-2 gap-2 border-t border-gray-700 pt-4">
                    {customCards.map(c => {
                        const dispRaw = c.elementRaw || c.elementCore || 'Kinetic';
                        const dispCore = c.elementCore || getCoreElement(dispRaw, 'Kinetic');
                        const showType = (String(dispRaw).toLowerCase() !== String(dispCore).toLowerCase()) ? `${dispRaw} [Core: ${dispCore}]` : dispCore;
                        const cardCost = safeInt(c.cost);
                        const isNoFuel = currentRes < cardCost;
                        const isShockBlocked = isShocked && cardCost > 2;
                        const coreMob = getCoreMobility(c.mobilityName || c.mobility || '');
                        const isBlinkCast = !c.isEcho && safeInt(c.m) > 0 && coreMob === 'Blink';
                        const lockCard = isNoFuel || disableAttacks || !isMyTurn || isDeploymentPhase || isShockBlocked;
                        return (
                            <div key={c.id || Math.random()} className="bg-[#0f172a] border border-[#d1d5db] p-2 text-xs relative group flex flex-col">
                                <div className="flex-1 pr-12 pb-2">
                                    <div className="font-bold text-[#d1d5db] truncate">{c.name || 'Custom Action'}</div>
                                    <div className="text-[9px] text-gray-400 uppercase tracking-widest mb-1 border-b border-gray-800 pb-1 truncate" title={showType}>Type: {showType}</div>
                                    <div className="text-white font-bold mb-1 mt-1 text-[10px]">Cost: -{cardCost} Res</div>
                                    {c.payload === 'heal' && <div className="text-[#22c55e] text-[10px] font-bold mt-1">Restorative (+Cleanse)</div>}
                                    {c.payload === 'battery' && <div className="text-[#d1d5db] text-[10px] font-bold mt-1">Energize</div>}
                                    {c.isEcho && <div className="text-[#a855f7] text-[10px] font-bold mt-1">Tactical Echo</div>}
                                    {c.effectName && <div title={STATE_DESCRIPTIONS[getCoreState(c.effectName)] || 'Active Status Check'} className="absolute top-2 right-12 text-purple-400 text-[10px] font-bold cursor-help">[{c.effectName}]</div>}
                                    {c.terrain && <div className="text-yellow-500 text-[10px] font-bold mt-1">Terrain: [{String(c.terrain).toUpperCase()}]</div>}
                                    {safeInt(c.m) > 0 && <div className="text-blue-400 text-[10px] font-bold mt-1">Mobility: {safeInt(c.m)} [{coreMob.toUpperCase()}]</div>}
                                    {c.rangeMode === 'self' && <div className="text-sky-400 text-[10px] font-bold mt-1">Range: SELF (0)</div>}
                                    {c.rangeMode === 'custom' && <div className="text-gray-400 text-[10px] font-bold mt-1">Range: 0–{c.customRange} Hexes</div>}
                                </div>
                                <button className={`mt-auto w-full font-bold py-1 uppercase transition-colors ${lockCard ? 'bg-[#1e293b] text-gray-500 cursor-not-allowed border border-gray-700' : 'bg-[#d1d5db] text-black hover:bg-white'}`} disabled={lockCard} onClick={() => primeCard(c)}>
                                    {isDowned ? 'DOWNED' : isDeploymentPhase ? 'OFFLINE' : isStunned ? 'STUNNED' : isShockBlocked ? 'SHOCKED' : isNoFuel ? 'NO FUEL' : (isBlinkCast ? 'BLINK CAST' : 'TARGET SKILL')}
                                </button>
                                <button className="absolute top-0 right-6 w-6 h-6 flex items-center justify-center bg-[#1e293b] border-l border-b border-gray-700 text-[#d1d5db] hover:text-black hover:bg-[#d1d5db] transition-colors" onClick={(e) => { e.stopPropagation(); editCardFromHUD(c); }} title="Edit Skill in Matrix">✎</button>
                                <button className="absolute top-0 right-0 w-6 h-6 flex items-center justify-center bg-[#1e293b] border-l border-b border-gray-700 text-gray-400 hover:text-white hover:bg-red-800 transition-colors" onClick={(e) => { e.stopPropagation(); updatePlayer('customCards', customCards.filter(card => String(card.id) !== String(c.id))); }} title="Delete Card">✕</button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default function PlayerHUD(props) {
    return (
        <PlayerHUDErrorBoundary>
            <PlayerHUDInner {...props} />
        </PlayerHUDErrorBoundary>
    );
}