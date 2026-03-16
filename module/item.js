//import {EntitySheetHelper} from "./xhelper.js";
import { ROF, attackMod } from "./utils/recon-tables.js";
import { AbilityTemplate } from "./utils/ability-template.js";
import { grenadeMessage, explosionMessage, rifleMessage } from "./utils/recon-chat.js";
import { RECON } from "./config.js"
/**
 * Extend the base Item document to support attributes and groups with a custom template creation dialog.
 * @extends {Item}
 */
export class ReconItem extends Item {

  /** @inheritdoc */
  prepareDerivedData() {
    super.prepareDerivedData();
    //this.system.groups = this.system.groups || {};
    //this.system.attributes = this.system.attributes || {};
    // EntitySheetHelper.clampResourceValues(this.system.attributes);
    // console.log(this)

    const itemData = this.system

    if (["icons/svg/item-bag.svg", ""].includes(this.img)) {
      this.img = "systems/recon/images/items/" + this.type + "_default.webp"
    }
    if (["record", "award"].includes(this.type)) {
      //        console.log("itemData", RECON.exp)
      //    console.log("itemData", itemData)
      let totalXP = 0
      //   if (!itemData.exp) {console.log(item,itemData)}

      if (itemData.exp.actions) {
        for (let [gk, gv] of Object.entries(itemData.exp.actions)) {
          totalXP += (gv * RECON.exp.values[gk])
        }
      }

      if (itemData.xp) {
        delete itemData.xp;
      }
      //   console.log(this,itemData.exp.value , itemData.exp.bonus , totalXP )
      itemData.exp.value = itemData.exp.bonus + totalXP
    }
    if (["skill"].includes(this.type)) {
      if (["weapon", "melee", "heavy"].includes(itemData.attributes.subtype) && (!itemData.attributes.broad)) {
        if (itemData.attributes.reconDamage == "") itemData.attributes.reconDamage = itemData.attributes.damage
        if (game.settings.get("recon", "drolls") == "recon") {
          if (itemData.attributes.reconDamage == "") {
            itemData.attributes.reconDamage = itemData.attributes.damage
            //console.log(itemData.attributes.damage, itemData.attributes.reconDamage)
          }
          //   itemData.attributes.damage = itemData.attributes.reconDamage
        }
      }
    }
  }

  get isThrown() {
    console.log(this)
    if (this.type === "skill") return false
    return this.system.skill.toLowerCase().includes("throw")
  }
  get hasAttack() {


    if (this.type === "skill") return true
  //  return this.system.skill.toLowerCase().includes("attack")
  }


  get damage() {
    const itemData = this.system
   // console.log(this)
    if (["weapon","heavy","melee"].includes(itemData.attributes.subtype) && (itemData.attributes.broad)) return "";
    if ((!["weapon", "melee", "heavy"].includes(itemData.attributes.subtype))) return "";
    //  if (itemData.attributes.reconDamage == "") itemData.attributes.reconDamage = itemData.attributes.damage
    if (game.settings.get("recon", "drolls") == "recon") return itemData.attributes.reconDamage
    if (game.settings.get("recon", "drolls") == "badass") return this.badassDamage()
  }

