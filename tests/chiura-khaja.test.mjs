import test from 'node:test';
import assert from 'node:assert/strict';
import { recipes } from '../public/recipes.js';
import { recipeArt } from '../public/recipe-presentation.js';
import { arrangeReadingBook, defaultSections, readingGroups } from '../public/sections.js';

test('Chiura Khaja has one notebook page in Main with all source quantities and no artwork', () => {
  const matches = recipes.filter(r => r.id === 'chiura-khaja' || r.title === 'Chiura Khaja');
  assert.equal(matches.length, 1);
  const [r] = matches;
  assert.equal(r.title, 'Chiura Khaja');
  assert.equal(r.category, 'Main');
  assert.deepEqual(r.ingredients, [
    ['1 cup', 'flattened rice (chiura)'], ['1 tbsp', 'oil or ghee, for the pan'],
    ['8–10', 'curry leaves'], ['¼ tsp', 'turmeric'], ['1 tbsp', 'green chili, chopped'],
    ['½ cup', 'onion, chopped'], ['1–2 tbsp', 'roasted peanuts'], ['1 tbsp', 'ghee, to finish'],
    ['To taste', 'salt'], ['1 wedge', 'lime, optional'],
  ]);
  assert.equal(r.steps.length, 4);
  assert.equal(recipeArt[r.id], undefined);
  const ordered = arrangeReadingBook(recipes, defaultSections);
  const main = ordered.filter(x => readingGroups(defaultSections)[0].ids.includes(x.sectionId));
  assert.equal(main.filter(x => x.id === r.id).length, 1);
  assert.deepEqual(main.map(x => x.title), main.map(x => x.title).sort(new Intl.Collator('en', { sensitivity: 'base' }).compare));
});
