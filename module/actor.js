//import { EntitySheetHelper } from "./xhelper.js";
import { Mix } from "./utils/custom-mixer.js";
import { ActorInventoryMixin } from "./actor/mixins/actor-inventory.js";
import { ActorModifiersMixin } from "./actor/mixins/actor-modifiers.js";
import { RECON } from "./config.js";
/**
 * Extend the base Actor document to support attributes and groups with a custom template creation dialog.
 * @extends {Actor}
 */
export class ReconActor extends Mix(Actor).with(ActorInventoryMixin, ActorModifiersMixin) {

  /** @override */
  prepareData() {
    // Prepare data for the actor. Calling the super version of this executes
    // the following, in order: data reset (to clear active effects),
    // prepareBaseData(), prepareEmbeddedDocuments() (including active effects),
    // prepareDerivedData().
    super.prepareData();

    delete this.system.minorCharacteristics.status
    /*
    this._ensureHasModifiers(this.system);
    const modifiers = this.getAllModifiers();
    */
    //console.log("\nmodifiers\n" , modifiers)
    const items = this.items;
    const numwounds = 3
    //  console.log(this.system.wounds[0])
    /*
     this.system.wounds = []
     for (let i = 0; i < numwounds; i++) {
   
    let b = {damage: Math.floor((Math.random() * 10) + 1), location : "Elbow", date : new Date("1968-03-25")}
   this.system.wounds.push(b)
     }
   
   */
    const armor = items.find(item => item.type === "armor" && item.system.equipped);
    const shields = items.filter(item => item.type === "shield" && item.system.equipped);
    const weapons = items.filter(item => item.type === "weapon" && item.system.equipped);
    const races = items.filter(item => item.type === "race");
    const frames = items.filter(item => item.type === "starshipFrame");
    const profession = items.filter(item => item.type === "profession");
    const chassis = items.filter(item => item.type === "chassis");
    const perks = items.find(item => item.type === "perk");
    const flaws = items.find(item => item.type === "flaw");
    const achievements = items.find(item => item.type === "achievement");
    const mods = items.filter(item => item.type === "mod");
    const armorUpgrades = items.filter(item => item.type === "upgrade");
    const asis = items.filter(item => item.type === "asi");
    const actorResources = items.filter(item => item.type === "actorResource");
    const psionics = items.filter(item => item.type === "psionic");
    //console.log("\n\n\n\----------------\nweapons",weapons,this)


    //console.log(this.type, this)
    return game.recon.engine.process("process-actors", {
      actorId: this.id,
      actor: this,

      system: this.system,
      flags: this.system.flags,
      items: this.items,
      type: this.type,
      /*armors:armor,
      shields:shields,
      weapons:weapons,
      races:races,
      profession:profession,
      chassis:chassis,
      modifiers:modifiers,
      perks:perks,
      flaws:flaws,
      achievements:achievements,
      mods:mods,
      armorUpgrades:armorUpgrades,
      asis:asis,
      frames:frames,
      actorResources:actorResources,
      psionics:psionics,
      //clothing:clothing
      */
    });
  }



  /** @inheritdoc */
  prepareDerivedData() {
    super.prepareDerivedData();
    this.system.groups = this.system.groups || {};
    this.system.attributes = this.system.attributes || {};
    //EntitySheetHelper.clampResourceValues(this.system.attributes);
    //this.system.wounds = [null,null]
    //console.log(this.items)
  }

  /* -------------------------------------------- */

  /** @override */

  /*
  static async createDialog(data={}, options={}) {
    return EntitySheetHelper.createDialog.call(this, data, options);
  }
*/
  /* -------------------------------------------- */

  /**
   * Is this Actor used as a template for other Actors?
   * 
   * @type {boolean}
   */
  /*
  get isTemplate() {
    return !!this.getFlag("recon", "isTemplate");
  }
*/
  /* -------------------------------------------- */
  /*  Roll Data Preparation                       */
  /* -------------------------------------------- */

