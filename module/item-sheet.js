//import { EntitySheetHelper } from "./xhelper.js";
import { ATTRIBUTE_TYPES } from "./constants.js";
import { RECON } from "./config.js";

/**
 * Extend the basic ItemSheet with some very simple modifications
 * @extends {ItemSheet}
 */
export class ReconItemSheet extends ItemSheet {

  /** @inheritdoc */
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["recon", "sheet", "item"],
      // template: "systems/recon/templates/item-sheet.html",
      width: 300,
      height: 400,
      tabs: [{ navSelector: ".sheet-tabs", contentSelector: ".sheet-body", initial: "description" }],
      scrollY: [".attributes"],
      dragDrop: [{ dragSelector: ".item-list .item", dropSelector: null }]
    });
  }

  _canDragDrop() {

    return true
  }

  //(default: game.user.isGM



  async _onDrop(event) {
    console.log(event)
    event.preventDefault();

    const parsedDragData = TextEditor.getDragEventData(event);
    if (!parsedDragData) {
      console.log("Unknown item data");
      return;
    }
    let item = null;
    if (parsedDragData.type !== 'ItemCollection') item = (await Item.fromDropData(parsedDragData)).toObject();
    //  const allowed = Hooks.call("dropActorSheetData", actor, this, data);

    // const a =  this.processDroppedData(event, parsedDragData);
    console.log(item, this.item)

    if ((this.item.type == "skill") && (["weapon", "heavy"].includes(this.item.system.attributes.subtype))) {

      this.loadAmmo(item)
    }
    return
  }


  async loadAmmo(item) {

    const ballistics = foundry.utils.duplicate(this.item.system.attributes.ballistics)
    ballistics.brand = item.system.attributes.ballistics.brand
    ballistics.cal = item.system.attributes.ballistics.cal
    ballistics.mer = item.system.attributes.ballistics.mer
    ballistics.name = item.name
    ballistics.type = item.system.attributes.ballistics.type
    ballistics.velocity = item.system.attributes.ballistics.velocity
    ballistics.weight = item.system.attributes.ballistics.weight
    ballistics.dia = item.system.attributes.ballistics.dia
    return this.item.update({ "system.attributes.ballistics": ballistics })


  }



  /**
   * Return a dynamic reference to the HTML template path used to render this Item Sheet
   * @return {string}
   */
  get template() {
    const path = "systems/recon/templates/items";
    return `${path}/${this.item.type}.html`;
  }

  /* -------------------------------------------- */
  parseNumber(value, defaultValue) {
    if (value === 0 || value instanceof Number) return value;
    else if (!value) return defaultValue;

    let numericValue = Number(value);
    if (Number.isNaN(numericValue)) {
      return defaultValue;
    }
    return numericValue;
  }

  /* -------------------------------------------- */

  /** @inheritdoc */
  async getData(options) {
    const context = await super.getData(options);
    // EntitySheetHelper.getAttributeData(context.data);
    await this.item.processData();
    context.drolls = { recon: false, badass: false }
    if (game.settings.get("recon", "drolls") == "recon") context.drolls.recon = true;
    if (game.settings.get("recon", "drolls") == "badass") context.drolls.badass = true;


    context.systemData = context.document.system;

    //console.log(context.document.system.attributes.effectivness);
    context.dtypes = ATTRIBUTE_TYPES;
    context.descriptionHTML = await TextEditor.enrichHTML(context.systemData.description, {
      secrets: this.document.isOwner,
      async: true
    });
    context.isOnActor = this.document.isOnActor
    if (["skill"].includes(this.document.type)) {
      context.isRolled = this.document.isRolled
      context.isSelectable = !!this.document.system.selectable;
      context.isSelection = !!this.document.system.selected;
      context.isBase = !!this.document.system.attributes.broad;
      context.isAbility = !!this.document.system.attributes.baseAbility;
      console.log(this.document.system.attributes)
      context.isMelee =  (["melee"].includes(this.document.system.attributes.subtype)) 
      context.isFirearm = (["weapon", "heavy"].includes(this.document.system.attributes.subtype))
      context.isRanged = (["ranged"].includes(this.document.system.attributes.meleeWeaponType))
    }
    if (["weapon"].includes(this.document.type)) {
      context.hasUse = !!this.document.system.hasUse;
    }
    if (["armor"].includes(this.document.type)) {
      //context.hasUse = !!this.document.system.hasUse;
    }




    context.isGM = game.user.isGM;

    context.isCarried = !!this.document.system.carried;
    //  console.log(SimpleCalendar.api.getCurrentCalendar())
    //  let date = SimpleCalendar.api.getCurrentCalendar().currentDate
    const gameDate = game.settings.get("recon", "currentDate");
    //const formattedgameDate = gameDate.toISOString().split('T')[0];
    context.gameDate = gameDate;
    context.today = gameDate;
    context.dateValue = context.systemData?.date || gameDate;
    //  context.today = "1970-01-01"
    //console.log(context.today)
    context.config = RECON;
    // console.log(context)
    return context;
  }

  /* -------------------------------------------- */

  /** @inheritdoc */
  activateListeners(html) {
    super.activateListeners(html);

    // Everything below here is only needed if the sheet is editable
    if (!this.isEditable) return;

    // Attribute Management
    // html.find(".attributes").on("click", ".attribute-control", EntitySheetHelper.onClickAttributeControl.bind(this));
    // html.find(".groups").on("click", ".group-control", EntitySheetHelper.onClickAttributeGroupControl.bind(this));

    html.find('.todayButton').click(event => this._ontodayButton(event));
    html.find('.rollinitialskill').click(event => this._onRollInitialSkill(event));
    html.find(".item-control").click(this._onItemControl.bind(this));
    html.find(".item-control").change(event => this._onChangeDamage(event));
    // Add draggable for Macro creation
    html.find(".attributes a.attribute-roll").each((i, a) => {
      a.setAttribute("draggable", true);
      a.addEventListener("dragstart", ev => {
        let dragData = ev.currentTarget.dataset;
        ev.dataTransfer.setData('text/plain', JSON.stringify(dragData));
      }, false);
    });








  }
  async _ontodayButton(event) {
    const item = this.item
    /*
        function pad(num, size) {
          var s = "000000000" + num;
          return s.substring(s.length-size);
      }
    */

    //console.log(SimpleCalendar.api.currentDateTime(),this)

    const date = game.settings.get("recon", "currentDate")
    console.log(date)
    console.log(item.system.date)
    console.log(date)
    //const date1 = gameDate
    // const date2 = gameDate//.textContent //date1.year +"-"+date1.month +"-"+  pad(date1.day,2)
    return await item.update({ "system.date": date });


  }
  async _onItemControl(event) {
    const itemID = event.currentTarget.dataset.skill
    // const skill = this.object//game.items.get(itemID);
    // const attributes = duplicate(skill.system.attributes)
    const item = this.item
    console.log("skill -", event.currentTarget.dataset)
    switch (event.currentTarget.dataset.action) {
      case "skill_fire":
        return this._onItemRoll(item, "fire");
      case "skill_damage":
        return this._onItemRoll(item, "damage");

      case "carry":
        return item.update({ "system.carried": !item.system.carried });
      case "mode":
        return item.update({ "system.selected": !item.system.selected });

      case "item_use":
        return item.use(this.actor);


      case "create_damage":
        const damage = duplicate(this.item.system.use.damage)
        const type = event.currentTarget.dataset.row
        if (type == "add") {
          damage.push("2d100")
        }
        else {
          const removeRow = parseInt(type, 10)
          if (removeRow > -1) { // only splice array when item is found
            damage.splice(removeRow, 1); // 2nd parameter means remove one item only
            console.log(damage, removeRow)
          }
        }
        item.update({ "system.use.damage": damage });
        return
      case "create":


    }
  }

  _onChangeDamage(event) {
    const damagevalue = event.currentTarget.cells[0].children[0].value
    const changeRow = parseInt(event.currentTarget.dataset.row, 10)
    const damageloc = event.currentTarget.cells[1].children[0].value
    console.log("Row", changeRow, "Value", damagevalue)
    console.log("Location", damageloc)
    const wounds = duplicate(this.item.system.use.damage)

    wounds[changeRow] = damageloc


    this.item.update({ "system.use.damage": wounds })
    //currentTarget.cells[0].children[0].value


  }

  async _onRollInitialSkill(event) {
    const itemID = event.currentTarget.dataset.skill
    const skill = this.object//game.items.get(itemID);
    const attributes = duplicate(skill.system.attributes)
    console.log("skill -", itemID, skill, skill.isOnActor)
    if (skill.isOnActor) {
      //this.actor.getRollData()
      let skillValueText = ""
      let skillValue = 0
      let minArray = ["X", "0"]

      if (skill.system.attributes.minimum) {
        minArray = skill.system.attributes.minimum.split(":")
      }
      if (minArray[0] == "M") skillValueText = "Minimum: " + minArray[1];
      if (minArray[0] == "R") skillValueText = "Reroll: <" + minArray[1];


      console.log(this)

      for (let a = 0; a < 10; a++) {
        let r = new Roll('1d100');
        await r.toMessage({
          user: game.user.id,
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          flavor: `<h2>${this.object.actor?.name}</h2><h3>Rolled ${skill.name} ${skillValueText} </h3>`
        });

        skillValue = r.total
        if ((minArray[0] == "R") && (minArray[1] < r.total)) break;
        if (!(minArray[0] == "R")) break;

      }

      if (minArray[0] == "M") skillValue = Math.max(parseInt(minArray[1], 10), skillValue)



      attributes.base = skillValue
      skill.update({ "system.attributes": attributes })
    }


    else return ui.notifications.warn("Not fitted to Actor");




  }


  /* -------------------------------------------- */

  /** @override */
  /*
  _xgetSubmitData(updateData) {
    let formData = super._getSubmitData(updateData);
    formData = EntitySheetHelper.updateAttributes(formData, this.object);
    formData = EntitySheetHelper.updateGroups(formData, this.object);
    return formData;
  }
  */
}
