
import { ReconItemSheet } from "./item-sheet.js";


export class ReconItemSheetFull extends ReconItemSheet {

  /**
   * Return a dynamic reference to the HTML template path used to render this Item Sheet
   * @return {string}
   */
  get template() {
    const path = "systems/recon/templates/items";
    return `${path}/${this.item.type}_full.html`;
  }
}