  /** @inheritdoc */
  xgetRollData() {

    // Copy the actor's system data
    const data = this.toObject(false).system;
    const shorthand = game.settings.get("recon", "macroShorthand");
    const formulaAttributes = [];
    const itemAttributes = [];


    // Handle formula attributes when the short syntax is disabled.
    this._applyShorthand(data, formulaAttributes, shorthand);

    // Map all item data using their slugified names
    this._applyItems(data, itemAttributes, shorthand);

    // Evaluate formula replacements on items.
    this._applyItemsFormulaReplacements(data, itemAttributes, shorthand);

    // Evaluate formula attributes after all other attributes have been handled, including items.
    this._applyFormulaReplacements(data, formulaAttributes, shorthand);

    // Remove the attributes if necessary.
    if (!!shorthand) {
      delete data.attributes;
      delete data.attr;
      delete data.groups;
    }
    return data;
  }

  /* -------------------------------------------- */

  /**
   * Apply shorthand syntax to actor roll data.
   * @param {Object} data The actor's data object.
   * @param {Array} formulaAttributes Array of attributes that are derived formulas.
   * @param {Boolean} shorthand Whether or not the shorthand syntax is used.
   */
  _applyShorthand(data, formulaAttributes, shorthand) {
    // Handle formula attributes when the short syntax is disabled.
    for (let [k, v] of Object.entries(data.attributes || {})) {
      // Make an array of formula attributes for later reference.
      if (v.dtype === "Formula") formulaAttributes.push(k);
      // Add shortened version of the attributes.
      if (!!shorthand) {
        if (!(k in data)) {
          // Non-grouped attributes.
          if (v.dtype) {
            data[k] = v.value;
          }
          // Grouped attributes.
          else {
            data[k] = {};
            for (let [gk, gv] of Object.entries(v)) {
              data[k][gk] = gv.value;
              if (gv.dtype === "Formula") formulaAttributes.push(`${k}.${gk}`);
            }
          }
        }
      }
    }
  }

  /* -------------------------------------------- */

  /**
   * Add items to the actor roll data object. Handles regular and shorthand
   * syntax, and calculates derived formula attributes on the items.
   * @param {Object} data The actor's data object.
   * @param {string[]} itemAttributes
   * @param {Boolean} shorthand Whether or not the shorthand syntax is used.
   */
  _applyItems(data, itemAttributes, shorthand) {
    // Map all items data using their slugified names
    data.items = this.items.reduce((obj, item) => {
      const key = item.name.slugify({ strict: true });
      const itemData = item.toObject(false).system;

      // Add items to shorthand and note which ones are formula attributes.
      for (let [k, v] of Object.entries(itemData.attributes)) {
        // When building the attribute list, prepend the item name for later use.
        if (v.dtype === "Formula") itemAttributes.push(`${key}..${k}`);
        // Add shortened version of the attributes.
        if (!!shorthand) {
          if (!(k in itemData)) {
            // Non-grouped item attributes.
            if (v.dtype) {
              itemData[k] = v.value;
            }
            // Grouped item attributes.
            else {
              if (!itemData[k]) itemData[k] = {};
              for (let [gk, gv] of Object.entries(v)) {
                itemData[k][gk] = gv.value;
                if (gv.dtype === "Formula") itemAttributes.push(`${key}..${k}.${gk}`);
              }
            }
          }
        }
        // Handle non-shorthand version of grouped attributes.
        else {
          if (!v.dtype) {
            if (!itemData[k]) itemData[k] = {};
            for (let [gk, gv] of Object.entries(v)) {
              itemData[k][gk] = gv.value;
              if (gv.dtype === "Formula") itemAttributes.push(`${key}..${k}.${gk}`);
            }
          }
        }
      }

      // Delete the original attributes key if using the shorthand syntax.
      if (!!shorthand) {
        delete itemData.attributes;
      }
      obj[key] = itemData;
      return obj;
    }, {});
  }

  /* -------------------------------------------- */

