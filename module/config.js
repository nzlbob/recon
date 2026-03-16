export const RECON = {};

/**
 * The set of ability scores used with the system
 * @type {Object}
 */

/*d100A.weaponTypes = {
   
   "meleeW": "d100A.WeaponTypesMelee",
   "rangedW": "d100A.WeaponTypesRanged",
   "explos": "d100A.WeaponTypesExplosive",
   "heavy": "d100A.WeaponTypesHeavy",

};

*/
RECON.skillSubTypes = {
    weapon: "Weapon",
    heavy: "Heavy Weapon",
    melee: "Hand to Hand",
    mos: "MOS Speciality",
    general: "General",
}

RECON.meleeDamageTypes = {
    slash: "Slash",
    stab: "Stab",
    bludgeon: "Bludgeon"
}
RECON.meleeDamageTypesData = {
    slash: {damagemod: 1.3, rangemod: 0.8,desc: "Slash"},
    stab: {damagemod: 1.4, rangemod: 1, desc: "Stab"},
    bludgeon: {damagemod: 1, rangemod: 0.7, desc: "Bludgeon"}
}
 

RECON.meleeWeaponTypes = {
    thrown: "Thrown",
    ranged: "Ranged",
    melee: "Melee",
}

RECON.hitloc = {
    "1": "Brain (fatal)",
    "3": "Left eye",
    "4": "Right eye",
    "5": "Nose",
    "6": "Jaw",
    "7": "Larynx",
    "8": "L Shoulder",
    "9": "L Upper arm",
    "11": "L Elbow",
    "12": "L Forearm",
    "14": "L Wrist",
    "15": "L Hand",
    "16": "L Finger",
    "17": "L Thumb",
    "18": "Right shoulder",
    "19": "R Upper arm",
    "21": "R Elbow",
    "22": "R Forearm",
    "24": "R Wrist",
    "25": "R Hand",
    "26": "R Finger",
    "27": "R Thumb",
    "28": "Chest",
    "48": "Abdomen",
    "63": "Groin",
    "67": "Left hip",
    "71": "L Thigh",
    "76": "L Knee",
    "77": "L Calf",
    "81": "L Ankle",
    "82": "L Foot",
    "84": "Right hip",
    "88": "R Thigh",
    "93": "R Knee",
    "94": "R Calf",
    "98": "R Ankle",
    "99": "R Foot",
},

RECON.hitlocVal = {
       
          "1": "0",
          "3": "0",
          "4": "0",
          "5": "0",
          "6": "0",
          "7": "0",
          "8": "0",
          "9": "0",
          "11": "0",
          "12": "0",
          "14": "0",
          "15": "0",
          "16": "0",
          "17": "0",
          "18": "0",
          "19": "0",
          "21": "0",
          "22": "0",
          "24": "0",
          "25": "0",
          "26": "0",
          "27": "0",
          "28": "0",
          "48": "0",
          "63": "0",
          "67": "0",
          "71": "0",
          "76": "0",
          "77": "0",
          "81": "0",
          "82": "0",
          "84": "0",
          "88": "0",
          "93": "0",
          "94": "0",
          "98": "0",
          "99": "0"
        }
      

RECON.exp = {
    "values":{
      "futile":3,
      "clever":6,
      "crit1":12,
      "crit2":20,
      "selfSac":40,
      "needlessA":3,
      "reason":6,
      "minorE":12,
      "majorE":25,
      "greatE":50,
      "inCharacter":6,
      "teamwork":20,
      "needlessB":-10,
      "rash":-25,
      "teamworkB": -35
    },
    "description":{
      "futile":"Clever, but futile idea.",
      "clever":"Clever, useful idea or action.",
      "crit1":"A critical plan or action that saves the character's life and/or a few comrades",
      "crit2":"A critical plan or action that saves the entire group or many people",
      "selfSac":"Self-sacrifice (or potential self-sacrifice) in a life and death situation (like leaping in front of gunfire meant for someone else, to save that person, even though likely to die, or offering own life to save the group or enduring torture without breaking).",
      "needless":"Avoid needless contact.",
      "reason":"Deductive reasoning and/or insight.",
      "minorE":"Kill or subdue a minor enemy.",
      "majorE":"Destroy or subdue a major enemy force.",
      "greatE":"Destroy or subdue a great enemy force.",
      "inCharacter":"Playing in character bonus.",
      "teamwork":"Perfect teamwork bonus.",
      "needlessB":"Needless contact (not avoided).",
      "rash":"Rash or selfish action jeopardizes group or ally.",
      "teamworkB": "Inferior teamwork penalty."
    }
  }

