const ASSET_BASE =
  "https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.21.8/assets/minecraft/textures";

const TEXTURE_ALIASES: Record<string, string> = {
  grass_block: "block/grass_block_side",
  dirt_path: "block/dirt_path_top",
  podzol: "block/podzol_side",
  mycelium: "block/mycelium_side",
  crimson_nylium: "block/crimson_nylium_side",
  warped_nylium: "block/warped_nylium_side",
  oak_log: "block/oak_log",
  spruce_log: "block/spruce_log",
  birch_log: "block/birch_log",
  jungle_log: "block/jungle_log",
  acacia_log: "block/acacia_log",
  dark_oak_log: "block/dark_oak_log",
  mangrove_log: "block/mangrove_log",
  cherry_log: "block/cherry_log",
  pale_oak_log: "block/pale_oak_log",
  crimson_stem: "block/crimson_stem",
  warped_stem: "block/warped_stem",
  bamboo_block: "block/bamboo_block",
  melon: "block/melon_side",
  pumpkin: "block/pumpkin_side",
  carved_pumpkin: "block/carved_pumpkin",
  jack_o_lantern: "block/jack_o_lantern",
  hay_block: "block/hay_block_side",
  bone_block: "block/bone_block_side",
  dried_kelp_block: "block/dried_kelp_side",
  furnace: "block/furnace_front",
  smoker: "block/smoker_front",
  blast_furnace: "block/blast_furnace_front",
  dispenser: "block/dispenser_front",
  dropper: "block/dropper_front",
  observer: "block/observer_front",
  piston: "block/piston_side",
  sticky_piston: "block/piston_top_sticky",
  crafting_table: "block/crafting_table_front",
  cartography_table: "block/cartography_table_side1",
  fletching_table: "block/fletching_table_front",
  smithing_table: "block/smithing_table_front",
  loom: "block/loom_front",
  barrel: "block/barrel_side",
  composter: "block/composter_side",
  lectern: "block/lectern_front",
  bee_nest: "block/bee_nest_side",
  beehive: "block/beehive_side",
  enchanted_golden_apple: "item/golden_apple",
  totem_of_undying: "item/totem_of_undying",
  filled_map: "item/filled_map",
  written_book: "item/written_book",
  firework_rocket: "item/firework_rocket",
  firework_star: "item/firework_star",
};

function normalizeId(...values: Array<string | null | undefined>): string {
  for (const value of values) {
    if (!value) continue;
    const id = value
      .trim()
      .toLowerCase()
      .replace(/^minecraft:/, "")
      .replace(/^(item|block|items|blocks)\//, "")
      .replace(/-/g, "_");
    if (id && id !== "air") return id;
  }
  return "";
}

function asset(path: string): string {
  return `${ASSET_BASE}/${path}.png`;
}

export function getVanillaTextureCandidates(
  material?: string | null,
  itemId?: string | null,
  providedTexture?: string | null,
): string[] {
  const id = normalizeId(material, itemId);
  const urls: string[] = [];
  const seen = new Set<string>();
  const add = (url?: string | null) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    urls.push(url);
  };

  if (!id) {
    if (providedTexture?.startsWith("http")) add(providedTexture);
    return urls;
  }

  const alias = TEXTURE_ALIASES[id];
  if (alias) add(asset(alias));

  if (id.endsWith("_spawn_egg")) {
    add(asset(`item/${id}`));
    add(asset("item/spawn_egg"));
    if (providedTexture?.startsWith("http")) add(providedTexture);
    return urls;
  }

  if (id === "potion" || id.endsWith("_potion")) {
    if (id.includes("splash")) add(asset("item/splash_potion"));
    else if (id.includes("lingering")) add(asset("item/lingering_potion"));
    else add(asset("item/potion"));
  }

  add(asset(`item/${id}`));

  if (!looksLikeItem(id)) {
    add(asset(`block/${id}`));
    add(asset(`block/${id}_side`));
    add(asset(`block/${id}_front`));
    add(asset(`block/${id}_top`));
  }

  if (providedTexture?.startsWith("http")) add(providedTexture);
  return urls;
}

function looksLikeItem(id: string): boolean {
  return (
    /_(sword|pickaxe|axe|shovel|hoe|helmet|chestplate|leggings|boots|horse_armor|spawn_egg|ingot|nugget|stew|soup|seeds|boat|minecart|bucket|potion|arrow|sherd)$/.test(
      id,
    ) ||
    /^(potion|splash_potion|lingering_potion|tipped_arrow|spectral_arrow|enchanted_book|written_book|map|filled_map|stick|bowl|string|gunpowder|redstone|sugar|wheat|bone|egg|ender_pearl|ender_eye|blaze_rod|nether_star|totem_of_undying|elytra|trident|shield|bow|crossbow|fishing_rod|shears|saddle|name_tag|lead|paper|book|clock|compass|recovery_compass|spyglass|brush|goat_horn|music_disc_)/.test(
      id,
    )
  );
}

export function getVanillaTextureUrl(material: string): string | undefined {
  return getVanillaTextureCandidates(material)[0];
}

export function getPlayerAvatarUrl(username: string, size = 64): string {
  return `https://mc-heads.net/avatar/${encodeURIComponent(username)}/${size}`;
}

export const ITEM_ACCENTS: Record<string, string> = {
  DIAMOND: "#4aedd9",
  EMERALD: "#2ecc71",
  GOLD_INGOT: "#f1c40f",
  IRON_INGOT: "#c0c0c0",
  NETHERITE_INGOT: "#4a3b36",
  NETHERITE_SWORD: "#5a463c",
  NETHERITE_PICKAXE: "#5a463c",
  NETHERITE_BOOTS: "#5a463c",
  DIAMOND_PICKAXE: "#4aedd9",
  DIAMOND_HELMET: "#4aedd9",
  DIAMOND_CHESTPLATE: "#4aedd9",
  REDSTONE: "#e74c3c",
  ELYTRA: "#8e7a6b",
  GOLDEN_APPLE: "#f4d03f",
  ENCHANTED_GOLDEN_APPLE: "#f39c12",
  ENCHANTED_BOOK: "#9b59b6",
  POTION: "#9b59b6",
  SPLASH_POTION: "#e74c3c",
  OAK_LOG: "#8b5a2b",
  WHEAT: "#d4b45a",
  WHEAT_SEEDS: "#8fbf4a",
  SUGAR_CANE: "#5d9b4a",
  BREAD: "#c9a66b",
  CAKE: "#f3c6d3",
  COOKED_BEEF: "#8b3a2a",
  ENDER_PEARL: "#1abc9c",
  TOTEM_OF_UNDYING: "#f1c40f",
  BEACON: "#7fdbda",
  OBSIDIAN: "#3d2b5e",
  TRIDENT: "#56c7c4",
  BOW: "#8b5a2b",
  SHIELD: "#7f6a4a",
  PAINTING: "#c4a574",
};
