/* eslint-disable */
import React, { useState } from 'react';

const STATE_CATALOG = [
    { name: 'Downed', tier: '0 HP', duration: 'Until Revived', badgeColor: 'border-red-500 text-red-400', desc: 'Triggered automatically at 0 HP. Sets Movement and Defenses to 0, locks all actions/rotations, and skips turn in queue. Cleared immediately when healed above 0 HP by a Restorative payload.' },
    { name: 'Bleed (3T)', tier: '1u', duration: '3 Turns (EOT)', badgeColor: 'border-[#a855f7] text-[#a855f7]', desc: 'Deals 1 True Damage at End of Turn for 3 turns. Immediately cleansed by any Restorative payload.' },
    { name: 'Burn (3T)', tier: '1u', duration: '3 Turns (EOT)', badgeColor: 'border-[#a855f7] text-[#a855f7]', desc: 'Deals 2 Thermal Damage at End of Turn for 3 turns. Extinguished by Cryo payloads, Cryo terrain, or Restorative payloads.' },
    { name: 'Poisoned (3T)', tier: '1u', duration: '3 Turns (EOT)', badgeColor: 'border-[#a855f7] text-[#a855f7]', desc: 'Halves incoming HP recovery (0.5x) and deals 1 Toxic Damage at End of Turn for 3 turns. Cleansed by Restorative payloads.' },
    { name: 'Haste', tier: '1u', duration: 'Expires EOT', badgeColor: 'border-[#a855f7] text-[#a855f7]', desc: 'Grants +2 Movement Points immediately and increases Speed by +2 until End of Turn.' },
    { name: 'Slowed', tier: '1u', duration: 'Expires EOT', badgeColor: 'border-[#a855f7] text-[#a855f7]', desc: 'Reduces Movement Points by -2 (min 0) until End of Turn.' },
    { name: 'Knockdown', tier: '3u', duration: 'Expires EOT', badgeColor: 'border-[#a855f7] text-[#a855f7]', desc: 'Halves Movement Points. Adjacent melee attacks (Range 1) against this unit automatically gain Flanking (1.5x Dmg).' },
    { name: 'Blind', tier: '3u', duration: 'Expires EOT', badgeColor: 'border-[#a855f7] text-[#a855f7]', desc: 'Restricts targeting optics to Range 1 (or Self) and zeroes out AoE radius to single-tile.' },
    { name: 'Shocked', tier: '3u', duration: 'Expires EOT', badgeColor: 'border-[#a855f7] text-[#a855f7]', desc: 'Locks synthesized skills and hostile abilities costing more than 2 Resonance. Does not jam Defensive Matrix reactions.' },
    { name: 'Shielded', tier: '3u', duration: 'Consumed On Hit', badgeColor: 'border-sky-400 text-sky-300', desc: 'Absorbs 5 incoming damage from the next offensive payload, then shatters.' },
    { name: 'Vulnerable', tier: '3u', duration: 'Consumed On Hit', badgeColor: 'border-sky-400 text-sky-300', desc: 'Next offensive payload against this unit deals 1.5x damage and triggers Exploit Resonance.' },
    { name: 'Evasive', tier: '3u', duration: 'Consumed On Hit', badgeColor: 'border-sky-400 text-sky-300', desc: 'Automatically triggers Backline Evasion against the next non-Flanking, non-AoE attack without exhausting standard Evade.' },
    { name: 'Immobilized', tier: '5u', duration: 'Expires EOT', badgeColor: 'border-[#a855f7] text-[#a855f7]', desc: 'Reduces Movement Points to 0 and anchors the unit against Push and Pull vectors.' },
    { name: 'Stunned', tier: '5u', duration: 'Expires EOT', badgeColor: 'border-[#a855f7] text-[#a855f7]', desc: 'Reduces Movement Points to 0, locks all attacks/skills/Rift Walk, and drops all Defensive Matrix mitigations to 0.' },
    { name: 'Invulnerable', tier: '5u', duration: 'Consumed On Hit', badgeColor: 'border-sky-400 text-sky-300', desc: 'Completely negates all damage from the next non-Execute offensive payload and blocks Neural Hijack.' },
    { name: 'Execute', tier: '10u', duration: 'Instant', badgeColor: 'border-red-500 text-red-400', desc: 'Instantly reduces target Phase Gates and HP to 0 (inflicting Downed on Agents), bypassing Invulnerable, Shielded, and Defenses.' },
    { name: 'Hijacked', tier: '10u', duration: 'Instant Link', badgeColor: 'border-[#e9d5ff] text-[#e9d5ff]', desc: 'Seizes neural control of a surviving non-Invulnerable Hostile, forcing an immediate 0-RES cast of any ability in its kit.' }
];

