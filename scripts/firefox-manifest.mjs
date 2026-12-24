import {readFile,writeFile} from 'node:fs/promises';
const path=new URL('../dist-firefox/manifest.json',import.meta.url);
const manifest=JSON.parse(await readFile(path,'utf8'));
delete manifest.minimum_chrome_version;
manifest.background={scripts:['background.js'],type:'module'};
manifest.browser_specific_settings={gecko:{id:'quickroute@shivansh00011',strict_min_version:'142.0',data_collection_permissions:{required:['none']}}};
await writeFile(path,JSON.stringify(manifest,null,2)+'\n');
