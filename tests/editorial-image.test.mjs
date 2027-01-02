import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publicImageProps, restoreOriginalImage } from '../lib/editorial-image.ts';
const base = 'https://cdn.sanity.io/images/example/production/abcd-1600x900.png';
test('responsive Sanity variant preserves the asset and uses bounded sizes', () => {
  const result = publicImageProps(base, '(min-width: 640px) 320px, 100vw', [320,480,640]);
  assert.equal(result.sizes,'(min-width: 640px) 320px, 100vw');
  const entries = result.srcSet.split(', ');
  assert.equal(entries.length,3);
  for (const [i,entry] of entries.entries()) {
    const [url,descriptor] = entry.split(' ');
    assert.equal(descriptor,[320,480,640][i]+'w');
    const parsed = new URL(url);
    assert.equal(parsed.pathname,new URL(base).pathname);
    assert.equal(parsed.searchParams.get('w'),descriptor.slice(0,-1));
    assert.equal(parsed.searchParams.get('fm'),'webp');
  }
});
test('preserves selected CMS crop and scales both dimensions', () => {
  const original = base+'?rect=0,100,1280,700&w=1280&h=700&fit=crop&auto=format';
  const transformed = new URL(publicImageProps(original,'100vw',[320,640]).src);
  assert.equal(transformed.searchParams.get('rect'),'0,100,1280,700');
  assert.equal(transformed.searchParams.get('w'),'640');
  assert.equal(transformed.searchParams.get('h'),'350');
  assert.equal(transformed.searchParams.get('fit'),'crop');
  assert.equal(transformed.searchParams.get('auto'),null);
});
test('does not upscale a small image or touch another origin', () => {
  const small = base.replace('1600x900','180x100');
  const result = publicImageProps(small,'100vw',[320,640]);
  assert.equal(result.srcSet.split(' ').at(-1),'180w');
  for (const src of ['/images/banner.png','https://example.org/abcd-1600x900.png',base.replace('https:','http:'),'https://cdn.sanity.io.evil.test/images/example/production/abcd-1600x900.png']) {
    assert.deepEqual(publicImageProps(src,'100vw'),{src});
  }
});
test('variant failure restores the published original, exactly once', () => {
  const attrs = new Set(['srcset','sizes']);
  const element = {hasAttribute: x => attrs.has(x), removeAttribute: x => attrs.delete(x), src: 'bad-variant'};
  assert.equal(restoreOriginalImage(element,base),true);
  assert.equal(element.src,base);
  assert.equal(attrs.size,0);
  assert.equal(restoreOriginalImage(element,base),false);
});
