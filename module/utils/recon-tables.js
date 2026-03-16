export function ROF(item) {
    var weapontype

    if (!(item.type == "skill")) return 1
    if ((["melee"].includes(item.system.attributes.subtype))) return 2
    if (!(["weapon","heavy"].includes(item.system.attributes.subtype))) return 1
    weapontype = item.system.attributes.broad ? gettype(item.name) : gettype(item.system.attributes.baseSkill)
    console.log("weapontype", weapontype)

    switch (weapontype) {
        case "pistol":
            return 3
        case "smg":
            if (item.system.selected) return 7;
            return 3
        case "sub":
            if (item.system.selected) return 7;
            return 3
        case "bolt":
            return 2
        case "rifle":
            return 3;
        case "assault":
            if (item.system.selected) return 5;
            return 3
        case "shotgun":
            return 3;
        case "launcher":
            return 1;
            case "throw":
                return 2;
        case "machinegun":
            if (item.isOwned && item.actor.system.mos.primary == "pigman") return 10;
            return 7
        case "default":
            return 3
    }

    function gettype(name) {

        name = name.toLowerCase()

        if (name.includes("pistol")) return "pistol";
        if (name.includes("submachine")) return "smg";
        if (name.includes("smg")) return "smg";
        if (name.includes("sub")) return "smg";
        if (name.includes("machine")) return "machinegun";
        if (name.includes("bolt")) return "bolt";
        if (name.includes("shotgun")) return "shotgun";
        if (name.includes("assault")) return "assault";
        if (name.includes("grenade launcher")) return "launcher";
        if (name.includes("semi")) return "rifle";
        if (name.includes("rifle")) return "rifle";




    }

}
export function sortSkills(skills) {
    //  console.log(skills)

    const sortorder = {
        weapon: [["assault"], ["pistol"], ["sub"], ["bolt"], ["semi"], ["shot"], ["launcher"], ["throw"]],
        mos: [["assault"], ["pistol"], ["sub"], ["bolt"], ["semi"], ["shot"], ["launcher"], ["throw"]],
        heavy: [["tank"], ["flame"], ["light"], ["heavy"], ["morter"]],
        melee: [["bayonet"], ["garrote"], ["knife fighting"], ["knife throw"]],
        general: [["climb"]]
    }
    for (let [k, v] of Object.entries(skills)) {

        const bucket = v.items

        const broadstackfull = new Array(sortorder[k].length + 1).fill({});
        for (let a = 0; a < bucket.length; a++) {

            if (bucket[a].system.attributes.broad) {

                let baseindex = sortorder[k].findIndex((weapon) => {
                    return bucket[a].name.toLowerCase().includes(weapon)
                })
                //    console.log(baseindex, broadstackfull[baseindex])
                // console.log(broadstackfull[baseindex].name == "", !broadstackfull[baseindex].type)

                if (baseindex < 0) { broadstackfull.push(bucket[a]) }
                //console.log(broadstackfull[baseindex] == {})


                else if (!broadstackfull[baseindex].type) {
                    broadstackfull[baseindex] = bucket[a]
                    //console.log(broadstackfull[baseindex] == {})

                }
                else { broadstackfull.push(bucket[a]) }

            }
        }
        //    console.log(broadstackfull)
        const broadstack = broadstackfull.filter(item => item.type === "skill");
        let items = []
        for (let thisbroad of broadstack) {
            items.push(thisbroad)
            const specstack = bucket.filter(item => {
                //        console.log(item, item.system.attributes.broadSkill, thisbroad.name)
                return (item.system.attributes.baseSkill === thisbroad.name) && (!item.system.attributes.broad);
            })
            //      console.log(specstack)
            items = items.concat(specstack)
        }
        const loststack = bucket.filter(item => {

            const valid = bucket.findIndex(base => {
                return item.system.attributes.baseSkill == base.name
            })

            return (valid < 0) && (!item.system.attributes.broad);
        })
        //  console.log(loststack)
        items = items.concat(loststack)

        /*  this.system.modifiers.filter(mod => {
              return (!ignoreTemporary || mod.subtab === "permanent");
          });
  */


        v.items = items





    }
    return skills

}