  _applyItemsFormulaReplacements(data, itemAttributes, shorthand) {
    for (let k of itemAttributes) {
      // Get the item name and separate the key.
      let item = null;
      let itemKey = k.split('..');
      item = itemKey[0];
      k = itemKey[1];

      // Handle group keys.
      let gk = null;
      if (k.includes('.')) {
        let attrKey = k.split('.');
        k = attrKey[0];
        gk = attrKey[1];
      }

      let formula = '';
      if (!!shorthand) {
        // Handle grouped attributes first.
        if (data.items[item][k][gk]) {
          formula = data.items[item][k][gk].replace('@item.', `@items.${item}.`);
          data.items[item][k][gk] = Roll.replaceFormulaData(formula, data);
        }
        // Handle non-grouped attributes.
        else if (data.items[item][k]) {
          formula = data.items[item][k].replace('@item.', `@items.${item}.`);
          data.items[item][k] = Roll.replaceFormulaData(formula, data);
        }
      }
      else {
        // Handle grouped attributes first.
        if (data.items[item]['attributes'][k][gk]) {
          formula = data.items[item]['attributes'][k][gk]['value'].replace('@item.', `@items.${item}.attributes.`);
          data.items[item]['attributes'][k][gk]['value'] = Roll.replaceFormulaData(formula, data);
        }
        // Handle non-grouped attributes.
        else if (data.items[item]['attributes'][k]['value']) {
          formula = data.items[item]['attributes'][k]['value'].replace('@item.', `@items.${item}.attributes.`);
          data.items[item]['attributes'][k]['value'] = Roll.replaceFormulaData(formula, data);
        }
      }
    }
  }

  /* -------------------------------------------- */

  /**
   * Apply replacements for derived formula attributes.
   * @param {Object} data The actor's data object.
   * @param {Array} formulaAttributes Array of attributes that are derived formulas.
   * @param {Boolean} shorthand Whether or not the shorthand syntax is used.
   */
  _applyFormulaReplacements(data, formulaAttributes, shorthand) {
    // Evaluate formula attributes after all other attributes have been handled, including items.
    for (let k of formulaAttributes) {
      // Grouped attributes are included as `group.attr`, so we need to split them into new keys.
      let attr = null;
      if (k.includes('.')) {
        let attrKey = k.split('.');
        k = attrKey[0];
        attr = attrKey[1];
      }
      // Non-grouped attributes.
      if (data.attributes[k]?.value) {
        data.attributes[k].value = Roll.replaceFormulaData(String(data.attributes[k].value), data);
      }
      // Grouped attributes.
      else if (attr) {
        data.attributes[k][attr].value = Roll.replaceFormulaData(String(data.attributes[k][attr].value), data);
      }

      // Duplicate values to shorthand.
      if (!!shorthand) {
        // Non-grouped attributes.
        if (data.attributes[k]?.value) {
          data[k] = data.attributes[k].value;
        }
        // Grouped attributes.
        else {
          if (attr) {
            // Initialize a group key in case it doesn't exist.
            if (!data[k]) {
              data[k] = {};
            }
            data[k][attr] = data.attributes[k][attr].value;
          }
        }
      }
    }
  }

  /* -------------------------------------------- */

  /** @inheritdoc */
  /* async modifyTokenAttribute(attribute, value, isDelta = false, isBar = true) {
     const current = foundry.utils.getProperty(this.system, attribute);
     if ( !isBar || !isDelta || (current?.dtype !== "Resource") ) {
       return super.modifyTokenAttribute(attribute, value, isDelta, isBar);
     }
     const updates = {[`system.${attribute}.value`]: Math.clamped(current.value + value, current.min, current.max)};
     const allowed = Hooks.call("modifyTokenAttribute", {attribute, value, isDelta, isBar}, updates);
     return allowed !== false ? this.update(updates) : this;
   }
 */