  badassDamage(range = 0,blastmer = 0) {
    const itemData = this.system
    // Item explosives
    if ((!(this.type == "skill")) && this.system.use.explosive) {
      if (this.system.use.damage[0]) {
        // Based on Recon Page  59 Max av damage = (BR ^ 0.4) * 25
        
       const  degradeFC = 0.4
       const  degradeFD = 25
        const maxDamage = (blastmer ** degradeFC) * degradeFD  //this.system.use.damage[0]
       // const mer = this.system.use.damage.length * 3
        const degradeFA = 1
        const degradeFB = 0.5
        const rangeMod = 1 //RECON.ballistics.rangeMod[explosive] || 1
        const aveDamage = Math.max(Math.ceil(maxDamage * (1 - ((range / rangeMod / blastmer / degradeFA) ** degradeFB))), 0)
        const ndF = 0.3
        const dmF = 0.5
        const diaF = 0.8
    //    console.log(aveDamage,blastmer,maxDamage)
        const nDice = Math.ceil(Math.pow(aveDamage, ndF))
        const typeDice = aveDamage > 0 ? Math.ceil(aveDamage / nDice / dmF) : 0
     //   console.log("Dice ", nDice, typeDice, aveDamage, range,blastRadius)
        return nDice + "d" + typeDice
      }
      else ui.notifications.error("No 0 damage")
    }


   // console.log(this,this.type,this.system.attributes.subtype)
    const ndF = 0.4
    const ballistics = this.system.attributes.ballistics

    if ((this.type == "skill") && (this.system.attributes.subtype == "melee")) {
      const str = this.isOnActor? Math.max(this.actor.system.abilities.strength.value,0) : 65
   //   console.log(range , str )
      const melee = itemData.attributes.meleeWeaponType == "melee"
      const thrown = itemData.attributes.meleeWeaponType == "thrown"
      const ranged = itemData.attributes.meleeWeaponType == "ranged"
     // const human = melee || thrown
 
      //https://www.omnicalculator.com/physics/arrow-speed#understanding-bow-speed-ibo-specification
      let meleeDamageTypesFactor = 1
      if (itemData.attributes.meleeDamageType){
        meleeDamageTypesFactor = RECON.meleeDamageTypesData[itemData.attributes.meleeDamageType].damagemod || 1
        //meleeDamageRangeFactor = RECON.meleeDamageTypesData[itemData.attributes.meleeDamageType].rangemod || 1
      }
/**
 * Melee Damage Calculation
 */
      if(melee) {
      //weight is in lbs
      //velocity is in fps
      const velFB = 1.5
      const weiFB = 3
      const dmFA = 0.05
      const dmF = 0.5
      const mVelocity = Math.pow(str, velFB) 
      const mWeight = dmFA * Math.log10(ballistics.weight+1*weiFB) //const mWeight = dmFA * Math.pow(ballistics.weight, weiFB)
      const aveDamage = Math.max(Math.ceil(dmF * mVelocity * mWeight * meleeDamageTypesFactor), 0)
    //  console.log("aveDamage",aveDamage, range , str  )
      const nDice = Math.ceil(Math.pow(aveDamage, ndF))
      const typeDice = aveDamage > 0 ? Math.ceil(aveDamage / nDice / dmF) : 0
    //  console.log("aveDamage",aveDamage,"\nmVelocity",mVelocity,"\nmWeight",mWeight,"\nnDice",nDice,"\ntypeDice",typeDice)
      return nDice + "d" + typeDice
    }
/**
 * Thrown Damage Calculation
 */
    if(thrown) {
          //weight is in lbs
      //velocity is in fps
      const velFB = 1.5
      const weiFB = 3
      const dmFA = 0.05
      const dmF = 0.5
      const degradeFA = 1.5
      const degradeFB = 1.5
      const rangeMod = RECON.ballistics.rangeMod[itemData.attributes.meleeWeaponType] || 1


      const mVelocity = Math.pow(str, velFB) 
      const mWeight = dmFA * Math.log10(ballistics.weight+1*weiFB) //const mWeight = dmFA * Math.pow(ballistics.weight, weiFB)
     
      const maxDamage = Math.max(Math.ceil(dmF * mVelocity * mWeight * meleeDamageTypesFactor), 0)
   //   console.log("maxDamage",maxDamage, range , rangeMod , str , degradeFA,degradeFB )
      const aveDamage = Math.max(Math.ceil(maxDamage * (1 - ((range / rangeMod / str / degradeFA ) ** degradeFB))), 0)
      const nDice = Math.ceil(Math.pow(aveDamage, ndF))
      const typeDice = aveDamage > 0 ? Math.ceil(aveDamage / nDice / dmF) : 0
    //  console.log("aveDamage",aveDamage,"\nmVelocity",mVelocity,"\nmWeight",mWeight,"\nnDice",nDice,"\ntypeDice",typeDice)
      return nDice + "d" + typeDice
    
    
    }
/**
 * Ranged Damage Calculation
 */

    // this is for bows same as firearms without dia factors (=1)
    if(ranged) {
      const dmF = 1
      const velFB = 0.9
      const weiFB = 0.5
      const BConversion = 0.00549948137905897
      const shapMod = meleeDamageTypesFactor
      const degradeFA = 1.5
      const degradeFB = 1.5
      const rangeMod = RECON.ballistics.rangeMod[itemData.attributes.meleeWeaponType] || 1
      // const aveDamage = Math.max(Math.round(ballistics.velocity * ballistics.velocity * ballistics.weight / eConversion * shapMod* diaMod), 1)
    //  console.log(range , str,rangeMod )
      const mVelocity = Math.pow(ballistics.velocity, velFB)
            // Weight is converted to grains
      const mWeight = Math.pow(ballistics.weight * 7000, weiFB)
      const maxDamage = Math.max(Math.round(dmF * mVelocity * mWeight * BConversion * shapMod), 1)
      const aveDamage = Math.max(Math.ceil(maxDamage * (1 - ((range / rangeMod / ballistics.mer / degradeFA) ** degradeFB))), 0)
   //   console.log(this.name, aveDamage, mVelocity, mWeight, BConversion, shapMod)
      const nDice = Math.ceil(Math.pow(aveDamage, ndF))
      const typeDice = aveDamage > 0 ? Math.ceil(aveDamage / nDice / dmF) : 0

    //  console.log("aveDamage",aveDamage,"\nmVelocity",mVelocity,"\nmWeight",mWeight,"\nnDice",nDice,"\ntypeDice",typeDice,"\nballistics.mer",ballistics.mer)
      return nDice + "d" + typeDice
    }
/**
 * Default Damage Calculation (Firearms)
 */

    }

   
    const dmF = 0.5
    const diaF = 0.8
    const CalF = 1
    const diaFB = 1
    const velFB = 0.9
    const weiFB = 0.5
    const BConversion = 0.00549948137905897
    const eConversion = 45043668.6
    const shapMod = RECON.ballistics.damageMod[ballistics.type] || 1
    const diaMod = Math.pow(ballistics.dia / .308, diaF) || 1
    const degradeFA = 1.5
    const degradeFB = 1.5
    const rangeMod = RECON.ballistics.rangeMod[ballistics.type] || 1
  //  console.log(range , ballistics.mer ,rangeMod )
    // const aveDamage = Math.max(Math.round(ballistics.velocity * ballistics.velocity * ballistics.weight / eConversion * shapMod* diaMod), 1)
    if (ballistics.dia == null) ballistics.dia = .308;
    const mVelocity = Math.pow(ballistics.velocity, velFB)
    const mDiameter = Math.pow(ballistics.dia, diaFB)
    const mWeight = Math.pow(ballistics.weight, weiFB)
    const maxDamage = Math.max(Math.round(mVelocity * mDiameter * mWeight * BConversion * shapMod), 1)
    const aveDamage = Math.max(Math.ceil(maxDamage * (1 - ((range / rangeMod / ballistics.mer / degradeFA) ** degradeFB))), 0)
 //   console.log(this.name, aveDamage, mVelocity, mDiameter, mWeight, BConversion, shapMod)
    const nDice = Math.ceil(Math.pow(aveDamage, ndF))
    const typeDice = aveDamage > 0 ? Math.ceil(aveDamage / nDice / dmF) : 0
    //console.log("Dice ", nDice, typeDice, aveDamage, range, ballistics.mer)
    return nDice + "d" + typeDice
  }
  /**
   * Is this Item used as a template for other Items?
   * @type {boolean}
   */

