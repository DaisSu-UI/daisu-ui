import {expect,test} from '@rstest/core';
import {iconNames,iconPaths} from './paths.js';
import {glyphSvg} from './render.js';
import {tdesignAiIconPaths} from './tdesign-ai.js';
import {iconCategories} from '../../../../apps/demo/src/features/ui-demo/examples/iconCatalog.js';

test('all public icon names have valid SVG geometry and appear once in the example catalog',()=>{
 expect(iconNames).toHaveLength(351);
 expect(new Set(iconCategories.flatMap(group=>group.names))).toEqual(new Set(iconNames));
 expect(iconCategories.flatMap(group=>group.names)).toHaveLength(iconNames.length);
 for(const name of iconNames){
  const document=new DOMParser().parseFromString(glyphSvg(iconPaths[name],'#123456'),'image/svg+xml');
  expect(document.querySelector('parsererror')).toBeNull();
  expect(document.documentElement.getAttribute('viewBox')).toBe('0 0 24 24');
  expect(document.querySelector('path,circle,rect,line,polyline,polygon,ellipse')).not.toBeNull();
 }
});
test('the TDesign intelligence set includes both official variants and keeps the existing robot',()=>{
 const names=Object.keys(tdesignAiIconPaths);
 expect(names.filter(name=>!name.endsWith('-filled'))).toHaveLength(25);
 expect(names.filter(name=>name.endsWith('-filled'))).toHaveLength(21);
 expect(iconCategories.find(group=>group.title==='智能')?.names).toEqual(names);
 expect(glyphSvg(iconPaths['ai-article'],'#123456')).toContain('stroke="#123456"');
 expect(glyphSvg(iconPaths['ai-article-filled'],'#123456')).toContain('fill="#123456"');
 expect(iconPaths.robot).not.toBe(iconPaths['tdesign-robot']);
});
test('filled and outlined glyphs preserve literal paints and escape XML attribute values',()=>{
 expect(glyphSvg(iconPaths['star-fill'],'#12b886')).toContain('fill="#12b886"');
 expect(glyphSvg(iconPaths.star,'#12b886')).toContain('stroke="#12b886"');
 const document=new DOMParser().parseFromString(glyphSvg(iconPaths.star,'"><script/>'),'image/svg+xml');
 expect(document.querySelector('parsererror')).toBeNull();expect(document.querySelector('script')).toBeNull();
});
