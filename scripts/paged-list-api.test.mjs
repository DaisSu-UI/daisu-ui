import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const configFile=ts.readConfigFile(`${root}/packages/daisu-ui/tsconfig.json`,ts.sys.readFile);
const config=ts.parseJsonConfigFileContent(configFile.config,ts.sys,`${root}/packages/daisu-ui`);
const program=ts.createProgram(config.fileNames,config.options),checker=program.getTypeChecker();
function properties(file,name){const sf=program.getSourceFiles().find(source=>source.fileName.endsWith(file));assert.ok(sf,file);const node=sf.statements.find(node=>(ts.isInterfaceDeclaration(node)||ts.isTypeAliasDeclaration(node))&&node.name.text===name);assert.ok(node,name);return new Set(checker.getPropertiesOfType(checker.getTypeAtLocation(node)).map(item=>item.name));}
test('every installed official List public option has a Daisu option',()=>{
  const official=properties('lynx-ui-list/dist/types/index.docs.d.ts','ListProps');const own=properties('/src/PagedList.tsx','PagedListProps');
  for(const field of official)if(field!=='ref')assert.ok(own.has(field),`missing List option: ${field}`);
});
test('all installed FeedList imperative methods and bounce options are covered',()=>{
  const own=properties('/src/PagedList.tsx','PagedListRef');for(const name of properties('lynx-ui-feed-list/dist/types/index.docs.d.ts','FeedListRef'))assert.ok(own.has(name),`missing method: ${name}`);
  const bounce=properties('/src/PagedList.tsx','PagedListBounceOptions');for(const name of properties('lynx-ui-feed-list/dist/hooks/useRefresh.d.ts','BounceableBasicProps'))assert.ok(bounce.has(name),`missing bounce option: ${name}`);
});
test('official refresh options and FeedList additions have documented Daisu equivalents',()=>{
  const own=properties('/src/PagedList.tsx','PagedListProps');
  for(const name of ['refreshEnabled','refreshMode','refreshHeader','onRefresh','onRefreshOffsetChange','onHeaderReleased','onRefreshStateChange','bounceOptions','debugLog','enableRTL','loadMoreFooter','noMoreDataFooter','main-thread:gesture'])assert.ok(own.has(name),name);
  const guide=readFileSync(`${root}/apps/docs/guides/supporting.mjs`,'utf8');assert.ok(guide.includes('源码'),'documentation needs a source reference');assert.ok(guide.includes('scrollIntoID'),'documentation needs nested scrolling');assert.ok(guide.includes('scrollPropagationBehavior'),'documentation needs propagation options');
});
test('touch and layout callbacks expose event data rather than upstream nested handler types',()=>{
  const sf=program.getSourceFiles().find(source=>source.fileName.endsWith('/src/PagedList.tsx'));
  const node=sf.statements.find(node=>ts.isTypeAliasDeclaration(node)&&node.name.text==='PagedListProps');const props=checker.getTypeAtLocation(node);
  for(const name of ['onTap','onLongPress','onLayoutChange']){
    const symbol=props.getProperty(name);const type=checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol,symbol.valueDeclaration));
    const signature=type.getCallSignatures()[0];assert.ok(signature,name);const parameter=signature.parameters[0];
    const event=checker.getTypeOfSymbolAtLocation(parameter,parameter.valueDeclaration);assert.ok(event.getProperty('detail'),`${name} should receive a native event`);
  }
});
test('official options require an authored binding, not just inherited declaration names',()=>{
  const text=['PagedList.tsx','PagedListMotion.tsx','usePagedListHandle.ts','pagedListController.ts','primitives/PagedList.tsx'].map(file=>readFileSync(`${root}/packages/daisu-ui/src/${file}`,'utf8')).join('\n');
  for(const field of properties('lynx-ui-list/dist/types/index.docs.d.ts','ListProps')){
    if(field==='ref')continue;
    const escaped=field.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const mapped=field.includes(':')?text.includes(`[\'${field}\']`):new RegExp(`\\.${escaped}\\b|\\b${escaped}:\\s*['\"](?:bind|catch)`).test(text);
    assert.ok(mapped,`missing authored binding for ${field}`);
  }
});
const ownSource=readFileSync(`${root}/packages/daisu-ui/src/PagedList.tsx`,'utf8');
const tree=ts.createSourceFile('PagedList.tsx',ownSource,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const bindings=tree.statements.filter(node=>ts.isFunctionDeclaration(node)&&['pagedListAttributes','pagedListObserverBindings'].includes(node.name?.text)).map(node=>node.getText(tree)).join('\n');
const compiled=ts.transpile(bindings,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext});
const {pagedListAttributes}=await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
test('native escape props cannot replace lifecycle handlers; touch and snap observers compose once',()=>{
  const events=[];const attrs=pagedListAttributes({listType:'flow',spanCount:2,useRefactorList:true,
    onTap:event=>events.push(['public',event]),onSnapToItem:event=>events.push(['snap',event]),
    listProps:{id:'wrong',style:{height:0},'span-count':999,bindscroll:()=>events.push('raw-scroll'),bindscrolltolower:()=>events.push('raw-lower'),
      'main-thread:bindscroll':()=>{},bindtap:event=>events.push(['raw',event]),'android-preload-batch-size':4}});
  assert.equal(attrs['span-count'],2);assert.equal(attrs['android-preload-batch-size'],4);
  for(const key of ['id','style','bindscroll','bindscrolltolower','main-thread:bindscroll'])assert.equal(key in attrs,false,key);
  attrs.bindtap('tap');attrs.bindsnap('snap');assert.deepEqual(events,[['raw','tap'],['public','tap'],['snap','snap']]);
});
test('native platform options include snap, reuse and iOS parent gesture constraints',()=>{
  const previous=globalThis.SystemInfo;globalThis.SystemInfo={platform:'iOS'};
  try{
    const snap={factor:.5,offset:8};const attrs=pagedListAttributes({listType:'single',spanCount:1,useRefactorList:false,
      itemSnap:snap,shouldRequestStateRestore:true,scrollPropagationBehavior:'preventPropagate',temporaryBlockScrollClass:'HostContainer',temporaryBlockScrollTag:9,
      iosEnableSimultaneousTouch:false,iosScrollsToTop:false,enableScrollBar:true});
    assert.equal(attrs['item-snap'],snap);assert.equal(attrs['internal-cell-prepare-for-reuse-notification'],true);
    assert.equal(attrs['ios-block-gesture-class'],'HostContainer');assert.equal(attrs['ios-recognized-view-tag'],9);
    assert.equal(attrs['force-can-scroll'],true);assert.equal(attrs['enable-nested-scroll'],false);assert.equal(attrs['ios-enable-simultaneous-touch'],false);
    assert.equal(attrs['custom-list-name'],'list');assert.equal(attrs['scrollbar-enable'],true);
  }finally{globalThis.SystemInfo=previous;}
});
