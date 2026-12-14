export const armory = [
    // =========================================================================
    // TIER 1: STANDARD ISSUE & ROOKIE HARDWARE (0–5 Total DP | Base Dmg 3–4)
    // =========================================================================
    {
        id: 'w01', tier: 1, name: 'Standard Line Repeater', element: 'Kinetic', range: '1-3', baseDmg: 3,
        reqF: 0, reqS: 0, reqB: 0, bonusDmg: 0, bonusFront: 2, bonusSupp: 1, bonusBack: 1,
        bonusDesc: '+2 Parry, +1 Intercept, +1 Evade'
    },
    {
        id: 'w02', tier: 1, name: 'Thermal Blaster', element: 'Thermal', range: '1-2', baseDmg: 4,
        reqF: 2, reqS: 1, reqB: 0, bonusDmg: 0, bonusFront: 2, bonusSupp: 1, bonusBack: 1,
        bonusDesc: '+2 Parry, +1 Intercept, +1 Evade'
    },
    {
        id: 'w03', tier: 1, name: 'Electro Arc Sidearm', element: 'Electro', range: '1-3', baseDmg: 3,
        reqF: 1, reqS: 2, reqB: 0, bonusDmg: 0, bonusFront: 1, bonusSupp: 2, bonusBack: 1,
        bonusDesc: '+1 Parry, +2 Intercept, +1 Evade'
    },
    {
        id: 'w04', tier: 1, name: 'Kinetic Volley-Gun', element: 'Kinetic', range: '1-2', baseDmg: 4,
        reqF: 3, reqS: 0, reqB: 1, bonusDmg: 1, bonusFront: 2, bonusSupp: 0, bonusBack: 1,
        bonusDesc: '+1 Dmg, +2 Parry, +1 Evade'
    },
    {
        id: 'w05', tier: 1, name: 'Toxic Dart Caster', element: 'Toxic', range: '2-4', baseDmg: 3,
        reqF: 0, reqS: 3, reqB: 1, bonusDmg: 0, bonusFront: 0, bonusSupp: 3, bonusBack: 2,
        bonusDesc: '+3 Intercept, +2 Evade'
    },
    {
        id: 'w06', tier: 1, name: 'Cryo Precision Rifle', element: 'Cryo', range: '2-5', baseDmg: 4,
        reqF: 0, reqS: 2, reqB: 3, bonusDmg: 0, bonusFront: 0, bonusSupp: 2, bonusBack: 3,
        bonusDesc: '+2 Intercept, +3 Evade'
    },
    {
        id: 'w07', tier: 1, name: 'Radiant Sun Blade', element: 'Radiant', range: '1-2', baseDmg: 4,
        reqF: 4, reqS: 1, reqB: 0, bonusDmg: 1, bonusFront: 3, bonusSupp: 1, bonusBack: 0,
        bonusDesc: '+1 Dmg, +3 Parry, +1 Intercept'
    },
    {
        id: 'w08', tier: 1, name: 'Event Horizon Handgun', element: 'Void', range: '1-3', baseDmg: 4,
        reqF: 1, reqS: 1, reqB: 3, bonusDmg: 0, bonusFront: 1, bonusSupp: 1, bonusBack: 3,
        bonusDesc: '+1 Parry, +1 Intercept, +3 Evade'
    },
    {
        id: 'w09', tier: 1, name: 'Sub-Zero Scattergun', element: 'Cryo', range: '1-3', baseDmg: 4,
        reqF: 2, reqS: 2, reqB: 1, bonusDmg: 0, bonusFront: 2, bonusSupp: 2, bonusBack: 1,
        bonusDesc: '+2 Parry, +2 Intercept, +1 Evade'
    },
    {
        id: 'w10', tier: 1, name: 'Seismic Spike', element: 'Kinetic', range: '1-2', baseDmg: 4,
        reqF: 5, reqS: 0, reqB: 0, bonusDmg: 1, bonusFront: 4, bonusSupp: 0, bonusBack: 0,
        bonusDesc: '+1 Dmg, +4 Parry'
    },

    // =========================================================================
    // TIER 2: SPECIALIZED OPERATIVE GEAR (6–9 Total DP | Base Dmg 5–6)
    // =========================================================================
    {
        id: 'w11', tier: 2, name: 'Shockwave Hammer', element: 'Kinetic', range: '1-2', baseDmg: 6,
        reqF: 6, reqS: 0, reqB: 0, bonusDmg: 1, bonusFront: 5, bonusSupp: 0, bonusBack: 0,
        bonusDesc: '+1 Dmg, +5 Parry'
    },
    {
        id: 'w12', tier: 2, name: 'Galvanic Blunderbuss', element: 'Electro', range: '1-2', baseDmg: 5,
        reqF: 4, reqS: 2, reqB: 0, bonusDmg: 0, bonusFront: 4, bonusSupp: 2, bonusBack: 1,
        bonusDesc: '+4 Parry, +2 Intercept, +1 Evade'
    },
    {
        id: 'w13', tier: 2, name: 'Venom Spitter', element: 'Toxic', range: '1-3', baseDmg: 5,
        reqF: 0, reqS: 4, reqB: 2, bonusDmg: 0, bonusFront: 1, bonusSupp: 4, bonusBack: 2,
        bonusDesc: '+1 Parry, +4 Intercept, +2 Evade'
    },
    {
        id: 'w14', tier: 2, name: 'Void Singularity Rifle', element: 'Void', range: '2-6', baseDmg: 5,
        reqF: 0, reqS: 2, reqB: 5, bonusDmg: 1, bonusFront: 0, bonusSupp: 2, bonusBack: 4,
        bonusDesc: '+1 Dmg, +2 Intercept, +4 Evade'
    },
    {
        id: 'w15', tier: 2, name: 'Starlight Crossbow', element: 'Radiant', range: '2-5', baseDmg: 5,
        reqF: 1, reqS: 3, reqB: 3, bonusDmg: 0, bonusFront: 1, bonusSupp: 3, bonusBack: 3,
        bonusDesc: '+1 Parry, +3 Intercept, +3 Evade'
    },
    {
        id: 'w16', tier: 2, name: 'Magma Cleaver', element: 'Thermal', range: '1-2', baseDmg: 6,
        reqF: 6, reqS: 2, reqB: 0, bonusDmg: 1, bonusFront: 5, bonusSupp: 2, bonusBack: 0,
        bonusDesc: '+1 Dmg, +5 Parry, +2 Intercept'
    },
    {
        id: 'w17', tier: 2, name: 'Glacial Shield-Pike', element: 'Cryo', range: '1-2', baseDmg: 5,
        reqF: 4, reqS: 4, reqB: 0, bonusDmg: 0, bonusFront: 4, bonusSupp: 4, bonusBack: 0,
        bonusDesc: '+4 Parry, +4 Intercept'
    },
    {
        id: 'w18', tier: 2, name: 'EMP Disruptor', element: 'Electro', range: '1-3', baseDmg: 5,
        reqF: 0, reqS: 6, reqB: 2, bonusDmg: 0, bonusFront: 1, bonusSupp: 5, bonusBack: 2,
        bonusDesc: '+1 Parry, +5 Intercept, +2 Evade'
    },
    {
        id: 'w19', tier: 2, name: 'Acidic Blaster', element: 'Toxic', range: '1-3', baseDmg: 5,
        reqF: 2, reqS: 5, reqB: 2, bonusDmg: 0, bonusFront: 2, bonusSupp: 4, bonusBack: 2,
        bonusDesc: '+2 Parry, +4 Intercept, +2 Evade'
    },
    {
        id: 'w20', tier: 2, name: 'Gravity Maul', element: 'Void', range: '1-2', baseDmg: 6,
        reqF: 5, reqS: 0, reqB: 4, bonusDmg: 1, bonusFront: 4, bonusSupp: 0, bonusBack: 3,
        bonusDesc: '+1 Dmg, +4 Parry, +3 Evade'
    },

    // =========================================================================
    // TIER 3: CLASS-CAPSTONE LOADOUTS (10–13 Total DP | Base Dmg 6–7)
    // =========================================================================
    {
        id: 'w21', tier: 3, name: 'Solar Greatsword', element: 'Radiant', range: '1-2', baseDmg: 7,
        reqF: 10, reqS: 0, reqB: 0, bonusDmg: 2, bonusFront: 8, bonusSupp: 0, bonusBack: 0,
        bonusDesc: '+2 Dmg, +8 Parry'
    },
    {
        id: 'w22', tier: 3, name: 'Tesla Repeater', element: 'Electro', range: '1-4', baseDmg: 6,
        reqF: 0, reqS: 10, reqB: 0, bonusDmg: 0, bonusFront: 1, bonusSupp: 8, bonusBack: 1,
        bonusDesc: '+1 Parry, +8 Intercept, +1 Evade'
    },
    {
        id: 'w23', tier: 3, name: 'Gauss Railgun', element: 'Kinetic', range: '3-7', baseDmg: 7,
        reqF: 0, reqS: 0, reqB: 10, bonusDmg: 2, bonusFront: 0, bonusSupp: 0, bonusBack: 8,
        bonusDesc: '+2 Dmg, +8 Evade'
    },
    {
        id: 'w24', tier: 3, name: 'Heavy Plasma Cannon', element: 'Thermal', range: '2-4', baseDmg: 7,
        reqF: 5, reqS: 5, reqB: 0, bonusDmg: 1, bonusFront: 5, bonusSupp: 4, bonusBack: 0,
        bonusDesc: '+1 Dmg, +5 Parry, +4 Intercept'
    },
    {
        id: 'w25', tier: 3, name: 'Switch-Axe Coil', element: 'Kinetic', range: '1-2', baseDmg: 7,
        reqF: 5, reqS: 0, reqB: 5, bonusDmg: 1, bonusFront: 5, bonusSupp: 0, bonusBack: 4,
        bonusDesc: '+1 Dmg, +5 Parry, +4 Evade'
    },
    {
        id: 'w26', tier: 3, name: 'Frostbite Long-Rifle', element: 'Cryo', range: '2-5', baseDmg: 6,
        reqF: 0, reqS: 5, reqB: 5, bonusDmg: 0, bonusFront: 0, bonusSupp: 5, bonusBack: 5,
        bonusDesc: '+5 Intercept, +5 Evade'
    },
    {
        id: 'w27', tier: 3, name: 'Plague Injector', element: 'Toxic', range: '1-2', baseDmg: 6,
        reqF: 4, reqS: 7, reqB: 0, bonusDmg: 1, bonusFront: 4, bonusSupp: 6, bonusBack: 0,
        bonusDesc: '+1 Dmg, +4 Parry, +6 Intercept'
    },
    {
        id: 'w28', tier: 3, name: 'Entropy Disintegrator', element: 'Void', range: '1-4', baseDmg: 7,
        reqF: 3, reqS: 3, reqB: 6, bonusDmg: 1, bonusFront: 3, bonusSupp: 3, bonusBack: 5,
        bonusDesc: '+1 Dmg, +3 Parry, +3 Intercept, +5 Evade'
    },
    {
        id: 'w29', tier: 3, name: 'Dawn Bringer Rifle', element: 'Radiant', range: '2-6', baseDmg: 7,
        reqF: 4, reqS: 4, reqB: 4, bonusDmg: 0, bonusFront: 4, bonusSupp: 4, bonusBack: 4,
        bonusDesc: '+4 to all Defenses'
    },
    {
        id: 'w30', tier: 3, name: 'Scorch Projector', element: 'Thermal', range: '2-4', baseDmg: 7,
        reqF: 7, reqS: 6, reqB: 0, bonusDmg: 1, bonusFront: 6, bonusSupp: 5, bonusBack: 0,
        bonusDesc: '+1 Dmg, +6 Parry, +5 Intercept'
    },

    // =========================================================================
    // TIER 4: VETERAN MASTERCRAFT (14–17 Total DP | Base Dmg 7–9)
    // =========================================================================
    {
        id: 'w31', tier: 4, name: 'Arc-Surge Halberd', element: 'Electro', range: '1-2', baseDmg: 8,
        reqF: 7, reqS: 7, reqB: 0, bonusDmg: 1, bonusFront: 6, bonusSupp: 6, bonusBack: 0,
        bonusDesc: '+1 Dmg, +6 Parry, +6 Intercept'
    },
    {
        id: 'w32', tier: 4, name: 'Corrosion Long-Rifle', element: 'Toxic', range: '3-6', baseDmg: 8,
        reqF: 0, reqS: 6, reqB: 8, bonusDmg: 1, bonusFront: 0, bonusSupp: 5, bonusBack: 7,
        bonusDesc: '+1 Dmg, +5 Intercept, +7 Evade'
    },
    {
        id: 'w33', tier: 4, name: 'Hailstorm Repeater', element: 'Cryo', range: '2-4', baseDmg: 8,
        reqF: 4, reqS: 5, reqB: 5, bonusDmg: 1, bonusFront: 4, bonusSupp: 5, bonusBack: 4,
        bonusDesc: '+1 Dmg, +4 Parry, +5 Intercept, +4 Evade'
    },
    {
        id: 'w34', tier: 4, name: 'Luminous Baston', element: 'Radiant', range: '1-3', baseDmg: 7,
        reqF: 2, reqS: 12, reqB: 1, bonusDmg: 0, bonusFront: 2, bonusSupp: 10, bonusBack: 2,
        bonusDesc: '+2 Parry, +10 Intercept, +2 Evade'
    },
    {
        id: 'w35', tier: 4, name: 'Absolute Zero Heavy-Rifle', element: 'Cryo', range: '2-6', baseDmg: 8,
        reqF: 0, reqS: 5, reqB: 10, bonusDmg: 2, bonusFront: 0, bonusSupp: 4, bonusBack: 8,
        bonusDesc: '+2 Dmg, +4 Intercept, +8 Evade'
    },
    {
        id: 'w36', tier: 4, name: 'Ignition Lance', element: 'Thermal', range: '1-2', baseDmg: 8,
        reqF: 10, reqS: 5, reqB: 0, bonusDmg: 2, bonusFront: 7, bonusSupp: 5, bonusBack: 0,
        bonusDesc: '+2 Dmg, +7 Parry, +5 Intercept'
    },
    {
        id: 'w37', tier: 4, name: 'Null-Zone Projector', element: 'Void', range: '2-5', baseDmg: 8,
        reqF: 0, reqS: 7, reqB: 9, bonusDmg: 1, bonusFront: 0, bonusSupp: 6, bonusBack: 8,
        bonusDesc: '+1 Dmg, +6 Intercept, +8 Evade'
    },
    {
        id: 'w38', tier: 4, name: 'Impact Gauntlets', element: 'Kinetic', range: '1-2', baseDmg: 9,
        reqF: 14, reqS: 2, reqB: 0, bonusDmg: 2, bonusFront: 11, bonusSupp: 2, bonusBack: 0,
        bonusDesc: '+2 Dmg, +11 Parry, +2 Intercept'
    },
    {
        id: 'w39', tier: 4, name: 'Permafrost Shotgun', element: 'Cryo', range: '1-3', baseDmg: 8,
        reqF: 8, reqS: 8, reqB: 1, bonusDmg: 1, bonusFront: 7, bonusSupp: 6, bonusBack: 1,
        bonusDesc: '+1 Dmg, +7 Parry, +6 Intercept, +1 Evade'
    },
    {
        id: 'w40', tier: 4, name: 'Blight Emitter', element: 'Toxic', range: '2-4', baseDmg: 8,
        reqF: 0, reqS: 11, reqB: 6, bonusDmg: 1, bonusFront: 0, bonusSupp: 9, bonusBack: 5,
        bonusDesc: '+1 Dmg, +9 Intercept, +5 Evade'
    },

    // =========================================================================
    // TIER 5: APEX & PARAGON ARTIFACTS (18–21 Total DP | Base Dmg 9–11)
    // =========================================================================
    {
        id: 'w41', tier: 5, name: 'Celestial Arbiter', element: 'Radiant', range: '1-3', baseDmg: 9,
        reqF: 6, reqS: 6, reqB: 6, bonusDmg: 1, bonusFront: 5, bonusSupp: 5, bonusBack: 5,
        bonusDesc: '+1 Dmg, +5 to all Defenses'
    },
    {
        id: 'w42', tier: 5, name: 'Titanium Breach-Mace', element: 'Kinetic', range: '1-2', baseDmg: 11,
        reqF: 18, reqS: 0, reqB: 0, bonusDmg: 3, bonusFront: 14, bonusSupp: 0, bonusBack: 0,
        bonusDesc: '+3 Dmg, +14 Parry'
    },
    {
        id: 'w43', tier: 5, name: 'Amp-Surge Baton', element: 'Electro', range: '1-3', baseDmg: 9,
        reqF: 0, reqS: 18, reqB: 0, bonusDmg: 1, bonusFront: 2, bonusSupp: 14, bonusBack: 1,
        bonusDesc: '+1 Dmg, +2 Parry, +14 Intercept, +1 Evade'
    },
    {
        id: 'w44', tier: 5, name: 'Storm-Piercer', element: 'Electro', range: '3-8', baseDmg: 10,
        reqF: 0, reqS: 0, reqB: 18, bonusDmg: 3, bonusFront: 0, bonusSupp: 1, bonusBack: 14,
        bonusDesc: '+3 Dmg, +1 Intercept, +14 Evade'
    },
    {
        id: 'w45', tier: 5, name: 'Warp-Strike Tonfas', element: 'Void', range: '1-2', baseDmg: 9,
        reqF: 10, reqS: 0, reqB: 9, bonusDmg: 2, bonusFront: 9, bonusSupp: 0, bonusBack: 7,
        bonusDesc: '+2 Dmg, +9 Parry, +7 Evade'
    },
    {
        id: 'w46', tier: 5, name: 'Prismatic Glaive', element: 'Radiant', range: '1-2', baseDmg: 9,
        reqF: 10, reqS: 9, reqB: 0, bonusDmg: 2, bonusFront: 8, bonusSupp: 8, bonusBack: 0,
        bonusDesc: '+2 Dmg, +8 Parry, +8 Intercept'
    },
    {
        id: 'w47', tier: 5, name: 'Noxious Cascade', element: 'Toxic', range: '2-5', baseDmg: 9,
        reqF: 0, reqS: 10, reqB: 9, bonusDmg: 2, bonusFront: 0, bonusSupp: 8, bonusBack: 8,
        bonusDesc: '+2 Dmg, +8 Intercept, +8 Evade'
    },
    {
        id: 'w48', tier: 5, name: 'Incendiary Mortar', element: 'Thermal', range: '3-7', baseDmg: 10,
        reqF: 4, reqS: 6, reqB: 10, bonusDmg: 3, bonusFront: 2, bonusSupp: 5, bonusBack: 9,
        bonusDesc: '+3 Dmg, +2 Parry, +5 Intercept, +9 Evade'
    },
    {
        id: 'w49', tier: 5, name: 'Anti-Materiel Rifle', element: 'Kinetic', range: '4-10', baseDmg: 11,
        reqF: 0, reqS: 2, reqB: 18, bonusDmg: 3, bonusFront: 0, bonusSupp: 2, bonusBack: 14,
        bonusDesc: '+3 Dmg, +2 Intercept, +14 Evade'
    },
    {
        id: 'w50', tier: 5, name: 'Singularity Engine', element: 'Void', range: '2-5', baseDmg: 11,
        reqF: 7, reqS: 7, reqB: 7, bonusDmg: 2, bonusFront: 6, bonusSupp: 6, bonusBack: 6,
        bonusDesc: '+2 Dmg, +6 to all Defenses'
    }
];