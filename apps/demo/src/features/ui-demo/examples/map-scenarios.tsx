import { useEffect, useInitData, useRef, useState } from '@lynx-js/react';
import { Button, Dialog, FloatingPanel, Icon, MapView, Search, useConfigProvider } from '@daisu-ui/ui';
import type { MapCoordinate, MapPlace, MapPositionSignal, MapQuery, MapPlacesSignal, SearchRef } from '@daisu-ui/ui';
import { useRouterSnapshot } from '@daisu-ui/ui/router';
import { useAppRouter } from '../../../app/router.js';
import { useDemoLocale } from '../demoLocale.js';

const park: MapCoordinate = { latitude:36.6726, longitude:117.1322 };
const cityHall: MapCoordinate = { latitude:22.2677, longitude:113.5818 };
function MatchedPlaceText({value,keyword}:{value:string;keyword:string}) {
  const needle=keyword.trim();
  if(!needle)return <>{value}</>;
  const source=value.toLocaleLowerCase(),target=needle.toLocaleLowerCase();
  const parts=[];
  let start=0,index=source.indexOf(target);
  while(index>=0){
    if(index>start)parts.push(value.slice(start,index));
    parts.push(<text key={index} className="demo-map-search-match">{value.slice(index,index+needle.length)}</text>);
    start=index+needle.length;index=source.indexOf(target,start);
  }
  if(start<value.length)parts.push(value.slice(start));
  return <>{parts}</>;
}
export function MapScenarioPage({kind,onBack,theme,statusBarHeight=0}:{kind:'picker'|'location';onBack:()=>void;theme:'light'|'dark';statusBarHeight?:number}) {
  const { text }=useDemoLocale();
  const init=useInitData() as {browserMedia?:boolean;nativeElements?:Record<string,boolean>};
  const router=useAppRouter(),snapshot=useRouterSnapshot(router);
  const page=kind==='picker'?'map-picker':'map-location';
  const active=snapshot.entries[snapshot.entries.length-1]!.route.page===page;
  const seed=kind==='picker'?park:cityHall;
  const environment=useConfigProvider().environment;
  const [height,setHeight]=useState(environment.viewportHeight||760);
  const [panelHeight,setPanelHeight]=useState<number>();
  const high=Math.max(100,Math.min(kind==='picker'?height*.8:420,height*.8));
  const low=Math.min(high,kind==='picker'?Math.min(360,Math.round(height*.43)):Math.max(140,Math.round(height*.17)));
  const shown=Math.max(low,Math.min(high,panelHeight??low));
  const [camera,setCamera]=useState<MapCoordinate>(seed);
  const [browse,setBrowse]=useState<MapCoordinate>(seed);
  const [selected,setSelected]=useState<MapPlace|null>(null);
  const [places,setPlaces]=useState<MapPlace[]>([]);
  const [query,setQuery]=useState<MapQuery>();
  const [keyword,setKeyword]=useState('');
  const [resultKeyword,setResultKeyword]=useState('');
  const [ready,setReady]=useState(false),[loading,setLoading]=useState(false),[focused,setFocused]=useState(false);
  const [mapError,setMapError]=useState(''),[queryError,setQueryError]=useState('');
  const [sent,setSent]=useState(false),[threeD,setThreeD]=useState(kind==='location');
  const serial=useRef(0),timer=useRef<ReturnType<typeof setTimeout>>();
  const search=useRef<SearchRef>(null);
  const request=(value:string,point:MapCoordinate)=>{
    'background only';
    if(timer.current)clearTimeout(timer.current);
    if(!ready){setQueryError('地图加载后可查询地点');return;}
    const id=++serial.current;setLoading(true);setQueryError('');
    setResultKeyword(value.trim());
    if(value.trim())setSelected(null);
    setQuery({id,center:{latitude:point.latitude,longitude:point.longitude},keyword:value.trim(),radius:value.trim()?10000:1500});
  };
  useEffect(()=>{
    if(!ready||!active)return;
    timer.current=setTimeout(()=>request('',browse),1000);
    return()=>{if(timer.current)clearTimeout(timer.current);};
  },[ready,active,browse.latitude,browse.longitude]);
  useEffect(()=>{
    if(!loading||!query)return;
    const id=query.id,timeout=setTimeout(()=>{if(serial.current===id){setLoading(false);setQueryError('地点查询超时，可重试或直接选择地图坐标');}},25000);
    return()=>clearTimeout(timeout);
  },[query?.id,loading]);
  useEffect(()=>{if(!active){setReady(false);setSelected(null);setPlaces([]);}},[active]);
  const choose=(place:MapPlace)=>{
    'background only';
    if(!ready)return;
    if(timer.current)clearTimeout(timer.current);
    ++serial.current;setLoading(false);setQuery(undefined);
    setSelected(place);setCamera({latitude:place.latitude,longitude:place.longitude});
    search.current?.blur();setFocused(false);setPanelHeight(low);
  };
  const select=(point:MapPositionSignal)=>{
    'background only';
    if(point.source==='programmatic')return;
    setBrowse({latitude:point.latitude,longitude:point.longitude});
    setSelected({id:'map-center',name:'地图选点',address:'',latitude:point.latitude,longitude:point.longitude});
  };
  const receive=(value:MapPlacesSignal)=>{
    'background only';
    if(value.requestId!==serial.current)return;
    setPlaces(value.places);setLoading(false);setQueryError(value.message??'');
    if(!value.message&&!resultKeyword)setSelected(previous=>previous??value.places[0]??null);
  };
  if(!active)return <view className="page"/>;
  return <view className={`page demo-map-scenario demo-map-${kind}`} bindlayoutchange={event=>{'background only';if(event.detail.height>0)setHeight(event.detail.height);}}>
    <view className="demo-map-stage" style={{height:`${Math.max(160,height-shown)}px`}}>
      <MapView center={camera} zoom={kind==='picker'?16:16.7} pitch={threeD?48:0} bearing={threeD?-18:0}
        selectable dark={theme==='dark'} style={{height:'100%'}} query={query}
        onReady={()=>{'background only';setReady(true);setMapError('');}} onSelect={select} onPlaces={receive}
        onError={error=>{'background only';setMapError(error.message);setReady(false);setSelected(null);setPlaces([]);setLoading(false);}} />
    </view>
    <view className="demo-map-topbar" style={{top:`${statusBarHeight+16}px`}}>
      <view className={kind==='picker'?'demo-map-cancel':'demo-map-back'} bindtap={onBack} accessibility-element accessibility-traits="button" accessibility-label="返回"><text>{kind==='picker'?text('取消'):'‹'}</text></view>
      {kind==='picker'?<view className="demo-map-send"><Button disabled={!ready||!selected} label={text('确认')} size="small" onTap={()=>{'background only';setSent(true);}}/></view>:null}
    </view>
    {mapError&&!init.browserMedia?<view className="demo-map-error"><text>{text(mapError)}</text></view>:null}
    <view className="demo-map-tools" style={{bottom:`${shown+18}px`}}>
      <view className="demo-map-locate" bindtap={()=>{'background only';if(!ready)return;setCamera(seed);setBrowse(seed);setSelected(null);setKeyword('');request('',seed);}} accessibility-element accessibility-label="返回示例地点" accessibility-traits="button"><Icon name="locate" size={28}/></view>
      {kind==='location'?<view className="demo-map-dimension" bindtap={()=>{'background only';setThreeD(value=>!value);}}><text>{threeD?'2D':'3D'}</text></view>:null}
    </view>
    <FloatingPanel anchors={[low,high]} height={shown} onHeightChange={({height:value})=>{'background only';setPanelHeight(value);}}
      contentDraggable={!focused} safeAreaInsetBottom safeAreaBottom={Number((init as {bottomSafeAreaHeight?:number}).bottomSafeAreaHeight)||0}
      className="demo-map-panel" style={{borderTopLeftRadius:'16px',borderTopRightRadius:'16px'}}>
      {kind==='picker'?<>
        <view className="demo-map-search"><Search ref={search} value={keyword} placeholder={text('搜索地点')} hideCancel variant="filled"
          onChange={({value})=>{'background only';setKeyword(value);}}
          onFocus={()=>{'background only';setFocused(true);setPanelHeight(high);}}
          onBlur={()=>{'background only';setFocused(false);}}
          onClear={()=>{'background only';setKeyword('');request('',browse);}}
          onSearch={({value})=>{'background only';search.current?.blur();setFocused(false);setPanelHeight(high);request(value,browse);}}/>
        </view>

      </>:ready&&selected?<view className="demo-map-address-card"><text className="demo-map-address-title">{selected.address?`${selected.address}${selected.name}`:text(selected.name)}</text><text className="demo-map-place-address">{selected.latitude.toFixed(6)}, {selected.longitude.toFixed(6)}</text><text className="demo-map-help">{text('上拉查看附近地点，拖动地图选择其他位置')}</text></view>:null}
      {loading?<text className="demo-map-loading">{text('正在查询地点…')}</text>:null}
      {queryError?<text className="demo-map-query-error">{text(queryError)}</text>:null}
      {!loading&&!places.length&&!queryError?<text className="demo-map-empty">{text(ready?'暂未找到附近地点，仍可选择地图坐标':mapError?'地图暂不可用':'等待地图加载')}</text>:null}
      {places.map(place=><view key={place.id} className="demo-map-place-row" bindtap={()=>choose(place)}>
        <view className="demo-map-place-copy"><text className="demo-map-place-name" text-maxline="1"><MatchedPlaceText value={place.name} keyword={resultKeyword}/></text><text className="demo-map-place-address" text-maxline="1">{place.distance!==undefined?`${place.distance<100?'100m内':`${Math.round(place.distance)}m`} | `:''}{place.address||`${place.latitude.toFixed(5)}, ${place.longitude.toFixed(5)}`}</text></view>
        {selected?.id===place.id?<text className="demo-map-place-check">✓</text>:null}
      </view>)}
    </FloatingPanel>
    <Dialog show={sent&&!!selected} onChange={setSent} title={text('选址结果')} msg={selected?`${selected.name}\n${selected.address}\n${selected.latitude.toFixed(6)}, ${selected.longitude.toFixed(6)}`:''} confirmButtonText={text('完成')} rootPortal />
  </view>;
}