const CLASS_MATRIX = [
    { name: 'Paragon', req: '6+ F / 6+ S / 6+ B', color: '#38bdf8', role: 'Omni-Discipline Apex. Unlocks Shielded, Haste, Vulnerable, plus every state valid for the Agent\'s Innate Element at 0.75x cost.' },
    { name: 'Vanguard', req: '10+ Front DP', color: '#ef4444', role: 'Frontline Juggernaut. Peak HP (+3/pt), heavy Basic Attack & Front Parry scaling. States: Knockdown, Bleed, Shielded, Burn, Execute.' },
    { name: 'Conduit', req: '10+ Support DP', color: '#a855f7', role: 'Squad Controller. Peak Support Intercept scaling & crowd lockdown. States: Stunned, Shocked, Shielded, Haste, Immobilized.' },
    { name: 'Sniper', req: '10+ Back DP', color: '#22c55e', role: 'Precision Executioner. Peak Backline Evasion & long-range lethality. States: Vulnerable, Blind, Bleed, Execute, Evasive.' },
    { name: 'Paladin', req: '5+ Front / 5+ Supp', color: '#eab308', role: 'Hybrid Bulwark. Anchors frontline defenses and adjacent ally intercepts. States: Shielded, Burn, Knockdown, Invulnerable.' },
    { name: 'Skirmisher', req: '5+ Front / 5+ Back', color: '#f97316', role: 'Hybrid Striker. Blink-Cast hit-and-run flanking specialist. States: Haste, Evasive, Bleed, Slowed.' },
    { name: 'Saboteur', req: '5+ Supp / 5+ Back', color: '#ec4899', role: 'Hybrid Disruptor. Battlefield debuffs, healing denial, and Exploit setup. States: Immobilized, Blind, Slowed, Shocked, Vulnerable, Poisoned.' },
    { name: 'Rookie', req: 'Baseline (< Thresholds)', color: '#d1d5db', role: 'Starting Operative. Standard kit until specialized DP thresholds are met. States: Haste, Bleed.' }
];

const ARMORY_TIERS = [
    { tier: 'Tier 1: Standard Issue', ids: 'w01–w10', dp: '0–5 Total DP', dmg: '3–4 Base', bonus: '+4 to +5 Total', notes: 'Starting loadouts (w01 at 0 DP) and Encounter 1 5-DP builds.' },
    { tier: 'Tier 2: Operative', ids: 'w11–w20', dp: '6–9 Total DP', dmg: '5–6 Base', bonus: '+6 to +8 Total', notes: 'Early single-lane focus and pre-hybrid (4/4, 5/4) pairings.' },
    { tier: 'Tier 3: Class Capstone', ids: 'w21–w30', dp: '10–13 Total DP', dmg: '6–7 Base', bonus: '+10 to +12 Total', notes: 'Unlocks alongside 10-DP Pure Classes and 5/5 Dual-Specs.' },
    { tier: 'Tier 4: Mastercraft', ids: 'w31–w40', dp: '14–17 Total DP', dmg: '7–9 Base', bonus: '+13 to +15 Total', notes: 'Veteran hardware for deep primary investments and 7/7 hybrids.' },
    { tier: 'Tier 5: Apex & Paragon', ids: 'w41–w50', dp: '18–21 Total DP', dmg: '9–11 Base', bonus: '+16 to +20 Total', notes: 'Endgame artifacts for 18-DP specialists and 6/6/6+ Paragons.' }
];

class RulebookErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { hasError: false, error: null }; }
    static getDerivedStateFromError(error) { return { hasError: true, error }; }
    componentDidCatch(error, errorInfo) { console.error("Rulebook Error:", error, errorInfo); }
    render() {
        if (this.state.hasError) {
            return (
                <div className="bg-[#0f172a] border border-red-600 p-8 font-mono text-slate-200 flex flex-col items-center justify-center text-center space-y-4 m-10">
                    <h2 className="text-2xl font-bold text-red-500 uppercase tracking-widest">⚠ Manual Terminal Recovered</h2>
                    <p className="text-xs text-gray-400 max-w-md">{String(this.state.error?.message || 'Rulebook display interrupted')}</p>
                    <button className="bg-red-600 text-black font-bold px-6 py-3 uppercase text-xs hover:bg-white transition-colors" onClick={() => this.setState({ hasError: false })}>
                        Reload Manual
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

function RulebookInner() {
    const [activeTab, setActiveTab] = useState('deployment');

    const tabs = [
        { id: 'deployment', label: 'I. Deployment & Grid' },
        { id: 'combat', label: 'II. Turn Flow & Gates' },
        { id: 'resonance', label: 'III. Resonance Economy' },
        { id: 'synthesis', label: 'IV. Synthesis & Vectors' },
        { id: 'states', label: 'V. Clinical States' },
        { id: 'progression', label: 'VI. Classes & Armory' }
    ];

    return (
        <div className="bg-[#0f172a] min-h-[75vh] border border-slate-700 p-6 md:p-10 font-mono text-gray-300 shadow-inner flex flex-col md:flex-row gap-8">
            
            {/* Sidebar Navigation */}
            <div className="w-full md:w-64 shrink-0 flex flex-col gap-2">
                <div className="border-b border-gray-700 pb-4 mb-2">
                    <h1 className="text-2xl font-bold text-[#a855f7] uppercase tracking-widest">Resonance</h1>
                    <p className="text-gray-500 text-[10px] tracking-widest uppercase mt-1">Tactical Operations Manual</p>
                </div>
                {tabs.map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`text-left px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors border-l-2 ${
                            activeTab === tab.id
                                ? 'bg-[#1e293b] border-[#a855f7] text-white'
                                : 'bg-[#0f172a] border-gray-700 text-gray-500 hover:bg-[#1e293b] hover:text-gray-300'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 bg-[#1e293b] border border-gray-700 p-6 md:p-8 overflow-y-auto shadow-md">
                
                {activeTab === 'deployment' && (
                    <div className="space-y-6 animate-fade-in">
                        <h2 className="text-[#d1d5db] font-bold text-xl uppercase tracking-widest border-b border-gray-700 pb-2">I. Encounter Initialization &amp; Grid Physics</h2>
                        
                        <div className="space-y-4 text-sm leading-relaxed">
                            <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                <h3 className="text-[#a855f7] font-bold uppercase mb-2">Tabula Rasa Battlefields &amp; Sectors</h3>
                                <p className="mb-3 text-xs text-gray-300">Encounters initialize on a 15×10 flat-top hex grid (Round 0). Tactical cover, elemental reactions, and lethal hazards are sculpted dynamically during combat—or pre-staged by the GM using the Elemental Terrain Brush.</p>
                                <ul className="list-disc pl-5 space-y-1.5 text-xs text-gray-400 marker:text-[#d1d5db]">
                                    <li><strong className="text-white">Southern Sector (Rows 6–10):</strong> Exclusive Agent deployment zone.</li>
                                    <li><strong className="text-white">Northern Sector (Rows 1–5):</strong> Exclusive Hostile deployment zone (supports one-click GM Auto-Drop).</li>
                                </ul>
                            </div>

                            <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                <h3 className="text-[#a855f7] font-bold uppercase mb-2">Pre-Combat Calibration &amp; DP Lock</h3>
                                <p className="text-xs text-gray-300">During Round 0 (Deployment Phase), Agents freely allocate Discipline Points (DP), lock their permanent Innate Affinity (with optional Flavor Sub-Type), swap Armory loadouts, or trigger a full <strong>Respec</strong>. Once Round 1 starts, DP allocation locks for the encounter, `[Downed]` is cleared, and all Agents heal to Maximum HP.</p>
                            </div>

                            <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                <h3 className="text-[#e9d5ff] font-bold uppercase mb-2">Terrain Tiers &amp; Elemental Reactions (+5 Dmg)</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-400 mb-3">
                                    <div><strong className="text-yellow-400">Minor [1u]:</strong> Costs 2 Move Pts to enter.</div>
                                    <div><strong className="text-[#d1d5db]">Clear [2u]:</strong> Strips any terrain (including Severe &amp; Steam).</div>
                                    <div><strong className="text-[#a855f7]">Major [3u]:</strong> Inflicts 5 Damage at End of Turn (and damages Echoes on round rollover).</div>
                                    <div><strong className="text-blue-400">Severe [5u]:</strong> Impassable wall; blocks Movement and Line of Sight.</div>
                                </div>
                                <p className="text-xs text-gray-300 border-t border-gray-800 pt-2">
                                    <strong>Reactive Combos (+5 Flat Dmg):</strong> <span className="text-blue-400">Cryo</span> + <span className="text-red-400">Thermal</span> creates LoS-blocking <strong>Steam Clouds</strong> (auto-dissipates after <strong>2 Rounds</strong>); <span className="text-green-400">Toxic</span> + <span className="text-red-400">Thermal</span> triggers terrain-clearing <strong>Combustion</strong>; <span className="text-blue-400">Cryo/Steam</span> + <span className="text-yellow-400">Electro</span> forms Minor Electro <strong>Conduction</strong>; <span className="text-[#a855f7]">Void</span> &harr; <span className="text-yellow-200">Radiant</span> triggers terrain-clearing <strong>Annihilation</strong>.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                    <h3 className="text-[#e9d5ff] font-bold uppercase mb-2">Delayed Wave Protocols</h3>
                                    <p className="text-xs text-gray-400">Hostiles staged under <strong>Deploy On Clear</strong> or <strong>Deploy On Round X</strong> appear dimmed on the grid. The GM may reposition delayed tokens, but they cannot attack, take damage, or enter the Initiative Queue until their trigger activates (or the GM clicks <strong>Activate Now</strong>).</p>
                                </div>
                                <div className="bg-[#0f172a] p-4 border border-red-900/60 shadow-inner">
                                    <h3 className="text-red-400 font-bold uppercase mb-2">Entombment (Crush Hazard)</h3>
                                    <p className="text-xs text-gray-400">Sealing every hex within a 2-hex radius of a unit in <strong>Severe Terrain</strong> crushes Hostiles immediately (0 HP, banks EXP). Agents gain <strong>Crushed [1/3]</strong>, advancing each EOT to <strong>[3/3]</strong> before dropping to <strong>0 HP [Downed]</strong> unless they Blink out or Clear a tile.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'combat' && (
                    <div className="space-y-6 animate-fade-in">
                        <h2 className="text-[#d1d5db] font-bold text-xl uppercase tracking-widest border-b border-gray-700 pb-2">II. Turn Flow, Phase Gates &amp; Defenses</h2>
                        
                        <div className="space-y-4 text-sm leading-relaxed">
                            <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                <h3 className="text-[#a855f7] font-bold uppercase mb-2">Asymmetric Turn Blocks &amp; Automatic Rollover</h3>
                                <p className="text-xs text-gray-300">All non-Downed Agents act first in a randomized block, followed by all active Hostiles in a randomized block. Starting a turn refreshes that unit's Movement, Basic Attack/Strike, and Defensive Matrix. Finishing the final turn in the queue automatically processes End of Turn and rolls the encounter into the next Round.</p>
                            </div>

                            <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                <h3 className="text-[#a855f7] font-bold uppercase mb-2">Facing Lock &amp; Rear-Arc Flanking (1.5x)</h3>
                                <p className="text-xs text-gray-300">Every token projects a 180° Front Arc (front 3 hexes) and a 180° Rear Arc (back 3 hexes). Manual facing rotation (`↶` / `↷`) is <strong>locked to your active turn</strong> (and Round 0), and moving or attacking automatically faces the target hex. Single-target attacks entering from the Rear Arc—or adjacent melee strikes against a <strong>[Knockdown]</strong> unit—deal <strong>1.5x Flanking Damage</strong>, bypass Front Parry, and award <strong>Tag-Team</strong> Resonance.</p>
                            </div>

                            <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                <h3 className="text-[#e9d5ff] font-bold uppercase mb-3">Automated Agent Defensive Matrix</h3>
                                <div className="space-y-3 text-xs text-gray-300">
                                    <div className="border-l-2 border-[#d1d5db] pl-3">
                                        <strong className="text-white uppercase">Front Parry (1/Turn):</strong> Automatically blocks <code className="text-[#a855f7]">Front DP + Weapon Base Dmg + Synergy Bonus</code> against single-target attacks entering through the Front Arc.
                                    </div>
                                    <div className="border-l-2 border-[#22c55e] pl-3">
                                        <strong className="text-white uppercase">Backline Evasion (1/Turn):</strong> Automatically mitigates <code className="text-[#a855f7]">Back DP + 3 + Synergy Bonus</code> against Rear-Arc Flanking strikes and all AoE payloads.
                                    </div>
                                    <div className="border-l-2 border-[#a855f7] pl-3">
                                        <strong className="text-white uppercase">Support Intercept (1/Turn):</strong> When damage penetrates an Agent's defense, the strongest adjacent non-Stunned, non-Downed ally with an available Intercept automatically blocks <code className="text-[#a855f7]">Support DP + 3 + Synergy Bonus</code> and earns immediate <strong>Assist (+2 / +4 RES)</strong>. Self-triggers as a personal fallback if primary defense was already exhausted.
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-[#0f172a] p-4 border border-[#38bdf8]/60 shadow-inner">
                                    <h3 className="text-[#38bdf8] font-bold uppercase mb-1">Segmented Phase Gates &amp; Stagger</h3>
                                    <p className="text-xs text-gray-400">Tier 2–5 Hostiles deploy 1 to 3 <strong>Phase Gates</strong> (e.g., <code className="text-white">[16][16][16]</code>). A single attack can only damage or break <strong>one</strong> active gate—excess overflow is gated! Shattering the final Phase Gate inflicts <strong>Staggered</strong>, causing the Hostile to suffer <strong>1.5x HP damage</strong> and grant Exploit bonuses until the end of its next turn.</p>
                                </div>
                                <div className="bg-[#0f172a] p-4 border border-[#a855f7]/60 shadow-inner">
                                    <h3 className="text-[#e9d5ff] font-bold uppercase mb-1">Hostile 0-RES Basic Strike</h3>
                                    <p className="text-xs text-gray-400">In addition to Resonance-fueled abilities, every active Hostile possesses a built-in <strong>Basic Strike (0 RES, 1/Turn)</strong> dealing <code className="text-white">(Tier × 2) + 2</code> affinity damage at Range <code className="text-white">1-2</code>, ensuring enemies remain lethal even when the Hostile Pool is depleted.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'resonance' && (
                    <div className="space-y-6 animate-fade-in">
                        <h2 className="text-[#d1d5db] font-bold text-xl uppercase tracking-widest border-b border-gray-700 pb-2">III. The Resonance Economy</h2>
                        
                        <div className="space-y-4 text-sm leading-relaxed">
                            <div className="bg-[#0f172a] p-4 border border-[#a855f7] shadow-[0_0_15px_rgba(168,85,247,0.15)]">
                                <h3 className="text-[#e9d5ff] font-bold uppercase mb-2">⚡ Resonance Surge (Round 4+)</h3>
                                <p className="text-xs text-gray-300">Starting on Round 4, ambient Resonance reaches critical density. All Agent generation triggers (Basic Attacks, Exploits, Tag-Teams, Assists, Support Intercepts, and Energize transfers) and Hostile round regeneration permanently <strong>double (2x)</strong>.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                    <h3 className="text-[#a855f7] font-bold uppercase mb-2">Agent Generation (R1–3 / R4+ Surge)</h3>
                                    <ul className="space-y-2 text-xs text-gray-400">
                                        <li><span className="text-[#22c55e] font-bold mr-2">+2 / +4 RES</span> Basic Weapon Attack (1/Turn, 0 Cost)</li>
                                        <li><span className="text-[#22c55e] font-bold mr-2">+2 / +4 RES</span> Assist (Ally Heal, Energize, Buff, or Intercept)</li>
                                        <li><span className="text-[#22c55e] font-bold mr-2">+4 / +8 RES</span> Tag-Team (Rear-Arc Flanking or Melee vs. Knockdown)</li>
                                        <li><span className="text-[#22c55e] font-bold mr-2">+4 / +8 RES</span> Exploit (1.5x Affinity, Vulnerable, or Staggered Hostile)</li>
                                    </ul>
                                </div>
                                <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                    <h3 className="text-[#d1d5db] font-bold uppercase mb-2">Global Hostile Pool</h3>
                                    <ul className="space-y-2 text-xs text-gray-400">
                                        <li><span className="text-white font-bold mr-2">Round 1:</span> Initialized to sum of active Hostile Tiers (Max 10).</li>
                                        <li><span className="text-white font-bold mr-2">Rounds 2–3:</span> Gains <code className="text-[#a855f7]">max(1, floor(Active Tiers / 2))</code> RES.</li>
                                        <li><span className="text-white font-bold mr-2">Round 4+:</span> Gains <code className="text-[#a855f7]">2 × max(1, floor(Active Tiers / 2))</code> RES (plus Hostile Battery relays).</li>
                                    </ul>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                    <h3 className="text-white font-bold uppercase mb-2">Rift Walk (1:1 HP Overclock)</h3>
                                    <p className="text-xs text-gray-400">During an active combat turn, an Agent may sacrifice <strong>1 to 10 HP</strong> to immediately generate equal Resonance up to the 10 RES cap. Locked if already at 10 RES, Stunned, Downed, or if the sacrifice would reduce HP below 1.</p>
                                </div>
                                <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                    <h3 className="text-red-400 font-bold uppercase mb-2">The 10 RES Soft Cap</h3>
                                    <p className="text-xs text-gray-400">Mid-turn Exploit and Tag-Team cascades can push an Agent's Resonance above 10 for single-turn combos. Any unspent Resonance above 10 is purged when the Agent ends their turn.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'synthesis' && (
                    <div className="space-y-6 animate-fade-in">
                        <h2 className="text-[#d1d5db] font-bold text-xl uppercase tracking-widest border-b border-gray-700 pb-2">IV. Synthesis Matrix, Optics &amp; Vectors</h2>
                        
                        <div className="space-y-4 text-sm leading-relaxed">
                            <div className="bg-[#0f172a] p-4 border border-[#a855f7]/50 shadow-inner">
                                <h3 className="text-[#e9d5ff] font-bold uppercase mb-2">Synthesis Cost Equation &amp; Flavor Elements</h3>
                                <div className="bg-[#1e293b] p-3 border border-gray-700 text-center text-xs font-bold text-white mb-3">
                                    Cost = ceil( α × [ Payload (v) + State (u) + Terrain (t) + Mobility (m) + Area (a) + Custom Range (r) ] )
                                </div>
                                <p className="text-xs text-gray-400 mb-2">
                                    <strong>Affinity Multiplier (α):</strong> <span className="text-[#22c55e] font-bold">0.75x</span> if aligned with Innate Affinity, Weapon Element, or Class State Synergy; <span className="text-white font-bold">1.0x</span> Neutral; <span className="text-red-400 font-bold">2.0x</span> if using an Opposed RPS Element or an untrained Tier 5+ State.
                                </p>
                                <p className="text-xs text-gray-400">
                                    <strong>Flavor Sub-Types:</strong> Agents can type custom reality sub-types (e.g., <em>Magma</em>, <em>Gravity</em>, <em>Sonic</em>, <em>Frost</em>) which automatically bind to their governing Core Element (e.g., <code className="text-[#e9d5ff]">Magma [Core: Thermal]</code>).
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                    <h3 className="text-[#a855f7] font-bold uppercase mb-2">Three Targeting Range Modes (r)</h3>
                                    <ul className="space-y-1.5 text-xs text-gray-400">
                                        <li><strong className="text-white">Weapon Optics (0u):</strong> Uses equipped weapon range for free. Restorative, Energize, and Buff skills automatically allow <code className="text-white">Range 0</code> self-targeting even on long-range rifles.</li>
                                        <li><strong className="text-sky-400">Self-Cast Only (0u):</strong> Centers payload/AoE on the caster's hex for free.</li>
                                        <li><strong className="text-[#e9d5ff]">Custom Optics (+1u/hex):</strong> Sets range to <code className="text-white">0–X</code> hexes (up to 10), decoupling from weapon limits.</li>
                                    </ul>
                                </div>
                                <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                    <h3 className="text-orange-400 font-bold uppercase mb-2">Improvised Direct Cast (1 RES, 1d6)</h3>
                                    <p className="text-xs text-gray-400">Fires an unequipped Matrix build directly onto the grid for <strong>1 RES</strong>: <strong>[5–6] Cascade</strong> (clean execution), <strong>[3–4] Surge</strong> (executes, but caster suffers True feedback damage equal to true Cost; can inflict Downed), <strong>[1–2] Backlash</strong> (inverts trajectory onto the caster's hex).</p>
                                </div>
                            </div>

                            <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner space-y-2.5">
                                <h3 className="text-sky-400 font-bold uppercase">Blink-Cast &amp; Directional Push/Pull Vectors</h3>
                                <ul className="list-disc pl-5 space-y-2 text-xs text-gray-300 marker:text-sky-400">
                                    <li><strong>Blink-Cast:</strong> Attaching <strong>[Blink]</strong> teleports the caster up to <code className="text-white">m</code> hexes (ignoring LoS; cannot land on Severe or occupied tiles) and immediately detonates the spell's Payload, AoE, State, and Terrain at the destination. Offensive AoEs exclude the blinking caster from self-damage; Restorative, Energize, and Buff states include the caster on arrival.</li>
                                    <li><strong>Directional Push &amp; Pull (Q / R):</strong> Press <strong>Q</strong> or <strong>R</strong> while targeting to rotate the cyan trajectory preview across all 6 hex vectors.</li>
                                    <li><strong>Unit &amp; Wall Slam Collisions:</strong> Forced movement halts before Severe Terrain, board edges, or another active unit, dealing <strong>1 True Damage per uncompleted hex</strong> (unit-to-unit collisions deal slam damage to <em>both</em> colliding entities).</li>
                                </ul>
                            </div>

                            <div className="bg-[#0f172a] p-4 border border-[#a855f7]/30 border-l-4 border-l-[#a855f7] shadow-inner">
                                <h3 className="text-[#e9d5ff] font-bold uppercase mb-1">Tactical Echoes (Max 2 Active Per Agent)</h3>
                                <p className="text-xs text-gray-400">Checking <strong>Manifest as Echo</strong> anchors a static 10-HP proxy construct onto an empty tile within range (incompatible with Blink and Self-Cast; deploying a 3rd deconstructs your oldest Echo). Echoes block enemy pathing, take Major Terrain damage on round rollover, and can be commanded on the owner's active turn to fire their stored spell from the Echo's coordinates.</p>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'states' && (
                    <div className="space-y-6 animate-fade-in">
                        <h2 className="text-[#d1d5db] font-bold text-xl uppercase tracking-widest border-b border-gray-700 pb-2">V. Clinical States &amp; Lifecycles</h2>
                        <p className="text-gray-400 text-xs leading-relaxed">
                            Every status follows a deterministic lifecycle: <strong>3 Turns (EOT)</strong> ticks and decrements for 3 turns (and is cleansed by any <strong>Restorative</strong> heal), <strong>Expires EOT</strong> clears when the afflicted unit ends its turn, and <strong>Consumed On Hit</strong> discharges on the next incoming offensive payload.
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {STATE_CATALOG.map(st => (
                                <div key={st.name} className="bg-[#0f172a] border border-gray-700 p-3 shadow-sm flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-center mb-1 border-b border-gray-800 pb-1 gap-2">
                                            <span className="text-white font-bold uppercase tracking-wider">[{st.name}]</span>
                                            <div className="flex gap-1.5 items-center shrink-0">
                                                <span className={`text-[9px] bg-[#1e293b] px-1.5 py-0.5 border uppercase font-bold ${st.badgeColor}`}>{st.duration}</span>
                                                <span className="text-[10px] text-[#e9d5ff] font-bold">{st.tier}</span>
                                            </div>
                                        </div>
                                        <p className="text-gray-300 text-xs mt-1 leading-relaxed">{st.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'progression' && (
                    <div className="space-y-6 animate-fade-in">
                        <h2 className="text-[#d1d5db] font-bold text-xl uppercase tracking-widest border-b border-gray-700 pb-2">VI. Classes, Armory Tiers &amp; EXP</h2>
                        
                        <div className="space-y-5 text-sm leading-relaxed">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-[#0f172a] p-4 border border-[#22c55e]/60 shadow-inner">
                                    <h3 className="text-[#22c55e] font-bold uppercase mb-1">✓ Sector Clear &amp; Banked EXP</h3>
                                    <p className="text-gray-400 text-xs leading-relaxed">Eliminating Hostiles banks <strong>[Tier × 10 EXP]</strong> into the Encounter Pool. Once all active and delayed Hostiles reach 0, a <strong>Sector Clear</strong> banner appears on the Grid and GM Dashboard to release banked EXP, purge states, reset Resonance to 3, and restore full HP for Round 0.</p>
                                </div>
                                <div className="bg-[#0f172a] p-4 border border-red-500/60 shadow-inner">
                                    <h3 className="text-red-400 font-bold uppercase mb-1">⚠ Downed Revival &amp; Squad Wipe</h3>
                                    <p className="text-gray-400 text-xs leading-relaxed">An Agent reduced to 0 HP enters <strong>[Downed]</strong> rather than being erased—any ally <strong>Restorative</strong> skill heals them back into the fight. If every deployed Agent is simultaneously Downed, a <strong>Squad Wipe</strong> alert allows the GM to emergency-stabilize the squad or abort the encounter.</p>
                                </div>
                            </div>

                            <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                <h3 className="text-[#a855f7] font-bold uppercase mb-3">Discipline Point (DP) Scaling &amp; 8-Class Matrix</h3>
                                <p className="text-gray-400 text-xs mb-3">Agents begin with <strong>5 Base DP</strong> and earn <strong>+1 DP per 10 Total EXP</strong>. Front DP grants <strong>+3 HP</strong> (+Base Dmg/Parry), Support DP grants <strong>+2 HP</strong> (+Intercept), and Back DP grants <strong>+1 HP</strong> (+Evasion):</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                                    {CLASS_MATRIX.map(cls => (
                                        <div key={cls.name} className="bg-[#1e293b] p-2.5 border border-gray-700 flex flex-col">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-bold uppercase tracking-wider" style={{ color: cls.color }}>{cls.name}</span>
                                                <span className="text-[10px] bg-[#0f172a] px-1.5 py-0.5 border border-gray-600 text-gray-200 font-bold">{cls.req}</span>
                                            </div>
                                            <p className="text-gray-400 text-[11px]">{cls.role}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-[#0f172a] p-4 border border-gray-700 shadow-inner">
                                <h3 className="text-[#d1d5db] font-bold uppercase mb-2">5-Tier Armory Clearance Curve (50 Weapons)</h3>
                                <p className="text-xs text-gray-400 mb-3">All melee/frontline weapons enforce a minimum <code className="text-white">1-2</code> hex reach. Meeting a weapon's <code className="text-white">reqF / reqS / reqB</code> unlocks Basic Attacks and activates its Synergy Bonuses:</p>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs border-collapse">
                                        <thead>
                                            <tr className="border-b border-gray-700 text-gray-400 uppercase text-[10px]">
                                                <th className="py-2 pr-3">Tier</th>
                                                <th className="py-2 pr-3">DP Window</th>
                                                <th className="py-2 pr-3">Base Dmg</th>
                                                <th className="py-2 pr-3">Synergy Budget</th>
                                                <th className="py-2">Campaign Pacing</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-800 text-gray-300">
                                            {ARMORY_TIERS.map(t => (
                                                <tr key={t.tier}>
                                                    <td className="py-2 pr-3 font-bold text-white whitespace-nowrap">{t.tier} <span className="text-gray-500 font-normal">({t.ids})</span></td>
                                                    <td className="py-2 pr-3 text-yellow-400 whitespace-nowrap">{t.dp}</td>
                                                    <td className="py-2 pr-3 text-red-400 font-bold whitespace-nowrap">{t.dmg}</td>
                                                    <td className="py-2 pr-3 text-[#22c55e] whitespace-nowrap">{t.bonus}</td>
                                                    <td className="py-2 text-gray-400 text-[11px]">{t.notes}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function Rulebook(props) {
    return (
        <RulebookErrorBoundary>
            <RulebookInner {...props} />
        </RulebookErrorBoundary>
    );
}