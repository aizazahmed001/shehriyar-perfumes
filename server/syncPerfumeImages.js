const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const Product = require('./models/Product');

const imageByProduct = {
    'Blue Jasmine EDP': '/perfumes/midnight_jasmine.jpg',
    'Flora Gorgeous Jasmine EDP': '/perfumes/floral_mist.jpg',
    'Stronger With You Parfum': '/perfumes/smoked_tobacco___vanilla.jpg',
    'Sauvage Parfum': '/perfumes/arctic_frost.jpg',
    'Bleu De Pour Homme Parfum': '/perfumes/citrus_zest___mint.jpg',
    'Be EDT': '/perfumes/luxury_oud_wood.jpg',
    'Femme EDP': '/perfumes/velvet_rose___oud.jpg',
    'Merry Me': '/perfumes/mystical_patchouli.jpg'
};

const syncPerfumeImages = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is required to sync perfume images');
    }

    for (const imagePath of Object.values(imageByProduct)) {
        const filePath = path.resolve(
            __dirname,
            '..',
            'client',
            'public',
            imagePath.slice(1)
        );

        if (!fs.existsSync(filePath)) {
            throw new Error(`Image file not found: ${filePath}`);
        }
    }

    await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000
    });

    try {
        const productNames = Object.keys(imageByProduct);
        const products = await Product.find({
            name: { $in: productNames }
        }).select('name');

        const countsByName = products.reduce((counts, product) => {
            counts[product.name] = (counts[product.name] || 0) + 1;
            return counts;
        }, {});
        const invalidNames = productNames.filter(
            (name) => countsByName[name] !== 1
        );

        if (invalidNames.length) {
            throw new Error(
                `Expected exactly one database product for each mapped name; check: ${invalidNames.join(', ')}`
            );
        }

        const operations = productNames.map((name) => {
            const image = imageByProduct[name];

            return {
                updateOne: {
                    filter: { name },
                    update: { $set: { image, images: [image] } }
                }
            };
        });

        const result = await Product.bulkWrite(operations);
        if (result.matchedCount !== productNames.length) {
            throw new Error(
                `Expected to update ${productNames.length} products, matched ${result.matchedCount}`
            );
        }

        console.log(`Synced images for ${result.modifiedCount} products.`);
    } finally {
        await mongoose.disconnect();
    }
};

syncPerfumeImages().catch((error) => {
    console.error('Perfume image sync failed:', error.message);
    process.exitCode = 1;
});