RECON.itemTypes = {
    "starshipstuff": "RECON.Items.Categories.starshipstuff",
    "everythingelse": "RECON.Items.Categories.everythingelse",
    "clothing": "RECON.Items.Categories.Clothing",
    "communication": "RECON.Items.Categories.Communication",
    "computer": "RECON.Items.Categories.Computer",
    "medical": "RECON.Items.Categories.Medical",
    "miscellaneous": "RECON.Items.Categories.Miscellaneous",
    "pharmaceutical": "RECON.Items.Categories.Pharmaceutical",
    "professional": "RECON.Items.Categories.Professional",
    "sensor": "RECON.Items.Categories.Sensor",
    "survival": "RECON.Items.Categories.Survival",

    "perk": "RECON.Items.Categories.Perks",
    "flaw": "RECON.Items.Categories.Flaws",
    "profession": "RECON.Items.Categories.Profession",
    // 
    "asi": "RECON.Items.Categories.AbilityScoreIncrease",
    "archetypes": "RECON.Items.Categories.Archetypes",
    "augmentation": "RECON.Items.Categories.Augmentations",
    "chassis": "RECON.Items.Categories.DroneChassis",

    "container": "RECON.Items.Categories.Containers",
    "armor": "RECON.Items.Categories.Armor",
    "feat": "RECON.Items.Categories.Feats",
    "fusion": "ITEM.TypeFusion",
    "equipment": "RECON.Items.Categories.Equipment",
    "goods": "RECON.Items.Categories.Goods",
    "hybrid": "RECON.Items.Categories.HybridItems",
    "magic": "RECON.Items.Categories.MagicItems",
    "mod": "RECON.Items.Categories.DroneMods",
    "race": "RECON.Items.Categories.Races",
    "spell": "RECON.Items.Categories.Spells",
    "starshipAction": "RECON.Items.Categories.StarshipActions",
    "starshipAblativeArmor": "RECON.Items.Categories.StarshipAblativeArmors",
    "starshipArmor": "RECON.Items.Categories.StarshipArmors",
    "starshipComputer": "RECON.Items.Categories.StarshipComputers",
    "starshipCrewQuarter": "RECON.Items.Categories.StarshipCrewQuarters",
    "starshipDefence": "RECON.Items.Categories.StarshipDefences",
    "starshipElectronicCountermeasure": "RECON.Items.Categories.StarshipElectronicCountermeasures",
    "starshipDriftEngine": "RECON.Items.Categories.StarshipDriftEngine",
    "starshipExpansionBay": "RECON.Items.Categories.StarshipExpansionBays",
    "starshipFortifiedHull": "RECON.Items.Categories.StarshipFortifiedHulls",
    "starshipFrame": "RECON.Items.Categories.StarshipFrames",
    "starshipOrdnance": "RECON.Items.Categories.StarshipOrdnance",
    "starshipOtherSystem": "RECON.Items.Categories.StarshipOtherSystems",
    "starshipPowerCore": "RECON.Items.Categories.StarshipPowerCores",
    "starshipReinforcedBulkhead": "RECON.Items.Categories.StarshipReinforcedBulkheads",
    "starshipSecuritySystem": "RECON.Items.Categories.StarshipSecuritySystems",
    "starshipSensor": "RECON.Items.Categories.StarshipSensors",
    "starshipShield": "RECON.Items.Categories.StarshipShields",
    "starshipEngine": "RECON.Items.Categories.StarshipEngines",
    "starshipWeapon": "RECON.Items.Categories.StarshipWeapons",
    "technological": "RECON.Items.Categories.TechnologicalItems",

    "achievement": "RECON.Items.Categories.Achievements",
    "upgrade": "ITEM.TypeUpgrade",
    "weapon": "RECON.Items.Categories.Weapons",
    "shield": "RECON.Items.Categories.Shields",
    "ammunition": "RECON.Items.Categories.Ammunition",
    "ammo": "RECON.Items.Categories.Ammunition",
    "weaponAccessory": "ITEM.TypeWeaponaccessory",
    "vehicleAttack": "RECON.Items.Categories.VehicleAttacks",
    "vehicleSystem": "RECON.Items.Categories.VehicleSystems"
};


