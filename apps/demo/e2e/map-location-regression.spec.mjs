import { test, expect } from '@playwright/test';

// 用 SDK 夹具验证真实页面交互；高德鉴权和手机定位仍需设备验收。
test('首次定位选最近地点，重定位刷新列表，选中结果不重复查询', async ({ page }) => {
  const queries = [];
  await page.exposeFunction('recordMapQuery', query => queries.push(query));
  await page.addInitScript(() => {
    let count = 0;
    Object.defineProperty(navigator, 'geolocation', { value: {
      getCurrentPosition(success) {
        const latitude = count++ ? 36.69 : 36.67;
        setTimeout(() => success({ coords: { latitude, longitude: 117.13 } }), 10);
      },
    } });
  });
  await page.route('https://webapi.amap.com/maps**', route => route.fulfill({
    contentType: 'text/javascript', body: `
      const point=(lng,lat)=>({getLng:()=>lng,getLat:()=>lat});
      class MapFixture {
        constructor(container,options){this.center=point(...options.center);this.zoom=options.zoom;this.listeners={};}
        on(name,callback){this.listeners[name]=callback;if(name==='complete')setTimeout(()=>callback({}),10);}
        getCenter(){return this.center;}getZoom(){return this.zoom;}
        setZoomAndCenter(zoom,center){this.zoom=zoom;this.center=point(...center);setTimeout(()=>this.listeners.moveend?.({}),0);}
        setPitch(){}setRotation(){}setMapStyle(){}setStatus(){}resize(){}destroy(){}
      }
      window.AMap={Map:MapFixture,Marker:class{constructor(options){this.options=options;}setMap(map){this.map=map;}},PlaceSearch:class{
        searchNearBy(keyword,center,radius,callback){
          window.top.recordMapQuery({keyword,center,radius});
          setTimeout(()=>callback('complete',{poiList:{pois:[
            {id:'far',name:'较远地点',address:'远处地址',distance:300,location:point(center[0]+0.001,center[1])},
            {id:'near',name:'最近地点',address:'附近地址',distance:10,location:point(...center)}
          ]}}),20);
        }
      }};
    `,
  }));
  await page.goto('/#/ui-demo/map-picker');
  const rows = page.locator('.ui-map-picker-place-row:visible');
  await expect(rows).toHaveCount(2);
  await expect(rows.filter({ hasText: '最近地点' }).locator('.ui-map-picker-place-check')).toBeVisible();
  expect(queries).toHaveLength(1);
  expect(Math.abs(queries[0].center[1] - 36.67)).toBeLessThan(0.01);
  const original = [...queries[0].center];
  await rows.filter({ hasText: '较远地点' }).click();
  await expect(rows.filter({ hasText: '较远地点' }).locator('.ui-map-picker-place-check')).toBeVisible();
  await page.waitForTimeout(600);
  expect(queries).toHaveLength(1);
  await page.locator('.ui-map-picker-locate:visible').click();
  await expect.poll(() => queries.length).toBe(2);
  await expect(rows.filter({ hasText: '最近地点' }).locator('.ui-map-picker-place-check')).toBeVisible();
  expect(queries[1].keyword).toBe('');
  expect(queries[1].center[1]).toBeGreaterThan(original[1] + 0.015);
  // map-config 同时记录回到真实定位坐标，不能只刷新地址列表。
  const config = await page.locator('daisu-map:visible').getAttribute('map-config');
  const center = JSON.parse(config).center;
  expect(center.latitude).toBeCloseTo(queries[1].center[1], 5);
  expect(center.longitude).toBeCloseTo(queries[1].center[0], 5);
});
