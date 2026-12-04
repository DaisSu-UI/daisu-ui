import { useLocale } from "./useLocale.js";
import type { UiMessageKey } from "./locale.js";
const keys: Record<string, UiMessageKey> = {
  "按地图中心搜索":"mapPicker.searchAroundCenter",
  "地点总数":"mapPicker.total",
  "重试查询": "mapPicker.retryQuery",
  "重试地址解析": "mapPicker.retryAddress",
  "地址解析超时，请重试": "mapPicker.addressTimeout",
  "加载更多": "mapPicker.loadMore",
  "没有更多地点": "mapPicker.noMore",

  "定位结果已过期，请重新定位": "mapPicker.stale",
  "定位精度不足，请重新定位或手动选址": "mapPicker.inaccurate",
  "定位质量信息无效，请重新定位": "mapPicker.invalidQuality",
  "定位精度或时间未知，请核对位置": "mapPicker.unknownQuality",
  定位精度: "mapPicker.accuracy",
  "地址暂未解析，可使用坐标选址": "mapPicker.noAddress",
  "正在解析地址": "mapPicker.resolvingAddress",

  "定位权限未开启，请授权后点击重新定位": "mapPicker.permission",
  "定位超时，请点击重新定位": "mapPicker.locationTimeout",
  "当前位置不可用，请检查定位服务后重试": "mapPicker.unavailable",
  "获取当前位置失败，请点击重新定位重试": "mapPicker.failed",
  "地点查询超时，可重试或直接选择地图坐标": "mapPicker.queryTimeout",
  地图选点: "mapPicker.mapPoint",
  当前位置: "mapPicker.currentLocation",
  重新定位到我的位置: "mapPicker.relocate",
  搜索地点: "mapPicker.search",
  "上拉查看附近地点，拖动地图选择其他位置": "mapPicker.help",
  "暂未找到附近地点，仍可选择地图坐标": "mapPicker.empty",
  地图暂不可用: "mapPicker.mapUnavailable",
  等待地图加载: "mapPicker.waiting",
  已选中: "mapPicker.selected",
  返回: "mapPicker.back",
  取消: "common.cancel",
  确认: "common.confirmAction",
};
export function useMapPickerText() {
  const { t } = useLocale();
  return { text: (value: string) => (keys[value] ? t(keys[value]!) : value) };
}
