/**
 * A simple and flexible system for world-building using an arbitrary collection of character and item attributes
 * Author: Atropos
 */

/**
 * 
 * whenever you're taking in a jquery object in appv1 stuff you can just do like ([html]) =>  instead of (html) 
 * to destructure to the [0] of the jQuery object, which is the actual HTMLElement
then you can .addEventListener instead of .on
and go with native DOM api stuff from there
 */




// Import Modules
import { ReconActor } from "./actor.js";
import { ReconItem } from "./item.js";
import { ReconItemSheet } from "./item-sheet.js";
import { ReconItemSheetFull } from "./item-sheet_full.js";
import { ReconActorSheet } from "./actor-sheet.js";
import { preloadHandlebarsTemplates } from "./templates.js";
import { createReconMacro } from "./macro.js";
import { ReconToken, ReconTokenDocument } from "./token.js";
import registerSystemRules from "./rules.js";
import Engine from "./engine/engine.js";
import {reconCONFIG} from "./utils/recon-tables.js";
import { reconSettings,ReconSettingsConfig,ReconWorldConfig } from './settings.js'
import {ConfigurationApp} from "./utils/configuration-app.js";
import {ReconApplication} from "./utils/reconApp.js";
ReconApplication
/* -------------------------------------------- */
/*  Foundry VTT Initialization                  */
/* -------------------------------------------- */

/**
 * Init hook.
 */
