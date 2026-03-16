export default function (engine) {
    engine.closures.add("calculateMovementSpeeds", (fact, context) => {
        const actorData = fact.actor.system;
        const inventory = fact.actor.items;

        actorData.abilities.strength.max= actorData.abilities.strength.base;
        actorData.abilities.alertness.max= actorData.abilities.alertness.base;
        actorData.abilities.agility.max= actorData.abilities.agility.base;
        
        actorData.abilities.alertness.value = actorData.abilities.alertness.max
        actorData.abilities.agility.value = actorData.abilities.agility.max

        actorData.attributes.init = Math.floor(actorData.abilities.alertness.value / 2 + actorData.abilities.agility.value / 2)

        // calculate weight
        let weight = 0
     //   console.log("\ninventory\ncalculateMovementSpeeds\n" ,inventory)
        for (const [key, item] of Object.entries(inventory.toObject())) {
         //    console.log("\ninventory\n" ,key,item)
          //   console.log(typeof( item.system.weight) , item.system.weight )
            if((typeof( item.system.weight) == "number") && item.system.carried ) {
          //      console.log(typeof( item.system.weight) , item.system.weight )


            weight += item.system.weight * item.system.quantity;
            
        }
        }

        actorData.attributes.gearweight = weight

        actorData.speed = { base: actorData.abilities.strength.value, walk: 0 }
        actorData.speed.run = actorData.speed.base
        actorData.speed.walk = Math.floor(actorData.speed.base / 2)

        // console.log(actorData.wounds)

        let a = actorData.wounds.filter(function (item) {
            return item ? true : false

        });



        let sum = 0
        for (const injury of a) {
            sum += injury.damage
        }
        actorData.abilities.strength.value = actorData.abilities.strength.max - sum
        actorData.speed.base = actorData.abilities.strength.value


        if (weight < (actorData.abilities.strength.value / 2)) {
            actorData.speed.run = actorData.speed.base
            actorData.speed.walk = Math.floor(actorData.speed.base / 2)
            actorData.speed.sneak = Math.floor(actorData.speed.base / 4)
            actorData.speed.crawl = Math.floor(actorData.speed.base / 10)
            actorData.speed.climb = Math.floor(actorData.speed.base / 10)
        }
        else if (weight < (actorData.abilities.strength.value)) {
            actorData.speed.run = Math.floor(actorData.speed.base / 2)
            actorData.speed.walk = Math.floor(actorData.speed.base / 4)
            actorData.speed.sneak = Math.floor(actorData.speed.base / 4)
            actorData.speed.crawl = Math.floor(actorData.speed.base / 10)
            actorData.speed.climb = Math.floor(actorData.speed.base / 20)
        }
        else if (weight < (actorData.abilities.strength.value * 2 )) {
            actorData.speed.run = Math.floor(actorData.speed.base / 4)
            actorData.speed.walk = Math.floor(actorData.speed.base / 10)
            actorData.speed.sneak = Math.floor(actorData.speed.base / 10)
            actorData.speed.crawl = Math.floor(actorData.speed.base / 10)
            actorData.speed.climb = Math.floor(actorData.speed.base / 29)
        }
        else{
            actorData.speed.run = 0
            actorData.speed.walk = 0
            actorData.speed.sneak = 0
            actorData.speed.crawl = 0
            actorData.speed.climb = 0
        }

        


      //  console.log("\n\n\n **********engine.closures**********\n\n\n\n", a, sum, weight)



        return fact;
    }
    )
}