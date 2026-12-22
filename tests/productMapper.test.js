import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FALLBACK_PRODUCT_IMAGE, mapProduct } from '../src/utils/productMapper.js';

describe('productMapper image normalization', () => {
  it('uses first image from backend images array and preserves full gallery', () => {
    const mapped = mapProduct({
      id: 1,
      name: 'iPhone 15 Pro (128GB)',
      price: 79900,
      stock: 25,
      images: ['/assets/products/iphone-15.jpg', '/assets/products/iphone-15-side.jpg'],
    });

    assert.equal(mapped.id, 1);
    assert.equal(mapped.image, '/assets/products/iphone-15.jpg');
    assert.equal(mapped.thumbnail, '/assets/products/iphone-15.jpg');
    assert.deepEqual(mapped.images, [
      '/assets/products/iphone-15.jpg',
      '/assets/products/iphone-15-side.jpg',
    ]);
  });

  it('safely parses JSON string images from backend', () => {
    const mapped = mapProduct({
      id: 2,
      name: 'MacBook Air 13 M3',
      price: 99900,
      stock: 10,
      images: '["/assets/products/macbook-air.jpg"]',
    });

    assert.equal(mapped.image, '/assets/products/macbook-air.jpg');
    assert.equal(mapped.thumbnail, '/assets/products/macbook-air.jpg');
  });

  it('supports thumbnail and image_url, and falls back only when no valid image exists', () => {
    const fromImageUrl = mapProduct({
      id: 3,
      name: 'Smart Speaker',
      price: 8999,
      image_url: '/assets/products/home-tech-speaker.jpg',
    });
    assert.equal(fromImageUrl.image, '/assets/products/home-tech-speaker.jpg');

    const noImage = mapProduct({
      id: 4,
      name: 'No Image Product',
      price: 5000,
      images: 'not-valid-json',
    });
    assert.equal(noImage.image, FALLBACK_PRODUCT_IMAGE);
    assert.equal(noImage.thumbnail, FALLBACK_PRODUCT_IMAGE);
  });
});
