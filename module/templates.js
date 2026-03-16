/**
 * Define a set of template paths to pre-load
 * Pre-loaded templates are compiled and cached for fast access when rendering
 * @return {Promise}
 */
export const preloadHandlebarsTemplates = async function() {

  // Define template paths to load
  const templatePaths = [
    // Attribute list partial.
   // "systems/recon/templates/parts/sheet-attributes.html",
   // "systems/recon/templates/parts/sheet-groups.html",
  // Actor Sheet Partials
// "systems/recon/templates/actors/parts/actor-biography.html",
"systems/recon/templates/actors/parts/actor-records-item.html",
"systems/recon/templates/actors/parts/actor-records.html",
"systems/recon/templates/actors/parts/actor-inventory-item.html",
"systems/recon/templates/actors/parts/actor-inventory.html",
"systems/recon/templates/actors/parts/actor-skills-item.html",
"systems/recon/templates/actors/parts/actor-skills.html",
      // Item Sheet Partials
     // "systems/Alternityd100/templates/items/parts/item-action.html",
  
  ];

  // Load the template parts

  //console.log(loadTemplates(templatePaths),"\n\n\n\nfstdfgsd")
  return loadTemplates(templatePaths);
};