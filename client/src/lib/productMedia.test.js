import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { getProductImage, getProductImages } from './productMedia';
import { demoProducts } from '../data/demoProducts';

describe('product image selection', () => {
    const publicDirectory = fileURLToPath(new URL('../../public/', import.meta.url));

    it('uses the local replacement when a stored product image is watermarked', () => {
        expect(getProductImage({
            name: 'Luxury Oud Wood',
            image: '/perfumes/luxury_oud_wood.jpg',
            images: ['/perfumes/luxury_oud_wood.jpg']
        })).toBe('/perfumes/hero.webp');
    });

    it('prefers the cleaned local catalog image over an external image URL', () => {
        expect(getProductImage({
            name: 'Midnight Jasmine',
            image: 'https://images.example.com/jasmine.jpg'
        })).toBe('/perfumes/floral_mist.jpg');
    });

    it('preserves images uploaded through the admin panel', () => {
        expect(getProductImage({
            name: 'Midnight Jasmine',
            image: '/uploads/custom-jasmine.jpg'
        })).toBe('/uploads/custom-jasmine.jpg');
    });

    it('uses the supplied local photos for the seven existing branded products', () => {
        const products = {
            'Blue Jasmine EDP': '8057971188000.webp',
            'Be EDT': '88300104437.webp',
            'Femme EDP': '737052041353.webp',
            'Bleu De Pour Homme Parfum': '3145891071801.webp',
            'Sauvage Parfum': '3348901486385.webp',
            'Stronger With You Parfum': '3614274219579.webp',
            'Flora Gorgeous Jasmine EDP': '3616303048181.webp'
        };

        for (const [name, image] of Object.entries(products)) {
            expect(getProductImage({ name, image: '/perfumes/floral_mist.jpg' }))
                .toBe(`/perfumes/${image}`);
            expect(existsSync(join(publicDirectory, 'perfumes', image))).toBe(true);
        }
    });

    it('skips watermarked entries while retaining clean product images', () => {
        expect(getProductImages({
            name: 'Unlisted Fragrance',
            images: ['/perfumes/midnight_jasmine.jpg', '/perfumes/floral_mist.jpg']
        })).toEqual(['/perfumes/floral_mist.jpg']);
    });

    it('uses a safe local fallback when every stored image is watermarked', () => {
        expect(getProductImage({ name: 'Unlisted Fragrance', image: '/perfumes/smoked_tobacco___vanilla.jpg' }))
            .toBe('/perfumes/hero.webp');
    });

    it('resolves every demo product to an existing local image', () => {
        for (const product of demoProducts) {
            const image = getProductImage(product);
            expect(image.startsWith('/perfumes/')).toBe(true);
            expect(existsSync(join(publicDirectory, image.slice(1)))).toBe(true);
        }
    });
});