  async use(token) {
    /* -------------------------------------------- */
    const item = this
    const itemData = this.system
    const use = itemData.use
    const damage = use.damage;
    const shape = use.shape || "circle"
    const actorArray = this.actor.getActiveTokens(true, true);
    let actorToken = token ? token : actorArray[0] || null
    if (!actorToken) actorToken = game.canvas.activeLayer.controlled[0].document;
    if (!actorToken) NoTokenWarn()
    //const tokens = game.canvas.activeLayer.controlled.filter(t => t.inCombat );
    let actor = actorToken ? actorToken.actor : item.actor
    const maxRange = item.isThrown ? actor.system.abilities.strength.value : 1000
    console.log(actor, actor.name)

    const radius = use.blastRadius > 0 ? use.blastRadius :  use.damage.length * 3 

    const templateOptions = {
      //type: getProperty(this.data, "data.measureTemplate.type"),
      type: shape,
      distance: radius,
      // angle: item.system.blastWidth,
      // width: item.system.blastWidth
      //texture: PIXI.Texture.from('systems/Alternityd100/icons/conditions/asleep.png')
    };
    // Create template
    let AoETemplate = AbilityTemplate.fromData(templateOptions);
    // console.log(templateOptions)

    if (AoETemplate) {
      const sheetRendered = this.parent?.sheet?._element != null;
      if (sheetRendered) this.parent.sheet.minimize();
      AoETemplate = await AoETemplate.drawPreview();
      //console.log(event )
      if (!AoETemplate) {
        if (sheetRendered) this.parent.sheet.maximize();
        return;
      }
    }
    this.parent.sheet.maximize()
    //console.log(AoETemplate) object.center
    const AoEdistance = Math.ceil((canvas.grid.measureDistance({ x: actorToken.object.center.x, y: actorToken.object.center.y }, { x: AoETemplate[0].x, y: AoETemplate[0].y })));
    //  console.log(AoEdistance, maxRange)

    let xloc = AoETemplate[0].x
    let yloc = AoETemplate[0].y

    if (maxRange < AoEdistance) {

      xloc = (AoETemplate[0].x - actorToken.object.center.x) * maxRange / AoEdistance + actorToken.object.center.x
      yloc = (AoETemplate[0].y - actorToken.object.center.y) * maxRange / AoEdistance + actorToken.object.center.y
    }

    const skill = actor.items.find(skillitem => skillitem.name === itemData.skill);




    await AoETemplate[0].update({ x: xloc, y: yloc })
    const range = Math.ceil((canvas.grid.measureDistance({ x: actorToken.object.center.x, y: actorToken.object.center.y }, { x: AoETemplate[0].x, y: AoETemplate[0].y })));

    const templateData = { range: range, template: AoETemplate[0] }

    await grenadeMessage(token, this, templateData)

    //const attroll = await Roll.create("1d100").evaluate({ async: true });




  }
  /**
   * 
   * @param {template} template 
   * @param {Text} accuracy 
   */

