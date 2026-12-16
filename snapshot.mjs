import {writeFile} from 'node:fs/promises';
const file = 'I5hXcTHZqKr1ON8GFVzxHV';
async function read(path) {
  const response = await fetch('https://api.figma.com/v1/files/' + file + '/' + path, {
    headers: {'X-Figma-Token': process.env.FIGMA_READ_TOKEN}
  });
  if (!response.ok) throw new Error('Figma request failed: ' + response.status);
  return response.json();
}
const sets = (await read('component_sets')).meta.component_sets;
const components = (await read('components')).meta.components;
const ids = [...new Set([...sets, ...components].map(item => item.node_id))];
if (!ids.length) throw new Error('Empty published inventory. Check the file before replacing the site.');
const nodes = {};
for (let i = 0; i < ids.length; i += 25) {
  const response = await read('nodes?geometry=paths&ids=' + encodeURIComponent(ids.slice(i, i+25).join(',')));
  Object.assign(nodes, response.nodes);
}
if (ids.some(id => !nodes[id]?.document)) throw new Error('Missing Figma node');
const brief = item => ({id:item.node_id, key:item.key, name:item.name, updated:item.updated_at});
await writeFile('inventory.json', JSON.stringify({sets:sets.map(brief), components:components.map(brief)}));
await writeFile('artwork.json', JSON.stringify(Object.fromEntries(ids.map(id => [id,nodes[id].document]))));
console.log('Published sets:',sets.length,'Components:',components.length);
