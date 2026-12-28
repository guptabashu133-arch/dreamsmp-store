/* DreamSMP Store data.
   Kits, crates and abilities are copied from the live server files
   (plugins/DreamEngine/kits.yml and plugins/Dreamcrates/crates/*.yml, 20 Dec 2026).
   Prices come live from Tebex; the numbers here are only a fallback. */
window.DS = {
  token: '15lyk-dc384f963643834f62c7bf3e90470101ef2441c3', // Tebex PUBLIC token (made to be public)
  api: 'https://headless.tebex.io/api',
  ip: 'play.dreamsmp.fun',
  discord: '',                          // Discord invite link, e.g. https://discord.gg/xxxx
  supportEmail: '',                     // support email shown on policy pages
  /* the first one that has not ended is shown (same dates as the sales in Tebex) */
  sales: [{ pct: 20, end: '2026-12-31T18:29:00Z' }],
  get sale() { return this.sales.find(s => Date.now() < new Date(s.end)) || { pct: 0, end: 0 }; },
  get salePct() { return this.sale.pct; },
  get saleEnd() { return this.sale.end; },
  saleName: 'Christmas Sale',
  inr: 90,
  bedrockPrefix: '.',

  cats: {
    ranks: { id: 3529302, name: 'Ranks', page: 'ranks.html', icon: 'nether_star', blurb: 'Rank tag + a full kit, one time only' },
    crates: { id: 3529305, name: 'Crate Keys', page: 'crates.html', icon: 'tripwire_hook', blurb: 'Custom armor, spawners and OP loot' },
    coins: { id: 3529306, name: 'Coins', page: 'coins.html', icon: 'gold_nugget', blurb: 'Spend them in the coin shop' },
    farms: { id: 3537174, name: 'Farms', page: 'farms.html', icon: 'melon_slice', blurb: 'Whole farms from one egg, 7 days only' },
    items: { id: 3529307, name: 'Items', page: 'items.html', icon: 'mace', blurb: 'Elytra, OP Mace, money and land' }
  },

  /* package id -> extra info */
  pkg: {
    7891614: { slug: 'star1', kind: 'rank', icon: 'nether_star', color: '#FFD966', short: 'Starter rank with a full diamond kit', fb: [0.79, 0.63] },
    7891626: { slug: 'star2', kind: 'rank', icon: 'nether_star', color: '#55FF55', short: 'Prot IV diamond kit and 12 spawners', fb: [4.49, 3.59] },
    7891629: { slug: 'star3', kind: 'rank', icon: 'nether_star', color: '#4DD8FF', short: 'Netherite kit with Mace, Trident and Elytra', fb: [9.99, 7.99] },
    7891630: { slug: 'star4', kind: 'rank', icon: 'nether_star', color: '#C77DFF', short: 'The best rank: Prot V netherite, 50 spawners', fb: [13.49, 10.79], hot: 'Best value' },
    7891631: { slug: 'rare', kind: 'crate', icon: 'tripwire_hook', color: '#55FFFF', short: 'Diamond gear, crystals and pearls', fb: [0.25, 0.20] },
    7891633: { slug: 'legendary', kind: 'crate', icon: 'tripwire_hook', color: '#FFAA00', short: 'Netherite gear, totems and gapples', fb: [0.49, 0.39] },
    7891634: { slug: 'spawner', kind: 'crate', icon: 'tripwire_hook', color: '#FF55FF', short: 'Win up to 4x Iron Golem or 3x Evoker spawners', fb: [0.69, 0.55] },
    7891636: { slug: 'monthly', kind: 'crate', icon: 'tripwire_hook', color: '#FF5A5A', short: 'Custom Santa Armor with abilities', fb: [1.09, 0.87], hot: 'Limited' },
    7891642: { slug: 'winter', kind: 'crate', icon: 'tripwire_hook', color: '#6EC8FF', short: 'Custom Frost Armor, the strongest set', fb: [1.39, 1.11], hot: 'Limited' },
    7909219: { slug: 'money-key', kind: 'crate', icon: 'tripwire_hook', color: '#59FF00', short: 'Every spin pays $10M to $50M in-game money', fb: [1.11, 0.89], hot: 'New' },
    7891643: { slug: 'c350', kind: 'coins', icon: 'gold_nugget', color: '#F7C948', coins: 350, short: '350 coins for the coin shop', fb: [0.59, 0.47] },
    7891645: { slug: 'c700', kind: 'coins', icon: 'gold_ingot', color: '#F7C948', coins: 700, short: '700 coins for the coin shop', fb: [1.19, 0.95] },
    7891648: { slug: 'c1500', kind: 'coins', icon: 'gold_ingot', color: '#F7C948', coins: 1500, short: '1,500 coins, popular pack', fb: [2.29, 1.83], hot: 'Popular' },
    7891651: { slug: 'c4000', kind: 'coins', icon: 'gold_block', color: '#F7C948', coins: 4000, short: '4,000 coins, best value', fb: [5.59, 4.47], hot: 'Best value' },
    7891652: { slug: 'claim', kind: 'item', icon: 'golden_shovel', color: '#FFD966', short: '+1,000 claim blocks for a bigger base', fb: [1.19, 0.95] },
    7891654: { slug: 'elytra', kind: 'item', icon: 'elytra', color: '#B9A6FF', short: 'Skip the End and fly from day one', fb: [0.89, 0.71] },
    7891658: { slug: 'mace', kind: 'item', icon: 'mace', color: '#FF7A45', short: 'Density VII, Breach VII, Wind Burst VII', fb: [0.59, 0.47], hot: 'OP' },
    7909220: { slug: 'sellwand', kind: 'item', icon: 'breeze_rod', color: '#5BC8FF', short: 'Sells a whole spawner for 2x money, 100 uses', fb: [0.56, 0.45], hot: 'New' },
    7891663: { slug: 'money', kind: 'item', icon: 'emerald', color: '#55FF55', short: '$1,000,000 in-game money', fb: [0.25, 0.20] }
  },

  /* Farms: 12 packages, sold for 7 days. end = '' until they are open; ids = Tebex packages, filled in with the packages.
     Size, speed and chests are the ones of the plugin on the server (DreamFarms). */
  farms: {
    end: '2027-01-04T18:29:00Z', days: 7,
    tiers: [{ n: 4, name: 'Industrial', inr: 400, usd: 4.44 }, { n: 5, name: 'Mega', inr: 800, usd: 8.89 }],
    ids: {
      'kelp-4': 7919021, 'kelp-5': 7919022, 'cactus-4': 7919024, 'cactus-5': 7919025, 'sugarcane-4': 7919026, 'sugarcane-5': 7919027,
      'melon-4': 7919028, 'melon-5': 7919029, 'snow-4': 7919031, 'snow-5': 7919033, 'basalt-4': 7919034, 'basalt-5': 7919035
    },
    list: {
      kelp: { name: 'Kelp', color: '#4FD1A5', icon: 'kelp', item: 'kelp', sell: 24, text: 'Glass tanks full of kelp in a sea temple.', size: [{ w: 21, d: 19, h: 48, blocks: 12118, rate: 240000, chests: 48 }, { w: 41, d: 19, h: 43, blocks: 20094, rate: 420000, chests: 96 }] },
      cactus: { name: 'Cactus', color: '#7ED957', icon: 'cactus', item: 'cactus', sell: 31, text: 'Desert tower with cactus on every floor.', size: [{ w: 21, d: 19, h: 54, blocks: 9179, rate: 180000, chests: 48 }, { w: 41, d: 19, h: 48, blocks: 15105, rate: 330000, chests: 96 }] },
      sugarcane: { name: 'Sugar Cane', color: '#A8E06C', icon: 'sugar_cane', item: 'sugar cane', sell: 42, text: 'White quartz floors, observers and pistons.', size: [{ w: 21, d: 19, h: 48, blocks: 10952, rate: 130000, chests: 48 }, { w: 41, d: 19, h: 43, blocks: 18187, rate: 240000, chests: 96 }] },
      melon: { name: 'Melon', color: '#FF6F61', icon: 'melon_slice', item: 'melons', sell: 125, text: 'Mud brick barn, melons pushed out by pistons.', size: [{ w: 21, d: 19, h: 48, blocks: 11731, rate: 43000, chests: 48 }, { w: 41, d: 19, h: 43, blocks: 19491, rate: 80000, chests: 96 }] },
      snow: { name: 'Snow', color: '#8FD3FF', icon: 'snowball', item: 'snow blocks', sell: 24, text: 'Snow golems at work behind packed ice.', size: [{ w: 21, d: 19, h: 48, blocks: 10712, rate: 240000, chests: 48 }, { w: 41, d: 19, h: 43, blocks: 17766, rate: 420000, chests: 96 }] },
      basalt: { name: 'Basalt', color: '#FF9A3C', icon: 'basalt', item: 'basalt', sell: 87, text: 'Lava, blue ice and a volcano on the roof.', size: [{ w: 21, d: 19, h: 34, blocks: 7718, rate: 115000, chests: 48 }, { w: 41, d: 19, h: 34, blocks: 14937, rate: 230000, chests: 96 }] },
    }
  },

  /* false until the perks are live on the server; ranks.html?perks shows them anyway */
  perksLive: true,
  /* shown next to the perks until they work on the server; empty it after the restart */
  perksNote: '',
  /* Rank perks on the server: [name, star1, star2, star3, star4]. '' = not included. */
  perks: [
    ["Shop sell price","1.25x","1.5x","1.75x","2x"],
    ["Spawner sell price","","1.1x","1.25x","1.5x"],
    ["Auction listings","15","20","40","75"],
    ["Free crate key every week","","1 Rare","2 Rare","1 Legendary"],
    ["Extra keys in a key-all","","","+1","+2"],
    ["Double ore drop chance","","5%","10%","20%"],
    ["Haste while mining","","","I","II"],
    ["XP boost","","1.25x","1.5x","2x"],
    ["XP kept on death","","25%","50%","100%"],
    ["/tpa and /rtp cooldown","8s","6s","None","None"],
    ["/rtpqueue and team home cooldown","25s","20s","None","None"],
    ["Teleport wait","3s","2s","None","None"],
    ["Claim blocks per hour","125","150","200","300"],
    ["Homes","4","8","12","24"],
    ["Vaults","4","8","12","24"],
    ["/craft, /anvil, /nick, /sit, /lay, /hat","Yes","Yes","Yes","Yes"],
    ["Coloured chat","Yes","Yes","Yes","Yes"],
    ["/ec, /smithingtable, /disposal, /crawl","","Yes","Yes","Yes"],
    ["/stonecutter, /grindstone, /loom","","Yes","Yes","Yes"],
    ["Coloured item names","","Yes","Yes","Yes"],
    ["Double jump at spawn, /spin","","","Yes","Yes"],
    ["Coloured nick","","","Yes","Yes"],
    ["Own join message","","","Yes","Yes"],
    ["Kill effects","","","2","All"],
    ["Fly at spawn","","","","Yes"],
    ["Particle trail","","","","Yes"],
    ["Join when the server is full","","","","Yes"]
  ],

  /* Rank kits: [item, count, name, enchants] in the order the kit gives them. */
  kits: {
    star1: [
      ['diamond_helmet', 1, '✯ Helmet', 'mending 1,protection 3,unbreaking 3'],
      ['diamond_chestplate', 1, '✯ Chestplate', 'mending 1,protection 3,unbreaking 3'],
      ['diamond_leggings', 1, '✯ Leggings', 'mending 1,protection 3,unbreaking 3'],
      ['diamond_boots', 1, '✯ Boots', 'feather_falling 3,mending 1,protection 3,unbreaking 3'],
      ['diamond_sword', 1, '✯ Sword', 'fire_aspect 1,looting 2,mending 1,sharpness 5,sweeping_edge 2,unbreaking 3'],
      ['diamond_axe', 1, '✯ Axe', 'efficiency 4,mending 1,sharpness 4,unbreaking 3'],
      ['diamond_pickaxe', 1, '✯ Pickaxe', 'efficiency 4,fortune 2,mending 1,unbreaking 3'],
      ['diamond_shovel', 1, '✯ Shovel', 'efficiency 4,mending 1,unbreaking 3'],
      ['bow', 1, '✯ Bow', 'mending 1,power 3,unbreaking 3'],
      ['shield', 1, '✯ Shield', 'mending 1,unbreaking 3'],
      ['arrow', 64], ['totem_of_undying', 2], ['golden_apple', 16], ['end_crystal', 16], ['obsidian', 16],
      ['respawn_anchor', 8], ['glowstone', 16], ['ender_pearl', 16], ['experience_bottle', 32], ['cooked_beef', 64],
      ['golden_carrot', 32], ['oak_log', 64], ['iron_ingot', 32], ['spawner', 4]
    ],
    star2: [
      ['diamond_helmet', 1, '✯✯ Helmet', 'aqua_affinity 1,mending 1,protection 4,respiration 3,unbreaking 3'],
      ['diamond_chestplate', 1, '✯✯ Chestplate', 'mending 1,protection 4,unbreaking 3'],
      ['diamond_leggings', 1, '✯✯ Leggings', 'mending 1,protection 4,swift_sneak 3,unbreaking 3'],
      ['diamond_boots', 1, '✯✯ Boots', 'depth_strider 3,feather_falling 4,mending 1,protection 4,soul_speed 3,unbreaking 3'],
      ['diamond_sword', 1, '✯✯ Sword', 'fire_aspect 2,looting 3,mending 1,sharpness 5,sweeping_edge 3,unbreaking 3'],
      ['diamond_axe', 1, '✯✯ Axe', 'efficiency 5,mending 1,sharpness 5,unbreaking 3'],
      ['diamond_pickaxe', 1, '✯✯ Pickaxe', 'efficiency 5,fortune 3,mending 1,unbreaking 3'],
      ['diamond_shovel', 1, '✯✯ Shovel', 'efficiency 5,mending 1,unbreaking 3'],
      ['bow', 1, '✯✯ Bow', 'flame 1,infinity 1,mending 1,power 5,punch 1,unbreaking 3'],
      ['crossbow', 1, '✯✯ Crossbow', 'mending 1,multishot 1,quick_charge 3,unbreaking 3'],
      ['shield', 1, '✯✯ Shield', 'mending 1,unbreaking 3'],
      ['arrow', 64], ['totem_of_undying', 3], ['enchanted_golden_apple', 2], ['golden_apple', 32], ['end_crystal', 32],
      ['obsidian', 32], ['respawn_anchor', 16], ['glowstone', 32], ['ender_pearl', 16], ['experience_bottle', 64],
      ['golden_carrot', 64], ['oak_log', 64], ['iron_ingot', 64], ['diamond', 16], ['spawner', 12]
    ],
    star3: [
      ['netherite_helmet', 1, '✯✯✯ Helmet', 'aqua_affinity 1,mending 1,protection 4,respiration 3,unbreaking 4'],
      ['netherite_chestplate', 1, '✯✯✯ Chestplate', 'mending 1,protection 4,unbreaking 4'],
      ['netherite_leggings', 1, '✯✯✯ Leggings', 'mending 1,protection 4,swift_sneak 3,unbreaking 4'],
      ['netherite_boots', 1, '✯✯✯ Boots', 'depth_strider 3,feather_falling 4,mending 1,protection 4,soul_speed 3,unbreaking 4'],
      ['netherite_sword', 1, '✯✯✯ Sword', 'fire_aspect 2,looting 3,mending 1,sharpness 6,sweeping_edge 3,unbreaking 4'],
      ['netherite_axe', 1, '✯✯✯ Axe', 'efficiency 5,mending 1,sharpness 6,unbreaking 4'],
      ['netherite_pickaxe', 1, '✯✯✯ Pickaxe', 'efficiency 6,fortune 3,mending 1,unbreaking 4'],
      ['netherite_shovel', 1, '✯✯✯ Shovel', 'efficiency 6,mending 1,unbreaking 4'],
      ['netherite_spear', 1, '✯✯✯ Spear', 'fire_aspect 2,lunge 3,mending 1,sharpness 5,unbreaking 4'],
      ['mace', 1, '✯✯✯ Mace', 'breach 4,density 5,mending 1,unbreaking 4,wind_burst 3'],
      ['trident', 1, '✯✯✯ Trident', 'channeling 1,impaling 5,loyalty 3,mending 1,unbreaking 4'],
      ['bow', 1, '✯✯✯ Bow', 'flame 1,infinity 1,mending 1,power 5,punch 2,unbreaking 4'],
      ['elytra', 1, '✯✯✯ Elytra', 'mending 1,unbreaking 4'],
      ['shield', 1, '✯✯✯ Shield', 'mending 1,unbreaking 4'],
      ['arrow', 64], ['firework_rocket', 64], ['wind_charge', 32], ['totem_of_undying', 4], ['enchanted_golden_apple', 4],
      ['golden_apple', 64], ['end_crystal', 64], ['obsidian', 64], ['respawn_anchor', 32], ['glowstone', 64],
      ['ender_pearl', 32], ['experience_bottle', 128], ['golden_carrot', 64], ['netherite_ingot', 2], ['diamond', 32], ['spawner', 25]
    ],
    star4: [
      ['netherite_helmet', 1, '✯✯✯✯ Helmet', 'aqua_affinity 1,mending 1,protection 5,respiration 3,unbreaking 5'],
      ['netherite_chestplate', 1, '✯✯✯✯ Chestplate', 'mending 1,protection 5,unbreaking 5'],
      ['netherite_leggings', 1, '✯✯✯✯ Leggings', 'mending 1,protection 5,swift_sneak 3,unbreaking 5'],
      ['netherite_boots', 1, '✯✯✯✯ Boots', 'depth_strider 3,feather_falling 5,mending 1,protection 5,soul_speed 3,unbreaking 5'],
      ['netherite_sword', 1, '✯✯✯✯ Sword', 'fire_aspect 3,looting 4,mending 1,sharpness 7,sweeping_edge 4,unbreaking 5'],
      ['netherite_axe', 1, '✯✯✯✯ Axe', 'efficiency 6,mending 1,sharpness 7,unbreaking 5'],
      ['netherite_pickaxe', 1, '✯✯✯✯ Pickaxe', 'efficiency 7,fortune 4,mending 1,unbreaking 5'],
      ['netherite_shovel', 1, '✯✯✯✯ Shovel', 'efficiency 7,mending 1,unbreaking 5'],
      ['netherite_spear', 1, '✯✯✯✯ Spear', 'fire_aspect 3,lunge 4,mending 1,sharpness 7,unbreaking 5'],
      ['mace', 1, '✯✯✯✯ Mace', 'breach 5,density 7,fire_aspect 3,mending 1,unbreaking 5,wind_burst 4'],
      ['trident', 1, '✯✯✯✯ Trident', 'channeling 1,impaling 6,loyalty 4,mending 1,unbreaking 5'],
      ['bow', 1, '✯✯✯✯ Bow', 'flame 1,infinity 1,mending 1,power 6,punch 2,unbreaking 5'],
      ['elytra', 1, '✯✯✯✯ Elytra', 'mending 1,unbreaking 5'],
      ['shield', 1, '✯✯✯✯ Shield', 'mending 1,unbreaking 5'],
      ['arrow', 64], ['firework_rocket', 64], ['wind_charge', 64], ['totem_of_undying', 5], ['enchanted_golden_apple', 16],
      ['golden_apple', 64], ['end_crystal', 64], ['obsidian', 64], ['respawn_anchor', 32], ['glowstone', 64],
      ['ender_pearl', 32], ['experience_bottle', 64], ['golden_carrot', 64], ['beacon', 1], ['shulker_box', 2], ['spawner', 50]
    ]
  },

  ranks: {
    star1: { name: '1 Star', stars: '✯', color: '#FFD966', pkg: 7891614 },
    star2: { name: '2 Star', stars: '✯✯', color: '#55FF55', pkg: 7891626 },
    star3: { name: '3 Star', stars: '✯✯✯', color: '#4DD8FF', pkg: 7891629 },
    star4: { name: '4 Star', stars: '✯✯✯✯', color: '#C77DFF', pkg: 7891630 }
  },

  /* Crates: [name, chance %, tier, item, amount, enchants] */
  crates: {
    rare: { name: 'Rare Crate', key: 'Rare Key', color: '#55FFFF', pkg: 7891631, loot: [
      ['Diamond Helmet', 5, 'RARE', 'diamond_helmet', 1, 'protection 4,unbreaking 3,mending 1,respiration 3,aqua_affinity 1'],
      ['Diamond Chestplate', 5, 'RARE', 'diamond_chestplate', 1, 'protection 4,unbreaking 3,mending 1'],
      ['Diamond Leggings', 5, 'RARE', 'diamond_leggings', 1, 'protection 4,unbreaking 3,mending 1,swift_sneak 3'],
      ['Diamond Boots', 5, 'RARE', 'diamond_boots', 1, 'protection 4,unbreaking 3,mending 1,feather_falling 4,depth_strider 3,soul_speed 3'],
      ['Diamond Sword', 5, 'EPIC', 'diamond_sword', 1, 'sharpness 5,fire_aspect 2,looting 3,sweeping_edge 3,unbreaking 3,mending 1'],
      ['Diamond Pickaxe', 6, 'RARE', 'diamond_pickaxe', 1, 'efficiency 5,fortune 3,unbreaking 3,mending 1'],
      ['Diamond Axe', 5, 'RARE', 'diamond_axe', 1, 'sharpness 5,efficiency 5,unbreaking 3,mending 1'],
      ['Diamond Spear', 4, 'EPIC', 'diamond_spear', 1, 'sharpness 4,lunge 2,unbreaking 3,mending 1'],
      ['Diamond Shovel', 5, 'RARE', 'diamond_shovel', 1, 'efficiency 5,unbreaking 3,mending 1'],
      ['Shield', 5, 'RARE', 'shield', 1, 'unbreaking 3,mending 1'],
      ['Obsidian', 10, 'UNCOMMON', 'obsidian', 64], ['Glowstone', 8, 'UNCOMMON', 'glowstone', 64],
      ['End Crystal', 7, 'RARE', 'end_crystal', 64], ['Respawn Anchor', 6, 'RARE', 'respawn_anchor', 32],
      ['Golden Apple', 8, 'RARE', 'golden_apple', 32], ['Bottle o\' Enchanting', 7, 'UNCOMMON', 'experience_bottle', 64],
      ['Ender Pearl', 4, 'RARE', 'ender_pearl', 16]
    ] },
    legendary: { name: 'Legendary Crate', key: 'Legendary Key', color: '#FFAA00', pkg: 7891633, loot: [
      ['Netherite Helmet', 4, 'LEGENDARY', 'netherite_helmet', 1, 'protection 4,fire_protection 4,projectile_protection 4,unbreaking 3,mending 1,respiration 3,aqua_affinity 1'],
      ['Netherite Chestplate', 4, 'LEGENDARY', 'netherite_chestplate', 1, 'protection 4,fire_protection 4,projectile_protection 4,unbreaking 3,mending 1'],
      ['Netherite Leggings', 4, 'LEGENDARY', 'netherite_leggings', 1, 'protection 4,fire_protection 4,projectile_protection 4,unbreaking 3,mending 1,swift_sneak 3'],
      ['Netherite Boots', 4, 'LEGENDARY', 'netherite_boots', 1, 'protection 4,fire_protection 4,projectile_protection 4,unbreaking 3,mending 1,feather_falling 4,depth_strider 3,soul_speed 3'],
      ['Netherite Sword', 4, 'LEGENDARY', 'netherite_sword', 1, 'sharpness 5,fire_aspect 2,looting 3,sweeping_edge 3,unbreaking 3,mending 1'],
      ['Netherite Axe', 5, 'EPIC', 'netherite_axe', 1, 'sharpness 5,efficiency 5,unbreaking 3,mending 1'],
      ['Netherite Spear', 4, 'LEGENDARY', 'netherite_spear', 1, 'sharpness 5,lunge 3,fire_aspect 2,unbreaking 3,mending 1'],
      ['Netherite Pickaxe', 5, 'EPIC', 'netherite_pickaxe', 1, 'efficiency 5,fortune 3,unbreaking 3,mending 1'],
      ['Golden Apple', 10, 'EPIC', 'golden_apple', 64], ['Enchanted Golden Apple', 5, 'LEGENDARY', 'enchanted_golden_apple', 2],
      ['Villager Spawn Egg', 6, 'EPIC', 'villager_spawn_egg', 1], ['Totem of Undying', 7, 'EPIC', 'totem_of_undying', 1],
      ['Ender Pearl', 8, 'RARE', 'ender_pearl', 16], ['Bottle o\' Enchanting', 8, 'RARE', 'experience_bottle', 64],
      ['Netherite Ingot', 4, 'LEGENDARY', 'netherite_ingot', 1], ['End Crystal', 7, 'RARE', 'end_crystal', 64],
      ['Respawn Anchor', 6, 'RARE', 'respawn_anchor', 32], ['Wind Charge', 5, 'RARE', 'wind_charge', 16]
    ] },
    spawner: { name: 'Spawner Crate', key: 'Spawner Key', color: '#FF55FF', pkg: 7891634, loot: [
      ['Pig Spawner', 8, 'COMMON', 'spawner', 1], ['Pig Spawner', 3, 'UNCOMMON', 'spawner', 8],
      ['Cow Spawner', 8, 'COMMON', 'spawner', 1], ['Cow Spawner', 3, 'UNCOMMON', 'spawner', 8],
      ['Chicken Spawner', 8, 'COMMON', 'spawner', 1], ['Chicken Spawner', 3, 'UNCOMMON', 'spawner', 8],
      ['Sheep Spawner', 6, 'COMMON', 'spawner', 1], ['Sheep Spawner', 2, 'UNCOMMON', 'spawner', 8],
      ['Zombie Spawner', 7, 'COMMON', 'spawner', 1], ['Zombie Spawner', 3, 'RARE', 'spawner', 8],
      ['Skeleton Spawner', 7, 'COMMON', 'spawner', 1], ['Skeleton Spawner', 3, 'RARE', 'spawner', 8],
      ['Spider Spawner', 6, 'UNCOMMON', 'spawner', 1], ['Spider Spawner', 2, 'RARE', 'spawner', 8],
      ['Cave Spider Spawner', 5, 'UNCOMMON', 'spawner', 1], ['Cave Spider Spawner', 2, 'RARE', 'spawner', 8],
      ['Creeper Spawner', 5, 'RARE', 'spawner', 1], ['Creeper Spawner', 2, 'EPIC', 'spawner', 4],
      ['Slime Spawner', 4, 'RARE', 'spawner', 1], ['Slime Spawner', 1.5, 'EPIC', 'spawner', 4],
      ['Magma Cube Spawner', 4, 'RARE', 'spawner', 1], ['Magma Cube Spawner', 1.5, 'EPIC', 'spawner', 4],
      ['Blaze Spawner', 3, 'EPIC', 'spawner', 1], ['Blaze Spawner', 1, 'LEGENDARY', 'spawner', 4],
      ['Enderman Spawner', 3, 'EPIC', 'spawner', 1], ['Enderman Spawner', 1, 'LEGENDARY', 'spawner', 4],
      ['Witch Spawner', 2, 'EPIC', 'spawner', 1], ['Witch Spawner', 0.8, 'LEGENDARY', 'spawner', 4],
      ['Iron Golem Spawner', 2, 'LEGENDARY', 'spawner', 1], ['Iron Golem Spawner', 0.8, 'LEGENDARY', 'spawner', 4],
      ['Guardian Spawner', 1.5, 'LEGENDARY', 'spawner', 1], ['Breeze Spawner', 1, 'LEGENDARY', 'spawner', 1],
      ['★ Evoker Spawner', 0.6, 'MYTHIC', 'spawner', 1], ['★★ Evoker Spawner', 0.2, 'MYTHIC', 'spawner', 3]
    ] },
    monthly: { name: 'Santa Crate', key: 'Santa Key', color: '#FF5A5A', pkg: 7891636, set: 'santa',
      abilities: [
        ['Chestplate', 'Fire Resistance + Speed I while worn'],
        ['Sword', 'Strength II while held'],
        ['Frozen Strike', 'Hits freeze the target for 1.5 seconds']
      ],
      loot: [
      ['Santa Helmet', 4, 'LEGENDARY', 'santa_helmet', 1, 'protection 5,fire_protection 5,projectile_protection 5,unbreaking 4,mending 1,respiration 4,aqua_affinity 1'],
      ['Santa Chestplate', 4, 'LEGENDARY', 'santa_chestplate', 1, 'protection 5,fire_protection 5,projectile_protection 5,unbreaking 4,mending 1'],
      ['Santa Leggings', 4, 'LEGENDARY', 'santa_leggings', 1, 'protection 5,fire_protection 5,projectile_protection 5,unbreaking 4,mending 1,swift_sneak 4'],
      ['Santa Boots', 4, 'LEGENDARY', 'santa_boots', 1, 'protection 5,fire_protection 5,projectile_protection 5,unbreaking 4,mending 1,feather_falling 5,depth_strider 4,soul_speed 4,frost_walker 3'],
      ['Santa Sword', 4, 'SPECIAL', 'santa_sword', 1, 'sharpness 6,smite 6,bane_of_arthropods 6,fire_aspect 3,looting 4,sweeping_edge 4,unbreaking 4,mending 1'],
      ['Santa Spear', 4, 'SPECIAL', 'netherite_spear', 1, 'sharpness 6,lunge 3,fire_aspect 2,unbreaking 4,mending 1'],
      ['Santa Mace', 3, 'SPECIAL', 'mace', 1, 'density 5,breach 3,wind_burst 2,unbreaking 3,mending 1'],
      ['Santa Axe', 4, 'LEGENDARY', 'santa_axe', 1, 'sharpness 6,efficiency 6,unbreaking 4,mending 1'],
      ['Santa Pickaxe', 4, 'LEGENDARY', 'santa_pickaxe', 1, 'efficiency 6,fortune 4,unbreaking 4,mending 1'],
      ['Elytra', 3, 'SPECIAL', 'elytra', 1, 'unbreaking 3,mending 1'],
      ['Enchanted Golden Apple', 6, 'LEGENDARY', 'enchanted_golden_apple', 4], ['Golden Apple', 9, 'EPIC', 'golden_apple', 64],
      ['Totem of Undying', 7, 'EPIC', 'totem_of_undying', 1], ['Villager Spawn Egg', 6, 'EPIC', 'villager_spawn_egg', 2],
      ['Netherite Ingot', 5, 'EPIC', 'netherite_ingot', 2], ['End Crystal', 7, 'RARE', 'end_crystal', 64],
      ['Firework Rocket', 6, 'RARE', 'firework_rocket', 64], ['Blaze Spawner', 5, 'EPIC', 'spawner', 4],
      ['Enderman Spawner', 5, 'EPIC', 'spawner', 4], ['Iron Golem Spawner', 4, 'LEGENDARY', 'spawner', 2],
      ['★ Evoker Spawner', 1, 'MYTHIC', 'spawner', 1]
    ] },
    winter: { name: 'Frost Crate', key: 'Frost Key', color: '#6EC8FF', pkg: 7891642, set: 'frost',
      abilities: [
        ['Chestplate', 'Fire Resistance + Speed I while worn'],
        ['Sword', 'Strength II while held'],
        ['Glacial Strike', 'Hits freeze the target for 2 seconds + Poison II']
      ],
      loot: [
      ['Frost Helmet', 4, 'LEGENDARY', 'frost_helmet', 1, 'protection 6,fire_protection 6,projectile_protection 6,unbreaking 5,mending 1,respiration 5,aqua_affinity 1'],
      ['Frost Chestplate', 4, 'LEGENDARY', 'frost_chestplate', 1, 'protection 6,fire_protection 6,projectile_protection 6,unbreaking 5,mending 1'],
      ['Frost Leggings', 4, 'LEGENDARY', 'frost_leggings', 1, 'protection 6,fire_protection 6,projectile_protection 6,unbreaking 5,mending 1,swift_sneak 5'],
      ['Frost Boots', 4, 'LEGENDARY', 'frost_boots', 1, 'protection 6,fire_protection 6,projectile_protection 6,unbreaking 5,mending 1,feather_falling 6,depth_strider 5,soul_speed 5,frost_walker 4'],
      ['Frost Sword', 3, 'MYTHIC', 'frost_sword', 1, 'sharpness 7,smite 7,bane_of_arthropods 7,fire_aspect 4,looting 5,sweeping_edge 5,unbreaking 5,mending 1'],
      ['Frost Spear', 3, 'MYTHIC', 'netherite_spear', 1, 'sharpness 7,lunge 4,fire_aspect 3,unbreaking 5,mending 1'],
      ['Frost Mace', 3, 'MYTHIC', 'mace', 1, 'density 6,breach 4,wind_burst 3,fire_aspect 2,unbreaking 5,mending 1'],
      ['Frost Axe', 4, 'LEGENDARY', 'frost_axe', 1, 'sharpness 7,efficiency 7,unbreaking 5,mending 1'],
      ['Frost Pickaxe', 4, 'LEGENDARY', 'frost_pickaxe', 1, 'efficiency 7,fortune 5,unbreaking 5,mending 1'],
      ['Trident', 3, 'LEGENDARY', 'trident', 1, 'loyalty 3,impaling 5,channeling 1,unbreaking 5,mending 1'],
      ['Elytra', 3, 'LEGENDARY', 'elytra', 1, 'unbreaking 5,mending 1'],
      ['Enchanted Golden Apple', 5, 'LEGENDARY', 'enchanted_golden_apple', 8], ['Golden Apple', 7, 'EPIC', 'golden_apple', 64],
      ['Totem of Undying', 6, 'EPIC', 'totem_of_undying', 1], ['Villager Spawn Egg', 5, 'EPIC', 'villager_spawn_egg', 4],
      ['Netherite Block', 3, 'LEGENDARY', 'netherite_block', 1], ['Beacon', 3, 'LEGENDARY', 'beacon', 1],
      ['End Crystal', 6, 'RARE', 'end_crystal', 64], ['Wind Charge', 5, 'RARE', 'wind_charge', 64],
      ['Firework Rocket', 5, 'RARE', 'firework_rocket', 64], ['Shulker Box', 4, 'EPIC', 'shulker_box', 1],
      ['Blaze Spawner', 4, 'EPIC', 'spawner', 8], ['Iron Golem Spawner', 3, 'LEGENDARY', 'spawner', 4],
      ['★ Evoker Spawner', 1, 'MYTHIC', 'spawner', 2], ['$5,000,000 Money', 4, 'LEGENDARY', 'gold_block', 1]
    ] },
    'money-key': { name: 'Money Crate', key: 'Money Key', color: '#59FF00', pkg: 7909219, loot: [
      ['$10,000,000', 55, 'COMMON', 'gold_ingot', 1], ['$20,000,000', 25, 'RARE', 'gold_block', 1],
      ['$30,000,000', 12, 'EPIC', 'emerald', 1], ['$40,000,000', 6, 'LEGENDARY', 'emerald_block', 1],
      ['★ $50,000,000', 2, 'MYTHIC', 'diamond', 1]
    ] }
  },

  /* Single items shown on the Items page */
  items: {
    mace: ['mace', 1, '⚔ OP Mace', 'density 7,breach 7,wind_burst 7'],
    elytra: ['elytra', 1, 'Elytra', ''],
    claim: ['golden_shovel', 1, '1,000 Claim Blocks', ''],
    money: ['emerald', 1, '$1,000,000 Money', '']
  }
};
/* one entry per farm package, so cart and cards know them like every other package */
(() => {
  const F = DS.farms;
  for (const [k, f] of Object.entries(F.list)) F.tiers.forEach((t, i) => {
    const slug = k + '-' + t.n, id = F.ids[slug]; if (!id) return;
    DS.pkg[id] = { slug, kind: 'farm', icon: f.icon, color: f.color, inr: t.inr, short: 'About ' + f.size[i].rate.toLocaleString('en-US') + ' ' + f.item + ' per hour', fb: [t.usd, t.usd], hot: F.days + ' days only' };
  });
})();