  async explode(template, accuracy, token) {
    const badass = game.settings.get("recon", "drolls") == "badass"
    const blast = !(accuracy === "damage")
    let targetData = []
    console.log(template, accuracy, token)
    let templateloc = { x: template.x, y: template.y }
    if (accuracy == "miss") templateloc = await this.calculateMiss(template)   //console.log(template, accuracy, token)  
    if (blast) targetData = badass ? await this.badassBlastDamage(template, templateloc) : await this.blastDamage(template)
    if (!blast) targetData = await this.bulletDamage(template, token) //console.log(targetData)
    targetData.forEach(function (target, index, array) {
      target.damage = {
        full: target.damageroll.total,
        half: Math.floor(target.damageroll.total / 2),
        third: Math.floor(target.damageroll.total / 3)
      }
    });

    explosionMessage(targetData, this, token)
    await this.update({ "system.quantity": this.system.quantity - 1 })
 //   console.log(this.system.quantity)
    return
  }
  /**
   * 
   * @param {damage} damage 
 
   */
  slowroll(damage) {
    return new Roll(damage).evaluate()
  }

  async bulletDamage(targetlist, template) {
    let lastroll = -1
    let damage = "ceil(" + this.damage
    damage += " * 1)"  //  console.log(index, damage, "xx")
    let roll = {}
    const targetarray = targetlist.split(",")
    const tokens = []
    for (const target of targetarray) {
      tokens.push(game.scenes.current.tokens.get(target))
    }
    const fulltargetData = []
    for (let token of tokens) {
      const msg = "BaseGrid#measureDistances is deprecated. Use BaseGrid#measurePath instead.";
      const origin = { x: template.object.center.x, y: template.object.center.y, elevation: template.elevation }
      const dest = { x: token.object.center.x, y: token.object.center.y, elevation: token.elevation }
      const path = [origin, dest]
      const blastdistB = canvas.grid.measurePath(path)
      const range = Math.ceil(Math.hypot(origin.elevation - dest.elevation, blastdistB.distance))
      console.log("damage1 ", damage, range,blastdistB)
      if (game.settings.get("recon", "drolls") == "badass") damage = this.badassDamage(range) //console.log("damage2 ", damage, range)
      const rolledDamage = await new Roll(damage).evaluate() //console.log("Path ", range, token, template, path, blastdistB)
      // if (this.withinReach(template, token)) {
      //  console.log(token.name,template,token.object.center)
      //const xblastdist = canvas.grid.measurePath([{ x: template.object.center.x, y: template.object.center.y }, { x: token.object.center.x, y: token.object.center.y }])
      //const blastdist = Math.ceil(range)
      //console.log(token.name, range, rolledDamage, Math.floor(range / 3))
      let temptargetData = {
        name: token.name,
        distance: range,
        item: this,
        damageroll: rolledDamage,
        token: token,
        units: "ft",
        _id: token.id,
        targetid: token.id
      }
      fulltargetData.push(temptargetData)
    }
    //  console.log(fulltargetData)
    const targetData = fulltargetData.filter(function (target) {
      let ray = new foundry.canvas.geometry.Ray({ x: target.token.object.center.x, y: target.token.object.center.y }, { x: template.x, y: template.y })
      //console.log(ray)

      /***
       * Maybe add a Grenade launcher light sight move penetration factor
       * mode : any collisions returns true / false
       * All returns an array of collisions
       * // Visualize result is included in  _testCollision(ray, mode) foundary 48792
       */
      const obsMode = "move"
      let temp = CONFIG.Canvas.polygonBackends[obsMode].testCollision(ray.A, ray.B, { mode: "any", type: obsMode }) //console.log(temp, ray, target)
      return !temp
    });
    //console.log (targetData)
    targetData.sort(function (a, b) { return a.distance - b.distance });
    //  console.log(targetData)
    return targetData
  }
  /**
   * 
   * 
   * 
   */
  async badassBlastDamage(template) {
    const blastArea = template.object.shape
    const targetData = []
    const templateloc = {x:template.x,y:template.y}
    for (let token of game.scenes.current.tokens) {
      const center = token.object.center
      //const templateloc = { x: template.x, y: template.y }
      if (!(template.object.shape.contains(center.x - templateloc.x, center.y - templateloc.y))) continue;
      // console.log("In Zone - ",templateloc.x , center.x , center.x - templateloc.x)
      // console.log("In Zone - ",templateloc.y , center.y , center.y - templateloc.y)
      // console.log("In Zone - ",template.object.shape.contains(center.x - templateloc.x , center.y - templateloc.y))
      // console.log("In Zone - ",canvas.grid.measurePath([{ x: templateloc.x, y: templateloc.y }, { x: center.x, y: center.y }]))
      const blastdist = canvas.grid.measurePath([{ x: templateloc.x, y: templateloc.y }, { x: center.x, y: center.y }])
      //  console.log(blastdist.distance)
      const damage = this.badassDamage(blastdist.distance,template.distance)
      const rolledDamage = await new Roll(damage).evaluate()
      let temptargetData = {
        name: token.name,
        distance: Math.ceil(blastdist.distance),
        item: this,
        damageroll: rolledDamage,
        token: token,
        units: "ft",
        _id: token.id,
        targetid: token.id
      }
      targetData.push(temptargetData)
    }
    targetData.sort(function (a, b) { return a.distance - b.distance });
    return targetData
  }
  /* -------------------------------------------- */
  async blastDamage(template) {
    console.log(template.object.shape.contains(100, 100), template.object)

    let lastroll = -1
    const rolledDamage = []
    // this.system.use.damage.forEach(function (damage, index, array) 
    for (var index = 0; index < this.system.use.damage.length; index++) {
      let damage = this.system.use.damage[index]
      console.log(index, damage, "xx")
      let roll = {}
      if (damage.includes("d")) {
        lastroll = index
        //roll = this.slowroll(damage) 
        // roll = 
        rolledDamage.push(await new Roll(damage).evaluate())
      }
      else {
        let rolltext = "floor(".concat(rolledDamage[lastroll].result, damage, ")")
        //  roll = this.slowroll(rolltext)
        rolledDamage.push(await new Roll(rolltext).evaluate())
      }
    }
    //);

    //  console.log(rolledDamage, "xx")
    let fulltargetData = []
    for (let token of game.scenes.current.tokens) {


      if (this.withinReach(template, token)) {
        //  console.log(token.name,template,token.object.center)
        const blastdist = Math.ceil(canvas.grid.measurePath([{ x: template.x, y: template.y }, { x: token.object.center.x, y: token.object.center.y }]))

        console.log(blastdist, rolledDamage, Math.floor(blastdist / 3))
        let damage = null
        if (game.settings.get("recon", "drolls") == "badass") {
          damage = this.badassDamage(blastdist)
        }
        else {
          // Problem here, rolled damage is all rolled for range, whereas badass just returns the formula

          damage = rolledDamage[Math.max(Math.floor((blastdist - 1) / 3), 0)]

        }
        console.log(damage)

        let temptargetData = {
          name: token.name,

          distance: blastdist,
          item: this,
          damageroll: damage,
          token: token,
          units: "ft",
          _id: token.id,
          targetid: token.id
        }
        fulltargetData.push(temptargetData)
      }


    }
    //  console.log(fulltargetData)

    const targetData = fulltargetData.filter(function (target) {

      let ray = new foundry.canvas.geometry.Ray({ x: target.token.object.center.x, y: target.token.object.center.y }, { x: template.x, y: template.y })
      //console.log(ray)

      /***
       * Maybe add a Grenade launcher light sight move penetration factor
       * mode : any collisions returns true / false
       * All returns an array of collisions
       * // Visualize result is included in  _testCollision(ray, mode) foundary 48792
       */
      const obsMode = "move"
      let temp = CONFIG.Canvas.polygonBackends[obsMode].testCollision(ray.A, ray.B, { mode: "any", type: obsMode })
      //let temp = canvas.walls.checkCollision(ray,{mode:"any",type:"move"}); Deprecated since Version 11

      //console.log(temp, ray, target)
      return !temp
    });

    //console.log (targetData)


    targetData.sort(function (a, b) { return a.distance - b.distance });

    //  console.log(targetData)
    return targetData
  }

