import calculateMovementSpeeds          from './rules/actions/actor/calculate-movement-speeds.js';
import calculateXP          from './rules/actions/actor/calculate-xp.js';
import calculateProtection          from './rules/actions/actor/calculate-protection.js';
import isActorType                      from './rules/conditions/is-actor-type.js';
import isItemType from './rules/conditions/is-item-type.js';
import calculateItemData from './rules/actions/item/calculate-item-data.js';
import calculateEffectivness from './rules/actions/item/calculate-item-effectivness.js';
export default function (engine) {

    calculateMovementSpeeds(engine);
    calculateXP(engine);
    calculateProtection(engine);
    isActorType(engine);
    calculateItemData(engine);
    calculateEffectivness(engine);
    isItemType(engine);
    
    engine.add({
        name: "process-actors",
        description: "Take all of the actor data and process it by actor type.",
        rules: [
            {
                when: { closure: "isActorType", type: "character" },
                then: [
                    { closure: "calculateMovementSpeeds", stackModifiers: "stackModifiers" },
                    { closure: "calculateXP", stackModifiers: "stackModifiers" },
                    { closure: "calculateProtection" },
                ]
            }
        ]


}
    )
    engine.add({
        name: "process-items",
        description: "Take all of the item data and process it.",
        rules: [
            "calculateItemData",
            {
                when: { closure: "isItemType", type: "skill" },
                then: ["calculateEffectivness"]
            }
        ]
    });

    Hooks.callAll('recon.registerRules', engine);

    console.log("Alternityd100 | [SETUP] Done registering rules");


}