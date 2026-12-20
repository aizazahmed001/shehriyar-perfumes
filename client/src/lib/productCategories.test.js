import { describe, expect, it } from 'vitest';
import { categoryMatches } from './productCategories';
import { demoProducts } from '../data/demoProducts';

describe('categoryMatches', () => {
    it('matches category labels that differ by case, spacing, or apostrophe style', () => {
        expect(categoryMatches('  MENS  PERFUMES ', "Men's Perfumes")).toBe(true);
        expect(categoryMatches('Women’s Fragrance', "Women's Perfumes")).toBe(true);
    });

    it('matches the storefront category to shorter product categories', () => {
        expect(categoryMatches('Men', "Men's Perfumes")).toBe(true);
        expect(categoryMatches('Gift Set', 'Gift Sets')).toBe(true);
    });

    it('does not confuse women with men or match missing categories', () => {
        expect(categoryMatches("Women's Perfumes", "Men's Perfumes")).toBe(false);
        expect(categoryMatches('', "Men's Perfumes")).toBe(false);
    });

    it('keeps every homepage category linked to products in the demo collection', () => {
        const categories = ['Luxury Perfumes', "Men's Perfumes", "Women's Perfumes", 'Gift Sets'];
        for (const category of categories) {
            expect(demoProducts.some((product) => categoryMatches(product.category, category))).toBe(true);
        }
    });
});