export function weaponType(baseskill) {
if(baseskill.name.toLowerCase().includes("pistol")) return "pistol";
if(baseskill.name.toLowerCase().includes("shot")) return "shotgun";
if(baseskill.name.toLowerCase().includes("smg")) return "pistol";
if(baseskill.name.toLowerCase().includes("sub")) return "pistol";
if(baseskill.name.toLowerCase().includes("rifle")) return "rifle";
if(baseskill.name.toLowerCase().includes("bolt")) return "rifle";
if(baseskill.name.toLowerCase().includes("semi")) return "rifle";
if(baseskill.name.toLowerCase().includes("lever")) return "rifle";
if(baseskill.name.toLowerCase().includes("light")) return "machinegun";
if(baseskill.name.toLowerCase().includes("heavy")) return "machinegun";
if(baseskill.name.toLowerCase().includes("machinegun")) return "machinegun";
if(baseskill.name.toLowerCase().includes("rocket")) return "rocket";
if(baseskill.name.toLowerCase().includes("tank")) return "rocket";
if(baseskill.name.toLowerCase().includes("flame")) return "flamethrower";
if(baseskill.name.toLowerCase().includes("mortars")) return "heavy-mortar";
if(baseskill.name.toLowerCase().includes("mortar")) return "light-mortar";
if(baseskill.name.toLowerCase().includes("unarmed")) return "unarmed";
if(baseskill.name.toLowerCase().includes("throw")) return "throw";
if(baseskill.name.toLowerCase().includes("bayonet")) return "bayonet";
if(baseskill.name.toLowerCase().includes("bow")) return "rifle";
if(baseskill.name.toLowerCase().includes("sling")) return "pistol";
console.log(baseskill)

ui.notifications.warn(baseskill.name + " Type not found")
}
export function attackMod(type, range) {

    let targetbase = -25
    let marksmanbase = -25
    const yards = range / 3
console.log(yards,type, range)
    switch (type) {
        case "grenade":
            targetbase = -25
            marksmanbase = 0
            if (yards < 41) { targetbase = -20; marksmanbase = 0 }
            if (yards < 36) { targetbase = -15; marksmanbase = 0 }
            if (yards < 31) { targetbase = -10; marksmanbase = 0 }
            if (yards < 26) { targetbase = -5; marksmanbase = 0 }
            if (yards < 21) { targetbase = 0; marksmanbase = 0 }

            return {
                target: [
                    { description: "Open", bonus: targetbase + 0 },
                    { description: "Door", bonus: targetbase - 5 },
                    { description: "Window", bonus: targetbase - 10 },
                    { description: "Gunslit", bonus: targetbase - 15 },
                    { description: "Unseen", bonus: targetbase - 10 }],

                marksman: [
                    { description: "Standing", bonus: marksmanbase },
                    { description: "Running", bonus: marksmanbase -10 }]

            }
            break;
            case "throw":
                targetbase = -25
                marksmanbase = 0
                if (yards < 41) { targetbase = -20; marksmanbase = 0 }
                if (yards < 36) { targetbase = -15; marksmanbase = 0 }
                if (yards < 31) { targetbase = -10; marksmanbase = 0 }
                if (yards < 26) { targetbase = -5; marksmanbase = 0 }
                if (yards < 21) { targetbase = 0; marksmanbase = 0 }
    
                return {
                    target: [
                        { description: "Open", bonus: targetbase + 0 },
                        { description: "Door", bonus: targetbase - 5 },
                        { description: "Window", bonus: targetbase - 10 },
                        { description: "Gunslit", bonus: targetbase - 15 },
                        { description: "Running", bonus: targetbase - 10 }],
    
                    marksman: [
                        { description: "Standing", bonus: marksmanbase },
                        { description: "Running", bonus: marksmanbase -10 }]
    
                }
                break;
        case "launcher":
            marksmanbase = -50
            if (yards < 256) { targetbase = -20; marksmanbase = -40 }
            if (yards < 211) { targetbase = -15; marksmanbase = -30 }
            if (yards < 166) { targetbase = -10; marksmanbase = -20 }
            if (yards < 121) { targetbase = -5; marksmanbase = -10 }
            if (yards < 76) { targetbase = 0; marksmanbase = 0 }

            return {
                target: [
                    { description: "Open", bonus: targetbase - 5 },
                    { description: "Door", bonus: targetbase - 10 },
                    { description: "Window", bonus: targetbase - 15 },
                    { description: "Gunslit", bonus: targetbase - 25 },
                    { description: "Unseen", bonus: targetbase - 20 }],

                marksman: [
                    { description: "Standing", bonus: marksmanbase },
                    { description: "Running", bonus: marksmanbase - 40 }]

            }
            break;
            case "rocket":
                targetbase = 0;
                marksmanbase = -20;
                if (yards < 50) { targetbase = 0; marksmanbase = -15 }
                if (yards < 40) { targetbase = 0; marksmanbase = -10 }
                if (yards < 30) { targetbase = 0; marksmanbase = -5 }
                if (yards < 20) { targetbase = 0; marksmanbase = 0 }
           
    
                return {
                    target: [
                        { description: "Large", bonus: targetbase },
                        { description: "Medium", bonus: targetbase - 10 },
                        { description: "Small", bonus: targetbase - 15 },
                        { description: "+ Moving", bonus: targetbase - 10 },


                    ],
    
                    marksman: [
                        { description: "Braced", bonus: marksmanbase },
                        { description: "Kneeling", bonus: marksmanbase - 5 },
                        { description: "Standing", bonus: marksmanbase -10}
                
                    
                    ]
    
                }
                break;
        case "pistol":
            marksmanbase = -25
            targetbase = -25
            if (yards < 26) { targetbase = -20; marksmanbase = -20 }
            if (yards < 21) { targetbase = -15; marksmanbase = -15 }
            if (yards < 16) { targetbase = -10; marksmanbase = -10 }
            if (yards < 11) { targetbase = -5; marksmanbase = -5 }
            if (yards < 6) { targetbase = 0; marksmanbase = 0 }
console.log(targetbase,marksmanbase)
            return {
                target: [
                    { description: "Standing", bonus: targetbase - 0 },
                    { description: "Kneeling", bonus: targetbase - 5 },
                    { description: "Running", bonus: targetbase - 10 },
                    { description: "Prone", bonus: targetbase - 15 },
                    { description: "Cover", bonus: targetbase - 15 }],

                marksman: [
                    { description: "Prone", bonus: marksmanbase - 0 },
                    { description: "Kneeling", bonus: marksmanbase - 5 },
                    { description: "Standing", bonus: marksmanbase - 10 },
                    { description: "Running", bonus: marksmanbase - 20 },
                    { description: "Auto", bonus: marksmanbase - 20 }
                ]

            }
            break;
        case "rifle":
            targetbase = -20
            marksmanbase = -10

            if (yards < 100) { targetbase = -15; marksmanbase = -5 }
            if (yards < 51) { targetbase = -10; marksmanbase = 0 }
            if (yards < 26) { targetbase = -5; marksmanbase = 5 }
            if (yards < 11) { targetbase = 0; marksmanbase = 10 }

            return {
                target: [
                    { description: "Standing", bonus: targetbase },
                    { description: "Kneeling", bonus: targetbase - 5 },
                    { description: "Running", bonus: targetbase - 20 },
                    { description: "Prone", bonus: targetbase - 20 },
                    { description: "Cover", bonus: targetbase - 20 }],

                marksman: [
                    { description: "Prone", bonus: marksmanbase },
                    { description: "Kneeling", bonus: marksmanbase - 15 },
                    { description: "Standing", bonus: marksmanbase - 20 },
                    { description: "Running", bonus: marksmanbase - 25 },
                    { description: "Auto", bonus: marksmanbase - 25 }
                ]

            }
            break;
        case "shotgun":

            targetbase = -10
            marksmanbase = -10

            if (yards < 16) { targetbase = -5; marksmanbase = -5 }
            if (yards < 11) { targetbase = 0; marksmanbase = 0 }
            if (yards < 6) { targetbase = 5; marksmanbase = 5 }

            return {
                target: [
                    { description: "Standing", bonus: targetbase },
                    { description: "Kneeling", bonus: targetbase - 5 },
                    { description: "Running", bonus: targetbase - 10 },
                    { description: "Prone", bonus: targetbase - 15 },
                    { description: "Cover", bonus: targetbase - 15 }],

                marksman: [
                    { description: "Prone", bonus: marksmanbase },
                    { description: "Kneeling", bonus: marksmanbase - 5 },
                    { description: "Standing", bonus: marksmanbase - 10 },
                    { description: "Running", bonus: marksmanbase - 15 }
                ]

            }
            break;
        case "machinegun":
            targetbase = -25
            marksmanbase = -15


            if (yards < 100) { targetbase = -20; marksmanbase = -10 }
            if (yards < 51) { targetbase = -15; marksmanbase = -5 }
            if (yards < 26) { targetbase = -10; marksmanbase = 0 }
            if (yards < 11) { targetbase = -5; marksmanbase = 5 }

            return {
                target: [
                    { description: "Standing", bonus: targetbase },
                    { description: "Kneeling", bonus: targetbase - 5 },
                    { description: "Running", bonus: targetbase - 20 },
                    { description: "Prone", bonus: targetbase - 20 },
                    { description: "Cover", bonus: targetbase - 20 }],

                marksman: [
                    { description: "Prone", bonus: marksmanbase },
                    { description: "Kneeling", bonus: marksmanbase - 15 },
                    { description: "Standing", bonus: marksmanbase - 20 },
                    { description: "Running", bonus: marksmanbase - 25 },
                    { description: "Auto", bonus: marksmanbase - 25 }
                ]

            }
            break;
    }
}