Hooks.once("init", async function() {
  console.log(`Initializing RECON System`);
  const engine =  new Engine();
  //await engine.reset()
  /**
   * Set an initiative formula for the system. This will be updated later.
   * @type {String}
   */
  CONFIG.Combat.initiative = {
    formula: "1d20",
    decimals: 2
  };





  
  /**
   * Set an Basic View.
   * @type {String}
   */

/*
  var ul = document.getElementById("scene-controls-layers");
  var li = document.createElement("li");
  console.log(ul,li)
  var itemCount = ul.children.length + 1; // Counting existing items
  li.setAttribute("id", "element" + itemCount); // Setting dynamic id
  li.textContent = "Element " + itemCount; // Setting dynamic text
  ul.appendChild(li);
*/






  if (false) {
    const logo = document.querySelector("#logo");
    logo.src = "systems/recon/images/RECON_03VTTlogo.webp";
    logo.style.width = "100px";
    logo.style.height = "100px";
    logo.style.margin = "0 0 0 0px";
    let r = document.querySelector(':root');
    r.style.setProperty("--color-border-highlight-alt", "#0EAAAA");  // #0080ff
    r.style.setProperty("--color-border-highlight", "#0EAAAA");   // #0EAAAA #00a0ff
    r.style.setProperty("--color-text-hyperlink", "#38b5ff");  //
    r.style.setProperty("--color-shadow-primary", "#0EAAAA");//#00a0ff
    r.style.setProperty("--color-shadow-highlight", "#0EAAAA");  //#00a0ff
    r.style.setProperty("--sfrpg-theme-blue", "#235683");
}


  game.recon = {
    ReconActor,
    createReconMacro,
    applications: {ReconApplication},
    engine,
    updateDateConfigurationApplication :new ConfigurationApp()
  };

  // Define custom Document classes
  CONFIG.Actor.documentClass = ReconActor;
  CONFIG.Item.documentClass = ReconItem;
  CONFIG.Token.documentClass = ReconTokenDocument;
  CONFIG.Token.objectClass = ReconToken;

  CONFIG.statusEffects = reconCONFIG()
  //CONFIG.Setting.collection = ReconWorldConfig;

  CONFIG.ChatMessage = {
    documentClass: ChatMessage,
    collection: Messages,
    template: "systems/recon/templates/sidebar/chat-message.html",
    sidebarIcon: "fas fa-comments",
    batchSize: 100
  },
//console.log(SettingsConfig)

  // Register sheet application classes
  Actors.unregisterSheet("core", ActorSheet);
  Actors.registerSheet("recon", ReconActorSheet, { makeDefault: true });
  Items.unregisterSheet("core", ItemSheet);
  Items.registerSheet("recon", ReconItemSheet, { makeDefault: true });
  Items.registerSheet("recon", ReconItemSheetFull, { makeDefault: false });

//SettingsConfig.categoryTemplate = ""

  registerSystemRules(game.recon.engine);

  CONFIG.ui.settings = reconSettings;
  //WorldConfig
  
  /*
  class reconUpdateDateConfig extends FormApplication {
    // @inheritdoc 
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        title: game.i18n.localize("SETTINGS.reconUpdateDateConfig"),
        id: "date-config",
        categoryTemplate: "templates/sidebar/apps/default-sheets-config.html",
        submitButton: true
      });
    }
     _reconUpdateDate(formula, notify = false) {
      console.log("Date")
        }
  }
*/


  game.settings.registerMenu("recon", "calendar-configuration-menu", {
  name: "",
  label: "Set Date",
  hint: "",
  icon: "fa fa-calendar",
  type: ConfigurationApp
});

  // Register system settings
  game.settings.register("recon", "macroShorthand", {
    name: "SETTINGS.ReconMacroShorthandN",
    hint: "SETTINGS.ReconMacroShorthandL",
    scope: "world",
    type: Boolean,
    default: true,
    config: true
  });

    // Register system settings
    game.settings.register("recon", "currentDate", {
      name: "currentDate",
      hint: "currentDate",
      scope: "world",
      type:  String,
      default: "1964-01-01",
      restricted: true,
      //config: true,
      onChange: (value) => {
        const input = document.getElementById("recon-game-date-input");
        if (input) input.value = value ?? "";
      }
    });
  

  // Register initiative setting.
  game.settings.register("recon", "initFormula", {
    name: "SETTINGS.ReconInitFormulaN",
    hint: "SETTINGS.ReconInitFormulaL",
    scope: "world",
    type: String,
    default: "1d20",
    config: true,
    onChange: formula => _reconUpdateInit(formula, true)
  });
  // Register initiative setting.
  game.settings.register("recon", "drolls", {
    name: "Damage Rolls",
    hint: "Choice between Weapon Damage types",
    scope: "world",
    config: true,
    default: "recon",
    type: String,
    choices: {
        "recon": "Standard Recon Damage Entry",
        "badass": "Ballistics based Projectile Energy damage "
    }
  });
  
  game.settings.register("recon", "debug", {
    name: "Debug Mode",
    hint: "Debug Mode",
    scope: "world",
    type: Boolean,
    default: true,
    config: true
  });

  // Retrieve and assign the initiative formula setting.
  const initFormula = game.settings.get("recon", "initFormula");
  _reconUpdateInit(initFormula);

  /**
   * Update the initiative formula.
   * @param {string} formula - Dice formula to evaluate.
   * @param {boolean} notify - Whether or not to post nofications.
   */
  function _reconUpdateInit(formula, notify = false) {
    const isValid = Roll.validate(formula);
    if ( !isValid ) {
      if ( notify ) ui.notifications.error(`${game.i18n.localize("RECON.NotifyInitFormulaInvalid")}: ${formula}`);
      return;
    }
    CONFIG.Combat.initiative.formula = formula;
  }

  function _reconUpdateDate(formula, notify = false) {
console.log("Date")
  }

  /**
   * Slugify a string.
   */
  Handlebars.registerHelper('slugify', function(value) {
    return value.slugify({strict: true});
  });

  // Preload template partials
  await preloadHandlebarsTemplates();
});


Hooks.once("setup", function () {
  
  setupHandlebars();
console.log("Setup", game.users.current)
}
)

