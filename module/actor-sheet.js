//import { EntitySheetHelper } from "./xhelper.js";
import { ATTRIBUTE_TYPES } from "./constants.js";
import { RECON } from "./config.js";
import { sortSkills } from "./utils/recon-tables.js";
const {api, sheets} = foundry.applications;

/**
 * Extend the basic ActorSheet with some very simple modifications
 * @extends {ActorSheet}
 */
export class ReconActorSheet extends ActorSheet {
//export class ReconActorSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {

  /** @inheritdoc */
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["recon", "sheet", "actor"],
      template: "systems/recon/templates/actor-sheet.html",
      width: 600,
      height: 600,
      tabs: [{ navSelector: ".sheet-tabs", contentSelector: ".sheet-body", initial: "description" }],
      scrollY: [".biography", ".items", ".skills", ".records", ".attributes"],
      dragDrop: [{ dragSelector: ".item-list .item", dropSelector: null }]
    });
  }

  get template() {
    const path = "systems/recon/templates/";
    //  if (!game.user.isGM && this.actor.limited) return path + "limited-sheet.html";
    return path + "actor-sheet.html";
  }

  /* -------------------------------------------- */

  /** @inheritdoc */
  async getData(options) {
    const context = await super.getData(options);
    // EntitySheetHelper.getAttributeData(context.data);
    context.shorthand = !!game.settings.get("recon", "macroShorthand");
    context.systemData = context.document.system;
    context.dtypes = ATTRIBUTE_TYPES;
    context.biographyHTML = await TextEditor.enrichHTML(context.systemData.biography, {
      secrets: this.document.isOwner,
      async: true
    });
    context.config = RECON;
    context.isOwner = context.document.isOwner


    this._prepareItems(context);
    return context;
  }

  /**
     * Organize and classify items for character sheets.
     * 
     * @param {Object} data Data for the sheet
     * @private
     */
  _prepareItems(data) {

    //console.log(data);
    const actorData = data;

    const inventory1 = {
      weapon: { label: game.i18n.format(RECON.itemTypes["weapon"]), items: [], dataset: { type: "weapon" }, allowAdd: true },
      ammo: { label: game.i18n.format(RECON.itemTypes["ammo"]), items: [], dataset: { type: "ammo" }, allowAdd: true },
      armor: { label: game.i18n.format(RECON.itemTypes["armor"]), items: [], dataset: { type: "armor" }, allowAdd: true },
      //  communication: { label: game.i18n.format(RECON.itemTypes["communication"]), items: [], dataset: { type: "communication" }, allowAdd: true },
      // equipment: { label: game.i18n.format(RECON.itemTypes["equipment"]), items: [], dataset: { type: "equipment" }, allowAdd: true },
      // ammunition: { label: game.i18n.format(RECON.itemTypes["ammunition"]), items: [], dataset: { type: "ammunition" }, allowAdd: true },
      //professional: { label: game.i18n.format(RECON.itemTypes["professional"]), items: [], dataset: { type: "professional" }, allowAdd: true },
      //survival: { label: game.i18n.format(RECON.itemTypes["survival"]), items: [], dataset: { type: "survival" }, allowAdd: true },
      //miscellaneous: { label: game.i18n.format(RECON.itemTypes["miscellaneous"]), items: [], dataset: { type: "miscellaneous" }, allowAdd: true },
      //pharmaceutical: { label: game.i18n.format(RECON.itemTypes["pharmaceutical"]), items: [], dataset: { type: "pharmaceutical" }, allowAdd: true },
      // container: { label: game.i18n.format(RECON.itemTypes["container"]), items: [], dataset: { type: "container" }, allowAdd: true },
      // technological: { label: game.i18n.format("RECON.ActorSheet.Inventory.Interface.SpecialItems"), items: [], dataset: { type: "technological,magic,hybrid" }, allowAdd: true },
      // fusion: { label: game.i18n.format("RECON.ActorSheet.Inventory.Interface.EquipmentEnhancements"), items: [], dataset: { type: "fusion,upgrade,weaponAccessory" }, allowAdd: true },
      // sensor: { label: game.i18n.format(RECON.itemTypes["sensor"]), items: [], dataset: { type: "sensor" }, allowAdd: true },
      // computer: { label: game.i18n.format(RECON.itemTypes["computer"]), items: [], dataset: { type: "computer" }, allowAdd: true },
    };
    const inventory2 = {

      //  armor: { label: game.i18n.format(RECON.itemTypes["armor"]), items: [], dataset: { type: "armor" }, allowAdd: true },
      //  clothing: { label: game.i18n.format(RECON.itemTypes["clothing"]), items: [], dataset: { type: "clothing" }, allowAdd: true },
      equipment: { label: game.i18n.format(RECON.itemTypes["equipment"]), items: [], dataset: { type: "equipment" }, allowAdd: true },
      // medical: { label: game.i18n.format(RECON.itemTypes["medical"]), items: [], dataset: { type: "medical" }, allowAdd: true },
    }

    let [items, allskills, milrecords, awards, races, moss] = data.actor.items.reduce((arr, item) => {
      //console.log(item)
      item.img = item.img || DEFAULT_TOKEN;
      // item.isStack = item.quantity ? item.quantity > 1 : false;
      // item.isOnCooldown = item.recharge && !!item.recharge.value && (item.recharge.charged === false);
      if (["meleeW"].includes(item.weaponType)) { item.actionType = "mwak" }
      if (["rangedW", "explos", "heavy"].includes(item.weaponType)) { item.actionType = "rwak" }
      if (item.type === "skill") arr[1].push(item)
      // const container = data.items.find(x => x.system.container?.contents?.find(x => x.id === item._id) || false);
      else if (item.type === "record") arr[2].push(item); // classes
      else if (["award"].includes(item.type)) arr[3].push(item); // classes
      else if (item.type === "race") arr[4].push(item); // races
      else if (item.type === "mos") arr[5].push(item); // perks
      else arr[0].push(item); // items
      return arr;
    }, [[], [], [], [], []]);

    for (let f of items) {
      if (inventory1[f.type]) inventory1[f.type].items.push(f)
      if (inventory2[f.type]) inventory2[f.type].items.push(f)

    }

    let skills1 = {
      weapon: { label: game.i18n.format("RECON.ActorSheet.Skills.Categories.weapon"), items: [], hasActions: false, dataset: { type: "skill", subtype: "weapon" } },
      mos: { label: game.i18n.format("RECON.ActorSheet.Skills.Categories.mos"), items: [], hasActions: false, dataset: { type: "skill", subtype: "mos" } },
    }

    let skills2 = {

      heavy: { label: game.i18n.format("RECON.ActorSheet.Skills.Categories.heavy"), items: [], hasActions: false, dataset: { type: "skill", subtype: "heavy" } },
      melee: { label: game.i18n.format("RECON.ActorSheet.Skills.Categories.melee"), items: [], hasActions: false, dataset: { type: "skill", subtype: "melee" } },
      general: { label: game.i18n.format("RECON.ActorSheet.Skills.Categories.general"), items: [], hasActions: false, dataset: { type: "skill", subtype: "general" } },

    }

    for (let f of allskills) {
      //  console.log(f, allskills)
      if (skills1[f.system.attributes.subtype]) skills1[f.system.attributes.subtype].items.push(f)
      else if (skills2[f.system.attributes.subtype]) skills2[f.system.attributes.subtype].items.push(f)
      else skills2.general.items.push(f)
    }

    skills1 = sortSkills(skills1)
    skills2 = sortSkills(skills2)
    // console.log(skills1, skills2)

    /**
     * 
     */
    const records = {

      record: { label: game.i18n.format("RECON.ActorSheet.Record.Categories.Record"), items: [], hasActions: false, dataset: { type: "record"}, allowAdd: true },
      award: { label: game.i18n.format("RECON.ActorSheet.Record.Categories.Award"), items: [], hasActions: false, dataset: { type: "award" }, allowAdd: false },
      
    }

    for (let f of milrecords) {
      records.record.items.push(f);
    }

    records.record.items.sort((a,b) => {
      let fa = a.system.date,
          fb = b.system.date;
 // console.log(fa < fb,fa,fb,a,b)
      if (fa < fb) {
          return 1;
      }
      if (fa > fb) {
          return -1;
      }
      return 0;
  })

    for (let f of awards) {
      records.award.items.push(f);
    }
    records.award.items.sort((a,b) => {
      let fa = a.system.date,
          fb = b.system.date;
 // console.log(fa < fb,fa,fb,a,b)
      if (fa < fb) {
          return 1;
      }
      if (fa > fb) {
          return -1;
      }
      return 0;
  })
    data.inventory1 = Object.values(inventory1);
    data.inventory2 = Object.values(inventory2);
    data.skills1 = Object.values(skills1);
    data.skills2 = Object.values(skills2);
    data.records = records // Object.values(records);
  }




  /* -------------------------------------------- */

  /** @inheritdoc */
  activateListeners(html) {
    super.activateListeners(html);

    // Everything below here is only needed if the sheet is editable
    if (!this.isEditable) return;

    // Attribute Management
    // html.find(".attributes").on("click", ".attribute-control", EntitySheetHelper.onClickAttributeControl.bind(this));
    //  html.find(".groups").on("click", ".group-control", EntitySheetHelper.onClickAttributeGroupControl.bind(this));
    // html.find(".attributes").on("click", "a.attribute-roll", EntitySheetHelper.onAttributeRoll.bind(this));

    // Item Controls
    html.find(".item-control").click(this._onItemControl.bind(this));
    html.find(".item-button").click(this._onItemControl.bind(this));
    html.find(".item-control").change(event => this._onChangeDamage(event));
    html.find(".items .rollable").on("click", this._onItemRoll.bind(this));
    html.find('.rollmc').click(event => this._onRollMC(event));
    html.find('.rollstats').click(event => this._onRollStats(event));
    html.find('.item-create').click(ev => this._onItemCreate(ev));
    html.find('.barea1').click(ev => this._onarea1(ev));
    html.find('.barea2').hover(ev => this._onarea1(ev));


    // Add draggable for Macro creation
    html.find(".attributes a.attribute-roll").each((i, a) => {
      a.setAttribute("draggable", true);
      a.addEventListener("dragstart", ev => {
        let dragData = ev.currentTarget.dataset;
        ev.dataTransfer.setData('text/plain', JSON.stringify(dragData));
      }, false);
    });
   
    html.find('.skilldrag').each((i, a) => {
      a.setAttribute("draggable", true);
      a.addEventListener("dragstart", ev => {
          let dragData = ev.currentTarget.dataset;
      ev.dataTransfer.setData('text/plain', JSON.stringify(dragData));
    //  console.log(ev,i,a)
    }, false);
        //  console.log(i,a)
      })



      

    
  }

  async _onarea1(event) {
console.log("Ping")
  }

   /**
     * Handle creating a new Owned Item for the actor using initial data defined in the HTML dataset
     * @param {Event} event The originating click event
     */
   async _onItemCreate(event) {
    event.preventDefault();
    const header = event.currentTarget;
    let type = header.dataset.type;
    if (!type || type.includes(",")) {
        let types = duplicate(SFRPG.itemTypes);
        if (type) {
            let supportedTypes = type.split(',');
            console.log("supportedTypes", type, supportedTypes)

            for (let key of Object.keys(types)) {
                if (!supportedTypes.includes(key)) {
                    delete types[key];
                }
            }
        }

        let createData = {
            name: game.i18n.format("SFRPG.NPCSheet.Interface.CreateItem.Name"),
            type: type
        };

        let templateData = { upper: "Item", lower: "item", types: types },
            dlg = await renderTemplate(`systems/Alternityd100/templates/apps/localized-entity-create.html`, templateData);

        new Dialog({
            title: game.i18n.format("SFRPG.NPCSheet.Interface.CreateItem.Title" + "jhgf"),
            content: dlg,
            buttons: {
                create: {
                    icon: '<i class="fas fa-check"></i>',
                    label: game.i18n.format("SFRPG.NPCSheet.Interface.CreateItem.Button"),
                    callback: html => {
                        const form = html[0].querySelector("form");
                        let formDataExtended = new FormDataExtended(form);
                        mergeObject(createData, formDataExtended.toObject());
                        if (!createData.name) {
                            createData.name = game.i18n.format("SFRPG.NPCSheet.Interface.CreateItem.Name");
                        }

                        this.onBeforeCreateNewItem(createData);

                        this.actor.createEmbeddedDocuments("Item", [createData]);
                    }
                }
            },
            default: "create"
        }).render(true);
        return null;
    }

    const itemData = {
        name: `New ${type.capitalize()}`,
        type: type,
        system: duplicate(header.dataset)
    };
    delete itemData.system['type'];

    this.onBeforeCreateNewItem(itemData);
console.log(itemData,header.dataset)
    return this.actor.createEmbeddedDocuments("Item", [itemData]);
}

