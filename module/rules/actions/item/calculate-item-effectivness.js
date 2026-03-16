//import { Diced100 } from "../../../dice.js"
//import RollContext from "../../../rolls/rollcontext.js";


// This us used to update an item with data from the owner. Things like strngth based throwing rande

export default function (engine) {
    engine.closures.add("calculateEffectivness", (fact, context) => {
        const item = fact.item;
        const itemData = item.system;
        // const data = itemData.data;
        //console.log("\n\n\n\HEEEEERRRRR\n\n\n", item)
        const actor = fact.owner.actor;
        
        //Filter what we dont want


        const subSkill = ((item.type == "skill") && (!item.system.attributes.broad))
        const baseSkill = ((item.type == "skill") && (item.system.attributes.broad))
        const notSkill = (!(item.type == "skill"))

        if (notSkill || !item.isOwned) return fact;

        if (item.system.attributes.baseAbility) {
            itemData.attributes.base = actor.system.abilities[item.system.attributes.baseAbility].value
        }



        const broadSkill = actor.items.filter((x) => {
            //console.log(x,itemData)
            //console.log(x.name , itemData.attributes.baseSkill)
            if (baseSkill) return (x === item)
            if (subSkill) return (x.name === itemData.attributes.baseSkill) && (x.type == "skill") && x.system.attributes.broad && !itemData.attributes.broad
        });
       // console.log(broadSkill)

        if (broadSkill.length > 0) {
            let stepbonus = 0
            itemData.attributes.base = broadSkill[0].system.attributes.base
            itemData.attributes.addRanks ? stepbonus = itemData.attributes.ranks * 5 : stepbonus = 0

            itemData.attributes.effectivness = itemData.attributes.base + stepbonus + itemData.attributes.bonus

            // console.log(broadSkill,itemData.attributes.effectivness,broadSkill[0].system.attributes.base,itemData.attributes.effectivness,itemData.attributes.base)
        }



        return fact;
    });
}
