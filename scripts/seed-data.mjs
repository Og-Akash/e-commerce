/**
 * The starting catalogue: 3 categories, 60 products and the delivery rates.
 * Made-up goods to build and test with. Prices are in rupees; scripts/seed.mjs
 * stores them as paise. Pictures are the licensed stand-ins in public/photos
 * (credits.json). Replace goods and pictures in the admin before selling.
 */

const photo = (file, alt, position) => ({
  src: `/photos/photo-${file}.jpg`,
  alt,
  position,
});

const photos = {
  creamLamp: photo("d88-960", "Cream table lamp with a ceramic base in low sunlight"),
  gooseneck: photo("f131795682-960", "Black desk lamp with a bendable neck and a round base"),
  brassLamp: photo("f111602652", "Brass desk lamp with a curved arm on a wooden base", "40% 50%"),
  throwStriped: photo("f65239562-960", "Folded throw with brown and orange stripes and a fringed edge", "68% 50%"),
  cushionPair: photo("m61880133-960", "A mint cushion and a mustard cushion below a window with white blinds", "50% 100%"),
  cushionStriped: photo("m61856012", "Striped cushions on a white bed beside a wall lamp and a bright window", "62% 50%"),
  blankets: photo("m61777177-960", "Three folded knitted throws in pale grey, lime and slate on a wooden table", "56% 50%"),
  linenDark: photo("m61847874-960", "Knitted pillow and rumpled grey linen against a dark wooden headboard", "66% 50%"),
  linenWindow: photo("m61879403-960", "Unmade bed with grey linen in front of an open window and an iron balcony rail"),
  duvetStriped: photo("m61777357-960", "Grey striped duvet on a bed below a window", "50% 100%"),
  cupAbove: photo("c17-960", "Small white cup of coffee on a saucer, seen from above on grey boards"),
  cupHands: photo("c187", "Two hands holding a cup of coffee on a saucer over a pale wooden table"),
  latte: photo("c7", "Cup of coffee with leaf latte art on a saucer on a grey slate table", "50% 42%"),
  carafeBowl: photo("m61665613-960", "Glass carafe of milk beside a white bowl of fruit on a cork mat", "50% 65%"),
  blueBowl: photo("m150619721-500", "Blue glazed bowl holding slices of dark bread, with butter on a plate"),
};

export const categories = [
  { id: "lighting", name: "Lighting", description: "Table and desk lamps", image: photos.brassLamp },
  { id: "textiles", name: "Textiles", description: "Throws, cushions and bedding", image: photos.blankets },
  { id: "tableware", name: "Tableware", description: "Cups, bowls and carafes", image: photos.cupHands },
];

/*
 * name, detail, price, photo, specs, description, and optionally:
 * id (when it isn't the name as a slug), stock (default 20), was (the earlier
 * price), isNew, draft.
 */
const p = (name, detail, price, picture, specs, description, extra = {}) => ({
  name,
  detail,
  price,
  picture,
  specs,
  description,
  ...extra,
});

const lamp = (base, shade, height) => ({ Base: base, ...(shade && { Shade: shade }), Height: height });
const made = (material, size, care) => ({ Material: material, Size: size, Care: care });

