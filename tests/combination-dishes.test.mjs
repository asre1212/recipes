import test from 'node:test';import assert from 'node:assert/strict';
import {recipes} from '../public/recipes.js';
import {arrangeReadingBook,defaultSections,moveSection} from '../public/sections.js';
import {bookPages,combinationPage,combinationRoute,pageNavigation,pageForRecipe,pageLabel} from '../public/book-pages.js';
import {contentsPage} from '../public/contents.js';
const build=(source=recipes,sections=defaultSections,mode='alphabetical',manualIds=null)=>bookPages(arrangeReadingBook(source,sections,mode,manualIds),sections);
test('Combination dishes is a top-level chapter after Main and an actual page with contiguous numbers and correct navigation',()=>{
 const ordered=arrangeReadingBook(recipes,defaultSections),pages=build(),c=pages.find(p=>p.route===combinationRoute),index=pages.indexOf(c),html=contentsPage(ordered,defaultSections,'','alphabetical');
 assert.equal(pages[index-1].recipe.category,'Main');assert.equal(pages[index+1].recipe.category,'Sides');assert.equal(c.number,index+3);assert.deepEqual(pages.map(p=>p.number),pages.map((_,i)=>i+3));
 assert.equal(pageNavigation(pages,pages[index-1].route).next,combinationRoute);assert.equal(pageNavigation(pages,pages[index+1].route).previous,combinationRoute);
 assert.deepEqual(pageNavigation(pages,combinationRoute),{number:c.number,previous:pages[index-1].route,next:pages[index+1].route});
 assert.match(html,/<\/section><section class="toc-section combination-toc"><div class="toc-heading"><h2 class="toc-row"><a class="toc-entry" href="#combinations"><span class="toc-ink">Combination dishes<\/span>/);
 assert.equal((html.match(/href="#combinations"/g)||[]).length,1);
 assert.ok(html.indexOf('href="'+combinationRoute+'"')>html.indexOf('href="'+pages[index-1].route+'"'));assert.ok(html.indexOf('href="'+combinationRoute+'"')<html.indexOf('>Sides</span>'));
 for(const p of pages)assert.match(html,new RegExp('href="'+p.route+'"[^]*?'+pageLabel(p.number)+'</span></a>'));
});
test('Pairing uses live milk bread page, safely handles missing lobster, and links new matching recipes after changes',()=>{
 let pages=build(),html=combinationPage(pages,'');assert.match(html,/Salt\/milk bread lobster roll/);assert.match(html,/href="#recipe\/milk-bread">Milk Bread <span class="combination-page-number">\(p\. /);assert.match(html,/Lobster .*recipe not yet in notebook/);assert.doesNotMatch(html,/href="#recipe\/lobster/);
 const milk=pageForRecipe(pages,'milk-bread');const lobster={...recipes[0],id:'lobster-roll',title:'Lobster Roll',category:'Main',cuisine:null,sectionId:'main'};
 const salt={...milk.recipe,id:'shio-pan',title:'Shio Pan'};pages=build([...recipes,lobster,salt]);html=combinationPage(pages,'');assert.match(html,/href="#recipe\/lobster-roll">Lobster Roll/);assert.match(html,/href="#recipe\/shio-pan">Shio Pan/);assert.ok(html.includes('(p. '+pageLabel(pageForRecipe(pages,'milk-bread').number)+')'));assert.notEqual(pageForRecipe(pages,'milk-bread').number,milk.number);
 const changed=build([...recipes,lobster,salt],moveSection(defaultSections,'sides','main'));assert.ok(combinationPage(changed,'').includes('(p. '+pageLabel(pageForRecipe(changed,'milk-bread').number)+')'));assert.notEqual(pageForRecipe(changed,'milk-bread').number,pageForRecipe(pages,'milk-bread').number);
});
test('Empty or renamed Main still renders a reachable pairing page; no stored recipe mutation',()=>{
 const sections=defaultSections.map(s=>s.id==='main'?{...s,name:'Mains'}:s),source=recipes.filter(r=>r.category==='Sides');const before=JSON.stringify({source,sections});let pages=build(source,sections);assert.equal(pages[0].route,combinationRoute);assert.equal(JSON.stringify({source,sections}),before);assert.equal(build([],sections).length,1);assert.match(combinationPage(build([],sections),''),/Milk Bread .*recipe not yet in notebook/);
});
