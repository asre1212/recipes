import {sectionFor} from './sections.js';

export const combinationRoute='#combinations';
export const combinationTitle='Combination dishes';
// This is a virtual book page, not a recipe or a mutable section. Its position
// follows Main (including subsections) without changing saved recipe order.
export const combinationParent=sections=>sections.find(s=>s.id==='main'&&!s.parentId)?.id
  ??sections.find(s=>!s.parentId&&s.name.toLowerCase()==='main')?.id
  ??sections.filter(s=>!s.parentId).at(-1)?.id;
export function bookPages(recipes,sections){
 const parent=combinationParent(sections);
 const roots=sections.filter(s=>!s.parentId);
 const rank=roots.findIndex(s=>s.id===parent);
 const pages=recipes.map(recipe=>({route:'#recipe/'+recipe.id,recipe}));
 const index=recipes.findIndex(recipe=>{
  const section=sectionFor(recipe,sections);
  return roots.findIndex(s=>s.id===(section.parentId||section.id))>rank;
 });
 pages.splice(index<0?pages.length:index,0,{route:combinationRoute});
 return pages.map((page,i)=>({...page,number:i+3}));
}
export const pageLabel=number=>String(number).padStart(2,'0');
export const pageForRecipe=(pages,id)=>pages.find(p=>p.recipe?.id===id);
export function pageNavigation(pages,route){
 const index=pages.findIndex(p=>p.route===route);
 return {number:pages[index].number,previous:pages[index-1]?.route||'#contents',next:pages[index+1]?.route||null};
}

const safe=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const combinations=[{title:'Salt/milk bread lobster roll',parts:[
 {label:'Lobster',match:r=>/\blobster\b/i.test(r.title)},
 {label:'Salt bread',match:r=>r.id==='salt-bread'||/\b(salt bread|shio pan)\b/i.test(r.title),optional:true},
 {label:'Milk Bread',match:r=>r.id==='milk-bread'||/\bmilk bread\b/i.test(r.title)}
]}];
export function combinationPage(pages,footer){
 const entries=combinations.map(({title,parts})=>`<li><h2>${safe(title)}</h2><ul>${parts.map(part=>{
  const matches=pages.filter(page=>page.recipe&&part.match(page.recipe));
  if(!matches.length)return part.optional?'':`<li>${safe(part.label)} <span class="combination-unavailable">(recipe not yet in notebook)</span></li>`;
  return matches.map(page=>`<li><a href="${safe(page.route)}">${safe(page.recipe.title)} <span class="combination-page-number">(p. ${pageLabel(page.number)})</span></a></li>`).join('');
 }).join('')}</ul></li>`).join('');
 return `<article class="paper combinations"><h1>${combinationTitle}</h1><ol class="combination-list">${entries}</ol>${footer}</article>`;
}
