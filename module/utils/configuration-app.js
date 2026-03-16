


 /**
 * An application responsible for configuring how dice are rolled and evaluated.
 */
export class ConfigurationApp extends FormApplication {
    /** @inheritDoc */
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "date-config",
        template: "systems/recon/templates/setup/date-config.html",
        title: "Set Date",
        width: 300
      });
    }
  
    /* -------------------------------------------- */
  
    /** @inheritDoc */
    getData(options={}) {
      const date = game.settings.get("recon", "currentDate");
      const context = super.getData(options);
      
      context.test = "test";
      context.date = date
      console.log(context,game.settings.get("recon", "currentDate"));
      return context;
    }
  
    /* -------------------------------------------- */
  
    /** @override */
    async _updateObject(event, formData) {
    //  const config = game.settings.get("recon", "currentDate");
      console.log(event, formData);
     // foundry.utils.mergeObject(config, formData);
      return game.settings.set("recon", "currentDate", formData.date);
    }
    /**
     * The Calendar configuration constructor
     */
    constructor() {
      super({});
  }
    render(force = true, options = {}) {
      return super.render(force, options);
      
  }



  }