  withinReach(AoETemplate, token) {

    const radius = this.system.use.damage.length * 3
    const range = Math.ceil(canvas.grid.measureDistance({ x: AoETemplate.x, y: AoETemplate.y }, { x: token.object.center.x, y: token.object.center.y })) <= radius
    // console.log(range,AoETemplate.t,radius)
    if (AoETemplate.t == "circle") {
      return range
    }
    if (AoETemplate[0].t == "cone") {

      let ray = new Ray({ x: AoETemplate[0].x, y: AoETemplate[0].y }, { x: token.object.center.x, y: token.object.center.y })
      // let length = canvas.grid.measureDistances(ray)

      let tokenangle = (raytodeg(ray) + 270) % 360;
      let effectangle = AoETemplate[0].direction  // (AoETemplate[0].direction > 270)? AoETemplate[0].direction : AoETemplate[0].direction +360
      const coneangle = AoETemplate[0].angle / 2
      const inAoE = (Math.abs(effectangle - tokenangle) < coneangle) || (Math.abs(effectangle - tokenangle + 360) < coneangle) || (Math.abs(effectangle - tokenangle - 360) < coneangle)



      console.log("ray", token.name, "\n", ray, raytodeg(ray), tokenangle, " / ", AoETemplate[0].direction, effectangle, " / ", range, inAoE)
      const bearing = true
      return range && inAoE
    }

    if (AoETemplate[0].t == "ray") {
      let ray = new Ray({ x: AoETemplate[0].x, y: AoETemplate[0].y }, { x: token.object.center.x, y: token.object.center.y })
      // let length = canvas.grid.measureDistances(ray)
      let tokenangle = raytodeg(ray) + 270;
      let effectangle = (AoETemplate[0].direction > 270) ? AoETemplate[0].direction : AoETemplate[0].direction + 360
      if ((effectangle - tokenangle) > 180) tokenangle += 360;
      const coneangle = AoETemplate[0].angle / 2


      // const inAoE = Math.abs(effectangle - tokenangle) < coneangle 

      const offset = Math.abs(Math.tan(degtorad(Math.abs(effectangle - tokenangle))) * Math.ceil(canvas.grid.measureDistance({ x: AoETemplate[0].x, y: AoETemplate[0].y }, { x: token.object.center.x, y: token.object.center.y })))
      const inAoE = (offset < (width / 2)) && (Math.abs(effectangle - tokenangle) < 90)

      const bearing = true
      console.log("ray", token.name, "\n", ray, raytodeg(ray), tokenangle, " / ", AoETemplate[0].direction, effectangle, " / ", offset, range, inAoE)
      return range && inAoE

    }

    return range && true
  }