Hooks.once("ready", () => {
  const CONTROL_ID = "recon-game-date";
  const INPUT_ID = "recon-game-date-input";

  const ensureControl = () => {
    const container = document.getElementById("players-active");
    if (!container) return false;

    let control = document.getElementById(CONTROL_ID);
    if (!control) {
      control = document.createElement("div");
      control.id = CONTROL_ID;
      control.className = "flexcol";

      const input = document.createElement("input");
      input.id = INPUT_ID;
      input.type = "date";
      input.name = "recon.currentDate";
      input.autocomplete = "off";
      input.disabled = !game.user?.isGM;
     // input.title = "Game Date";
      input.setAttribute("data-tooltip", "Game Date");

      input.addEventListener("change", async (event) => {
        if (!game.user?.isGM) return;
        const value = event.currentTarget?.value;
        if (!value) return;
        try {
          await game.settings.set("recon", "currentDate", value);
        } catch (err) {
          console.error("[recon] Failed to update currentDate", err);
        }
      });

      control.appendChild(input);

      const performance = container.querySelector("#performance-stats");
      if (performance?.parentElement === container) performance.insertAdjacentElement("afterend", control);
      else container.appendChild(control);
    }

    const input = control.querySelector(`#${INPUT_ID}`);
    if (!input) return true;
    const value = game.settings.get("recon", "currentDate");
    input.value = value ?? "";
    input.disabled = !game.user?.isGM;
    return true;
  };

  // Try immediately, then retry briefly in case the UI column is late to mount.
  if (ensureControl()) return;
  let tries = 0;
  const retry = () => {
    tries += 1;
    if (ensureControl()) return;
    if (tries >= 10) return;
    setTimeout(retry, 200);
  };
  retry();
});

Hooks.on("renderChatMessage", (_, html) => ReconActor.chatListeners(html));

/**
 * Macrobar hook.
 */
Hooks.on("hotbarDrop", (bar, data, slot) => {
  createReconMacro(data, slot,bar)

  return false;
});

Hooks.on('getSceneControlButtons', async (controls) => {
  if (!game.user?.isGM) {
      return;
  }
  console.log("getSceneControlButtons")
  console.log(controls)
});

Hooks.on('canvasReady', async (canvas) => {
  if (!game.user?.isGM) {
      return;
  }
  console.log("canvasReady")
  console.log(canvas)
});





  //html.find('[name=submit]').before(htmlToInject);
  /*
  const htmlToInject = await renderTemplate(GmScreen.TEMPLATES['entitySheetInjection'], {
      ...data,
      gmScreenSheetClass: app.object.getFlag(MODULE_ID, 'gmScreenSheetClass'),
  });
  log(false, 'rendering entity sheet config', {
      htmlToInject,
      target: html.find('[name=submit]'),
      current: app.object.getFlag(MODULE_ID, 'gmScreenSheetClass'),
  });
  html.find('[name=submit]').before(htmlToInject);
  html.on('change', 'select[name=gmScreenSheetClass]', (event) => {
      log(false, 'custom change listener firing', {
          event,
          value: event.target.value,
      });
      app.object.setFlag(MODULE_ID, 'gmScreenSheetClass', event.target.value);
  });
  app.setPosition({ height: 'auto' });

  */




/**
 * Adds the actor template context menu.
 */

