import { RECON } from "../../../config.js"; 
export default function (engine) {
    engine.closures.add("calculateProtection", (fact, context) => {
        const items = fact.actor.items
        const data = fact.actor.system;

      
      const xpitems  = fact.items.filter(x => {
            
            //console.log (x)
  
            return  ["armor"].includes(x.type) // === "starshipPowerCore";
            
        }
        );
            
     //   console.log(xpitems)
        data.protection = {locations : foundry.utils.duplicate(RECON.hitlocVal)}
        xpitems.forEach(function(element) {
     //       console.log(element.system,element.system.exp.value)
            //console.log(element.system.protection)
            for (let [gk, gv] of Object.entries(element.system.protection.locations)) {
            

          //  console.log(gk,gv)

            if (!(gv =="0")) {
              //  console.log(!!gv,gv,data.protection.locations[gk],gk)
                data.protection.locations[gk] = data.protection.locations[gk] + "+" + gv 
               // console.log(data.protection.locations[gk])
            }
            }
        

         // if (element.system.exp.value> 0)xpGained += element.system.exp.value
         //   if (element.system.exp.value < 0)xpUsed += element.system.exp.value
      //      console.log(xpGained,xpUsed )
            
          });
         // console.log(data.protection )
        /*  const level = parseInt(data.details.level.value);
        
        data.details.xp.max = getLevelExp(level || 1);
        let prior = getLevelExp(level - 1 || 0),
            req = data.details.xp.max - prior;
        
        data.details.xp.pct = Math.min(Math.round((data.details.xp.value - prior) * 100 / req), 99.5);
*/
//const xpTotal = xpGained + xpUsed
//data.characteristics.exp = xpTotal
//data.characteristics.expadd = xpGained
//data.characteristics.expsub = xpUsed

        return fact;
    }
    )
}