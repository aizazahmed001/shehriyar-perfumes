const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const Product = require('./models/Product');

const imageByProduct = {
    'Blue Jasmine EDP': '/perfumes/8057971188000.webp',
    'Flora Gorgeous Jasmine EDP': '/perfumes/3616303048181.webp',
    'Stronger With You Parfum': '/perfumes/3614274219579.webp',
    'Sauvage Parfum': '/perfumes/3348901486385.webp',
    'Bleu De Pour Homme Parfum': '/perfumes/3145891071801.webp',
    'Be EDT': '/perfumes/88300104437.webp',
    'Femme EDP': '/perfumes/737052041353.webp',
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
