const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/perfume-store';

const moreProducts = [
    { name: "Luxury Oud Wood", description: "A rich composition of oud, cedar, sandalwood, and warm amber, created for evenings that call for quiet confidence.", price: "4999", sellPrice: 4299, regularPrice: 5999, image: "/perfumes/luxury_oud_wood.jpg", category: "Luxury Perfumes", stock: 12, specifications: { Volume: "100ml", Longevity: "10-12 hours", Concentration: "Eau de Parfum" }, notes: { top: "Oud", middle: "Cedar", base: "Sandalwood, Amber" } },
    { name: "Midnight Jasmine", description: "Luminous night-blooming jasmine softened by white musk and a warm trace of vanilla, made for after-dark allure.", price: "3299", sellPrice: 2899, regularPrice: 3899, image: "/perfumes/midnight_jasmine.jpg", category: "Women's Perfumes", stock: 18, specifications: { Volume: "80ml", Longevity: "8-10 hours", Concentration: "Eau de Parfum" }, notes: { top: "Green notes", middle: "Jasmine", base: "White musk, Vanilla" } },
    { name: "Velvet Rose & Oud", description: "A dramatic pairing of midnight rose and smoky oud with a lingering, beautifully textured dry-down.", price: "4599", sellPrice: 3999, regularPrice: 4599, image: "/perfumes/velvet_rose___oud.jpg", category: "Luxury Perfumes", stock: 9, specifications: { Volume: "100ml", Longevity: "10 hours", Concentration: "Extrait de Parfum" }, notes: { top: "Rose", middle: "Praline", base: "Oud, Woods" } },
    { name: "Smoked Tobacco & Vanilla", description: "Warm tobacco leaf, vanilla bean, tonka, and cedar create a confident signature with a modern edge.", price: "3799", sellPrice: 3499, regularPrice: 4299, image: "/perfumes/smoked_tobacco___vanilla.jpg", category: "Men's Perfumes", stock: 15, specifications: { Volume: "100ml", Longevity: "9-11 hours", Concentration: "Eau de Parfum" }, notes: { top: "Tobacco leaf", middle: "Tonka bean", base: "Vanilla, Cedar" } },
    { name: "Citrus Zest & Mint", description: "Bright bergamot and cool mint open into a clean, energetic fragrance for effortless daily wear.", price: "2499", sellPrice: 2199, regularPrice: 2499, image: "/perfumes/citrus_zest___mint.jpg", category: "Men's Perfumes", stock: 24, specifications: { Volume: "75ml", Longevity: "6-8 hours", Concentration: "Eau de Toilette" }, notes: { top: "Bergamot, Grapefruit", middle: "Mint", base: "Cedar" } },
    { name: "Sandalwood & Myrrh", description: "Creamy sandalwood and resinous myrrh come together in a calm, meditative unisex scent.", price: "3599", sellPrice: 3199, regularPrice: 3599, image: "/perfumes/sandalwood___myrrh.jpg", category: "Luxury Perfumes", stock: 11, specifications: { Volume: "90ml", Longevity: "8-10 hours", Concentration: "Eau de Parfum" }, notes: { top: "Myrrh", middle: "Sandalwood", base: "Amber, Incense" } },
    { name: "Arctic Frost", description: "Crisp alpine air, juniper, frozen pine, and soft woods make this a refreshing signature for clear mornings.", price: "2799", sellPrice: 2499, regularPrice: 3199, image: "/perfumes/arctic_frost.jpg", category: "Men's Perfumes", stock: 20, specifications: { Volume: "100ml", Longevity: "7-9 hours", Concentration: "Eau de Toilette" }, notes: { top: "Alpine air", middle: "Juniper", base: "Pine, Soft woods" } },
    { name: "Midnight Trio", description: "Three expressive travel-sized fragrances curated for discovery, gifting, and every change of mood.", price: "2999", sellPrice: 2699, regularPrice: 2999, image: "/perfumes/midnight_trio.jpg", category: "Gift Sets", stock: 16, specifications: { Includes: "3 x 15ml", Longevity: "Varies by fragrance", Concentration: "Eau de Parfum" }, notes: { top: "Jasmine", middle: "Amber", base: "Oud" } },
    { name: "Mystical Patchouli", description: "Earthy patchouli, soft leather, moss, and dark woods create a mysterious signature with lasting depth.", price: "3399", sellPrice: 2999, regularPrice: 3899, image: "/perfumes/mystical_patchouli.jpg", category: "Luxury Perfumes", stock: 13, specifications: { Volume: "100ml", Longevity: "9-11 hours", Concentration: "Eau de Parfum" }, notes: { top: "Patchouli", middle: "Moss", base: "Leather, Dark woods" } },
    { name: "Lifestyle Saffron", description: "Radiant saffron, saffron threads, polished woods, and leather make a warm, modern fragrance for distinction.", price: "4199", sellPrice: 3699, regularPrice: 4199, image: "/perfumes/lifestyle_saffron.jpg", category: "Luxury Perfumes", stock: 10, specifications: { Volume: "100ml", Longevity: "9-10 hours", Concentration: "Eau de Parfum" }, notes: { top: "Saffron", middle: "Black violet", base: "Leather, Woods" } },
    { name: "The Royal Collection", description: "A grand collection of refined blends presented in elegant packaging for gifting, celebration, and memorable occasions.", price: "7499", sellPrice: 6999, regularPrice: 8499, image: "/perfumes/the_royal_collection.jpg", category: "Gift Sets", stock: 7, specifications: { Includes: "4 signature fragrances", Longevity: "Varies by fragrance", Concentration: "Eau de Parfum" }, notes: { top: "Citrus", middle: "Rose, Jasmine", base: "Oud, Amber" } },
    { name: "Golden Amber", description: "Glowing amber, smooth vanilla, and a touch of spice create a rich and inviting evening scent.", price: "3899", sellPrice: 3399, regularPrice: 4499, image: "/perfumes/golden_amber.jpg", category: "Luxury Perfumes", stock: 14, specifications: { Volume: "100ml", Longevity: "8-10 hours", Concentration: "Eau de Parfum" }, notes: { top: "Spice", middle: "Amber", base: "Vanilla, Resin" } },
    { name: "Floral Mist", description: "A delicate veil of fresh florals and clean musk for an effortless, graceful everyday finish.", price: "2299", sellPrice: 1999, regularPrice: 2299, image: "/perfumes/floral_mist.jpg", category: "Women's Perfumes", stock: 22, specifications: { Volume: "75ml", Longevity: "6-8 hours", Concentration: "Eau de Toilette" }, notes: { top: "Fresh petals", middle: "Rose, Jasmine", base: "Clean musk" } }
];

const seedMore = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        // Upsert by name so the seed updates old records and image paths too.
        for (const prod of moreProducts) {
            await Product.findOneAndUpdate(
                { name: prod.name },
                { $set: { ...prod, active: true, variants: prod.variants || [{ size: '100ml', price: prod.sellPrice, stock: prod.stock, sku: '' }], images: [prod.image] } },
                { upsert: true, new: true, runValidators: true }
            );
            console.log(`Synced ${prod.name}`);
        }

        console.log('Seeding finished.');
        process.exit();
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
};

seedMore();
