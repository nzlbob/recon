


export class reconSettings extends foundry.applications.sidebar.tabs.Settings {

 /** @override */
 static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "settings",
      template: "systems/recon/templates/sidebar/settings.html",
      title: "Settings",

    });
  }

  async getData(options={}) {
    const context = await super.getData(options);

context.testpoint = true
const gameDate = new Date(game.settings.get("recon", "currentDate"))
const formattedgameDate = gameDate.toISOString().split('T')[0];
context.gameDate = gameDate
context.currentDate = formattedgameDate

console.log(gameDate, formattedgameDate)

return context
  }

  /* -------------------------------------------- */
// when this was on it would regen all item damage when ? why???
  /** @override */
  xactivateListeners(html) {
    html.find("button[data-action]").click(this._onSettingsButton.bind(this));
    html.find(".notification-pip.update").click(this._onUpdateNotificationClick.bind(this));
    html.find(".date").change(this._onUpdateDate.bind(this));
  }
  _onUpdateDate(event){
   const date =  event.currentTarget.value
   // console.log(this)
    game.settings.set("recon", "currentDate",date)
 this.render(true)

  }

}

/**
 * @typedef {FormApplicationOptions} WorldConfigOptions
 * @property {boolean} [create=false]  Whether the world is being created or updated.
 */

/**
 * The World Management setup application
 * @param {World} object                      The world being configured.
 * @param {WorldConfigOptions} [options]      Application configuration options.
 */
const BaseWorldConfig = globalThis.WorldConfig
  ?? globalThis.foundry?.applications?.setup?.WorldConfig
  ?? globalThis.foundry?.applications?.setup?.WorldConfiguration
  ?? globalThis.foundry?.applications?.api?.ApplicationV2;

export class ReconWorldConfig extends BaseWorldConfig {
  /**
   * @override
   * @returns {WorldConfigOptions}
   */
  static get defaultOptions() {
    const parentOptions = super.defaultOptions ?? super.DEFAULT_OPTIONS ?? {};
    return foundry.utils.mergeObject(parentOptions, {
      id: "world-config",
      template: "systems/recon/templates/setup/world-config.hbs",
      width: 620,
      height: "auto",
      create: false,
      test: true
    });
  }
}

/**
 * The Application responsible for displaying and editing the client and world settings for this world.
 * This form renders the settings defined via the game.settings.register API which have config = true
 */
export class ReconSettingsConfig extends foundry.applications.settings.SettingsConfig {

  /** @override */
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      title: game.i18n.localize("SETTINGS.Title"),
      id: "client-settings",
      categoryTemplate: "templates/sidebar/apps/settings-config-category.html",
      submitButton: true
    });
  }
}