/* eslint-disable */
import React, { useState } from 'react';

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

const safeArray = (arr) => {
    if (!arr) return [];
    if (Array.isArray(arr)) return arr.filter(i => i !== null && i !== undefined);
    if (typeof arr === 'object') return Object.values(arr).filter(i => i !== null && i !== undefined);
    return [];
};

const safeInt = (val) => isNaN(parseInt(val, 10)) ? 0 : parseInt(val, 10);
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

const getCoreElement = (input, fallback = 'Kinetic') => {
    if (!input) return fallback;
    const clean = String(input).toLowerCase().trim();
    const tokens = clean.split(/[\s\-_/]+/);
    for (const [core, synonyms] of Object.entries(ELEMENT_DICTIONARY)) {
        if (core === clean || tokens.includes(core) || synonyms.some(s => clean === s || tokens.includes(s) || clean.includes(s))) {
            return core.charAt(0).toUpperCase() + core.slice(1);
        }
    }
    return fallback;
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

const getCoreMobility = (input) => {
    if (!input) return '';
    const clean = String(input).toLowerCase().trim();
    for (const [core, synonyms] of Object.entries(MOBILITY_DICTIONARY)) {
        if (core.toLowerCase() === clean || synonyms.some(s => clean.includes(s))) return core;
    }
    return String(input);
};

class SpellbookErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { hasError: false, error: null }; }
    static getDerivedStateFromError(error) { return { hasError: true, error }; }
    componentDidCatch(error, errorInfo) { console.error("Spellbook Error:", error, errorInfo); }
    render() {
        if (this.state.hasError) {
            return (
                <div className="bg-[#0f172a] border border-red-600 p-8 font-mono text-slate-200 flex flex-col items-center justify-center text-center space-y-4 m-10">
                    <h2 className="text-2xl font-bold text-red-500 uppercase tracking-widest">⚠ Spellbook Archive Recovered</h2>
                    <p className="text-xs text-gray-400 max-w-md">{String(this.state.error?.message || 'Archive stream interrupted')}</p>
                    <button className="bg-red-600 text-black font-bold px-6 py-3 uppercase text-xs hover:bg-white transition-colors" onClick={() => this.setState({ hasError: false })}>
                        Reload Spellbook
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

function SpellbookInner({ players = {}, localId, pushUpdate }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [payloadFilter, setPayloadFilter] = useState('All');
    const [elementFilter, setElementFilter] = useState('All');

    const player = players[localId] || {};
    const savedSkills = safeArray(player.savedSkills);
    const activeCards = safeArray(player.customCards);

    const isEquippedInHUD = (skillName) =>
        activeCards.some(c => String(c?.name || '').toLowerCase() === String(skillName || '').toLowerCase());

    const toggleEquipHUD = (skill) => {
        if (typeof pushUpdate !== 'function') return;
        const skillName = skill.name || 'Custom Action';

        if (isEquippedInHUD(skillName)) {
            pushUpdate(s => {
                const pClone = deepClone(s.players || {});
                if (pClone[localId]) {
                    pClone[localId].customCards = safeArray(pClone[localId].customCards).filter(
                        c => String(c?.name || '').toLowerCase() !== String(skillName).toLowerCase()
                    );
                }
                return { ...s, players: pClone };
            });
            return;
        }

        if (activeCards.length >= 4) {
            return alert("System Locked: HUD is at maximum capacity (4/4). Unequip an active skill first to free a slot.");
        }

        const resolvedCore = skill.elementCore || getCoreElement(skill.elementRaw || skill.element || 'Kinetic', 'Kinetic');
        const resolvedRaw = skill.elementRaw || skill.elementFlavor || skill.element || resolvedCore;
        const resolvedState = skill.effectCore || getCoreState(skill.effectName || '');

        pushUpdate(s => {
            const pClone = deepClone(s.players || {});
            if (pClone[localId]) {
                const currentHUD = safeArray(pClone[localId].customCards);
                if (currentHUD.length >= 4) return s;
                pClone[localId].customCards = [
                    ...currentHUD,
                    {
                        ...skill,
                        name: skillName,
                        payload: skill.payload || 'damage',
                        elementCore: resolvedCore,
                        elementRaw: resolvedRaw,
                        effectCore: resolvedState,
                        rangeMode: skill.rangeMode || 'weapon',
                        customRange: safeInt(skill.customRange) || 1,
                        isEcho: Boolean(skill.isEcho),
                        id: `card-${Date.now()}-${Math.floor(Math.random() * 1000)}`
                    }
                ];
            }
            return { ...s, players: pClone };
        });
    };

    const deleteFromArchive = (skillId) => {
        if (!window.confirm("WARNING: Permanently purge this tactical ability from your Spellbook archive?")) return;
        if (typeof pushUpdate === 'function') {
            pushUpdate(s => {
                const pClone = deepClone(s.players || {});
                if (pClone[localId]) {
                    pClone[localId].savedSkills = safeArray(pClone[localId].savedSkills).filter(sk => String(sk.id) !== String(skillId));
                }
                return { ...s, players: pClone };
            });
        }
    };

    const filteredSkills = savedSkills.filter(skill => {
        const dispCore = skill.elementCore || getCoreElement(skill.elementRaw || skill.element || 'Kinetic', 'Kinetic');
        const dispRaw = skill.elementRaw || skill.elementFlavor || dispCore;
        const pType = skill.payload || 'damage';

        if (payloadFilter !== 'All' && pType !== payloadFilter) return false;
        if (elementFilter !== 'All' && dispCore.toLowerCase() !== elementFilter.toLowerCase()) return false;

        if (searchQuery.trim() !== '') {
            const q = searchQuery.toLowerCase().trim();
            const haystack = [
                skill.name,
                dispRaw,
                dispCore,
                skill.effectName,
                skill.terrain,
                skill.mobilityName,
                skill.desc
            ].filter(Boolean).join(' ').toLowerCase();
            return haystack.includes(q);
        }
        return true;
    });

    return (
        <div className="bg-[#05080a] min-h-[75vh] border border-slate-700 p-6 md:p-10 font-mono text-gray-300 shadow-inner flex flex-col">
            
            <div className="border-b border-gray-700 pb-4 mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-[#a855f7] uppercase tracking-widest">Spellbook Archive</h1>
                    <p className="text-gray-500 text-xs tracking-wider uppercase mt-1">Saved Tactical Maneuvers &amp; Synthesis Matrix Loadouts</p>
                </div>

                <div className="flex gap-3 items-center flex-wrap">
                    <div className="bg-[#0f172a] border border-gray-700 px-4 py-2 text-right shadow-md">
                        <div className="text-[10px] text-gray-400 uppercase tracking-widest">Active HUD Slots</div>
                        <div className={`text-xl font-bold ${activeCards.length >= 4 ? 'text-[#a855f7]' : 'text-[#22c55e]'}`}>
                            {activeCards.length} / 4
                        </div>
                    </div>
                    <div className="bg-[#0f172a] border border-gray-700 px-4 py-2 text-right shadow-md">
                        <div className="text-[10px] text-gray-400 uppercase tracking-widest">Archived Skills</div>
                        <div className="text-xl font-bold text-[#d1d5db]">{savedSkills.length}</div>
                    </div>
                </div>
            </div>

            {savedSkills.length > 0 && (
                <div className="bg-[#0f172a] border border-gray-700 p-3 mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    <input
                        type="text"
                        className="flex-1 bg-[#1e293b] border border-gray-600 px-3 py-1.5 text-xs text-white outline-none focus:border-[#a855f7]"
                        placeholder="Search skill name, flavor sub-type, status, or terrain..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                    <div className="flex gap-2">
                        <select
                            className="bg-[#1e293b] border border-gray-600 px-3 py-1.5 text-xs text-white outline-none focus:border-[#a855f7] cursor-pointer"
                            value={payloadFilter}
                            onChange={e => setPayloadFilter(e.target.value)}
                        >
                            <option value="All">All Payloads</option>
                            <option value="damage">Offensive</option>
                            <option value="heal">Restorative</option>
                            <option value="battery">Energize</option>
                        </select>
                        <select
                            className="bg-[#1e293b] border border-gray-600 px-3 py-1.5 text-xs text-white outline-none focus:border-[#a855f7] cursor-pointer"
                            value={elementFilter}
                            onChange={e => setElementFilter(e.target.value)}
                        >
                            <option value="All">All Elements</option>
                            <option value="Kinetic">Kinetic</option>
                            <option value="Thermal">Thermal</option>
                            <option value="Cryo">Cryo</option>
                            <option value="Electro">Electro</option>
                            <option value="Toxic">Toxic</option>
                            <option value="Radiant">Radiant</option>
                            <option value="Void">Void</option>
                        </select>
                    </div>
                </div>
            )}

            {savedSkills.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-gray-700 p-10 bg-[#0f172a]/50">
                    <span className="text-4xl mb-4 text-gray-600">✧</span>
                    <h2 className="text-gray-400 font-bold uppercase tracking-widest">Archive Empty</h2>
                    <p className="text-gray-600 text-xs mt-2 text-center max-w-md">
                        Your spellbook is currently empty. Use the Synthesis Matrix in your Player HUD to build and archive custom abilities here for future deployment.
                    </p>
                </div>
            ) : filteredSkills.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-gray-700 p-10 bg-[#0f172a]/50">
                    <h2 className="text-gray-400 font-bold uppercase tracking-widest text-sm">No Matching Maneuvers</h2>
                    <p className="text-gray-600 text-xs mt-1">Adjust your search query or payload/element filters.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 content-start">
                    {filteredSkills.map(skill => {
                        const dispCore = skill.elementCore || getCoreElement(skill.elementRaw || skill.element || 'Kinetic', 'Kinetic');
                        const dispRaw = skill.elementRaw || skill.elementFlavor || skill.element || dispCore;
                        const showType = (String(dispRaw).toLowerCase() !== String(dispCore).toLowerCase())
                            ? `${dispRaw} [Core: ${dispCore}]`
                            : dispCore;

                        const coreMob = getCoreMobility(skill.mobilityName || skill.mobility || '');
                        const mobDist = safeInt(skill.m);
                        const isBlinkCast = !skill.isEcho && mobDist > 0 && coreMob === 'Blink';
                        const payloadType = skill.payload || 'damage';
                        const equipped = isEquippedInHUD(skill.name);
                        const alphaNum = Number(skill.alpha) || 1;
                        const stateCore = getCoreState(skill.effectName);

                        let rangeBadge = (
                            <div className="text-gray-400 text-[10px] font-bold uppercase tracking-wider bg-[#1e293b]/60 px-2 py-0.5 border border-gray-700">
                                RANGE: WEAPON OPTICS (FREE)
                            </div>
                        );
                        if (isBlinkCast) {
                            rangeBadge = (
                                <div className="text-sky-300 text-[10px] font-bold uppercase tracking-wider bg-sky-950/50 px-2 py-0.5 border border-sky-500/50">
                                    RANGE: BLINK VECTOR (0–{mobDist} HEXES)
                                </div>
                            );
                        } else if (skill.rangeMode === 'self') {
                            rangeBadge = (
                                <div className="text-sky-400 text-[10px] font-bold uppercase tracking-wider bg-sky-950/40 px-2 py-0.5 border border-sky-500/50">
                                    RANGE: SELF-CAST ONLY (0 HEX)
                                </div>
                            );
                        } else if (skill.rangeMode === 'custom') {
                            rangeBadge = (
                                <div className="text-[#e9d5ff] text-[10px] font-bold uppercase tracking-wider bg-[#a855f7]/15 px-2 py-0.5 border border-[#a855f7]/50">
                                    RANGE: CUSTOM 0–{safeInt(skill.customRange) || 1} HEXES
                                </div>
                            );
                        }

                        const aoeVal = skill.a !== undefined ? String(skill.a) : '0';
                        const aoeLabel = aoeVal === 'line3'
                            ? '3-HEX LINE (Q/R)'
                            : aoeVal === 'cluster3'
                                ? '3-HEX CLUSTER (Q/R)'
                                : aoeVal === '2'
                                    ? '2-HEX RADIUS (19 TILES)'
                                    : aoeVal === '1'
                                        ? '1-HEX RADIUS (7 TILES)'
                                        : 'SINGLE TARGET';

                        return (
                            <div
                                key={skill.id}
                                className={`bg-[#0f172a] border p-4 relative group flex flex-col shadow-lg transition-colors duration-300 ${
                                    equipped ? 'border-[#22c55e] shadow-[0_0_15px_rgba(34,197,94,0.12)]' : 'border-gray-700 hover:border-[#a855f7]'
                                }`}
                            >
                                <div className="flex-1 pb-4">
                                    <div className="flex justify-between items-start mb-1.5 gap-2">
                                        <h3 className="font-bold text-[#d1d5db] text-base uppercase tracking-wider truncate" title={skill.name}>
                                            {skill.name || 'Custom Action'}
                                        </h3>
                                        <div className="flex items-center gap-1 shrink-0">
                                            {skill.alpha && (
                                                <span
                                                    className={`text-[9px] font-bold px-1.5 py-1 border ${
                                                        alphaNum === 0.75
                                                            ? 'border-[#22c55e]/60 text-[#22c55e] bg-[#22c55e]/10'
                                                            : alphaNum === 2
                                                                ? 'border-red-500/60 text-red-400 bg-red-950/40'
                                                                : 'border-gray-700 text-gray-400 bg-[#1e293b]'
                                                    }`}
                                                    title="Synthesis Affinity Multiplier"
                                                >
                                                    {alphaNum}x
                                                </span>
                                            )}
                                            <div className="bg-[#1e293b] border border-gray-600 text-[#a855f7] font-bold text-[10px] px-2 py-1">
                                                {safeInt(skill.cost)} RES
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-800 pb-2 truncate flex justify-between items-center" title={showType}>
                                        <span className="truncate">Type: <strong className="text-[#e9d5ff]">{showType}</strong></span>
                                        {equipped && <span className="text-[9px] text-[#22c55e] font-bold ml-2 shrink-0">● ACTIVE</span>}
                                    </div>
                                    
                                    <div className="space-y-1.5">
                                        {payloadType === 'heal' && (
                                            <div className="text-[#22c55e] text-[11px] font-bold bg-[#22c55e]/10 px-2 py-1 border border-[#22c55e]/30">
                                                RESTORATIVE (+{safeInt(skill.d)} HP • REVIVE &amp; CLEANSE)
                                            </div>
                                        )}
                                        {payloadType === 'battery' && (
                                            <div className="text-[#d1d5db] text-[11px] font-bold bg-[#d1d5db]/10 px-2 py-1 border border-[#d1d5db]/30">
                                                ENERGIZE (+{safeInt(skill.d)} RES • 2X ON SURGE)
                                            </div>
                                        )}
                                        {payloadType === 'damage' && (
                                            <div className="text-red-400 text-[11px] font-bold bg-red-900/20 px-2 py-1 border border-red-900/50">
                                                OFFENSIVE ({safeInt(skill.d)} DMG)
                                            </div>
                                        )}

                                        {rangeBadge}

                                        <div className="text-gray-400 text-[10px] uppercase font-bold tracking-wider pt-0.5">
                                            AREA: <span className="text-gray-200">{aoeLabel}</span>
                                        </div>
                                        
                                        {skill.isEcho && (
                                            <div className="text-[#a855f7] text-[10px] font-bold uppercase tracking-wider">
                                                ✧ Tactical Echo Construct (Max 2)
                                            </div>
                                        )}
                                        
                                        {skill.effectName && (
                                            <div
                                                title={STATE_DESCRIPTIONS[stateCore] || 'Clinical State'}
                                                className="text-purple-400 text-[10px] font-bold uppercase tracking-wider cursor-help"
                                            >
                                                STATE: [{skill.effectName}]
                                            </div>
                                        )}
                                        {skill.terrain && (
                                            <div className="text-yellow-500 text-[10px] font-bold uppercase tracking-wider">
                                                TERRAIN: [{String(skill.terrain).toUpperCase()}]
                                            </div>
                                        )}
                                        {mobDist > 0 && (
                                            <div className="text-blue-400 text-[10px] font-bold uppercase tracking-wider">
                                                MOBILITY: {mobDist} [{coreMob.toUpperCase()}]
                                            </div>
                                        )}
                                    </div>

                                    {skill.desc && (
                                        <div className="mt-4 pt-3 border-t border-gray-800 text-gray-500 text-[10px] italic line-clamp-3 leading-relaxed">
                                            "{skill.desc}"
                                        </div>
                                    )}
                                </div>

                                <div className="flex gap-2 mt-auto border-t border-gray-800 pt-4">
                                    <button 
                                        className={`flex-1 font-bold py-2 text-xs uppercase tracking-wider border transition-all ${
                                            equipped
                                                ? 'bg-[#064e3b] text-[#4ade80] border-[#22c55e] hover:bg-red-950 hover:text-red-300 hover:border-red-500'
                                                : activeCards.length >= 4
                                                    ? 'bg-[#1e293b]/50 text-gray-600 border-gray-700 cursor-not-allowed'
                                                    : 'bg-[#1e293b] text-[#d1d5db] border-gray-600 hover:bg-[#a855f7] hover:text-black hover:border-[#a855f7]'
                                        }`}
                                        onClick={() => toggleEquipHUD(skill)}
                                    >
                                        {equipped ? '✓ Equipped (Unequip)' : activeCards.length >= 4 ? 'HUD Full (4/4)' : 'Equip to HUD'}
                                    </button>
                                    <button 
                                        className="w-10 bg-black text-gray-500 font-bold text-lg border border-gray-700 hover:bg-red-900 hover:text-white hover:border-red-500 transition-all flex items-center justify-center"
                                        onClick={() => deleteFromArchive(skill.id)}
                                        title="Purge from Archive"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default function Spellbook(props) {
    return (
        <SpellbookErrorBoundary>
            <SpellbookInner {...props} />
        </SpellbookErrorBoundary>
    );
}