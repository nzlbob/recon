
import { ROF, attackMod, weaponType } from "./recon-tables.js";


export async function rifleMessage(token, item, targetData,flags) {
  const actor = token.actor
  let chatTemplate = "systems/recon/templates/sidebar/rifle.hbs";
  const noSound = false
  console.log("getRollData()", token, actor.getRollData())

  const chatMessage = true;
  item.system.attributes.broad
  const baseskill = item.system.attributes.broad ? item : actor.items.find(skillitem => (skillitem.name === item.system.attributes.baseSkill) && (skillitem.type === "skill"));
  
  console.log("baseskill()", baseskill)
  const weapontype = weaponType(baseskill)

  console.log(weapontype, baseskill.name.toLowerCase(),targetData)
  let maxrange = 1
  targetData.targetstring = ""
  for (let target of targetData.targets) {
    maxrange = Math.max(maxrange, target.range)
    if(!targetData.targetstring) {targetData.targetstring = target.token.id;}
    else {
    targetData.targetstring +=",";
    targetData.targetstring += target.token.id;;
    }
    
console.log(target.token.id,target,targetData.targetstring)

  }

  const attackModData = attackMod(weapontype, maxrange)

  console.log(token, item, targetData,weapontype)
  console.log(maxrange, attackModData)

  const rollData =
  {
    // Thuis Bit is Chat window variables 
    user: game.user._id,
    //formula: rollOrd.formula,
    tooltip: "tip",  //await rollOrd.getTooltip(),
    //total: rollOrd.total,
    //damage: damage,
    //rolls: rollOrd,
    item: item,
    isThrown: item.isThrown,
    targetData: targetData,
    attackModData: attackModData,
    skill: item,
    token: token,
    flags:flags

  }


  const chatData = {
    user: game.user._id,
    type: CONST.CHAT_MESSAGE_TYPES.ROLL,
    sound: noSound ? null : CONFIG.sounds.dice,

    speaker: { token: token.id, alias: token.name, actor: actor },
    //flavor: flavor,
    //rollMode: rollMode,
    //rolls: rollOrd,
    flags: { itemId: item.id },
    content: await renderTemplate(chatTemplate, rollData),
    //useCustomContent: true,
  };

  if (chatMessage) ChatMessage.create(chatData);
}


export async function grenadeMessage(token, item, templateData) {
  const actor = token.actor
  let chatTemplate = "systems/recon/templates/sidebar/grenade.hbs";
  const noSound = false
  console.log("getRollData()", token, actor.getRollData())

  const chatMessage = true;
  const formula = "1d100"
  const rollOrd = Roll.create(formula, actor, actor.getRollData());
  await rollOrd.evaluate({ async: true });

  let launchertype = "launcher"
  if (item.isThrown) launchertype = "grenade";


  const skill = actor.items.find(skillitem => (skillitem.name === item.system.skill) && (skillitem.type === "skill"));

  const baseskill = skill.system.attributes.broad? skill : actor.items.find(skillitem => (skillitem.name === skill.system.attributes.baseSkill) && (skillitem.type === "skill"));

  if (baseskill.name.toLowerCase().includes("rocket")) launchertype = "rocket";
  if (baseskill.name.toLowerCase().includes("anti-tank")) launchertype = "rocket";
  console.log(launchertype, baseskill.name.toLowerCase())


  const attackModData = attackMod(launchertype, templateData.range)

  const damage = {
    full: rollOrd.total,
    twothird: Math.floor(rollOrd.total * 2 / 3),
    half: Math.floor(rollOrd.total / 2),
    onethird: Math.floor(rollOrd.total / 3)
  }

  const rollData =
  {
    // Thuis Bit is Chat window variables 
    user: game.user._id,
    formula: rollOrd.formula,
    tooltip: await rollOrd.getTooltip(),
    total: rollOrd.total,
    damage: damage,
    rolls: rollOrd,
    item: item,
    isThrown: item.isThrown,
    templateData: templateData,
    attackModData: attackModData,
    skill: skill,
    token: token

  }


  const flags = { itemId: item.id }
  const chatData = {
    user: game.user._id,
    type: CONST.CHAT_MESSAGE_TYPES.ROLL,
    sound: noSound ? null : CONFIG.sounds.dice,

    speaker: { token: token.id, alias: token.name, actor: actor },
    //flavor: flavor,
    //rollMode: rollMode,
    rolls: rollOrd,
    flags: flags,
    content: await renderTemplate(chatTemplate, rollData),
    //useCustomContent: true,
  };

  if (chatMessage) ChatMessage.create(chatData);

}
//-----------------------------------------------
/**
 * 
 * @param {*} targetData 
 */

export async function explosionMessage(targetData, item, token) {
  const actor = item.actor
  let chatTemplate = "systems/recon/templates/sidebar/explosive-damage.hbs";
  const noSound = false


  const chatMessage = true;




  const damage = {
  }

  const chatTemplateData =
  {
    // Thuis Bit is Chat window variables 
    user: game.user._id,
    formula: "",
    tooltip: "Tooltip",
    item: item,
    damage: damage,
    // item: item,
    isThrown: true,
    targetData: targetData,


  }

  const flags = { itemId: null  } //item.id
  const chatData = {
    user: game.user._id,
   // type: CONST.CHAT_MESSAGE_STYLES.ROLL,
    sound: noSound ? null : CONFIG.sounds.dice,

    speaker: { token: token.id, alias: item.name + " ", actor: actor },
    //flavor: flavor,
    //rollMode: rollMode,
    rolls: {},
    flags: flags,
    content: await renderTemplate(chatTemplate, chatTemplateData),
    //useCustomContent: true,
  };

  if (chatMessage) ChatMessage.create(chatData);





}