function setupHandlebars() {
  Handlebars.registerHelper("length", function (value) {
    if (value instanceof Array) {
        return value.length;
    } else if (value instanceof Object) {
        return Object.entries(value).length;
    }
    return 0;
});

Handlebars.registerHelper("not", function (value) {
    return !Boolean(value);
});

Handlebars.registerHelper("add", function (v1, v2, options) {
    'use strict';
    return v1 + v2;
});

Handlebars.registerHelper("sub", function (v1, v2, options) {
    'use strict';
    return v1 - v2;
});

Handlebars.registerHelper("mult", function (v1, v2, options) {
    'use strict';
    return v1 * v2;
});

Handlebars.registerHelper("div", function (v1, v2, options) {
    'use strict';
    return v1 / v2;
});

Handlebars.registerHelper("isNull", function (value) {
    if (value === 0) return false;
    return !Boolean(value);
});

Handlebars.registerHelper('greaterThan', function (v1, v2, options) {
    'use strict';
    if (v1 > v2) {
        return true;
    }
    return false;
});

Handlebars.registerHelper('ellipsis', function (displayedValue, limit) {
    let str = displayedValue.toString();
    //console.log("------ELLIPSIS-----" , str);
    if (str.length <= limit) {
        return str;
    }
    return str.substring(0, limit) + '…';
});

Handlebars.registerHelper('getChildBulk', function (children) {
    const bulk = computeCompoundBulkForItem(null, children);
    const reduced = bulk / 10;
    if (reduced < 0.1) {
        return "-";
    } else if (reduced < 1) {
        return "L";
    } else return Math.floor(reduced);
});

Handlebars.registerHelper('getTotalStorageCapacity', function (item) {
    let totalCapacity = 0;
    if (item?.system?.container?.storage && item.system.container.storage.length > 0) {
        for (let storage of item.system.container.storage) {
            totalCapacity += storage.amount;
        }
    }
    return totalCapacity;
});

Handlebars.registerHelper('getStarfinderBoolean', function (settingName) {
//     console.log("settingName",settingName);
    return game.settings.get('Alternityd100', settingName);
});

Handlebars.registerHelper('capitalize', function (value) {
  if (value === 0) return value;
    return value?.capitalize();
});

Handlebars.registerHelper('contains', function (container, value) {
    if (!container || !value) return false;

    if (container instanceof Array) {
        return container.includes(value);
    }

    if (container instanceof Object) {
        return container.hasOwnProperty(value);
    }

    return false;
});

Handlebars.registerHelper('console', function (value) {
    
  if (game.settings.get("recon", "debug")) console.log(value);
});

Handlebars.registerHelper('indexOf', function (array, value, zeroBased = true) {
    const index = array.indexOf(value);
    if (index < 0) return index;
    return index + (zeroBased ? 0 : 1);
});

Handlebars.registerHelper('append', function (left, right) {
    return left + right;
});

/** Returns null if 0 is entered. */
Handlebars.registerHelper('modToScoreRange', function (value) {
    const score = 10 + value * 2;
    return `${score}-${score+1}`;
});

/** Returns null if 0 is entered. */
Handlebars.registerHelper('nullOrNonZero', function (value) {
    if (value === 0) return null;
    return value;
});

/** Returns the value based on whether left is null or not. */
Handlebars.registerHelper('leftOrRight', function (left, right) {
    return left || right;
});
/*
Handlebars.registerHelper('editorPlus', function (options) {
    const target = options.hash['target'];
    if ( !target ) throw new Error("You must define the name of a target field.");

    // Enrich the content
    const isOwner = Boolean(options.hash['isOwner']);
    const rolls = Boolean(options.hash['rolls']);
    const rollData = options.hash['rollData'];
    const content = TextEditor.enrichHTML(options.hash['content'] || "", {secrets: isOwner, documents: true, rolls: rolls, rollData: rollData});
    
    
    const maxSize = Boolean(options.hash['maxSize']) ? ` style="flex: 1;"` : "";

    // Construct the HTML
    let editor = $(`<div class="editor flexcol"${maxSize}><div class="editor-content"${maxSize} data-edit="${target}">${content}</div></div>`);

    // Append edit button
    const button = Boolean(options.hash['button']);
    const editable = Boolean(options.hash['editable']);
    if ( button && editable ) editor.append($('<a class="editor-edit"><i class="fas fa-edit"></i></a>'));
    return new Handlebars.SafeString(editor[0].outerHTML);
});
*/

Handlebars.registerHelper("json-string", (e2) => new Handlebars.SafeString(escape(JSON.stringify(e2))))

Handlebars.registerHelper("enrich", (content, options) => {
  let a= enrichthis(content, options)

console.log("\nA",a)
  return a
  const owner = Boolean(options.hash["owner"]);
 const rollData = options.hash["rollData"];
 
 const newstring = TextEditor.enrichHTML( { secrets: owner, rollData })
 console.log(content,options,rollData,newstring)
  return new Handlebars.SafeString(newstring);
});

 function enrichthis(content, options){
  const owner = Boolean(options.hash["owner"]);
  const rollData = options.hash["rollData"];
  
  const newstring = TextEditor.enrichHTML( { secrets: owner,async:true, rollData })
  console.log(content,options,rollData,newstring)
   return new Handlebars.SafeString(newstring);


}



}