export function reconCONFIG() {
return [
    {
        "id": "dead",
        "name": "Dead",
        "icon": "systems/recon/images/icons/icons8-d-100.png"
    },
    {
        "id": "unconcious",
        "name": "Unconcious",
        "icon": "systems/recon/images/icons/icons8-u-100.png"
    },
    {
        "id": "lcover",
        "name": "Light Cover",
        "icon": "systems/recon/images/icons/icons8-l-100.png"
    },
    {
        "id": "hcover",
        "name": "Heavy Cover",
        "icon": "systems/recon/images/icons/icons8-h-100.png"
    },
    {
        "id": "prone",
        "name": "Prone",
        "icon": "systems/recon/images/icons/icons8-p-100.png"
    },
    {
        "id": "kneeling",
        "name": "Kneeling",
        "icon": "systems/recon/images/icons/icons8-k-100.png"
    },
    {
        "id": "running",
        "name": "Running",
        "icon": "systems/recon/images/icons/icons8-r-100.png"
    }]
    const a = [
    {
        "id": "blind",
        "name": "EFFECT.StatusBlind",
        "icon": "icons/svg/blind.svg"
    },
    {
        "id": "deaf",
        "name": "EFFECT.StatusDeaf",
        "icon": "icons/svg/deaf.svg"
    },
    {
        "id": "silence",
        "name": "EFFECT.StatusSilenced",
        "icon": "icons/svg/silenced.svg"
    },
    {
        "id": "fear",
        "name": "EFFECT.StatusFear",
        "icon": "icons/svg/terror.svg"
    },
    {
        "id": "burning",
        "name": "EFFECT.StatusBurning",
        "icon": "icons/svg/fire.svg"
    },
    {
        "id": "frozen",
        "name": "EFFECT.StatusFrozen",
        "icon": "icons/svg/frozen.svg"
    },
    {
        "id": "shock",
        "name": "EFFECT.StatusShocked",
        "icon": "icons/svg/lightning.svg"
    },
    {
        "id": "corrode",
        "name": "EFFECT.StatusCorrode",
        "icon": "icons/svg/acid.svg"
    },
    {
        "id": "bleeding",
        "name": "EFFECT.StatusBleeding",
        "icon": "icons/svg/blood.svg"
    },
    {
        "id": "disease",
        "name": "EFFECT.StatusDisease",
        "icon": "icons/svg/biohazard.svg"
    },
    {
        "id": "poison",
        "name": "EFFECT.StatusPoison",
        "icon": "icons/svg/poison.svg"
    },
    {
        "id": "curse",
        "name": "EFFECT.StatusCursed",
        "icon": "icons/svg/sun.svg"
    },
    {
        "id": "regen",
        "name": "EFFECT.StatusRegen",
        "icon": "icons/svg/regen.svg"
    },
    {
        "id": "degen",
        "name": "EFFECT.StatusDegen",
        "icon": "icons/svg/degen.svg"
    },
    {
        "id": "upgrade",
        "name": "EFFECT.StatusUpgrade",
        "icon": "icons/svg/upgrade.svg"
    },
    {
        "id": "downgrade",
        "name": "EFFECT.StatusDowngrade",
        "icon": "icons/svg/downgrade.svg"
    },
    {
        "id": "invisible",
        "name": "EFFECT.StatusInvisible",
        "icon": "icons/svg/invisible.svg"
    },
    {
        "id": "target",
        "name": "EFFECT.StatusTarget",
        "icon": "icons/svg/target.svg"
    },
    {
        "id": "eye",
        "name": "EFFECT.StatusMarked",
        "icon": "icons/svg/eye.svg"
    },
    {
        "id": "bless",
        "name": "EFFECT.StatusBlessed",
        "icon": "icons/svg/angel.svg"
    },
    {
        "id": "fireShield",
        "name": "EFFECT.StatusFireShield",
        "icon": "icons/svg/fire-shield.svg"
    },
    {
        "id": "coldShield",
        "name": "EFFECT.StatusIceShield",
        "icon": "icons/svg/ice-shield.svg"
    },
    {
        "id": "magicShield",
        "name": "EFFECT.StatusMagicShield",
        "icon": "icons/svg/mage-shield.svg"
    },
    {
        "id": "holyShield",
        "name": "EFFECT.StatusHolyShield",
        "icon": "icons/svg/holy-shield.svg"
    }
]
}