RECON.abilities = {
    "strength": "RECON.Ability.Strength",
    "alertness": "RECON.Ability.Alertness",
    "agility": "RECON.Ability.Agility",
};

RECON.ballistics = {
    "type": {
    "fmj": "RECON.projectile.type.fmj",
    "fmjp": "RECON.projectile.type.fmjp",
    "hollow": "RECON.projectile.type.hollow",
    "ballistic": "RECON.projectile.type.ballistic",
    "soft": "RECON.projectile.type.soft",
    "dumb": "RECON.projectile.type.dumb",
    "explodive": "RECON.projectile.type.explodive",
    "buckshot": "RECON.projectile.type.buckshot",
    "flechette": "RECON.projectile.type.flechette",
    "slug": "RECON.projectile.type.slug"
    },
    "damageMod": {
        "fmj": 1,
        "fmjp": 1.1,
        "hollow": 1.3,
        "ballistic": 0.9,
        "soft": 1.2,
        "dumb": 1.5,
        "explodive": 4,
        "buckshot": 1.2,
        "flechette": 1.4,
        "slug": 1.3,
        },
        "rangeMod": {
            "fmj": 1,
            "fmjr": 1,
            "hollow": .8,
            "ballistic": 1.2,
            "soft": 1,
            "dumb": .6,
            "explodive": 1,
            "buckshot": .9,
            "flechette": 1.3,
            "slug": 1.1,
            "stab": 1,
            "slash": 1,
            "bludgeon": 1.2
            }
};

RECON.ranks = {
    "pe1": "RECON.Ranks.pe1",
    "pe2": "RECON.Ranks.pe2",
    "pfc": "RECON.Ranks.pfc",
    "spec4": "RECON.Ranks.spec4",
    "corp": "RECON.Ranks.corp",
    "spec5": "RECON.Ranks.spec5",
    "sgt": "RECON.Ranks.sgt",
    "spec6": "RECON.Ranks.spec6",
    "ssgt": "RECON.Ranks.ssgt",
    "spec7": "RECON.Ranks.spec7",
    "sgtfc": "RECON.Ranks.sgtfc",
    "msgt": "RECON.Ranks.msgt",
    "fsgt": "RECON.Ranks.fsgt",
    "ssm": "RECON.Ranks.ssm",
    "csm": "RECON.Ranks.csm",
    "2lt": "RECON.Ranks.2lt",
    "1lt": "RECON.Ranks.1lt",
    "cpt": "RECON.Ranks.cpt",
    "maj": "RECON.Ranks.maj",
    "ltc": "RECON.Ranks.ltc",
    "col": "RECON.Ranks.col",
    "bg": "RECON.Ranks.bg",
    "mg": "RECON.Ranks.mg",
    "ltg": "RECON.Ranks.ltg",
    "gen": "RECON.Ranks.gen",




}
RECON.mos = {
    "primary": {

        "grenadier": "RECON.MOS.Grenadier",
        "intelligence": "RECON.MOS.Intelligence",
        "medic": "RECON.MOS.Medic",
        "point": "RECON.MOS.Point",
        "pigman": "RECON.MOS.Pigman",
        "rto": "RECON.MOS.RTO",
        "sniper": "RECON.MOS.Sniper"
    },
    "secondary": {
        "demolitions": "RECON.MOS.Demolitions",
        "grenadier": "RECON.MOS.Grenadier",
        "heavyWeapons": "RECON.MOS.HeavyWeapons",
        "intelligence": "RECON.MOS.Intelligence",
        "medic": "RECON.MOS.Medic",
        "point": "RECON.MOS.Point",
        "pigman": "RECON.MOS.Pigman",
        "rto": "RECON.MOS.RTO",
        "sniper": "RECON.MOS.Sniper"
    },
    "mercenary": {
        "pilot": "RECON.MOS.Pilot",
        "artillery": "RECON.MOS.Artillery",
        "desertSpec": "RECON.MOS.DesertSpec",
        "helicopterPilot": "RECON.MOS.HelicopterPilot",
        "coldSpec": "RECON.MOS.ColdSpec",
        "pbrCaptain": "RECON.MOS.PBRCaptain",
        "trackCommander": "RECON.MOS.TrackCommander",

    }
}



