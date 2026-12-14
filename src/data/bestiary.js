export const bestiary = [
    // =========================================================================
    // TIER 1: SWARM & PATROL UNITS (12–16 HP | 0 Gates | 10 EXP)
    // =========================================================================
    {
        id: 'e01', name: 'Ferro-Hound', tier: 1, exp: 10, speed: 4, affinity: 'Kinetic', hp: 14, barriers: [],
        abilities: [
            { name: 'Jagged Pounce', cost: 1, payload: 'damage', value: 5, element: 'Kinetic', range: '1-2', aoe: 1, effect: 'Bleed', terrain: '', m: 2, mobility: 'Blink' },
            { name: 'Tendon Rip', cost: 2, payload: 'damage', value: 6, element: 'Kinetic', range: '1-2', aoe: 0, effect: 'Knockdown', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e02', name: 'Cinder-Mite Drone', tier: 1, exp: 10, speed: 3, affinity: 'Thermal', hp: 12, barriers: [],
        abilities: [
            { name: 'Slag Spit', cost: 1, payload: 'damage', value: 5, element: 'Thermal', range: '1-3', aoe: 0, effect: 'Burn', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Volatile Vent', cost: 2, payload: 'damage', value: 6, element: 'Thermal', range: '1-2', aoe: 1, effect: '', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e03', name: 'Rime-Skitter', tier: 1, exp: 10, speed: 3, affinity: 'Cryo', hp: 14, barriers: [],
        abilities: [
            { name: 'Frost Web', cost: 1, payload: 'damage', value: 4, element: 'Cryo', range: '1-3', aoe: 0, effect: 'Slowed', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Icicle Volley', cost: 2, payload: 'damage', value: 6, element: 'Cryo', range: '2-4', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e04', name: 'Volt-Wisp', tier: 1, exp: 10, speed: 4, affinity: 'Electro', hp: 12, barriers: [],
        abilities: [
            { name: 'Induction Pulse', cost: 1, payload: 'battery', value: 3, element: 'Electro', range: '0-3', aoe: 0, effect: 'Haste', terrain: '', m: 0, mobility: '' },
            { name: 'Static Jolt', cost: 2, payload: 'damage', value: 5, element: 'Electro', range: '1-3', aoe: 0, effect: 'Shocked', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e05', name: 'Blight-Crawler', tier: 1, exp: 10, speed: 3, affinity: 'Toxic', hp: 15, barriers: [],
        abilities: [
            { name: 'Septic Bite', cost: 1, payload: 'damage', value: 5, element: 'Toxic', range: '1-2', aoe: 0, effect: 'Poisoned', terrain: '', m: 0, mobility: '' },
            { name: 'Acid Spatter', cost: 2, payload: 'damage', value: 5, element: 'Toxic', range: '1-3', aoe: 1, effect: '', terrain: 'minor', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e06', name: 'Lumen-Acolyte', tier: 1, exp: 10, speed: 3, affinity: 'Radiant', hp: 13, barriers: [],
        abilities: [
            { name: 'Mending Ray', cost: 1, payload: 'heal', value: 6, element: 'Radiant', range: '0-4', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' },
            { name: 'Flashburst', cost: 2, payload: 'damage', value: 5, element: 'Radiant', range: '1-3', aoe: 0, effect: 'Blind', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e07', name: 'Shade-Stalker', tier: 1, exp: 10, speed: 4, affinity: 'Void', hp: 13, barriers: [],
        abilities: [
            { name: 'Gravity Hook', cost: 1, payload: 'damage', value: 4, element: 'Void', range: '1-3', aoe: 0, effect: '', terrain: '', m: 2, mobility: 'Pull' },
            { name: 'Umbral Shiv', cost: 2, payload: 'damage', value: 6, element: 'Void', range: '1-2', aoe: 0, effect: 'Vulnerable', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e08', name: 'Scrap-Trooper', tier: 1, exp: 10, speed: 3, affinity: 'Kinetic', hp: 16, barriers: [],
        abilities: [
            { name: 'Concussive Stock', cost: 1, payload: 'damage', value: 5, element: 'Kinetic', range: '1-2', aoe: 0, effect: '', terrain: '', m: 1, mobility: 'Push' },
            { name: 'Suppressive Sweep', cost: 2, payload: 'damage', value: 6, element: 'Kinetic', range: '1-3', aoe: 'cluster3', effect: '', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e09', name: 'Pyro-Sapper', tier: 1, exp: 10, speed: 3, affinity: 'Thermal', hp: 14, barriers: [],
        abilities: [
            { name: 'Thermite Charge', cost: 2, payload: 'damage', value: 5, element: 'Thermal', range: '1-3', aoe: 0, effect: 'Burn', terrain: 'major', m: 0, mobility: '' },
            { name: 'Cinder Flare', cost: 1, payload: 'damage', value: 4, element: 'Thermal', range: '1-3', aoe: 0, effect: 'Blind', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e10', name: 'Galvanic Relay', tier: 1, exp: 10, speed: 2, affinity: 'Electro', hp: 14, barriers: [],
        abilities: [
            { name: 'Grid Siphon', cost: 1, payload: 'battery', value: 3, element: 'Electro', range: '0-4', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' },
            { name: 'Arc Aegis', cost: 2, payload: 'heal', value: 4, element: 'Electro', range: '0-3', aoe: 0, effect: 'Haste', terrain: '', m: 0, mobility: '' }
        ]
    },

    // =========================================================================
    // TIER 2: TACTICAL SPECIALISTS (22–28 HP | 1 Phase Gate | 20 EXP)
    // =========================================================================
    {
        id: 'e11', name: 'Null-Sec Enforcer', tier: 2, exp: 20, speed: 3, affinity: 'Kinetic', hp: 26, barriers: [8],
        abilities: [
            { name: 'Riot Ram', cost: 2, payload: 'damage', value: 7, element: 'Kinetic', range: '1-2', aoe: 0, effect: 'Knockdown', terrain: '', m: 2, mobility: 'Push' },
            { name: 'Flechette Line', cost: 2, payload: 'damage', value: 7, element: 'Kinetic', range: '1-3', aoe: 'line3', effect: 'Bleed', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e12', name: 'Magma Lancer', tier: 2, exp: 20, speed: 3, affinity: 'Thermal', hp: 24, barriers: [6],
        abilities: [
            { name: 'Thermal Pike', cost: 2, payload: 'damage', value: 8, element: 'Thermal', range: '1-3', aoe: 'line3', effect: 'Burn', terrain: '', m: 0, mobility: '' },
            { name: 'Slag Barricade', cost: 3, payload: 'damage', value: 4, element: 'Thermal', range: '1-3', aoe: 0, effect: '', terrain: 'severe', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e13', name: 'Cryo-Ward Medic', tier: 2, exp: 20, speed: 3, affinity: 'Cryo', hp: 22, barriers: [8],
        abilities: [
            { name: 'Cryo-Stasis Mend', cost: 2, payload: 'heal', value: 8, element: 'Cryo', range: '0-4', aoe: 0, effect: 'Shielded', terrain: '', m: 0, mobility: '' },
            { name: 'Flash-Freeze', cost: 3, payload: 'damage', value: 6, element: 'Cryo', range: '1-3', aoe: 0, effect: 'Immobilized', terrain: 'minor', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e14', name: 'Arc-Net Saboteur', tier: 2, exp: 20, speed: 4, affinity: 'Electro', hp: 22, barriers: [6],
        abilities: [
            { name: 'EMP Burst', cost: 2, payload: 'damage', value: 6, element: 'Electro', range: '1-4', aoe: 1, effect: 'Shocked', terrain: '', m: 0, mobility: '' },
            { name: 'Overclock Uplink', cost: 1, payload: 'battery', value: 3, element: 'Electro', range: '0-4', aoe: 0, effect: 'Haste', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e15', name: 'Venom-Viper Marksman', tier: 2, exp: 20, speed: 3, affinity: 'Toxic', hp: 22, barriers: [6],
        abilities: [
            { name: 'Neuro-Toxin Dart', cost: 2, payload: 'damage', value: 8, element: 'Toxic', range: '3-6', aoe: 0, effect: 'Poisoned', terrain: '', m: 0, mobility: '' },
            { name: 'Corrosive Flask', cost: 3, payload: 'damage', value: 6, element: 'Toxic', range: '2-4', aoe: 1, effect: 'Vulnerable', terrain: 'major', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e16', name: 'Halo Sentinel', tier: 2, exp: 20, speed: 3, affinity: 'Radiant', hp: 26, barriers: [8],
        abilities: [
            { name: 'Aegis Projection', cost: 2, payload: 'heal', value: 7, element: 'Radiant', range: '0-3', aoe: 0, effect: 'Shielded', terrain: '', m: 0, mobility: '' },
            { name: 'Solar Sweep', cost: 2, payload: 'damage', value: 7, element: 'Radiant', range: '1-2', aoe: 'cluster3', effect: 'Blind', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e17', name: 'Rift-Weaver', tier: 2, exp: 20, speed: 4, affinity: 'Void', hp: 24, barriers: [6],
        abilities: [
            { name: 'Singularity Tug', cost: 2, payload: 'damage', value: 6, element: 'Void', range: '2-5', aoe: 0, effect: 'Slowed', terrain: '', m: 2, mobility: 'Pull' },
            { name: 'Phase Implosion', cost: 3, payload: 'damage', value: 7, element: 'Void', range: '1-3', aoe: 1, effect: '', terrain: '', m: 3, mobility: 'Blink' }
        ]
    },
    {
        id: 'e18', name: 'Seismic Breacher', tier: 2, exp: 20, speed: 2, affinity: 'Kinetic', hp: 28, barriers: [8],
        abilities: [
            { name: 'Demolition Charge', cost: 2, payload: 'damage', value: 8, element: 'Kinetic', range: '1-3', aoe: 1, effect: 'Vulnerable', terrain: 'clear', m: 0, mobility: '' },
            { name: 'Tremor Stomp', cost: 2, payload: 'damage', value: 6, element: 'Kinetic', range: '1-2', aoe: 1, effect: 'Knockdown', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e19', name: 'Fume-Alchemist', tier: 2, exp: 20, speed: 3, affinity: 'Toxic', hp: 24, barriers: [6],
        abilities: [
            { name: 'Miasma Cloud', cost: 2, payload: 'damage', value: 6, element: 'Toxic', range: '1-4', aoe: 'cluster3', effect: 'Poisoned', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Adrenal Vapor', cost: 2, payload: 'heal', value: 7, element: 'Toxic', range: '0-3', aoe: 1, effect: '', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e20', name: 'Helios Dragoon', tier: 2, exp: 20, speed: 4, affinity: 'Thermal', hp: 25, barriers: [7],
        abilities: [
            { name: 'Meteor Dive', cost: 3, payload: 'damage', value: 8, element: 'Thermal', range: '1-3', aoe: 1, effect: 'Burn', terrain: '', m: 3, mobility: 'Blink' },
            { name: 'Jet Backdraft', cost: 2, payload: 'damage', value: 6, element: 'Thermal', range: '1-2', aoe: 0, effect: '', terrain: '', m: 2, mobility: 'Push' }
        ]
    },

    // =========================================================================
    // TIER 3: ELITE CONTROLLERS & VANGUARDS (35–44 HP | 2 Phase Gates | 30 EXP)
    // =========================================================================
    {
        id: 'e21', name: 'Aegis Juggernaut', tier: 3, exp: 30, speed: 2, affinity: 'Kinetic', hp: 44, barriers: [10, 10],
        abilities: [
            { name: 'Bulwark Charge', cost: 2, payload: 'damage', value: 9, element: 'Kinetic', range: '1-2', aoe: 0, effect: 'Knockdown', terrain: '', m: 3, mobility: 'Push' },
            { name: 'Tectonic Rampart', cost: 3, payload: 'damage', value: 6, element: 'Kinetic', range: '1-3', aoe: 'cluster3', effect: '', terrain: 'severe', m: 0, mobility: '' },
            { name: 'Fortify Plating', cost: 2, payload: 'heal', value: 8, element: 'Kinetic', range: '0-2', aoe: 0, effect: 'Shielded', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e22', name: 'Inferno Myrmidon', tier: 3, exp: 30, speed: 3, affinity: 'Thermal', hp: 40, barriers: [10, 10],
        abilities: [
            { name: 'Plasma Lance', cost: 2, payload: 'damage', value: 9, element: 'Thermal', range: '1-4', aoe: 'line3', effect: 'Burn', terrain: 'major', m: 0, mobility: '' },
            { name: 'Supernova Surge', cost: 4, payload: 'damage', value: 11, element: 'Thermal', range: '1-3', aoe: 1, effect: 'Vulnerable', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e23', name: 'Glacier Savant', tier: 3, exp: 30, speed: 3, affinity: 'Cryo', hp: 38, barriers: [10, 10],
        abilities: [
            { name: 'Permafrost Field', cost: 2, payload: 'damage', value: 7, element: 'Cryo', range: '1-4', aoe: 1, effect: 'Slowed', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Absolute Lock', cost: 4, payload: 'damage', value: 9, element: 'Cryo', range: '2-5', aoe: 0, effect: 'Stunned', terrain: '', m: 0, mobility: '' },
            { name: 'Cryo Monolith', cost: 3, payload: 'damage', value: 5, element: 'Cryo', range: '1-4', aoe: 0, effect: '', terrain: 'severe', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e24', name: 'Storm-Coil Archon', tier: 3, exp: 30, speed: 3, affinity: 'Electro', hp: 36, barriers: [10, 10],
        abilities: [
            { name: 'Dynamo Cascade', cost: 1, payload: 'battery', value: 4, element: 'Electro', range: '0-4', aoe: 0, effect: 'Haste', terrain: '', m: 0, mobility: '' },
            { name: 'Arc Chain', cost: 2, payload: 'damage', value: 8, element: 'Electro', range: '1-4', aoe: 'cluster3', effect: 'Shocked', terrain: '', m: 0, mobility: '' },
            { name: 'Fulmination Bolt', cost: 4, payload: 'damage', value: 10, element: 'Electro', range: '2-5', aoe: 0, effect: 'Stunned', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e25', name: 'Plague-Engine', tier: 3, exp: 30, speed: 2, affinity: 'Toxic', hp: 42, barriers: [10, 10],
        abilities: [
            { name: 'Noxious Deluge', cost: 3, payload: 'damage', value: 8, element: 'Toxic', range: '1-4', aoe: 2, effect: 'Poisoned', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Caustic Meltdown', cost: 2, payload: 'damage', value: 9, element: 'Toxic', range: '1-3', aoe: 0, effect: 'Vulnerable', terrain: 'major', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e26', name: 'Seraphic Conduit', tier: 3, exp: 30, speed: 3, affinity: 'Radiant', hp: 36, barriers: [10, 10],
        abilities: [
            { name: 'Sanctuary Pulse', cost: 2, payload: 'heal', value: 9, element: 'Radiant', range: '0-4', aoe: 1, effect: 'Shielded', terrain: '', m: 0, mobility: '' },
            { name: 'Divine Stasis', cost: 4, payload: 'heal', value: 6, element: 'Radiant', range: '0-4', aoe: 0, effect: 'Invulnerable', terrain: '', m: 0, mobility: '' },
            { name: 'Searing Gaze', cost: 2, payload: 'damage', value: 8, element: 'Radiant', range: '1-4', aoe: 'line3', effect: 'Blind', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e27', name: 'Void-Stalker Assassin', tier: 3, exp: 30, speed: 4, affinity: 'Void', hp: 35, barriers: [9, 9],
        abilities: [
            { name: 'Shadow Step', cost: 3, payload: 'damage', value: 9, element: 'Void', range: '1-4', aoe: 1, effect: 'Blind', terrain: '', m: 4, mobility: 'Blink' },
            { name: 'Event Grasp', cost: 3, payload: 'damage', value: 8, element: 'Void', range: '2-5', aoe: 0, effect: 'Immobilized', terrain: '', m: 3, mobility: 'Pull' },
            { name: 'Phase Blur', cost: 2, payload: 'heal', value: 5, element: 'Void', range: '0', aoe: 0, effect: 'Evasive', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e28', name: 'Rail-Walker Mech', tier: 3, exp: 30, speed: 3, affinity: 'Kinetic', hp: 42, barriers: [10, 10],
        abilities: [
            { name: 'Hyper-Rail Shot', cost: 3, payload: 'damage', value: 11, element: 'Kinetic', range: '3-8', aoe: 0, effect: 'Bleed', terrain: '', m: 2, mobility: 'Push' },
            { name: 'Flak Barrage', cost: 2, payload: 'damage', value: 8, element: 'Kinetic', range: '2-5', aoe: 'cluster3', effect: 'Knockdown', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e29', name: 'Pyre-Hierophant', tier: 3, exp: 30, speed: 3, affinity: 'Thermal', hp: 38, barriers: [10, 10],
        abilities: [
            { name: 'Crucible Siphon', cost: 1, payload: 'battery', value: 4, element: 'Thermal', range: '0-3', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' },
            { name: 'Cinder Storm', cost: 3, payload: 'damage', value: 9, element: 'Thermal', range: '2-5', aoe: 1, effect: 'Burn', terrain: 'major', m: 0, mobility: '' },
            { name: 'Ash Shroud', cost: 2, payload: 'damage', value: 7, element: 'Thermal', range: '1-3', aoe: 0, effect: 'Blind', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e30', name: 'Abyssal Anchor', tier: 3, exp: 30, speed: 2, affinity: 'Void', hp: 44, barriers: [11, 11],
        abilities: [
            { name: 'Gravity Well', cost: 3, payload: 'damage', value: 8, element: 'Void', range: '2-5', aoe: 1, effect: 'Slowed', terrain: '', m: 2, mobility: 'Pull' },
            { name: 'Null Monolith', cost: 3, payload: 'damage', value: 6, element: 'Void', range: '1-4', aoe: 0, effect: 'Immobilized', terrain: 'severe', m: 0, mobility: '' }
        ]
    },

    // =========================================================================
    // TIER 4: HEAVY WARFRAMES & SUB-BOSSES (54–68 HP | 2 Heavy Gates | 40 EXP)
    // =========================================================================
    {
        id: 'e31', name: 'Goliath Siege-Frame', tier: 4, exp: 40, speed: 2, affinity: 'Kinetic', hp: 68, barriers: [14, 14],
        abilities: [
            { name: 'Seismic Sundering', cost: 2, payload: 'damage', value: 11, element: 'Kinetic', range: '1-4', aoe: 'line3', effect: 'Knockdown', terrain: 'clear', m: 0, mobility: '' },
            { name: 'Hydraulic Ram', cost: 4, payload: 'damage', value: 13, element: 'Kinetic', range: '1-2', aoe: 0, effect: 'Stunned', terrain: '', m: 3, mobility: 'Push' },
            { name: 'Reactive Plating', cost: 2, payload: 'heal', value: 10, element: 'Kinetic', range: '0', aoe: 0, effect: 'Shielded', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e32', name: 'Solaris Incinerator', tier: 4, exp: 40, speed: 3, affinity: 'Thermal', hp: 60, barriers: [13, 13],
        abilities: [
            { name: 'Magma Cataclysm', cost: 4, payload: 'damage', value: 11, element: 'Thermal', range: '2-5', aoe: 2, effect: 'Burn', terrain: 'major', m: 0, mobility: '' },
            { name: 'Meltdown Beam', cost: 2, payload: 'damage', value: 10, element: 'Thermal', range: '1-4', aoe: 'line3', effect: 'Vulnerable', terrain: '', m: 0, mobility: '' },
            { name: 'Thermal Repulsor', cost: 2, payload: 'damage', value: 8, element: 'Thermal', range: '1-2', aoe: 1, effect: '', terrain: '', m: 2, mobility: 'Push' }
        ]
    },
    {
        id: 'e33', name: 'Boreal Colossus', tier: 4, exp: 40, speed: 2, affinity: 'Cryo', hp: 64, barriers: [14, 14],
        abilities: [
            { name: 'Glacial Entombment', cost: 4, payload: 'damage', value: 8, element: 'Cryo', range: '1-4', aoe: 'cluster3', effect: 'Immobilized', terrain: 'severe', m: 0, mobility: '' },
            { name: 'Blizzard Surge', cost: 3, payload: 'damage', value: 10, element: 'Cryo', range: '1-4', aoe: 2, effect: 'Slowed', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Cryo-Core Mend', cost: 2, payload: 'heal', value: 10, element: 'Cryo', range: '0-3', aoe: 0, effect: 'Shielded', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e34', name: 'Tempest Valkyrie', tier: 4, exp: 40, speed: 4, affinity: 'Electro', hp: 54, barriers: [12, 12],
        abilities: [
            { name: 'Thunderfall Dive', cost: 3, payload: 'damage', value: 11, element: 'Electro', range: '1-4', aoe: 1, effect: 'Shocked', terrain: '', m: 4, mobility: 'Blink' },
            { name: 'Rail-Arc Spear', cost: 4, payload: 'damage', value: 12, element: 'Electro', range: '1-4', aoe: 'line3', effect: 'Stunned', terrain: '', m: 0, mobility: '' },
            { name: 'Reactor Tap', cost: 1, payload: 'battery', value: 4, element: 'Electro', range: '0-3', aoe: 0, effect: 'Haste', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e35', name: 'Bio-Horror Hydra', tier: 4, exp: 40, speed: 3, affinity: 'Toxic', hp: 66, barriers: [12, 12],
        abilities: [
            { name: 'Cellular Regeneration', cost: 2, payload: 'heal', value: 14, element: 'Toxic', range: '0', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' },
            { name: 'Acidic Eruption', cost: 3, payload: 'damage', value: 11, element: 'Toxic', range: '1-4', aoe: 1, effect: 'Poisoned', terrain: 'major', m: 0, mobility: '' },
            { name: 'Barbed Tendril', cost: 2, payload: 'damage', value: 9, element: 'Toxic', range: '2-5', aoe: 0, effect: 'Vulnerable', terrain: '', m: 3, mobility: 'Pull' }
        ]
    },
    {
        id: 'e36', name: 'Luminous Inquisitor', tier: 4, exp: 40, speed: 3, affinity: 'Radiant', hp: 58, barriers: [13, 13],
        abilities: [
            { name: 'Pillar of Dawn', cost: 3, payload: 'damage', value: 11, element: 'Radiant', range: '2-6', aoe: 1, effect: 'Blind', terrain: 'major', m: 0, mobility: '' },
            { name: 'Grand Benediction', cost: 2, payload: 'heal', value: 11, element: 'Radiant', range: '0-4', aoe: 1, effect: 'Shielded', terrain: '', m: 0, mobility: '' },
            { name: 'Hallowed Stasis', cost: 4, payload: 'heal', value: 6, element: 'Radiant', range: '0-4', aoe: 0, effect: 'Invulnerable', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e37', name: 'Nether-Weaver Lich', tier: 4, exp: 40, speed: 3, affinity: 'Void', hp: 56, barriers: [13, 13],
        abilities: [
            { name: 'Black Hole Vortex', cost: 4, payload: 'damage', value: 11, element: 'Void', range: '2-6', aoe: 1, effect: 'Immobilized', terrain: '', m: 3, mobility: 'Pull' },
            { name: 'Astral Rift-Step', cost: 2, payload: 'damage', value: 9, element: 'Void', range: '1-4', aoe: 1, effect: 'Slowed', terrain: '', m: 4, mobility: 'Blink' },
            { name: 'Dark Siphon', cost: 1, payload: 'battery', value: 5, element: 'Void', range: '0-4', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e38', name: 'Titan-Class Artillery', tier: 4, exp: 40, speed: 2, affinity: 'Kinetic', hp: 62, barriers: [14, 14],
        abilities: [
            { name: 'Howitzer Salvo', cost: 4, payload: 'damage', value: 13, element: 'Kinetic', range: '3-9', aoe: 1, effect: 'Bleed', terrain: '', m: 0, mobility: '' },
            { name: 'Shockwave Repulsor', cost: 2, payload: 'damage', value: 8, element: 'Kinetic', range: '1-2', aoe: 1, effect: 'Knockdown', terrain: '', m: 3, mobility: 'Push' },
            { name: 'Deploy Earthworks', cost: 3, payload: 'damage', value: 5, element: 'Kinetic', range: '1-3', aoe: 'cluster3', effect: '', terrain: 'severe', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e39', name: 'Galvanic Overseer', tier: 4, exp: 40, speed: 3, affinity: 'Electro', hp: 58, barriers: [13, 13],
        abilities: [
            { name: 'Network Overdrive', cost: 2, payload: 'battery', value: 4, element: 'Electro', range: '0-5', aoe: 1, effect: 'Haste', terrain: '', m: 0, mobility: '' },
            { name: 'Suppression Grid', cost: 3, payload: 'damage', value: 10, element: 'Electro', range: '2-5', aoe: 1, effect: 'Shocked', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Magnetic Yank', cost: 2, payload: 'damage', value: 9, element: 'Electro', range: '2-5', aoe: 0, effect: '', terrain: '', m: 3, mobility: 'Pull' }
        ]
    },
    {
        id: 'e40', name: 'Cinder-Wyrm Construct', tier: 4, exp: 40, speed: 4, affinity: 'Thermal', hp: 64, barriers: [14, 14],
        abilities: [
            { name: 'Napalm Dive', cost: 4, payload: 'damage', value: 12, element: 'Thermal', range: '1-3', aoe: 'cluster3', effect: 'Burn', terrain: 'major', m: 3, mobility: 'Blink' },
            { name: 'Tail Sweep', cost: 2, payload: 'damage', value: 10, element: 'Thermal', range: '1-2', aoe: 1, effect: 'Knockdown', terrain: '', m: 3, mobility: 'Push' },
            { name: 'Furnace Core', cost: 2, payload: 'heal', value: 10, element: 'Thermal', range: '0', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' }
        ]
    },

    // =========================================================================
    // TIER 5: MULTI-GATE APEX BOSSES (95–120 HP | 3 Phase Gates | 50 EXP)
    // =========================================================================
    {
        id: 'e41', name: 'Chrono-Warden Prime', tier: 5, exp: 50, speed: 4, affinity: 'Void', hp: 100, barriers: [16, 16, 16],
        abilities: [
            { name: 'Event Horizon', cost: 4, payload: 'damage', value: 13, element: 'Void', range: '2-6', aoe: 2, effect: 'Slowed', terrain: '', m: 3, mobility: 'Pull' },
            { name: 'Warp Detonation', cost: 3, payload: 'damage', value: 12, element: 'Void', range: '1-4', aoe: 1, effect: 'Immobilized', terrain: '', m: 4, mobility: 'Blink' },
            { name: 'Temporal Rewind', cost: 2, payload: 'heal', value: 14, element: 'Void', range: '0', aoe: 0, effect: 'Evasive', terrain: '', m: 0, mobility: '' },
            { name: 'Singularity Beam', cost: 2, payload: 'damage', value: 11, element: 'Void', range: '1-5', aoe: 'line3', effect: 'Vulnerable', terrain: 'major', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e42', name: 'Ignis Rex, Furnace Titan', tier: 5, exp: 50, speed: 3, affinity: 'Thermal', hp: 110, barriers: [18, 18, 18],
        abilities: [
            { name: 'Tectonic Caldera', cost: 3, payload: 'damage', value: 10, element: 'Thermal', range: '1-4', aoe: 'cluster3', effect: '', terrain: 'severe', m: 0, mobility: '' },
            { name: 'Hellfire Nova', cost: 5, payload: 'damage', value: 15, element: 'Thermal', range: '1-4', aoe: 2, effect: 'Burn', terrain: 'major', m: 0, mobility: '' },
            { name: 'Pyroclastic Charge', cost: 3, payload: 'damage', value: 12, element: 'Thermal', range: '1-3', aoe: 1, effect: 'Vulnerable', terrain: '', m: 3, mobility: 'Blink' },
            { name: 'Core Stoking', cost: 1, payload: 'battery', value: 5, element: 'Thermal', range: '0', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e43', name: 'Zero-Kelvin Leviathan', tier: 5, exp: 50, speed: 3, affinity: 'Cryo', hp: 115, barriers: [18, 18, 18],
        abilities: [
            { name: 'Tomb of Ice', cost: 4, payload: 'damage', value: 10, element: 'Cryo', range: '1-5', aoe: 'cluster3', effect: 'Immobilized', terrain: 'severe', m: 0, mobility: '' },
            { name: 'Whiteout Tempest', cost: 3, payload: 'damage', value: 12, element: 'Cryo', range: '1-5', aoe: 2, effect: 'Slowed', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Shatter-Lance', cost: 4, payload: 'damage', value: 14, element: 'Cryo', range: '1-5', aoe: 'line3', effect: 'Stunned', terrain: '', m: 0, mobility: '' },
            { name: 'Glacial Carapace', cost: 2, payload: 'heal', value: 14, element: 'Cryo', range: '0', aoe: 0, effect: 'Shielded', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e44', name: 'Volt-Sovereign Overmind', tier: 5, exp: 50, speed: 4, affinity: 'Electro', hp: 95, barriers: [16, 16, 16],
        abilities: [
            { name: 'Grid Blackout', cost: 4, payload: 'damage', value: 13, element: 'Electro', range: '2-6', aoe: 2, effect: 'Shocked', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Fulminating Dive', cost: 4, payload: 'damage', value: 12, element: 'Electro', range: '1-4', aoe: 1, effect: 'Stunned', terrain: '', m: 4, mobility: 'Blink' },
            { name: 'Superconductor Loop', cost: 1, payload: 'battery', value: 6, element: 'Electro', range: '0-4', aoe: 0, effect: 'Haste', terrain: '', m: 0, mobility: '' },
            { name: 'Lorentz Repulsor', cost: 2, payload: 'damage', value: 10, element: 'Electro', range: '1-3', aoe: 1, effect: 'Blind', terrain: '', m: 3, mobility: 'Push' }
        ]
    },
    {
        id: 'e45', name: 'Morbus, The Plague Nexus', tier: 5, exp: 50, speed: 3, affinity: 'Toxic', hp: 110, barriers: [16, 16, 16],
        abilities: [
            { name: 'Pandemic Miasma', cost: 4, payload: 'damage', value: 13, element: 'Toxic', range: '1-5', aoe: 2, effect: 'Poisoned', terrain: 'major', m: 0, mobility: '' },
            { name: 'Corrosive Dissolution', cost: 2, payload: 'damage', value: 11, element: 'Toxic', range: '1-4', aoe: 1, effect: 'Vulnerable', terrain: 'clear', m: 0, mobility: '' },
            { name: 'Biomass Harvest', cost: 2, payload: 'heal', value: 16, element: 'Toxic', range: '0-3', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' },
            { name: 'Parasitic Lash', cost: 3, payload: 'damage', value: 11, element: 'Toxic', range: '2-6', aoe: 0, effect: 'Poisoned', terrain: '', m: 4, mobility: 'Pull' }
        ]
    },
    {
        id: 'e46', name: 'Seraph-01: Solar Arbiter', tier: 5, exp: 50, speed: 4, affinity: 'Radiant', hp: 100, barriers: [17, 17, 17],
        abilities: [
            { name: 'Judgment of Dawn', cost: 4, payload: 'damage', value: 14, element: 'Radiant', range: '2-6', aoe: 2, effect: 'Blind', terrain: 'major', m: 0, mobility: '' },
            { name: 'Celestial Sanctuary', cost: 4, payload: 'heal', value: 12, element: 'Radiant', range: '0-4', aoe: 1, effect: 'Invulnerable', terrain: '', m: 0, mobility: '' },
            { name: 'Luminous Valiance', cost: 2, payload: 'heal', value: 10, element: 'Radiant', range: '1-4', aoe: 1, effect: 'Haste', terrain: '', m: 4, mobility: 'Blink' },
            { name: 'Purifying Ray', cost: 2, payload: 'damage', value: 11, element: 'Radiant', range: '1-5', aoe: 'line3', effect: '', terrain: 'clear', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e47', name: 'Ironclad Dreadnought', tier: 5, exp: 50, speed: 2, affinity: 'Kinetic', hp: 120, barriers: [20, 20, 20],
        abilities: [
            { name: 'Orbital Kinetic Strike', cost: 5, payload: 'damage', value: 16, element: 'Kinetic', range: '2-8', aoe: 1, effect: 'Knockdown', terrain: 'clear', m: 0, mobility: '' },
            { name: 'Earthshaker Stampede', cost: 3, payload: 'damage', value: 12, element: 'Kinetic', range: '1-3', aoe: 1, effect: 'Bleed', terrain: '', m: 3, mobility: 'Blink' },
            { name: 'Fortress Monoliths', cost: 3, payload: 'damage', value: 8, element: 'Kinetic', range: '1-4', aoe: 'cluster3', effect: '', terrain: 'severe', m: 0, mobility: '' },
            { name: 'Ablative Rebuild', cost: 2, payload: 'heal', value: 14, element: 'Kinetic', range: '0', aoe: 0, effect: 'Shielded', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e48', name: 'Steam-Engine Behemoth', tier: 5, exp: 50, speed: 3, affinity: 'Thermal', hp: 105, barriers: [17, 17, 17],
        abilities: [
            { name: 'Cryo-Coolant Flood', cost: 2, payload: 'damage', value: 9, element: 'Cryo', range: '1-4', aoe: 1, effect: 'Slowed', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Boiler Detonation', cost: 3, payload: 'damage', value: 12, element: 'Thermal', range: '1-4', aoe: 1, effect: 'Burn', terrain: '', m: 0, mobility: '' },
            { name: 'Piston Crusher', cost: 4, payload: 'damage', value: 13, element: 'Kinetic', range: '1-2', aoe: 0, effect: 'Stunned', terrain: '', m: 4, mobility: 'Push' },
            { name: 'Pressure Vent', cost: 1, payload: 'battery', value: 5, element: 'Thermal', range: '0', aoe: 0, effect: '', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e49', name: 'Eclipse Twin-Core', tier: 5, exp: 50, speed: 4, affinity: 'Void', hp: 95, barriers: [15, 15, 15],
        abilities: [
            { name: 'Luminous Prism', cost: 2, payload: 'damage', value: 9, element: 'Radiant', range: '1-5', aoe: 'cluster3', effect: 'Blind', terrain: 'minor', m: 0, mobility: '' },
            { name: 'Abyssal Annihilation', cost: 3, payload: 'damage', value: 12, element: 'Void', range: '1-5', aoe: 1, effect: 'Vulnerable', terrain: '', m: 0, mobility: '' },
            { name: 'Umbral Blink', cost: 3, payload: 'damage', value: 11, element: 'Void', range: '1-4', aoe: 1, effect: 'Slowed', terrain: '', m: 4, mobility: 'Blink' },
            { name: 'Dual-Core Harmonize', cost: 2, payload: 'heal', value: 12, element: 'Radiant', range: '0', aoe: 0, effect: 'Shielded', terrain: '', m: 0, mobility: '' }
        ]
    },
    {
        id: 'e50', name: 'Omega Resonance Architect', tier: 5, exp: 50, speed: 4, affinity: 'Electro', hp: 120, barriers: [20, 20, 20],
        abilities: [
            { name: 'Resonance Overload', cost: 5, payload: 'damage', value: 15, element: 'Electro', range: '2-6', aoe: 2, effect: 'Shocked', terrain: 'major', m: 0, mobility: '' },
            { name: 'Architects Decree', cost: 3, payload: 'damage', value: 10, element: 'Electro', range: '1-5', aoe: 'cluster3', effect: '', terrain: 'severe', m: 0, mobility: '' },
            { name: 'Convergence Matrix', cost: 4, payload: 'damage', value: 13, element: 'Void', range: '2-6', aoe: 2, effect: 'Vulnerable', terrain: '', m: 3, mobility: 'Pull' },
            { name: 'Infinite Conduit', cost: 1, payload: 'battery', value: 6, element: 'Electro', range: '0-4', aoe: 1, effect: 'Haste', terrain: '', m: 0, mobility: '' }
        ]
    }
];