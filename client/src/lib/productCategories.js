const normalizeCategory = (category) => String(category || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const getCategoryGroup = (category) => {
    if (/\b(gift|gifts|set|sets)\b/.test(category)) return 'gifts';
    if (/\b(women|womens|female|ladies|lady)\b/.test(category)) return 'women';
    if (/\b(men|mens|male|gentlemen)\b/.test(category)) return 'men';
    if (/\b(luxury|premium|unisex)\b/.test(category)) return 'luxury';
    return null;
};

export const categoryMatches = (productCategory, selectedCategory) => {
    const productValue = normalizeCategory(productCategory);
    const selectedValue = normalizeCategory(selectedCategory);

    if (!productValue || !selectedValue) return false;
    if (productValue === selectedValue) return true;

    const productGroup = getCategoryGroup(productValue);
    return productGroup !== null && productGroup === getCategoryGroup(selectedValue);
};