  static chatListeners(html) {
   // console.log("----chatlistener-------------",html)
    /* html.on('click', '.card-buttons button', this._onChatCardAction.bind(this));
     html.on('click', '.item-name', this._onChatCardToggleContent.bind(this));
     html.on('click', '.ac button', this._onDefenceChatCardAction.bind(this));
     html.on('click', '.HitLoc button', this._onRollHitLocation2.bind(this));
     html.on('click', '.ApplyPending button', this._onApplyPending.bind(this));*/
    //html.on('click', '.ac button', this._onChatCardAction.bind(this));
  //  html.find(".apply-damage button").click(event=> this._onApplyDamage.bind(event));
  //  html.find(".apply-grenade button").click(event=> this._onApplyGrenade.bind(event));
  //  html.find(".apply-explosion button").click(event=> this._onApplyExplosion.bind(event));
  //  html.find(".d100").click(event=> this._onApplyGrenade.bind(event));
   html.on('click', '.apply-damage button', this._onApplyDamage.bind(this));
    html.on('click', '.apply-grenade button', this._onApplyGrenade.bind(this));
   html.on('click', '.apply-explosion button', this._onApplyExplosion.bind(this));
   html.on('click', '.d100', this._onApplyGrenade.bind(this));

  }

  static async _ond100(event) {
    // getElementById("p1").innerHTML = "New text!";
    console.log(event)
  }
  static async _onApplyGrenade(event) {
    // getElementById("p1").innerHTML = "New text!";
    console.log(event)
    //  event.currentTarget.innerHTML = "Applied";
    event.currentTarget.style.backgroundColor = "lightgreen"
    const button = event.currentTarget;
    const templateId = button.dataset.templateid;
    const itemId = button.dataset.itemid;
    const tokenId = button.dataset.tokenid;
    const isDamage = (button.dataset.action === "damage")


    const sidebarTemplate = isDamage ? templateId : game.scenes.current.templates.get(templateId)
    const sidebarToken = game.scenes.current.tokens.get(tokenId, { strict: true });
    const sidebarActor = sidebarToken.actor
    //const sidebarActor = await game.actors.get(actorId,{ strict: true });
    //   console.log(sidebarTemplate,templateId,sidebarActor,isDamage)
    const sidebarItem = await sidebarActor.items.get(itemId, { strict: true });
    //  console.log(sidebarItem,sidebarTemplate,templateId)

    return sidebarItem.explode(sidebarTemplate, button.dataset.action, sidebarToken)
  }
  //-----------------------------------------------
  /**
   * 
   * @param {*} event 
   */
  static async _onApplyExplosion(event) {
    // getElementById("p1").innerHTML = "New text!";
    const button = event.currentTarget;
   // console.log(event, this, event.currentTarget.parentElement.parentElement.dataset)
    // event.currentTarget.innerHTML = "Applied";
    event.currentTarget.style.backgroundColor = "lightgreen"
    const tokenId = event.currentTarget.parentElement.parentElement.dataset.tokenid
    const token = game.scenes.current.tokens.get(tokenId)
    const actor = token.actor
    const damage = parseInt(button.dataset.value, 10);
    // const targetToken = await findTokenById(tokenId)
    // const realActor = await game.actors.get(actorId)
    // console.log(button.dataset)
    let hitloc = RECON.hitloc["1"]
    let hitlokkey = "1"
    // console.log(actor)

    let hitroll = await new Roll("1d100").evaluate()
    //let a = new ChatMessage("Hello")
    for (let [k, v] of Object.entries(RECON.hitloc)) {
      if (parseInt(k, 10) <= hitroll.total) {
        hitloc = v
        hitlokkey = k
      }
      else break;
      //console.log(hitroll.total, hitloc, parseInt(k, 10), k, v)
    }
    let armorProtect = false
    const dr = token.actor.system.protection.locations[hitlokkey]
    
    const rollDr = await new Roll(dr).evaluate()
    rollDr.total > 0 ? armorProtect = true : armorProtect = false
    const damageDg = Math.max(damage - rollDr.total, 0)
    //console.log(damage,dr,damageDg,rollDr)
    const wounds = foundry.utils.duplicate(actor.system.wounds)
    wounds.push({ damage: damageDg, date: new Date(), location: hitlokkey })
    actor.update({ "system.wounds": wounds })
    const templateData = {
      actor: token.actor,
      // item: this,
      tokenId: token.id,
      damage: damageDg,
      hitloc: hitloc,
      action: "Damage Applied",
      rollData: hitroll,
      armorRoll: rollDr,
      armorProtect : armorProtect

    };
    //console.log(rollData)
    const template = `systems/recon/templates/sidebar/item-defend-card.html`;
    let html = await renderTemplate(template, templateData);
    // console.log(html)
    const chatData = {
      type: 5, //CONST.CHAT_MESSAGE_TYPES.OTHER,
      speaker: ChatMessage.getSpeaker({ actor: token.actor }),
      content: html,
      sound: true ? CONFIG.sounds.dice : null,
      roll: rollDr
    };
    ChatMessage.create(chatData)

  }