const lighting = [
  p("Cream ceramic table lamp", "Fabric shade, ceramic base", 2499, "creamLamp", lamp("Glazed ceramic", "Fabric", "48 cm"), "A table lamp with a rounded cream base and a wide fabric shade, sized for a bedside or a side table.", { id: "ceramic-table-lamp", isNew: true, stock: 24 }),
  p("Black gooseneck lamp", "Bendable neck", 1499, "gooseneck", { Material: "Painted steel", Height: "42 cm", Cable: "1.5 m" }, "A black desk lamp with a neck that bends to put the light where you are working.", { id: "gooseneck-lamp", was: 1999, stock: 3 }),
  p("Curved arm brass desk lamp", "Brass on a wood base", 3299, "brassLamp", lamp("Wood", "Brass", "45 cm"), "A brass desk lamp with a curved arm on a solid wooden base.", { isNew: true }),
  p("Small ceramic bedside lamp", "Cream, fabric shade", 1899, "creamLamp", lamp("Ceramic", "Fabric", "34 cm"), "A smaller cream lamp for a narrow bedside table."),
  p("Tall ceramic table lamp", "Wide fabric shade", 3499, "creamLamp", lamp("Ceramic", "Fabric", "62 cm"), "A tall cream lamp that lights a sideboard or a hall table.", { stock: 7 }),
  p("Adjustable study lamp", "Steel, weighted base", 1299, "gooseneck", { Material: "Steel", Height: "40 cm", Cable: "1.8 m" }, "A study lamp with a weighted base so it stays put when you move the neck."),
  p("Compact gooseneck light", "For a small desk", 899, "gooseneck", { Material: "Steel", Height: "30 cm", Cable: "1.5 m" }, "A compact lamp that takes little room on a small desk.", { was: 1199 }),
  p("Brass reading lamp", "Directed light", 2799, "brassLamp", lamp("Brass", null, "50 cm"), "A brass lamp that throws light onto the page and away from the room."),
  p("Wooden base accent lamp", "Warm brass finish", 2199, "brassLamp", lamp("Wood", "Brass", "32 cm"), "A low brass and wood lamp for a shelf or a windowsill.", { stock: 0 }),
  p("Linen shade table lamp", "Natural shade", 2699, "creamLamp", lamp("Ceramic", "Linen", "46 cm"), "A ceramic lamp with a linen shade that softens the light."),
  p("Cotton shade night lamp", "Soft evening light", 1599, "creamLamp", lamp("Ceramic", "Cotton", "30 cm"), "A small night lamp with a cotton shade.", { stock: 5 }),
  p("Clamp-style work lamp", "Matt black", 1099, "gooseneck", { Material: "Painted steel", Height: "38 cm", Cable: "2 m" }, "A matt black work lamp with a long cable for awkward sockets."),
  p("Heritage banker lamp", "Antique brass tone", 4299, "brassLamp", lamp("Brass", "Glass", "38 cm"), "A desk lamp in an antique brass tone with a glass shade.", { isNew: true, stock: 9 }),
  p("Bamboo base table lamp", "Pale fabric shade", 2399, "creamLamp", lamp("Bamboo", "Fabric", "44 cm"), "A light bamboo base under a pale fabric shade."),
  p("Jute shade table lamp", "Textured shade", 2599, "creamLamp", lamp("Ceramic", "Jute", "47 cm"), "A jute shade gives this lamp a warm, textured glow.", { was: 3199 }),
  p("Slim steel desk lamp", "Small footprint", 999, "gooseneck", { Material: "Steel", Height: "36 cm", Cable: "1.5 m" }, "A slim lamp for a desk that is already full."),
  p("Swivel head desk lamp", "Tilts and turns", 1799, "gooseneck", { Material: "Painted steel", Height: "44 cm", Cable: "1.8 m" }, "The head tilts and turns so the light goes where you point it.", { stock: 2 }),
  p("Brushed brass task lamp", "Curved arm", 3799, "brassLamp", lamp("Brass", null, "52 cm"), "A brushed brass lamp with enough reach for a wide desk."),
  p("Glazed ceramic accent lamp", "Round base", 2099, "creamLamp", lamp("Glazed ceramic", "Fabric", "36 cm"), "A round glazed base and a plain shade for a quiet corner."),
  p("Reading corner floor-side lamp", "Extra height", 4999, "brassLamp", lamp("Wood", "Brass", "78 cm"), "A taller lamp to stand beside a reading chair.", { draft: true }),
];