  /**
   * 
   * @param {*} template 
   * @param {*} initial 
   */
  async calculateMiss(template, initial = false) {

    console.log(this)
    const actorArray = this.actor.getActiveTokens(true, true);

    let actorToken = actorArray[0]

    let radius = "1d17"
    if (initial) radius = "1d85"
    const missroll = await Roll.create("1d62");
    const missrange = await Roll.create(radius);
    await missroll.evaluate()
    await missrange.evaluate()

    const mrroll = missroll.toJSON()
    const missangle = missroll.total * 36 / 2 / Math.PI
    let xlocA = template.x
    let ylocA = template.y

    let delta = missrange.total * game.scenes.current.grid.size / game.scenes.current.grid.distance
    let xdelta = parseInt(delta * Math.sin(missroll.total / 10))
    let ydelta = parseInt(delta * Math.cos(missroll.total / 10))

    let xloc = xlocA + xdelta
    let yloc = ylocA + ydelta
    console.log("Loc", xloc, yloc, xlocA, ylocA, delta, xdelta, ydelta, missroll.total / 10, template, initial, missrange.total, canvas.grid.size)

    let ray = new Ray({ x: actorToken.object.center.x, y: actorToken.object.center.y }, { x: xloc, y: yloc })

    //CONST.WALL_RESTRICTION_TYPES.includes(config.type)
    //let coll = await canvas.walls.checkCollision(ray,{mode:"closest",type:"move"}) Deprecated since Version 11
    const obsMode = "move"
    let coll
    const collisions = await CONFIG.Canvas.polygonBackends[obsMode].testCollision(ray.A, ray.B, { mode: "all", type: obsMode })
    if (!!collisions.length) coll = collisions[0]
    //console.log(collisions)

    //console.log("\nLoc",actorToken.object.center.x,actorToken.object.center.y,xloc,yloc,ray,coll)
    if (!!coll) {
      let wallDelta = 0.1 * canvas.grid.size
      let range = Math.sqrt(Math.pow((coll.x - actorToken.object.center.x), 2) + Math.pow((coll.y - actorToken.object.center.y), 2))
      range -= wallDelta
      xloc = parseInt(range * Math.cos(ray.angle) + actorToken.object.center.x)
      yloc = parseInt(range * Math.sin(ray.angle) + actorToken.object.center.y)


      ui.notifications.info("Hit the Wall");
      //console.log("\nLoc",xloc,yloc,range,ray,coll)
    }
    //console.log("\nLoc",xloc,yloc)

    await template.update({ x: xloc, y: yloc })
    /*
    Skill Check Reselt    Short     Medium    Long
    Critical Failure      4 m       8 m       12 m
    Failure               2 m       4 m       6 m
    Ordinary              hit       2 m       4 m
    Good                  on target on target 2 m
    Amazing always on target
    /** For thrown objects or indirect fire weapon
    */
    //console.log("\nAttack Roll\n" ,attroll, "\n")


    //Make the Attack  flavor Text
    // Convert the roll to a chat message
    // ---------THESE ARE THE VARIABLES READ BY THE CHAT DATA
    // Cycle thru tokens, see if we hit

    return ({ x: xloc, y: yloc })

  }


