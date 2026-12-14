/* eslint-disable */
import React, { useState } from 'react';
import { armory } from '../data/armory';
import { bestiary } from '../data/bestiary';

const safeArmory = (Array.isArray(armory) && armory.length > 0)
    ? armory
    : [{ id: 'w01', tier: 1, name: 'Standard Line Repeater', range: '1-3', baseDmg: 3, reqF: 0, reqS: 0, reqB: 0, bonusDmg: 0, bonusFront: 2, bonusSupp: 1, bonusBack: 1, element: 'Kinetic', bonusDesc: '+2 Parry, +1 Intercept, +1 Evade' }];

const safeBestiary = (Array.isArray(bestiary) && bestiary.length > 0)
    ? bestiary
    : [{ id: 'e01', name: 'Ferro-Hound', tier: 1, exp: 10, speed: 4, affinity: 'Kinetic', hp: 14, barriers: [], abilities: [] }];

const ELEMENT_COLORS = {
    'Kinetic': '#94a3b8',
    'Thermal': '#ef4444',
    'Cryo': '#3b82f6',
    'Electro': '#eab308',
    'Toxic': '#22c55e',
    'Radiant': '#fcd34d',
    'Void': '#a855f7'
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

const STATE_DETAILS = {
    'Bleed': { label: 'Bleed (3T)', lifecycle: '3 Turns (EOT)', desc: 'Deals 1 True Damage at End of Turn for 3 turns. Immediately cleansed by any Restorative payload.' },
    'Burn': { label: 'Burn (3T)', lifecycle: '3 Turns (EOT)', desc: 'Deals 2 Thermal Damage at End of Turn for 3 turns. Extinguished by Cryo payloads, Cryo terrain, or Restorative heals.' },
    'Poisoned': { label: 'Poisoned (3T)', lifecycle: '3 Turns (EOT)', desc: 'Halves incoming HP recovery (0.5x) and deals 1 Toxic Damage at End of Turn for 3 turns. Cleansed by Restorative heals.' },
    'Haste': { label: 'Haste', lifecycle: 'Expires EOT', desc: 'Grants +2 Movement Points immediately and increases Speed by +2 until End of Turn.' },
    'Slowed': { label: 'Slowed', lifecycle: 'Expires EOT', desc: 'Reduces Movement Points by -2 (minimum 0) until End of Turn.' },
    'Knockdown': { label: 'Knockdown', lifecycle: 'Expires EOT', desc: 'Halves Movement Points. Adjacent melee attacks (Range 1) against this unit automatically gain Flanking (1.5x Dmg).' },
    'Blind': { label: 'Blind', lifecycle: 'Expires EOT', desc: 'Restricts targeting optics to Range 1 (or Self) and zeroes out AoE radius to single-tile.' },
    'Shielded': { label: 'Shielded', lifecycle: 'Consumed On Hit', desc: 'Energy barrier mitigating 5 incoming damage from the next offensive payload, then shatters.' },
    'Vulnerable': { label: 'Vulnerable', lifecycle: 'Consumed On Hit', desc: 'Takes 1.5x damage from the next offensive payload and grants the attacker an Exploit bonus.' },
    'Shocked': { label: 'Shocked', lifecycle: 'Expires EOT', desc: 'Locks synthesized skills and hostile abilities costing more than 2 Resonance. Does not jam Defenses.' },
    'Evasive': { label: 'Evasive', lifecycle: 'Consumed On Hit', desc: 'Automatically triggers Backline Evasion against the next non-Flanking, non-AoE attack without spending standard Evade.' },
    'Immobilized': { label: 'Immobilized', lifecycle: 'Expires EOT', desc: 'Reduces Movement Points to 0 and anchors the unit against Push and Pull vectors.' },
    'Stunned': { label: 'Stunned', lifecycle: 'Expires EOT', desc: 'Reduces Movement Points to 0, locks all attacks/skills/Rift Walk, and drops all Defensive Matrix mitigations to 0.' },
    'Invulnerable': { label: 'Invulnerable', lifecycle: 'Consumed On Hit', desc: 'Completely negates all damage from the next non-Execute offensive payload and blocks Neural Hijack.' },
    'Execute': { label: 'Execute', lifecycle: 'Instant', desc: 'Instantly reduces target Phase Gates and HP to 0 (inflicting Downed on Agents), bypassing Invulnerable and Defenses.' },
    'Hijacked': { label: 'Hijacked', lifecycle: 'Instant Link', desc: 'Seizes neural control of an active non-Invulnerable Hostile, forcing an immediate 0-Res ability cast.' }
};

const CLASS_AFFINITIES = {
    'Paragon': {
        dp: '6+ F / 6+ S / 6+ B',
        color: '#38bdf8',
        states: ['Shielded', 'Haste', 'Vulnerable', '+ All Innate Element States'],
        desc: 'Omni-discipline apex operative. Harmonizes all three combat lanes, unlocking 0.75x synergy and Tier 5+ access across their entire Innate Elemental state tree.'
    },
    'Vanguard': {
        dp: '10+ Front',
        color: '#ef4444',
        states: ['Knockdown', 'Bleed', 'Shielded', 'Burn', 'Execute'],
        desc: 'Frontline juggernaut. Masters of physical disruption, peak HP scaling (+3/pt), and heavy Front Parry mitigation.'
    },
    'Conduit': {
        dp: '10+ Supp',
        color: '#a855f7',
        states: ['Stunned', 'Shocked', 'Shielded', 'Haste', 'Immobilized'],
        desc: 'Battlefield controller. Locks down hostiles, accelerates squad tempo, and anchors adjacent Support Intercepts.'
    },
    'Sniper': {
        dp: '10+ Back',
        color: '#22c55e',
        states: ['Vulnerable', 'Blind', 'Bleed', 'Execute', 'Evasive'],
        desc: 'Long-range executioner. Specializes in rear-arc precision strikes, optical jamming, and high Backline Evasion.'
    },
    'Paladin': {
        dp: '5+ Front / 5+ Supp',
        color: '#eab308',
        states: ['Shielded', 'Burn', 'Knockdown', 'Invulnerable'],
        desc: 'Hybrid bulwark. Weaves structural shielding and adjacent Support Intercepts with sustained frontline pressure.'
    },
    'Skirmisher': {
        dp: '5+ Front / 5+ Back',
        color: '#f97316',
        states: ['Haste', 'Evasive', 'Bleed', 'Slowed'],
        desc: 'Hybrid striker. Built for Blink-Cast dives, directional Rear-Arc Flanking, and hit-and-run eliminations.'
    },
    'Saboteur': {
        dp: '5+ Supp / 5+ Back',
        color: '#ec4899',
        states: ['Immobilized', 'Blind', 'Slowed', 'Shocked', 'Vulnerable', 'Poisoned'],
        desc: 'Hybrid disruptor. Cripples hostile action matrices, halves enemy healing, and primes targets for squad Exploits.'
    },
    'Rookie': {
        dp: 'Baseline (< Thresholds)',
        color: '#d1d5db',
        states: ['Haste', 'Bleed'],
        desc: 'Unspecialized operative. Standard tactical kit until Discipline Points unlock specialized class thresholds.'
    }
};

const safeInt = (val) => isNaN(parseInt(val, 10)) ? 0 : parseInt(val, 10);
const safeArray = (arr) => (Array.isArray(arr) ? arr.filter(i => i !== null && i !== undefined) : []);

const getWeaponTier = (w) => {
    if (w && w.tier) return safeInt(w.tier);
    const totalDp = safeInt(w?.reqF) + safeInt(w?.reqS) + safeInt(w?.reqB);
    if (totalDp <= 5) return 1;
    if (totalDp <= 9) return 2;
    if (totalDp <= 13) return 3;
    if (totalDp <= 17) return 4;
    return 5;
};

const formatReq = (w) => {
    const parts = [];
    if (w.reqF) parts.push(`${w.reqF}F`);
    if (w.reqS) parts.push(`${w.reqS}S`);
    if (w.reqB) parts.push(`${w.reqB}B`);
    const total = safeInt(w.reqF) + safeInt(w.reqS) + safeInt(w.reqB);
    return parts.length > 0 ? `${parts.join(' / ')} (${total} DP)` : 'None (0 DP)';
};

const formatBonus = (w) => {
    if (w.bonusDesc) return w.bonusDesc;
    const parts = [];
    if (w.bonusDmg) parts.push(`+${w.bonusDmg} Dmg`);
    if (w.bonusFront) parts.push(`+${w.bonusFront} Parry`);
    if (w.bonusSupp) parts.push(`+${w.bonusSupp} Intercept`);
    if (w.bonusBack) parts.push(`+${w.bonusBack} Evade`);
    return parts.length > 0 ? parts.join(', ') : 'None';
};

const normalizeBestiaryAbility = (ability, fallbackElem = 'Kinetic') => {
    if (!ability) return { name: 'Ability', cost: 1, payload: 'damage', value: 0, element: fallbackElem, range: '1-2', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' };
    if (typeof ability === 'object') {
        return {
            name: String(ability.name || 'Ability'),
            cost: safeInt(ability.cost ?? 1),
            payload: String(ability.payload || 'damage'),
            value: safeInt(ability.value ?? ability.d ?? ability.dmg ?? ability.damage ?? 0),
            element: String(ability.element || fallbackElem),
            range: String(ability.range || '1-2'),
            aoe: ability.aoe !== undefined ? ability.aoe : 0,
            effect: String(ability.effect || ability.effectName || ''),
            terrain: ability.terrain ? String(ability.terrain).toUpperCase() : '',
            m: safeInt(ability.m ?? 0),
            mobility: String(ability.mobility || ability.mobilityName || '')
        };
    }
    const str = String(ability);
    const parts = str.split(':');
    const cleanName = (parts[0] || 'Ability').replace(/\[\d+\s*Res\]/i, '').replace(/\(\d+\s*Res\)/i, '').trim();
    const costMatch = str.match(/\((\d+)\s*Res\)/i) || str.match(/\[(\d+)\s*Res\]/i);
    const dmgMatch = str.match(/deals\s+(\d+)\s+(?:([a-zA-Z]+)\s+)?damage/i);
    const effMatch = str.match(/applies\s+\[(.*?)\]/i);
    return {
        name: cleanName,
        cost: costMatch ? safeInt(costMatch[1]) : 1,
        payload: 'damage',
        value: dmgMatch ? safeInt(dmgMatch[1]) : 0,
        element: (dmgMatch && dmgMatch[2]) ? dmgMatch[2] : fallbackElem,
        range: '1-2',
        aoe: 0,
        effect: effMatch ? effMatch[1] : '',
        terrain: '',
        m: 0,
        mobility: ''
    };
};

const formatAoeTag = (aoe) => {
    if (!aoe || aoe === 0 || aoe === '0') return null;
    if (aoe === 'line3') return '3-Hex Line';
    if (aoe === 'cluster3') return '3-Hex Cluster';
    return `${aoe}-Hex AoE`;
};

class ReferenceErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { hasError: false, error: null }; }
    static getDerivedStateFromError(error) { return { hasError: true, error }; }
    componentDidCatch(error, errorInfo) { console.error("Reference Error:", error, errorInfo); }
    render() {
        if (this.state.hasError) {
            return (
                <div className="bg-[#0f172a] border border-red-600 p-8 font-mono text-slate-200 flex flex-col items-center justify-center text-center space-y-4 m-10">
                    <h2 className="text-2xl font-bold text-red-500 uppercase tracking-widest">⚠ Database Terminal Recovered</h2>
                    <p className="text-xs text-gray-400 max-w-md">{String(this.state.error?.message || 'Reference stream interrupted')}</p>
                    <button className="bg-red-600 text-black font-bold px-6 py-3 uppercase text-xs hover:bg-white transition-colors" onClick={() => this.setState({ hasError: false })}>
                        Reload Database
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

function ReferenceInner() {
    const [activeTab, setActiveTab] = useState('elements');

    // Armory Filters
    const [armorySearch, setArmorySearch] = useState('');
    const [armoryElement, setArmoryElement] = useState('All');
    const [armoryTier, setArmoryTier] = useState('All');

    // Bestiary Filters
    const [bestiarySearch, setBestiarySearch] = useState('');
    const [bestiaryAffinity, setBestiaryAffinity] = useState('All');
    const [bestiaryTier, setBestiaryTier] = useState('All');

    const tabs = [
        { id: 'elements', label: 'Elemental Matrix' },
        { id: 'states', label: 'Status Conditions' },
        { id: 'classes', label: 'Classes & Defenses' },
        { id: 'terrain', label: 'Grid, Optics & Vectors' },
        { id: 'payloads', label: 'Payloads & Economy' },
        { id: 'armory', label: `Armory Index (${safeArmory.length})` },
        { id: 'bestiary', label: `Bestiary Index (${safeBestiary.length})` }
    ];

    const filteredWeapons = safeArmory.filter(w => {
        const wTier = getWeaponTier(w);
        if (armoryTier !== 'All' && wTier !== safeInt(armoryTier)) return false;
        if (armoryElement !== 'All' && String(w.element || '').toLowerCase() !== armoryElement.toLowerCase()) return false;
        if (armorySearch.trim() !== '') {
            const q = armorySearch.toLowerCase().trim();
            const text = `${w.id || ''} ${w.name || ''} ${w.range || ''} ${formatBonus(w)}`.toLowerCase();
            return text.includes(q);
        }
        return true;
    });

    const filteredHostiles = safeBestiary.filter(e => {
        const eTier = safeInt(e.tier) || 1;
        if (bestiaryTier !== 'All' && eTier !== safeInt(bestiaryTier)) return false;
        if (bestiaryAffinity !== 'All' && String(e.affinity || '').toLowerCase() !== bestiaryAffinity.toLowerCase()) return false;
        if (bestiarySearch.trim() !== '') {
            const q = bestiarySearch.toLowerCase().trim();
            const abilityText = safeArray(e.abilities).map(ab => {
                const norm = normalizeBestiaryAbility(ab, e.affinity);
                return `${norm.name} ${norm.payload} ${norm.element} ${norm.effect} ${norm.terrain} ${norm.mobility}`;
            }).join(' ');
            const haystack = `${e.id || ''} ${e.name || ''} ${e.affinity || ''} ${abilityText}`.toLowerCase();
            return haystack.includes(q);
        }
        return true;
    });

    return (
        <div className="flex flex-col md:flex-row h-[75vh] bg-[#0f172a] border border-slate-700 font-mono text-sm shadow-inner overflow-hidden">
            
            {/* SIDEBAR NAVIGATION */}
            <div className="w-full md:w-64 bg-[#1e293b] border-r border-slate-700 flex flex-col shrink-0 overflow-y-auto">
                <div className="p-4 border-b border-gray-700 bg-[#0f172a]">
                    <h2 className="text-[#a855f7] font-bold text-lg tracking-widest uppercase">Database</h2>
                    <div className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">System Reference Index</div>
                </div>
                <div className="flex flex-col py-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`text-left px-4 py-3 text-xs uppercase font-bold tracking-wider transition-colors ${
                                activeTab === tab.id 
                                    ? 'bg-[#a855f7] text-white border-l-4 border-[#e9d5ff]' 
                                    : 'text-gray-400 hover:bg-[#0f172a] hover:text-white border-l-4 border-transparent'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* CONTENT AREA */}
            <div className="flex-1 p-6 md:p-10 overflow-y-auto text-gray-300 relative">
                
                {/* TAB 1: ELEMENTAL MATRIX */}
                {activeTab === 'elements' && (
                    <div className="animate-fade-in space-y-8 max-w-5xl">
                        <h1 className="text-3xl font-bold text-[#d1d5db] uppercase border-b border-gray-700 pb-2">Elemental Matrix</h1>
                        
                        <div className="bg-[#1e293b] border border-gray-700 p-6 shadow-md">
                            <h2 className="text-white font-bold text-xl uppercase tracking-widest mb-3">Affinity Multipliers (RPS) &amp; Flavor Sub-Types</h2>
                            <p className="text-gray-400 text-xs mb-6 leading-relaxed">
                                Striking a target with an advantaged Core Element applies a <strong className="text-[#22c55e]">1.5x Multiplier</strong> (to both Offensive Damage and Restorative Healing) and triggers an automated <strong className="text-[#a855f7]">Exploit (+4 Res / +8 Surge)</strong> bonus against Hostiles. Striking a resistant element applies a <strong className="text-red-500">0.5x Multiplier</strong>. Custom Flavor Sub-Types (e.g., <em>Magma</em>, <em>Gravity</em>, <em>Sonic</em>) inherit all rules of their bound Core Element.
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                                <div className="border border-red-500 bg-[#0f172a] p-4 shadow-inner">
                                    <div className="text-red-500 font-bold text-lg mb-2 uppercase">The Primal Triangle</div>
                                    <div className="text-xs space-y-2 text-gray-300">
                                        <div><span className="text-red-500 font-bold">THERMAL</span> melts <span className="text-blue-400 font-bold">CRYO</span></div>
                                        <div><span className="text-blue-400 font-bold">CRYO</span> freezes <span className="text-green-500 font-bold">TOXIC</span></div>
                                        <div><span className="text-green-500 font-bold">TOXIC</span> chokes <span className="text-red-500 font-bold">THERMAL</span></div>
                                    </div>
                                </div>
                                <div className="border border-[#a855f7] bg-[#0f172a] p-4 shadow-inner">
                                    <div className="text-[#a855f7] font-bold text-lg mb-2 uppercase">The Cosmic Binary</div>
                                    <div className="text-xs space-y-2 text-gray-300">
                                        <div><span className="text-yellow-300 font-bold">RADIANT</span> purges <span className="text-[#a855f7] font-bold">VOID</span></div>
                                        <div><span className="text-[#a855f7] font-bold">VOID</span> consumes <span className="text-yellow-300 font-bold">RADIANT</span></div>
                                        <div className="text-gray-500 italic pt-2 border-t border-gray-800 mt-2">Mutually volatile (1.5x both ways).</div>
                                    </div>
                                </div>
                                <div className="border border-blue-400 bg-[#0f172a] p-4 shadow-inner">
                                    <div className="text-blue-400 font-bold text-lg mb-2 uppercase">The Material Binary</div>
                                    <div className="text-xs space-y-2 text-gray-300">
                                        <div><span className="text-yellow-500 font-bold">ELECTRO</span> shocks <span className="text-[#d1d5db] font-bold">KINETIC</span></div>
                                        <div><span className="text-[#d1d5db] font-bold">KINETIC</span> grounds <span className="text-yellow-500 font-bold">ELECTRO</span></div>
                                        <div className="text-gray-500 italic pt-2 border-t border-gray-800 mt-2">Mutually volatile (1.5x both ways).</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#1e293b] border border-gray-700 p-6 shadow-md">
                            <h2 className="text-[#a855f7] font-bold text-xl uppercase tracking-widest mb-3">Environmental Reactions (+5 Flat Dmg)</h2>
                            <p className="text-gray-400 text-xs mb-4 leading-relaxed">
                                Hitting an elemental hex with its reactive counterpart adds <strong className="text-white">+5 Flat Damage</strong> to the payload and transforms the tile. Any <strong className="text-blue-400">Cryo</strong> payload or Cryo terrain tile also immediately extinguishes active <strong className="text-red-400">[Burn]</strong> states.
                            </p>
                            <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-600 text-gray-400 uppercase text-[10px]">
                                        <th className="py-2 px-3">Base Terrain</th>
                                        <th className="py-2 px-3">Incoming Element</th>
                                        <th className="py-2 px-3">Reaction Result (+5 Dmg)</th>
                                    </tr>
                                </thead>
                                <tbody className="text-gray-300">
                                    <tr className="border-b border-gray-700 bg-[#0f172a]/50">
                                        <td className="py-2 px-3 text-blue-400 font-bold">Cryo</td>
                                        <td className="py-2 px-3 text-red-500 font-bold">Thermal</td>
                                        <td className="py-2 px-3"><span className="text-white font-bold">Steam Blast:</span> Converts hex into LoS-blocking <span className="text-slate-300 font-bold">Steam</span> (auto-dissipates after <strong className="text-white">2 Rounds</strong>).</td>
                                    </tr>
                                    <tr className="border-b border-gray-700">
                                        <td className="py-2 px-3 text-green-500 font-bold">Toxic</td>
                                        <td className="py-2 px-3 text-red-500 font-bold">Thermal</td>
                                        <td className="py-2 px-3"><span className="text-white font-bold">Combustion:</span> Ignites toxin and clears hex terrain completely.</td>
                                    </tr>
                                    <tr className="border-b border-gray-700 bg-[#0f172a]/50">
                                        <td className="py-2 px-3 text-blue-400 font-bold">Cryo / Steam</td>
                                        <td className="py-2 px-3 text-yellow-500 font-bold">Electro</td>
                                        <td className="py-2 px-3"><span className="text-white font-bold">Conduction:</span> Electrifies moisture into Minor Electro terrain (2 Move Pts).</td>
                                    </tr>
                                    <tr>
                                        <td className="py-2 px-3 text-[#a855f7] font-bold">Void <span className="text-gray-500">(or Radiant)</span></td>
                                        <td className="py-2 px-3 text-yellow-300 font-bold">Radiant <span className="text-gray-500">(or Void)</span></td>
                                        <td className="py-2 px-3"><span className="text-white font-bold">Annihilation:</span> Mutual erasure; clears hex terrain completely.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB 2: STATUS CONDITIONS */}
                {activeTab === 'states' && (
                    <div className="animate-fade-in space-y-8 max-w-5xl">
                        <h1 className="text-3xl font-bold text-[#a855f7] uppercase border-b border-gray-700 pb-2">Status Conditions</h1>
                        <p className="text-xs text-gray-400 leading-relaxed max-w-3xl">
                            Synthesized states carry fixed Utility (<code className="text-white">u</code>) costs and element bindings. Attaching a Tier 5+ state outside your Class Synergy triggers a <strong className="text-red-400">2.0x Alpha Resistance</strong> cost multiplier.
                        </p>

                        {[
                            { tier: 1, title: 'Tier 1 Utility [1u]', states: ['Bleed', 'Burn', 'Poisoned', 'Haste', 'Slowed'] },
                            { tier: 3, title: 'Tier 3 Utility [3u]', states: ['Knockdown', 'Blind', 'Shielded', 'Vulnerable', 'Shocked', 'Evasive'] },
                            { tier: 5, title: 'Tier 5 Utility [5u]', states: ['Immobilized', 'Stunned', 'Invulnerable'] },
                            { tier: 10, title: 'Tier 10 Utility [10u]', states: ['Execute', 'Hijacked'] }
                        ].map(t => (
                            <div key={t.tier} className="bg-[#1e293b] border border-gray-700 shadow-md">
                                <div className="bg-[#0f172a] px-4 py-2 border-b border-gray-700">
                                    <h2 className="text-[#e9d5ff] font-bold uppercase tracking-widest">{t.title}</h2>
                                </div>
                                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {t.states.map(st => {
                                        const allowedElements = Object.keys(ELEMENT_STATE_MAP).filter(el => ELEMENT_STATE_MAP[el].includes(st));
                                        const info = STATE_DETAILS[st] || { label: st, lifecycle: 'Active', desc: '' };
                                        return (
                                            <div key={st} className="bg-[#0f172a] border border-gray-700 p-3 flex flex-col shadow-inner">
                                                <div className="font-bold text-white uppercase mb-1 flex justify-between items-center gap-2">
                                                    <span className="text-[#a855f7]">[{info.label}]</span>
                                                    <span className="text-[9px] bg-[#1e293b] text-gray-300 px-1.5 py-0.5 border border-gray-700 shrink-0">{info.lifecycle}</span>
                                                </div>
                                                <div className="text-[10px] text-gray-500 mb-2 uppercase tracking-wider border-b border-gray-800 pb-1">
                                                    Elem: {allowedElements.join(', ')}
                                                </div>
                                                <p className="text-xs text-gray-400 leading-relaxed">{info.desc}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}

                        <div className="bg-[#1e293b] border border-gray-700 p-5 shadow-md">
                            <h2 className="text-white font-bold uppercase tracking-widest mb-3 border-b border-gray-700 pb-2">Lifecycle &amp; Environmental System States</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                <div className="bg-[#0f172a] border border-red-500/60 p-3">
                                    <div className="flex justify-between mb-1">
                                        <span className="text-red-400 font-bold uppercase">[Downed]</span>
                                        <span className="text-[9px] text-gray-400 uppercase">0 HP Agent</span>
                                    </div>
                                    <p className="text-gray-400">Incapacitated at 0 HP. Locks Movement, Actions, Rotations, and Defenses, removing the Agent from queue until healed above 0 HP by a <strong className="text-[#22c55e]">Restorative</strong> payload.</p>
                                </div>
                                <div className="bg-[#0f172a] border border-[#38bdf8]/60 p-3">
                                    <div className="flex justify-between mb-1">
                                        <span className="text-[#38bdf8] font-bold uppercase">[Staggered]</span>
                                        <span className="text-[9px] text-gray-400 uppercase">Phase Gate Break</span>
                                    </div>
                                    <p className="text-gray-400">Each hit can only damage or break <strong className="text-white">1 Phase Gate</strong> (overflow is gated). Shattering the final gate inflicts <strong className="text-white">1.5x damage vulnerability</strong> and grants Exploit Resonance until Hostile EOT.</p>
                                </div>
                                <div className="bg-[#0f172a] border border-orange-500/60 p-3">
                                    <div className="flex justify-between mb-1">
                                        <span className="text-orange-400 font-bold uppercase">[Crushed 1/3 &rarr; 3/3]</span>
                                        <span className="text-[9px] text-gray-400 uppercase">Entombment</span>
                                    </div>
                                    <p className="text-gray-400">Triggered when all hexes within a 2-hex radius are Severe Terrain. Hostiles die immediately; Agents advance 1 stage per EOT and drop <strong className="text-red-400">[Downed]</strong> after 3/3 unless they Blink out or Clear a tile.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 3: CLASSES & DEFENSES */}
                {activeTab === 'classes' && (
                    <div className="animate-fade-in space-y-8 max-w-5xl">
                        <h1 className="text-3xl font-bold text-[#d1d5db] uppercase border-b border-gray-700 pb-2">Classes &amp; Defensive Matrix</h1>

                        <div className="bg-[#1e293b] border border-gray-700 p-5 shadow-md space-y-4">
                            <h2 className="text-white font-bold text-lg uppercase tracking-widest border-b border-gray-700 pb-2">DP Scaling &amp; Automated Defenses</h2>
                            <p className="text-xs text-gray-400 leading-relaxed">
                                Agents start with <strong className="text-white">20 Base HP</strong> and <strong className="text-white">5 Base DP</strong> (+1 DP per 10 EXP, editable in Round 0). Investing DP scales Max HP (<strong className="text-red-400">Front +3 HP</strong>, <strong className="text-[#a855f7]">Support +2 HP</strong>, <strong className="text-[#22c55e]">Back +1 HP</strong>) and automated turn defenses (all drop to 0 while <strong className="text-red-400">[Stunned]</strong> or <strong className="text-red-400">[Downed]</strong>):
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                <div className="bg-[#0f172a] border border-gray-700 p-3">
                                    <div className="text-red-400 font-bold uppercase mb-1">Front Parry (1/Turn)</div>
                                    <div className="text-white font-bold mb-1">Front DP + Wpn Dmg + Bonus</div>
                                    <p className="text-gray-400 text-[11px]">Triggers automatically against single-target attacks entering through the 180° Front Arc (front 3 hexes).</p>
                                </div>
                                <div className="bg-[#0f172a] border border-gray-700 p-3">
                                    <div className="text-[#a855f7] font-bold uppercase mb-1">Support Intercept (1/Turn)</div>
                                    <div className="text-white font-bold mb-1">Supp DP + 3 + Bonus</div>
                                    <p className="text-gray-400 text-[11px]">Strongest adjacent non-Stunned/Downed ally blocks penetrating damage (+2/+4 Assist Res), or self-triggers if primary defense is spent.</p>
                                </div>
                                <div className="bg-[#0f172a] border border-gray-700 p-3">
                                    <div className="text-[#22c55e] font-bold uppercase mb-1">Backline Evasion (1/Turn)</div>
                                    <div className="text-white font-bold mb-1">Back DP + 3 + Bonus</div>
                                    <p className="text-gray-400 text-[11px]">Triggers automatically against Rear-Arc Flanking attacks (back 3 hexes) and all AoE payloads.</p>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Object.entries(CLASS_AFFINITIES).map(([name, data]) => (
                                <div key={name} className="bg-[#1e293b] border p-4 flex flex-col shadow-sm" style={{ borderColor: name === 'Paragon' ? '#38bdf8' : '#374151' }}>
                                    <div className="flex justify-between items-start mb-2 border-b border-gray-800 pb-2 gap-2">
                                        <h2 className="font-bold text-xl uppercase tracking-widest" style={{ color: data.color }}>{name}</h2>
                                        <span className="bg-[#0f172a] text-white text-[10px] font-bold px-2 py-1 border border-gray-600 uppercase tracking-widest shrink-0">{data.dp}</span>
                                    </div>
                                    <p className="text-xs text-gray-400 mb-3 italic">"{data.desc}"</p>
                                    <div className="mt-auto">
                                        <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Class State Synergies (0.75x Cost / Tier 5+ Unlock)</div>
                                        <div className="flex flex-wrap gap-1">
                                            {data.states.map(st => (
                                                <span key={st} className="bg-[#0f172a] text-[#d1d5db] text-[10px] px-1.5 py-0.5 border border-gray-600 font-bold uppercase">{st}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* TAB 4: GRID, OPTICS & VECTORS */}
                {activeTab === 'terrain' && (
                    <div className="animate-fade-in space-y-8 max-w-5xl">
                        <h1 className="text-3xl font-bold text-[#a855f7] uppercase border-b border-gray-700 pb-2">Grid Physics, Optics &amp; Vectors</h1>

                        <div className="bg-[#1e293b] border border-gray-700 p-4 shadow-md text-xs">
                            <div className="text-gray-400 uppercase font-bold tracking-widest mb-2">Master Synthesis Formula</div>
                            <div className="bg-[#0f172a] border border-[#a855f7] p-3 text-center text-white font-bold">
                                Cost = ceil( α × [ Payload (v) + State (u) + Terrain (t) + Mobility (m) + Area (a) + Custom Range (r) ] )
                            </div>
                            <div className="flex flex-wrap justify-between gap-2 text-[11px] text-gray-400 mt-2">
                                <span><strong className="text-[#22c55e]">α = 0.75x:</strong> Innate, Weapon, or Class Synergy</span>
                                <span><strong className="text-white">α = 1.0x:</strong> Neutral Alignment</span>
                                <span><strong className="text-red-400">α = 2.0x:</strong> Opposed RPS Element or Untrained 5u+ State</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-[#1e293b] border border-gray-700 p-5 shadow-md">
                                <h2 className="text-white font-bold text-lg mb-4 uppercase border-b border-gray-800 pb-2">Terrain Synthesis (t) &amp; Echoes</h2>
                                <div className="space-y-3 text-xs">
                                    <div className="bg-[#0f172a] p-3 border border-gray-700">
                                        <span className="text-yellow-400 font-bold uppercase block mb-1">Minor Terrain [+1u]</span>
                                        <p className="text-gray-400">Imposes drag; entering this hex costs 2 Movement Points instead of 1.</p>
                                    </div>
                                    <div className="bg-[#0f172a] p-3 border border-gray-700">
                                        <span className="text-[#d1d5db] font-bold uppercase block mb-1">Clear Terrain [+2u]</span>
                                        <p className="text-gray-400">Purges any existing terrain—including Severe walls and Steam clouds—back to an empty hex.</p>
                                    </div>
                                    <div className="bg-[#0f172a] p-3 border border-gray-700">
                                        <span className="text-[#a855f7] font-bold uppercase block mb-1">Major Terrain [+3u]</span>
                                        <p className="text-gray-400">Hazardous zone. Deals <strong className="text-white">5 Damage</strong> at the occupying unit's <strong className="text-white">End of Turn</strong> (and damages Tactical Echoes on round rollover).</p>
                                    </div>
                                    <div className="bg-[#0f172a] p-3 border border-gray-700">
                                        <span className="text-blue-400 font-bold uppercase block mb-1">Severe Terrain [+5u]</span>
                                        <p className="text-gray-400">Impassable wall that blocks Movement and Line of Sight. Triggers Entombment if a 2-hex radius is sealed.</p>
                                    </div>
                                    <div className="bg-[#0f172a] p-3 border border-[#a855f7]/50">
                                        <span className="text-[#e9d5ff] font-bold uppercase block mb-1">Tactical Echoes [Max 2 Active]</span>
                                        <p className="text-gray-400">Static 10-HP constructs that block hostile pathing and fire their stored spell on the owner's active turn (incompatible with Blink &amp; Self-Cast).</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-[#1e293b] border border-gray-700 p-5 shadow-md space-y-4">
                                <h2 className="text-white font-bold text-lg uppercase border-b border-gray-800 pb-2">Optics (r), Area (a) &amp; Vectors (m)</h2>
                                <div className="space-y-3 text-xs">
                                    <div className="bg-[#0f172a] p-3 border border-gray-700">
                                        <span className="text-white font-bold uppercase block mb-1">Targeting Range Modes (r)</span>
                                        <p className="text-gray-400 mb-1"><strong className="text-gray-200">Weapon Optics [0u]:</strong> Uses equipped weapon range for free (all melee weapons span <code className="text-white">1-2</code>; Heals/Energize/Buffs auto-allow Range 0 self-cast).</p>
                                        <p className="text-gray-400 mb-1"><strong className="text-sky-400">Self-Cast Only [0u]:</strong> Centers payload/AoE on caster's hex for free.</p>
                                        <p className="text-gray-400"><strong className="text-[#e9d5ff]">Custom Optics [+1u/hex]:</strong> Sets targeting range to <code className="text-white">0–X</code> hexes (up to 10).</p>
                                    </div>
                                    <div className="bg-[#0f172a] p-3 border border-gray-700">
                                        <span className="text-white font-bold uppercase block mb-1">Target Area Costs (a)</span>
                                        <p className="text-gray-400">Single [0u] • 1-Hex Radius [1u, 7 tiles] • 3-Hex Line [1u, Q/R] • 3-Hex Cluster [1u, Q/R] • 2-Hex Radius [4u, 19 tiles].</p>
                                    </div>
                                    <div className="bg-[#0f172a] p-3 border border-gray-700">
                                        <span className="text-sky-400 font-bold uppercase block mb-1">Blink-Cast [+1u per Hex]</span>
                                        <p className="text-gray-400">Teleports caster up to <code className="text-white">m</code> hexes (ignoring LoS) and detonates Payload, AoE, State, and Terrain on arrival. Offensive AoEs spare the caster; Heals/Buffs/Energize apply to the caster on landing.</p>
                                    </div>
                                    <div className="bg-[#0f172a] p-3 border border-gray-700">
                                        <span className="text-sky-400 font-bold uppercase block mb-1">Directional Push &amp; Pull [+1u per Hex]</span>
                                        <p className="text-gray-400">Rotate the cyan vector preview with <strong className="text-white">Q / R</strong> across all 6 hex directions. Halts on Severe Terrain, board edges, or another active unit (+1 True slam damage per uncompleted hex; unit collisions damage <em>both</em> entities).</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 5: PAYLOADS & ECONOMY */}
                {activeTab === 'payloads' && (
                    <div className="animate-fade-in space-y-8 max-w-5xl">
                        <h1 className="text-3xl font-bold text-[#d1d5db] uppercase border-b border-gray-700 pb-2">Payloads &amp; Resonance Economy</h1>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-[#0f172a] border border-red-500 p-5 shadow-sm">
                                <h3 className="text-red-500 font-bold uppercase tracking-widest mb-2 text-lg">Offensive</h3>
                                <p className="text-xs text-gray-400 mb-2">Payload value (v) inflicts Elemental Damage.</p>
                                <ul className="text-[11px] text-gray-400 list-disc pl-4 space-y-1">
                                    <li>Scaled by Affinity (1.5x / 0.5x), Rear-Arc Flanking (1.5x), Vulnerable (1.5x), and Staggered (1.5x).</li>
                                    <li>Gated 1 segment per hit by Hostile Phase Gates, or mitigated by Agent Parry / Intercept / Evasion.</li>
                                </ul>
                            </div>
                            <div className="bg-[#0f172a] border border-[#22c55e] p-5 shadow-sm">
                                <h3 className="text-[#22c55e] font-bold uppercase tracking-widest mb-2 text-lg">Restorative</h3>
                                <p className="text-xs text-gray-400 mb-2">Payload value (v) restores HP, revives &amp; cleanses.</p>
                                <ul className="text-[11px] text-gray-400 list-disc pl-4 space-y-1">
                                    <li>Revives <strong>[Downed]</strong> Agents above 0 HP and cleanses 1 active DoT (Bleed, Burn, or Poisoned).</li>
                                    <li>Scaled by Affinity (1.5x / 0.5x), halved by <strong>[Poisoned]</strong>, and awards <strong>Assist</strong> on allies.</li>
                                </ul>
                            </div>
                            <div className="bg-[#0f172a] border border-[#d1d5db] p-5 shadow-sm">
                                <h3 className="text-[#d1d5db] font-bold uppercase tracking-widest mb-2 text-lg">Energize</h3>
                                <p className="text-xs text-gray-400 mb-2">Payload value (v) transfers Resonance.</p>
                                <ul className="text-[11px] text-gray-400 list-disc pl-4 space-y-1">
                                    <li>Ignores Affinity and Defenses; caps target Agent at 10 RES (Hostile Pool at 100).</li>
                                    <li>Doubles transfer output (2x) during <strong>Round 4+ Surge</strong> and triggers <strong>Assist</strong> on allies.</li>
                                </ul>
                            </div>
                        </div>

                        <div className="bg-[#1e293b] border border-gray-700 p-6 shadow-md">
                            <div className="flex justify-between items-center flex-wrap gap-2 mb-4 border-b border-gray-700 pb-2">
                                <h2 className="text-white font-bold text-xl uppercase tracking-widest">Automated Synergy &amp; Surge Payouts</h2>
                                <span className="bg-[#a855f7]/20 border border-[#a855f7] text-[#e9d5ff] text-[10px] font-bold px-2.5 py-1 uppercase">Round 4+ Surge = 2x All Gen</span>
                            </div>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between items-center border-b border-gray-800 pb-2 gap-4">
                                    <span className="text-[#22c55e] font-bold uppercase tracking-wider">Basic Attack (+2 / +4 Res)</span>
                                    <span className="text-gray-400 text-xs text-right max-w-md">1/Turn weapon strike requiring active DP Synergy (0 RES cost).</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-gray-800 pb-2 gap-4">
                                    <span className="text-[#a855f7] font-bold uppercase tracking-wider">Exploit (+4 / +8 Res)</span>
                                    <span className="text-gray-400 text-xs text-right max-w-md">Striking a Hostile's 1.5x Elemental Weakness, [Vulnerable] state, or [Staggered] state.</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-gray-800 pb-2 gap-4">
                                    <span className="text-[#a855f7] font-bold uppercase tracking-wider">Tag-Team (+4 / +8 Res)</span>
                                    <span className="text-gray-400 text-xs text-right max-w-md">Single-target Rear-Arc Flanking strike (back 3 hexes) or melee hit against [Knockdown].</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-gray-800 pb-2 gap-4">
                                    <span className="text-[#a855f7] font-bold uppercase tracking-wider">Assist (+2 / +4 Res)</span>
                                    <span className="text-gray-400 text-xs text-right max-w-md">Restorative/Energize payload on an ally, beneficial buff state on an ally, or adjacent Support Intercept.</span>
                                </div>
                                <div className="flex justify-between items-center gap-4">
                                    <span className="text-[#d1d5db] font-bold uppercase tracking-wider">Hostile Basic Strike (0 Res)</span>
                                    <span className="text-gray-400 text-xs text-right max-w-md">1/Turn fallback strike dealing (Tier × 2) + 2 affinity damage at Range 1-2 when Hostile Pool is dry.</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 6: 5-TIER ARMORY INDEX */}
                {activeTab === 'armory' && (
                    <div className="animate-fade-in space-y-6 max-w-5xl">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end border-b border-gray-700 pb-3 gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-[#d1d5db] uppercase">Armory Index</h1>
                                <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">5-Tier DP Clearance Curve • Showing {filteredWeapons.length} of {safeArmory.length} Weapons</p>
                            </div>
                            <div className="flex gap-2 flex-wrap">
                                <select
                                    className="bg-[#1e293b] border border-gray-600 text-white text-xs px-3 py-1.5 outline-none focus:border-[#a855f7] cursor-pointer"
                                    value={armoryTier}
                                    onChange={e => setArmoryTier(e.target.value)}
                                >
                                    <option value="All">All Clearance Tiers</option>
                                    <option value="1">Tier 1: Standard (0–5 DP)</option>
                                    <option value="2">Tier 2: Operative (6–9 DP)</option>
                                    <option value="3">Tier 3: Capstone (10–13 DP)</option>
                                    <option value="4">Tier 4: Mastercraft (14–17 DP)</option>
                                    <option value="5">Tier 5: Apex &amp; Paragon (18–21 DP)</option>
                                </select>
                                <select
                                    className="bg-[#1e293b] border border-gray-600 text-white text-xs px-3 py-1.5 outline-none focus:border-[#a855f7] cursor-pointer"
                                    value={armoryElement}
                                    onChange={e => setArmoryElement(e.target.value)}
                                >
                                    <option value="All">All Elements</option>
                                    {Object.keys(ELEMENT_STATE_MAP).map(el => (
                                        <option key={el} value={el}>{el}</option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    className="bg-[#1e293b] border border-gray-600 text-white text-xs px-3 py-1.5 outline-none w-48 focus:border-[#a855f7]"
                                    placeholder="Search weapon, range, bonus..."
                                    value={armorySearch}
                                    onChange={e => setArmorySearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="bg-[#1e293b] border border-gray-700 overflow-x-auto shadow-md">
                            <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                    <tr className="bg-[#0f172a] border-b border-gray-700 text-gray-400 uppercase tracking-wider text-[10px]">
                                        <th className="py-2.5 px-3">Tier</th>
                                        <th className="py-2.5 px-3">Weapon</th>
                                        <th className="py-2.5 px-3">Element</th>
                                        <th className="py-2.5 px-3">Range</th>
                                        <th className="py-2.5 px-3">Base Dmg</th>
                                        <th className="py-2.5 px-3">DP Req</th>
                                        <th className="py-2.5 px-3">Synergy Bonus</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800">
                                    {filteredWeapons.map(w => {
                                        const wTier = getWeaponTier(w);
                                        return (
                                            <tr key={w.id} className="hover:bg-[#0f172a]/70 transition-colors">
                                                <td className="py-2 px-3">
                                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 border ${wTier === 5 ? 'border-[#38bdf8] text-[#38bdf8] bg-sky-950/40' : wTier >= 3 ? 'border-[#a855f7] text-[#e9d5ff] bg-[#a855f7]/10' : 'border-gray-600 text-gray-300 bg-[#0f172a]'}`}>
                                                        T{wTier}
                                                    </span>
                                                </td>
                                                <td className="py-2 px-3 font-bold text-white">{w.name}</td>
                                                <td className="py-2 px-3 font-bold" style={{ color: ELEMENT_COLORS[w.element] || '#e9d5ff' }}>{w.element}</td>
                                                <td className="py-2 px-3 text-gray-300 whitespace-nowrap">{w.range}</td>
                                                <td className="py-2 px-3 text-red-400 font-bold">{w.baseDmg}</td>
                                                <td className="py-2 px-3 text-yellow-400 whitespace-nowrap">{formatReq(w)}</td>
                                                <td className="py-2 px-3 text-[#22c55e]">{formatBonus(w)}</td>
                                            </tr>
                                        );
                                    })}
                                    {filteredWeapons.length === 0 && (
                                        <tr>
                                            <td colSpan="7" className="py-6 text-center text-gray-500 italic">No weapons match the current filter.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB 7: SEARCHABLE BESTIARY INDEX */}
                {activeTab === 'bestiary' && (
                    <div className="animate-fade-in space-y-6 max-w-5xl">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end border-b border-gray-700 pb-3 gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-[#a855f7] uppercase">Bestiary Index</h1>
                                <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Hostile Bio-Scans, Phase Gates &amp; Ability Telemetry • Showing {filteredHostiles.length} of {safeBestiary.length}</p>
                            </div>
                            <div className="flex gap-2 flex-wrap">
                                <select
                                    className="bg-[#1e293b] border border-gray-600 text-white text-xs px-3 py-1.5 outline-none focus:border-[#a855f7] cursor-pointer"
                                    value={bestiaryTier}
                                    onChange={e => setBestiaryTier(e.target.value)}
                                >
                                    <option value="All">All Threat Tiers</option>
                                    <option value="1">Tier 1: Swarm &amp; Patrol</option>
                                    <option value="2">Tier 2: Specialists</option>
                                    <option value="3">Tier 3: Elite Vanguards</option>
                                    <option value="4">Tier 4: Heavy Warframes</option>
                                    <option value="5">Tier 5: Multi-Gate Bosses</option>
                                </select>
                                <select
                                    className="bg-[#1e293b] border border-gray-600 text-white text-xs px-3 py-1.5 outline-none focus:border-[#a855f7] cursor-pointer"
                                    value={bestiaryAffinity}
                                    onChange={e => setBestiaryAffinity(e.target.value)}
                                >
                                    <option value="All">All Affinities</option>
                                    {Object.keys(ELEMENT_STATE_MAP).map(el => (
                                        <option key={el} value={el}>{el}</option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    className="bg-[#1e293b] border border-gray-600 text-white text-xs px-3 py-1.5 outline-none w-52 focus:border-[#a855f7]"
                                    placeholder="Search unit, ability, state..."
                                    value={bestiarySearch}
                                    onChange={e => setBestiarySearch(e.target.value)}
                                />
                            </div>
                        </div>

                        {filteredHostiles.length === 0 ? (
                            <div className="bg-[#1e293b] border border-dashed border-gray-700 p-10 text-center text-gray-500 italic text-xs">
                                No hostile templates match the current search or filter criteria.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {filteredHostiles.map(hostile => {
                                    const hTier = safeInt(hostile.tier) || 1;
                                    const gates = safeArray(hostile.barriers);
                                    const basicDmg = hTier * 2 + 2;
                                    const expReward = safeInt(hostile.exp) || (hTier * 10);
                                    const affColor = ELEMENT_COLORS[hostile.affinity] || '#e9d5ff';

                                    return (
                                        <div key={hostile.id} className={`bg-[#1e293b] border p-4 flex flex-col justify-between shadow-md ${hTier === 5 ? 'border-[#a855f7]' : 'border-gray-700'}`}>
                                            <div>
                                                <div className="flex justify-between items-start border-b border-gray-700 pb-2 mb-3 gap-2">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-white font-bold text-base uppercase tracking-wider">{hostile.name}</span>
                                                            <span className="text-[10px] text-gray-500 uppercase">[{hostile.id}]</span>
                                                        </div>
                                                        <div className="text-[10px] uppercase tracking-widest mt-0.5 flex items-center gap-2">
                                                            <span className="font-bold" style={{ color: affColor }}>{hostile.affinity} Affinity</span>
                                                            <span className="text-gray-600">•</span>
                                                            <span className="text-gray-400">Speed {safeInt(hostile.speed) || 3}</span>
                                                            <span className="text-gray-600">•</span>
                                                            <span className="text-[#22c55e] font-bold">+{expReward} EXP</span>
                                                        </div>
                                                    </div>
                                                    <span className={`px-2 py-1 text-[10px] font-bold border uppercase shrink-0 ${hTier === 5 ? 'bg-[#a855f7] text-black border-[#e9d5ff]' : hTier >= 3 ? 'bg-[#0f172a] text-[#e9d5ff] border-[#a855f7]' : 'bg-[#0f172a] text-gray-300 border-gray-600'}`}>
                                                        Tier {hTier}
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2 bg-[#0f172a] border border-gray-700 p-2.5 text-xs mb-3">
                                                    <div>
                                                        <span className="text-gray-500 text-[10px] uppercase block">Core Hit Points</span>
                                                        <span className="text-white font-bold text-sm">{hostile.hp} HP</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-500 text-[10px] uppercase block">Phase Gates (1/Hit)</span>
                                                        {gates.length > 0 ? (
                                                            <div className="flex gap-1 flex-wrap mt-0.5">
                                                                {gates.map((g, gIdx) => (
                                                                    <span key={gIdx} className="px-1.5 py-0.2 border border-[#38bdf8] text-[#38bdf8] bg-[#1e293b] text-[10px] font-bold">
                                                                        G{gIdx + 1}:{g}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-500 text-xs">Unshielded</span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="space-y-1.5">
                                                    <div className="bg-[#0f172a]/70 border border-gray-800 px-2.5 py-1.5 text-[11px] flex justify-between items-center">
                                                        <span className="text-gray-300 font-bold">Basic Strike <span className="text-gray-500 font-normal">(Fallback • 1/Turn)</span></span>
                                                        <span className="text-gray-400">{basicDmg} {hostile.affinity} Dmg • RNG 1-2 • <strong className="text-white">0 RES</strong></span>
                                                    </div>

                                                    {safeArray(hostile.abilities).map((rawAb, idx) => {
                                                        const ab = normalizeBestiaryAbility(rawAb, hostile.affinity);
                                                        const aoeTag = formatAoeTag(ab.aoe);
                                                        const valTag = ab.payload === 'heal'
                                                            ? `Heal +${ab.value} HP`
                                                            : ab.payload === 'battery'
                                                                ? `Energize +${ab.value} RES`
                                                                : `${ab.value} ${ab.element} Dmg`;
                                                        const valColor = ab.payload === 'heal'
                                                            ? 'text-[#22c55e]'
                                                            : ab.payload === 'battery'
                                                                ? 'text-[#d1d5db]'
                                                                : 'text-red-400';

                                                        return (
                                                            <div key={idx} className="bg-[#0f172a] border border-gray-700 p-2 text-[11px]">
                                                                <div className="flex justify-between items-center gap-2">
                                                                    <span className="font-bold text-[#e9d5ff]">{ab.name}</span>
                                                                    <span className="text-[#a855f7] font-bold text-[10px] bg-[#1e293b] px-1.5 py-0.5 border border-gray-700 shrink-0">
                                                                        {ab.cost} RES
                                                                    </span>
                                                                </div>
                                                                <div className="flex flex-wrap gap-x-2 gap-y-1 mt-1 text-[10px] text-gray-400">
                                                                    <span className={`font-bold ${valColor}`}>{valTag}</span>
                                                                    <span>• RNG {ab.range}</span>
                                                                    {aoeTag && <span className="text-gray-300">• {aoeTag}</span>}
                                                                    {ab.effect && <span className="text-purple-400 font-bold">• [{ab.effect}]</span>}
                                                                    {ab.terrain && <span className="text-yellow-400 font-bold">• Terrain:{ab.terrain}</span>}
                                                                    {ab.m > 0 && <span className="text-sky-400 font-bold">• {ab.mobility.toUpperCase()} {ab.m}</span>}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function Reference(props) {
    return (
        <ReferenceErrorBoundary>
            <ReferenceInner {...props} />
        </ReferenceErrorBoundary>
    );
}