import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {recipes,categories} from '../public/recipes.js';
test('supplied recipes and exact starter measurements',()=>{
 assert.equal(recipes.length,38);assert.equal(recipes[0].ingredients.length,11);
 assert.deepEqual(recipes[0].ingredients[1],['1½ tbsp','white miso paste']);
 assert.deepEqual(recipes[0].ingredients[6],['1¼ cups','all-purpose flour']);
 assert.equal(recipes[0].steps.length,6);
 assert.match(recipes[0].unspecified,/oven temperature and bake time need confirmation/);
 assert.match(recipes[0].unspecified,/Sesame sugar: tsp, amount needs confirmation/);
 assert.deepEqual(categories.map(c=>c.name),['Desserts','Sides','Main']);
});
test('all offline assets exist and manifest remains subpath safe',async()=>{
 const manifest=JSON.parse(await readFile('public/manifest.webmanifest','utf8'));
 assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./#cover');
 const sw=await readFile('public/sw.js','utf8');
 for(const file of [...sw.matchAll(/'\.\/([^']+)'/g)].map(m=>m[1])) await access('public/'+file);
 for(const recipe of recipes)if(recipe.illustration)await access('public/'+recipe.illustration);
});

test('all distinct recipes and components have unique routes and sources',()=>{
 assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);
 assert.equal(new Set(recipes.map(r=>r.source)).size,25);
 assert.equal(recipes.filter(r=>r.title==='Brown Butter Miso Chocolate Chip Cookies').length,1);
 assert.equal(recipes.find(r=>r.id==='chocolate-birthday-cake').components[0].title,'Frosting');
 assert.equal(recipes.find(r=>r.id==='chocolate-pecan-pie').components.length,2);
 assert.ok(recipes.every(r=>r.source&&typeof r.unspecified==='string'));
});

test('reference fonts and sheet styles are bundled and available offline',async()=>{
 const css=await readFile('public/written-recipe.css','utf8');
 assert.match(css,/WrittenScript/);assert.match(css,/WrittenBody/);
 assert.match(css,/grid-template-columns:minmax/);
 const html=await readFile('public/index.html','utf8');assert.match(html,/written-recipe.css/);
 for(const name of ['written-script.woff','written-body.woff','written-body-italic.woff'])await access('public/assets/fonts/'+name);
 const sw=await readFile('public/sw.js','utf8');assert.match(sw,/written-body-italic.woff/);
});

test('Food52 scones have a separate page from the handwritten version',()=>{
 const original=recipes.find(r=>r.id==='copycat-mary-os-irish-soda-bread-scones');
 const matches=recipes.filter(r=>r.source==='https://food52.com/recipes/91068-how-to-make-mary-os-irish-soda-bread-scones');
 assert.equal(matches.length,1);
 const [page]=matches;
 assert.notEqual(page.title,original.title);
 assert.equal(page.category,'Sides');
 assert.ok(page.notes.some(note=>note.includes(page.source)));
 assert.deepEqual(page.ingredients.map(([amount])=>amount),['4 cups (480g)','½ cup (100g)','4 tsp','½ tsp','1½ tsp','¾ cup (170g)','1 cup','⅔ cup','⅔ cup','1','2 tbsp','']);
 assert.match(page.steps.join(' '),/425°F.*12 wells.*22–25 minutes.*190°F/);
});