  /* -------------------------------------------- */
  /*
    /** @override 
    static async createDialog(data={}, options={}) {
      return EntitySheetHelper.createDialog.call(this, data, options);
    }
  */
  /* -------------------------------------------- */

  /**
   * Is this Item used as a template for other Items?
   * @type {boolean}
   */
  /*  get isTemplate() {
      return !!this.getFlag("recon", "isTemplate");
    }
  */
  /**
   * Is this Item on an actor?
   * @type {boolean}
   */

  async rollAttack(token) {
    const item = this
    const itemData = this.system
    const use = itemData.use
    // const damage = use.damage;
    //const shape = use.shape || "circle"
    const actorArray = this.actor.getActiveTokens(true, true);
    let actorToken = token ? token : actorArray[0] || null
    if (!actorToken) actorToken = game.canvas.activeLayer.controlled[0].document;
    if (!actorToken) NoTokenWarn()
    //const tokens = game.canvas.activeLayer.controlled.filter(t => t.inCombat );
    let actor = actorToken ? actorToken.actor : item.actor
    const maxRange = item.isThrown ? actor.system.abilities.strength.value : 1000
    console.log(actor, actor.name)


    if (["general", "mos"].includes(itemData.attributes.subtype)) return this.rollSkill(actorToken)
    /*
    let a = new ChatMessage()
    console.log(a)
    let b = await a.getHTML()*/

    let rof = ROF(item)
    const attackrolls = []
    const attacks = []
    var multiattack
    rof > 1 ? multiattack = true : multiattack = false
    for (let b = 0; b < rof; b++) {
      const c = await Roll.create("1d100").evaluate();
      attacks.push(c)
      attackrolls.push(c.total)
    }

    console.log(attackrolls)

    const targets = []
    const targetsb = Array.from(game.user.targets).map(t => t.id)
    for (let a of targetsb) {
      console.log(a, targetsb)
      const targettoken = findTokenById(a);
      console.log(a, token, targettoken)
      console.log(targettoken.document.elevation, token.elevation)
      //token.object.update({"texture._rotate" : -40})

      const dest = { x: targettoken.center.x, y: targettoken.center.y, elevation: targettoken.document.elevation }
      const origin = { x: token.object.center.x, y: token.object.center.y, elevation: token.elevation }
      const path = [origin, dest]
      const blastdistB = canvas.grid.measurePath(path)
      const range = Math.hypot(origin.elevation - dest.elevation, blastdistB.distance)


      const xblastdist = Math.ceil(canvas.grid.measureDistance({ x: token.object.center.x, y: token.object.center.y }, { x: targettoken.center.x, y: targettoken.center.y }))
      const blastdist = Math.ceil(range)
      targets.push({ token: targettoken, range: blastdist })

    }


    //  const blastdist = Math.ceil(canvas.grid.measureDistance({ x: template.x, y: template.y }, { x: token.object.center.x, y: token.object.center.y }))

    const targetData = { attacks: attacks, targets: targets }
    const flags = { multiattack: multiattack, attackrolls: attackrolls, itemId: item.id, }
    await rifleMessage(token, this, targetData, flags)

    /*
        
    
    
    */

  }