onBeforeCreateNewItem(itemData) {

}
  _onApplyHealing(event) {


    // Obtain event data
    const button = event.currentTarget;
    console.log("Button", button)

  }


  /* -------------------------------------------- */

  async _onRollStats(event) {
   // let button = $(event.currentTarget);
    let status = "Active"
    console.log(event)
    if (!event.altKey) { return }
    if ((!(this.actor.system.mos.status == "4-F")) && (!game.user.isGM)) { return }

    const newabilities = duplicate(this.actor.system.abilities)
    const newminors = duplicate(this.actor.system.minorCharacteristics)
    const newmos = duplicate(this.actor.system.mos)
    let r = new Roll('1d100', this.actor.getRollData());

    await r.toMessage({
      user: game.user.id,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `<h2>${this.actor.name}</h2><h3>Rolled strength</h3>`
    }, { create: game.user.isGM ? false : true });

    newabilities.strength.base = r.total

    r = new Roll('1d100', this.actor.getRollData());
    await r.toMessage({
      user: game.user.id,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `<h2>${this.actor.name}</h2><h3>Rolled alertness</h3>`,

    }, { create: game.user.isGM ? false : true });

    newabilities.alertness.base = r.total


    r = new Roll('1d100', this.actor.getRollData());
    await r.toMessage({
      user: game.user.id,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `<h2>${this.actor.name}</h2><h3>Rolled agility</h3>`

    }, { create: game.user.isGM ? false : true });

    newabilities.agility.base = r.total

    if (newabilities.strength.base < 30) status = "4-F";
    if (newabilities.agility.base < 30) status = "4-F";
    if (newabilities.alertness.base < 30) status = "4-F";

    if ((newabilities.alertness.base + newabilities.agility.base + newabilities.strength.base) < 100) status = "4-F";


    console.log(status)
    r = new Roll('2d10', this.actor.getRollData());
    await r.toMessage({
      user: game.user.id,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `<h2>${this.actor.name}</h2><h3>Rolled Height (+58)</h3>`
    }, { create: game.user.isGM ? false : true });


    newminors.height = r.total + 58 + '"'

    r = new Roll('1d100', this.actor.getRollData());
    await r.toMessage({
      user: game.user.id,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `<h2>${this.actor.name}</h2><h3>Rolled Weight (+110)</h3>`
    }, { create: game.user.isGM ? false : true });
    newminors.weight = r.total + 110 + ' lb.'

    r = new Roll('1d10', this.actor.getRollData());
    await r.toMessage({
      user: game.user.id,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `<h2>${this.actor.name}</h2><h3>Rolled Age (+17) </h3>`
    }, { create: game.user.isGM ? false : true });
    newminors.age = r.total + 17


    this.actor.update({ "system.abilities": newabilities, "system.minorCharacteristics": newminors, "system.mos.status": status })

  }


  _onRollMC(event) {
    const MC = event.currentTarget.dataset.stat
    const MCValue = this.actor.system.abilities[MC]



    console.log("MC -", MC, MCValue)

  }


  _onChangeDamage(event) {
    const damagevalue = event.currentTarget.cells[0].children[0].value
    const changeRow = parseInt(event.currentTarget.dataset.row, 10)
    const damageloc = event.currentTarget.cells[1].children[0].value
    console.log("Row", changeRow, "Value", damagevalue)
    console.log("Location", damageloc)
    const wounds = duplicate(this.actor.system.wounds)

    wounds[changeRow].damage = parseInt(damagevalue, 10)
    wounds[changeRow].location = damageloc

    this.actor.update({ "system.wounds": wounds })
    //currentTarget.cells[0].children[0].value


  }

  /**
   * Handle click events for Item control buttons within the Actor Sheet
   * @param event
   * @private
   */
  _onItemControl(event) {
    event.preventDefault();

    // Obtain event data
    const button = event.currentTarget;
    const li = button.closest(".item");
    const item = this.actor.items.get(li?.dataset.itemId);
    console.log(this,event, item, button, li)

    // Handle different actions
    switch (button.dataset.action) {
      case "skill_fire":
        return this._onItemRoll(item, "fire");
      case "skill_damage":
        return this._onItemRoll(item, "damage");

      case "carry":
        return item.update({ "system.carried": !item.system.carried });
      case "mode":
        return item.update({ "system.selected": !item.system.selected });

      case "item_use":
      if(this.token)return item.use(this.token)

        return item.use(this.actor);


      case "create_damage":


        return this.applyDamage(button.dataset.row)
      case "create":


        const cls = getDocumentClass("Item");
        return cls.create({ name: game.i18n.localize("RECON.ItemNew"), type: "item" }, { parent: this.actor });
      case "edit":
        return item.sheet.render(true);
      case "delete":
        console.log(item.delete())
        return
    }
  }

  applyDamage(type) {
    const wounds = duplicate(this.actor.system.wounds)

    if (type == "add") {
      wounds.push({ damage: 0, location: "Elbow", date: new Date("1968-03-25") })
    }
    else {
      const removeRow = parseInt(type, 10)

      console.log(wounds, removeRow, type)
      if (removeRow > -1) { // only splice array when item is found

        wounds.splice(removeRow, 1); // 2nd parameter means remove one item only
        console.log(wounds, removeRow)
      }


    }
    this.actor.update({ "system.wounds": wounds })
    return true
  }


  /* -------------------------------------------- */

  /**
   * Listen for roll buttons on items.
   * @param {MouseEvent} event    The originating left click event
   */
  async _onItemRoll(item, type) {

    console.log(type)
    switch (type) {


      case "fire":
        if(this.token)return item.rollAttack(this.token)

        return item.rollAttack(this.actor);
      

        break;

      case "damage":
        const noSound = false
        console.log(this.actor.getRollData())
        const chatTemplateData = { thing: "thisthing" }
        const chatMessage = true;
        const formula = item.system.attributes.damage
        const rollOrd = Roll.create(formula, this.actor.getRollData());
        await rollOrd.evaluate({ async: true });

        let chatTemplate = "systems/recon/templates/sidebar/simple-damage.hbs";


        const damage = {
          full: rollOrd.total,
          twothird: Math.floor(rollOrd.total * 2 / 3),
          half: Math.floor(rollOrd.total / 2),
          onethird: Math.floor(rollOrd.total / 3)
        }



        const rollData = mergeObject(
          {
            // Thuis Bit is Chat window variables 
            user: game.user._id,
            formula: rollOrd.formula,
            tooltip: await rollOrd.getTooltip(),
            total: rollOrd.total,
            damage: damage,
            rolls: rollOrd,
            item: item
          },
          chatTemplateData || {}
        );

        const flags = {}
        const chatData = {
          user: game.user._id,
          type: CONST.CHAT_MESSAGE_TYPES.ROLL,
          sound: noSound ? null : CONFIG.sounds.dice,
          //speaker: speaker,
          //flavor: flavor,
          //rollMode: rollMode,
          rolls: rollOrd,
          flags: flags,
          content: await renderTemplate(chatTemplate, rollData),
          //useCustomContent: true,
        };

        if (chatMessage) ChatMessage.create(chatData);
      /*
              let formula = item.system.attributes.damage
              let r2 = new Roll(formula, this.actor.getRollData());
              return r2.toMessage({
                user: game.user.id,
                speaker: ChatMessage.getSpeaker({ actor: this.actor }),
                flavor: `<h2>${item.name}</h2><h3>${"Damage Roll"}</h3>`
              });
      */
    }

  }
  /**
   * Listen for roll buttons on items.
   * @param {MouseEvent} event    The originating left click event
   */
  _xxonItemRoll(event) {
   // let button = $(event.currentTarget);
    let button = event.currentTarget;
    const li = button.parents(".item");
    const item = this.actor.items.get(li.data("itemId"));
    let r = new Roll(button.data('roll'), this.actor.getRollData());
    return r.toMessage({
      user: game.user.id,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: `<h2>${item.name}</h2><h3>${button.text()}</h3>`
    });
  }
  /* -------------------------------------------- */

  /** @inheritdoc */
  /*
    _getSubmitData(updateData) {
      let formData = super._getSubmitData(updateData);
      formData = EntitySheetHelper.updateAttributes(formData, this.object);
      formData = EntitySheetHelper.updateGroups(formData, this.object);
      return formData;
    }
  */
  clearTooltips() {
    this._tooltips = null;
  }

}
