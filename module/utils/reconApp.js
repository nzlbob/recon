export class ReconApplication extends Application {
 /* -------------------------------------------- */

  /** @override */
  activateListeners(html) {
    console.log("BreakTimeApplication.activateListeners",html);
    html.find("button[data-action]").click(this._onSettingsButton.bind(this));
    html.find(".notification-pip.update").click(this._onUpdateNotificationClick.bind(this));
    html.find(".date").change(this._onUpdateDate.bind(this));
  }

}