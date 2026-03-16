export default function (engine) {
    engine.closures.add("calculateXP", (fact, context) => {
        const items = fact.actor.items
        const data = fact.actor.system;
      let xpGained = 0
      let xpUsed = 0
      
      const xpitems  = fact.items.filter(x => {
            
            //console.log (x)
  
            return  ["record","award"].includes(x.type) // === "starshipPowerCore";
            
        }
        );
            
     //   console.log(xpitems)
            
        xpitems.forEach(function(element) {
     //       console.log(element.system,element.system.exp.value)
      //      console.log(element.system.exp.actions?.futile)
            
            if (element.system.exp.value> 0)xpGained += element.system.exp.value
            if (element.system.exp.value < 0)xpUsed += element.system.exp.value
      //      console.log(xpGained,xpUsed )
            
          });
      
        /*  const level = parseInt(data.details.level.value);
        
        data.details.xp.max = getLevelExp(level || 1);
        let prior = getLevelExp(level - 1 || 0),
            req = data.details.xp.max - prior;
        
        data.details.xp.pct = Math.min(Math.round((data.details.xp.value - prior) * 100 / req), 99.5);
*/
const xpTotal = xpGained + xpUsed
data.characteristics.exp = xpTotal
data.characteristics.expadd = xpGained
data.characteristics.expsub = xpUsed

        return fact;
    }
    )
}