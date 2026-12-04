import test from 'node:test';
import assert from 'node:assert/strict';
import { recipes } from '../public/recipes.js';

const expected = {
  'mutton-keema-curry': ['Main', [18], 'www.indianhealthyrecipes.com', /300 g/, /8–10 minutes/],
  'baked-chicken-wings': ['Main', [5], 'cjeatsrecipes.com', /2 tbsp.*baking powder/, /425°F convection or 450°F/],
  'zucchini-curry': ['Sides', [10], 'www.jcookingodyssey.com', /500 g/, /medium-high heat/],
  'coq-au-vin': ['Main', [14, 2], 'www.theendlessmeal.com', /1½ cups.*red wine/, /boil for 5 minutes/],
  'chawanmushi': ['Sides', [6, 5], 'www.justonecookbook.com', /1¾ cups/, /375 mL for 150 g eggs/],
  'easy-streusel-pumpkin-bread': ['Desserts', [13, 5], 'www.thepancakeprincess.com', /6 tbsp \(80 g\).*brown sugar/, /65–80 minutes/],
};

test('six sourced additions retain recipe-card quantities, components, and separate routes', () => {
  for (const [id, [category, counts, source, quantity, method]] of Object.entries(expected)) {
    const matches = recipes.filter(r => r.id === id);
    assert.equal(matches.length, 1, id);
    const [recipe] = matches;
    const groups = [recipe.ingredients, ...recipe.components.map(c => c.ingredients)];
    assert.equal(recipe.category, category, id);
    assert.deepEqual(groups.map(g => g.length), counts, id);
    assert.equal(new URL(recipe.source).hostname, source, id);
    assert.match(groups.flat().map(pair => pair.join(' ')).join('\n'), quantity, id);
    assert.match(recipe.steps.join('\n'), method, id);
    assert.equal(recipe.illustration, undefined, id);
  }
});