  static async _onApplyDamage(event) {
    // getElementById("p1").innerHTML = "New text!";
    console.log(event, this)
    // event.currentTarget.innerHTML = "Applied";
    event.currentTarget.style.backgroundColor = "lightgreen"

    const actorId = event.currentTarget.parentElement.parentElement.dataset.actorId

    //console.log(parseInt(game.settings.get("Alternityd100", "starshipHitLocLen")), game.settings.get("Alternityd100", "starshipHitLocLen"))
    const button = event.currentTarget;
    const tokenId = button.dataset.tokenid;

    const damage = parseInt(button.dataset.value, 10);
    // const targetToken = await findTokenById(tokenId)
    // const realActor = await game.actors.get(actorId)
    // console.log(button.dataset)



    //const tokens = game.canvas.activeLayer.controlled.filter(t => t.inCombat);
    const tokens = game.canvas.activeLayer.controlled;
    if (!tokens.length) { ui.notifications.error("No Target in combat"); return }
    const actorToken = tokens[0].document
    let hitloc = RECON.hitloc["1"]
    let hitlokkey = "1"
    console.log(tokens)

    for (const token of tokens) {

      // RECON.hitloc

      let hitroll = await new Roll("1d100").evaluate()
      //let a = new ChatMessage("Hello")
      for (let [k, v] of Object.entries(RECON.hitloc)) {
        if (parseInt(k, 10) <= hitroll.total) {
          hitloc = v
          hitlokkey = k
        }
        else break;
        //console.log(hitroll.total, hitloc, parseInt(k, 10), k, v)

      }
      console.log(hitloc,hitroll.total)
      const dr = token.actor.system.protection.locations[hitlokkey]
      const damageDg = Math.max(damage - dr, 0)
      console.log(damage, dr, damageDg)
      const wounds = duplicate(token.actor.system.wounds)
      wounds.push({ damage: damageDg, date: new Date(), location: hitlokkey })
      token.actor.update({ "system.wounds": wounds })

      // console.log(hitroll.total)

      const templateData = {
        actor: token.actor,
        // item: this,
        tokenId: token.id,
        damage: damageDg,
        hitloc: hitloc,
        action: "Damage Applied",
        rollData: hitroll

      };
      //console.log(rollData)
      const template = `systems/recon/templates/sidebar/item-defend-card.html`;
      let html = await renderTemplate(template, templateData);
      // console.log(html)
      const chatData = {
        type: 5, //CONST.CHAT_MESSAGE_TYPES.OTHER,
        speaker: ChatMessage.getSpeaker({ actor: token.actor }),
        content: html,
        sound: true ? CONFIG.sounds.dice : null,
      };
      ChatMessage.create(chatData)




      /*
            const renderPromise = renderTemplate(template, templateData);
            renderPromise.then((html) => {
              // Create the chat message
              const chatData = {
                type: 5, //CONST.CHAT_MESSAGE_TYPES.OTHER,
                speaker: ChatMessage.getSpeaker({ actor: token.actor }),
                content: html,
                sound: true ? CONFIG.sounds.dice : null,
              };
      
              ChatMessage.create(chatData, { displaySheet: false });
            });
      /*
            return hitloc.toMessage({
              user: game.user.id,
              actor: token.actor,
              speaker: ChatMessage.getSpeaker({ actor: token.actor }),
              flavor: `${"Hello"}`
            });
      */
    }

  }


}

Hooks.on("afterClosureProcessed", async (closureName, fact) => {
  if (closureName == "process-actors") {

    //   console.log("closureName, fact",closureName, fact)

    await fact.actor.processItemData();
  }
});