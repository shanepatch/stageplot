import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ITEM_TYPES } from '../src/icons/registry';
import { ICON_TYPES, ItemIcon } from '../src/icons/shapes';

describe('icons', () => {
  it('every item type has an icon', () => {
    expect([...ICON_TYPES].sort()).toEqual(Object.keys(ITEM_TYPES).sort());
  });

  it.each(Object.entries(ITEM_TYPES))('%s renders as outlines only, at default and odd sizes', (type, info) => {
    for (const [w, h] of [[info.w, info.h], [2, 0.3], [0.2, 1.5]]) {
      const svg = renderToStaticMarkup(createElement(ItemIcon, { type: type as never, w, h }));
      expect(svg).toMatch(/<(rect|circle|path|line)/);
      expect(svg).not.toMatch(/NaN|Infinity/);
      expect(svg).not.toMatch(/fill="(?!none)/); // house style: no fill
    }
  });
});