const textiles = [
  p("Striped throw", "Fringed edge", 2999, "throwStriped", { Material: "Wool blend", Size: "130 x 170 cm", Care: "Dry clean" }, "A striped throw in brown, orange and cream, finished with a fringe on the edge.", { id: "striped-throw", stock: 18 }),
  p("Printed cushion pair", "Mint and mustard prints", 1199, "cushionPair", { Covers: "Cotton", Size: "45 x 45 cm", Care: "Machine wash at 30 °C" }, "Two printed cushions, one mint and one mustard, supplied with their pads.", { id: "cushion-pair", stock: 15 }),
  p("Grey linen duvet set", "Washed grey", 4499, "linenDark", { Material: "Linen", Sizes: "Single, double and king", Care: "Machine wash at 40 °C" }, "A washed grey linen duvet cover with matching pillowcases.", { id: "grey-duvet-set", stock: 11 }),
  p("Striped cushion cover", "Woven stripes", 649, "cushionStriped", made("Cotton", "45 x 45 cm", "Machine wash at 30 °C"), "A woven cover in grey and cream stripes with a hidden zip.", { isNew: true }),
  p("Long striped lumbar cushion", "With filled pad", 899, "cushionStriped", made("Cotton", "30 x 60 cm", "Machine wash at 30 °C"), "A long cushion to support your back while you read in bed."),
  p("Knitted wool throw", "Pale grey", 3499, "blankets", made("Wool", "130 x 170 cm", "Hand wash"), "A thick knitted throw in pale grey for cold evenings.", { isNew: true, stock: 8 }),
  p("Lightweight cotton throw", "Soft knit", 1799, "blankets", made("Cotton", "125 x 150 cm", "Machine wash at 30 °C"), "A light throw for warmer months."),
  p("Slate wool blanket", "Heavy knit", 3999, "blankets", made("Wool", "150 x 200 cm", "Dry clean"), "A heavy slate blanket that covers a double bed.", { was: 4999 }),
  p("Heritage plaid throw", "Warm autumn tones", 3299, "throwStriped", made("Wool", "135 x 180 cm", "Dry clean"), "A warm throw in autumn colours with a fringed end.", { stock: 4 }),
  p("Fringed sofa runner", "Striped weave", 1399, "throwStriped", made("Cotton", "60 x 170 cm", "Machine wash at 30 °C"), "A narrow striped layer for the back or arm of a sofa."),
  p("Washed linen pillowcase pair", "Set of two", 999, "linenDark", made("Linen", "50 x 75 cm", "Machine wash at 40 °C"), "Two pillowcases in washed linen that soften with use."),
  p("Linen flat sheet", "Pre-washed", 2199, "linenWindow", made("Linen", "Double", "Machine wash at 40 °C"), "A pre-washed linen sheet that stays cool in summer."),
  p("Linen duvet cover", "Button closure", 3799, "linenWindow", made("Linen", "King", "Machine wash at 40 °C"), "A linen cover that closes with a row of buttons.", { was: 4599 }),
  p("Cotton percale bedsheet set", "Sheet and two pillowcases", 2499, "linenWindow", made("Cotton", "Queen", "Machine wash at 40 °C"), "A crisp cotton sheet with two matching pillowcases."),
  p("Striped grey duvet cover", "Yarn-dyed stripes", 2899, "duvetStriped", made("Cotton", "Double", "Machine wash at 40 °C"), "Stripes woven into the cloth, so they keep their colour.", { stock: 0 }),
  p("Striped bedding set", "Cover and pillowcases", 3599, "duvetStriped", made("Cotton", "King", "Machine wash at 40 °C"), "A striped duvet cover sold with two pillowcases."),
  p("Mustard print cushion", "With filled pad", 599, "cushionPair", made("Cotton", "40 x 40 cm", "Machine wash at 30 °C"), "A single mustard cushion to brighten a chair."),
  p("Jute textured cushion", "Natural weave", 799, "cushionStriped", made("Jute", "45 x 45 cm", "Spot clean"), "A natural jute front on a soft cotton back."),
  p("Waffle weave bed throw", "Foot-of-bed size", 1599, "blankets", made("Cotton", "90 x 200 cm", "Machine wash at 30 °C"), "A narrow waffle throw to lay across the foot of a bed."),
  p("Quilted bed cover", "Channel quilting", 4299, "duvetStriped", made("Cotton", "King", "Machine wash at 30 °C"), "A quilted cover with a light filling.", { draft: true }),
];

