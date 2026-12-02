/** 浏览器 Geolocation 返回 WGS-84，高德地图与原生定位统一使用 GCJ-02。 */
import type { MapLocationGeocoding, MapAddressComponents } from '@daisu-ui/ui';
export function toAMapCoordinate(latitude: number, longitude: number) {
  if (longitude < 72.004 || longitude > 137.8347 || latitude < 0.8293 || latitude > 55.8271) return { latitude, longitude };
  const pi = Math.PI, x = longitude - 105, y = latitude - 35;
  let lat = -100 + 2*x + 3*y + 0.2*y*y + 0.1*x*y + 0.2*Math.sqrt(Math.abs(x));
  let lng = 300 + x + 2*y + 0.1*x*x + 0.1*x*y + 0.1*Math.sqrt(Math.abs(x));
  const wave = (value: number, period: number) => Math.sin(value * pi / period);
  const common = (20*wave(6*x, 1) + 20*wave(2*x, 1))*2/3;
  lat += common + (20*wave(y, 1) + 40*wave(y, 3))*2/3 + (160*wave(y, 12) + 320*wave(y, 30))*2/3;
  lng += common + (20*wave(x, 1) + 40*wave(x, 3))*2/3 + (150*wave(x, 12) + 300*wave(x, 30))*2/3;
  const rad = latitude*pi/180, magic = 1 - 0.00669342162296594323*Math.sin(rad)**2;
  lat = lat*180/((6378245*(1-0.00669342162296594323))/(magic*Math.sqrt(magic))*pi);
  lng = lng*180/(6378245/Math.sqrt(magic)*Math.cos(rad)*pi);
  return { latitude: latitude+lat, longitude: longitude+lng };
}

type BrowserLocation = {addressComponents?:MapAddressComponents;latitude:number;longitude:number;accuracy?:number;timestamp?:number;address?:string;name?:string;poiId?:string;geocoding?:MapLocationGeocoding};
export function locateInBrowser(
  receive:(result:{data?:BrowserLocation;error?:string})=>void,
  resolveAddress?:(point:{latitude:number;longitude:number;accuracy?:number})=>Promise<string|{name?:string;address?:string;poiId?:string;addressComponents?:MapAddressComponents;geocoding?:MapLocationGeocoding}|undefined>,
) {
  let cancelled=false, accepted=false, watch:number|undefined;
  const stop=()=>{if(watch!==undefined){navigator.geolocation.clearWatch(watch);watch=undefined;}};
  const cancel=()=>{cancelled=true;stop();};
  if (!navigator.geolocation) { receive({error:'location_unavailable'}); return cancel; }
  const success = async (position:GeolocationPosition) => {
      if(cancelled || accepted) return;
      accepted=true;
      stop();
      const data:BrowserLocation={...toAMapCoordinate(position.coords.latitude,position.coords.longitude),
        ...(Number.isFinite(position.coords.accuracy)?{accuracy:position.coords.accuracy}:{}),
        ...(Number.isFinite(position.timestamp)?{timestamp:position.timestamp}:{})};
      try {
        const resolved=await resolveAddress?.(data);
        if(typeof resolved==='string') data.address=resolved;
        else if(resolved){data.address=resolved.address;data.name=resolved.name;data.poiId=resolved.poiId;data.geocoding=resolved.geocoding;data.addressComponents=resolved.addressComponents;}
      } catch { /* 地址失败不丢弃有效坐标。 */ }
      if(!cancelled) {cancelled=true;receive({data});}
    };
  const failure=(error:GeolocationPositionError)=>{if(cancelled)return;cancelled=true;stop();receive({error:error.code===1?'location_permission_denied':error.code===3?'location_timeout':'location_unavailable'});};
  const options={enableHighAccuracy:true,maximumAge:0,timeout:15000};
  if(navigator.geolocation.watchPosition) watch=navigator.geolocation.watchPosition(success,failure,options);
  else navigator.geolocation.getCurrentPosition(success,failure,options);
  return cancel;
}
