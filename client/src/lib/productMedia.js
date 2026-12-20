const localImageNames = {
    'Luxury Oud Wood': 'hero.webp',
    'Midnight Jasmine': 'floral_mist.jpg',
    'Velvet Rose & Oud': 'velvet_rose___oud.jpg',
    'Smoked Tobacco & Vanilla': 'hero.webp',
    'Citrus Zest & Mint': 'citrus_zest___mint.jpg',
    'Sandalwood & Myrrh': 'sandalwood___myrrh.jpg',
    'Arctic Frost': 'arctic_frost.jpg',
    'Mystical Patchouli': 'mystical_patchouli.jpg',
    'Lifestyle Saffron': 'hero.webp',
    'The Royal Collection': 'the_royal_collection.jpg',
    'Midnight Trio': 'midnight_trio.jpg',
    'Golden Amber': 'citrus_zest___mint.jpg',
    'Floral Mist': 'floral_mist.jpg',
    'Blue Jasmine EDP': '8057971188000.webp',
    'Be EDT': '88300104437.webp',
    'Femme EDP': '737052041353.webp',
    'Bleu De Pour Homme Parfum': '3145891071801.webp',
    'Sauvage Parfum': '3348901486385.webp',
    'Stronger With You Parfum': '3614274219579.webp',
    'Flora Gorgeous Jasmine EDP': '3616303048181.webp'
};

const defaultProductImage = '/perfumes/hero.webp';
const watermarkedImages = new Set([
    'golden_amber.jpg',
    'lifestyle_saffron.jpg',
    'luxury_oud_wood.jpg',
    'midnight_jasmine.jpg',
    'smoked_tobacco___vanilla.jpg'
]);

const isWatermarkedImage = (image) => {
    if (typeof image !== 'string' || !image.trim()) return false;
    const filename = image.split(/[?#]/, 1)[0].split('/').pop()?.toLowerCase();
    return Boolean(filename && watermarkedImages.has(filename));
};

const isUploadedImage = (image) => {
    try {
        const pathname = new URL(image, 'http://localhost').pathname.toLowerCase();
        return pathname.startsWith('/uploads/');
    } catch {
        return false;
    }
};

export const getProductImages = (product) => {
    if (!product) return [defaultProductImage];

    const productImages = [...new Set([
        product.image,
        ...(Array.isArray(product.images) ? product.images : [])
    ].filter((image) => typeof image === 'string' && image.trim() && !isWatermarkedImage(image)))];

    const uploadedImages = productImages.filter(isUploadedImage);
    if (uploadedImages.length) return uploadedImages;

    const localImage = localImageNames[product.name];
    if (localImage) return [`/perfumes/${localImage}`];
    if (productImages.length) return productImages;

    return [defaultProductImage];
};

export const getProductImage = (product) => getProductImages(product)[0];

export const getLocalProductImage = (product) => `/perfumes/${localImageNames[product?.name] || 'hero.webp'}`;