const tableware = [
  p("White cup and saucer", "One cup, one saucer", 399, "cupAbove", { Material: "Porcelain", Capacity: "120 ml", Care: "Dishwasher safe" }, "A small white cup with a matching saucer, for espresso or a short coffee.", { id: "cup-and-saucer", stock: 62 }),
  p("Ramekin and milk carafe", "White bowl, glass carafe", 899, "carafeBowl", { Bowl: "Porcelain, 300 ml", Carafe: "Glass, 250 ml", Care: "Dishwasher safe" }, "A white ramekin and a small glass carafe for breakfast at the table.", { id: "bowl-and-carafe", stock: 4 }),
  p("Blue glazed bowl", "Deep serving bowl", 999, "blueBowl", { Material: "Stoneware", Width: "22 cm", Care: "Dishwasher safe" }, "A deep serving bowl with a blue glaze that varies from piece to piece.", { id: "blue-serving-bowl", stock: 0 }),
  p("Cappuccino cup set", "Set of two", 749, "cupHands", { Material: "Porcelain", Capacity: "200 ml", Care: "Dishwasher safe" }, "Two wide cups with saucers, with room for foam.", { isNew: true }),
  p("Latte cup and saucer", "Wide rim", 499, "latte", { Material: "Porcelain", Capacity: "280 ml", Care: "Dishwasher safe" }, "A wide white cup that leaves room for latte art."),
  p("Espresso cup set", "Set of four", 1099, "cupAbove", { Material: "Porcelain", Capacity: "80 ml", Care: "Dishwasher safe" }, "Four small cups and saucers for after dinner.", { was: 1399 }),
  p("Stoneware coffee cup", "Thick wall", 449, "latte", { Material: "Stoneware", Capacity: "220 ml", Care: "Dishwasher safe" }, "A thick stoneware cup that keeps coffee warm for longer."),
  p("Teacup gift pair", "Boxed", 899, "cupHands", { Material: "Porcelain", Capacity: "180 ml", Care: "Hand wash" }, "Two teacups and saucers in a gift box.", { stock: 6 }),
  p("Glass milk carafe", "Half litre", 549, "carafeBowl", { Material: "Glass", Capacity: "500 ml", Care: "Dishwasher safe" }, "A plain glass carafe for milk or juice."),
  p("Porcelain breakfast bowl", "For cereal and fruit", 349, "carafeBowl", { Material: "Porcelain", Capacity: "450 ml", Care: "Dishwasher safe" }, "A white bowl sized for a proper breakfast."),
  p("Cork table mat set", "Set of four", 399, "carafeBowl", { Material: "Cork", Width: "20 cm", Care: "Wipe clean" }, "Four round mats that protect the table from hot bowls."),
  p("Ramekin set", "Set of six", 699, "carafeBowl", { Material: "Porcelain", Capacity: "150 ml", Care: "Oven and dishwasher safe" }, "Six small dishes for baking and for serving."),
  p("Blue stoneware serving bowl", "Large", 1499, "blueBowl", { Material: "Stoneware", Width: "28 cm", Care: "Dishwasher safe" }, "A large blue bowl for salad or bread in the middle of the table.", { isNew: true }),
  p("Blue stoneware side bowls", "Set of two", 849, "blueBowl", { Material: "Stoneware", Width: "14 cm", Care: "Dishwasher safe" }, "Two small blue bowls for dips, olives and nuts."),
  p("Glazed bread bowl", "Shallow", 1199, "blueBowl", { Material: "Stoneware", Width: "25 cm", Care: "Dishwasher safe" }, "A shallow glazed bowl made to hold sliced bread.", { was: 1499, stock: 5 }),
  p("Everyday saucer set", "Set of four", 299, "cupAbove", { Material: "Porcelain", Width: "14 cm", Care: "Dishwasher safe" }, "Four spare saucers in plain white."),
  p("Cafe style mug", "Rounded handle", 329, "latte", { Material: "Stoneware", Capacity: "320 ml", Care: "Dishwasher safe" }, "A roomy mug with a handle that is easy to hold.", { stock: 40 }),
  p("Morning coffee set", "Two cups, one carafe", 1299, "cupHands", { Cups: "Porcelain, 200 ml", Carafe: "Glass, 500 ml", Care: "Dishwasher safe" }, "Two cups and a carafe for coffee for two.", { was: 1699 }),
  p("Wooden serving board", "With groove", 799, "carafeBowl", { Material: "Wood", Size: "36 x 20 cm", Care: "Hand wash and oil" }, "A wooden board with a groove around the edge.", { stock: 12 }),
  p("Dinner bowl set", "Set of four", 1899, "blueBowl", { Material: "Stoneware", Width: "18 cm", Care: "Dishwasher safe" }, "Four bowls for soup, rice and noodles.", { draft: true }),
];

const slug = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const build = (categoryId, list) =>
  list.map(({ picture, specs, id, price, was, stock = 20, isNew = false, draft = false, ...rest }) => ({
    id: id ?? slug(rest.name),
    categoryId,
    ...rest,
    price: price * 100,
    compareAt: was === undefined ? null : was * 100,
    stock,
    isNew,
    status: draft ? "draft" : "active",
    image: photos[picture],
    specs: Object.entries(specs).map(([term, value]) => ({ term, value })),
  }));

const byCategory = [
  build("lighting", lighting),
  build("textiles", textiles),
  build("tableware", tableware),
];

/** Newest first, taking each category in turn, so the first page has all three. */
export const products = byCategory[0].flatMap((_, index) =>
  byCategory.map((list) => list[index]),
);

export const deliverySettings = { freeFrom: 199900 };

export const deliveryMethods = [
  { id: "standard", name: "Standard delivery", time: "3 to 5 working days", price: 9900 },
  { id: "express", name: "Express delivery", time: "1 to 2 working days", price: 24900 },
];