  async rollSkill(token) {
    const item = this
    const itemData = this.system
    const flags = { itemId: item.id, }
    let r = new Roll('1d100', token.actor.getRollData());
    return r.toMessage({
      itemId: item.id,
      flags: flags,
      user: game.user.id,
      speaker: ChatMessage.getSpeaker({ actor: token.actor }),
      flavor: `<h2>${item.name}</h2><h3>${"Skill Effectivness "} ${item.system.attributes.effectivness} </h3>`
    });

  }
  get isOnActor() {
    return !!this.actor;
  }

  get isRolled() {
    return (this.system.attributes.base > 0);
  }

  async processData() {

    //    console.log("Process Data")
    return game.recon.engine.process("process-items", {

      item: this,
      itemData: this.system,
      owner: {
        actor: this.actor,
        actorData: this.actor?.system,
        token: this.actor?.token,
        scene: this.actor?.token?.parent
      }
    });
  }

}

async function NoTokenWarn() {

  let message = "No Token on scene"
  combat ? message = "No Token on scene" : message = "No Token in combat";
  ui.notifications.warn(message);
  console.warn(message);
}
/**
 * 
 * @param {*} actor 
 */

/**
* Returns the first token object from the canvas based on the ID value
* @param {String} tokenId - The ID of the token to look for
*/
export function findTokenById(tokenId) {
  // console.log("Hit",tokenId );
  return getCanvas().tokens?.placeables.find((t) => t.id == tokenId);
}
export function findTokenByActorId(ActorId) {
  // console.log("Hit",tokenId );
  return getCanvas().tokens?.placeables.find((t) => t.actor.id == ActorId);
}
export function getCanvas() {
  if (!(canvas instanceof foundry.canvas.Canvas) || !canvas.ready) {
    throw new Error('Canvas Is Not Initialized');
  }
  return canvas;
}