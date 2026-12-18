import type {
  MapPickerLocation,
  MapPickerLocationReply,
  MapPickerProps,
} from "./MapPicker.js";
import { matchMapLocation } from "./mapLocationMatch.js";

/** 名称与真实定位绑定，不能从最近 POI 借用名称或坐标。 */
export function pickerLocationName(location: MapPickerLocation): string {
  return (
    location.name?.trim() ||
    location.address?.trim() ||
    `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
  );
}

/** 只合并同一地点；同名不同地址/楼栋不能因名称相同而消失。 */
export function matchesPickerLocation(
  location: MapPickerLocation,
  place: import("./nativeElementModel.js").MapPlace,
): boolean {
  if (
    location.poiId?.trim() &&
    location.poiId.trim() === (place.poiId?.trim() || place.id)
  )
    return true;
  // 回显记录可能使用业务 ID，逆地理与搜索也可能返回不同 ID；不匹配时继续核对名称、地址和距离。
  const normalize = (value?: string) =>
    value?.replace(/\s+/g, "").toLocaleLowerCase() || "";
  const name = normalize(pickerLocationName(location));
  const address = normalize(location.address);
  if (
    !address ||
    name !== normalize(place.name) ||
    address !== normalize(place.address)
  )
    return false;
  const radians = Math.PI / 180;
  const lat = (place.latitude - location.latitude) * radians;
  const lng = (place.longitude - location.longitude) * radians;
  const a =
    Math.sin(lat / 2) ** 2 +
    Math.cos(location.latitude * radians) *
      Math.cos(place.latitude * radians) *
      Math.sin(lng / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, a))) <= 10;
}

export function validPickerPlace(
  value: unknown,
): value is import("./nativeElementModel.js").MapPlace {
  const place = value as import("./nativeElementModel.js").MapPlace | undefined;
  return (
    !!place &&
    typeof place.id === "string" &&
    !!place.id &&
    typeof place.name === "string" &&
    typeof place.address === "string" &&
    Number.isFinite(place.latitude) &&
    Math.abs(place.latitude) <= 90 &&
    Number.isFinite(place.longitude) &&
    Math.abs(place.longitude) <= 180
  );
}
export function pickerLocationPolicy(
  props: Pick<
    MapPickerProps,
    | "locationTimeout"
    | "maxLocationAccuracy"
    | "maxLocationAge"
    | "locationRetryCount"
  >,
) {
  const positive = (value: number | undefined, fallback: number) =>
    Number.isFinite(value) && value! > 0 ? value! : fallback;
  return {
    timeout: props.locationTimeout === 0 ? 0 : positive(props.locationTimeout, 20000),
    maxAccuracy: positive(props.maxLocationAccuracy, 100),
    maxAge: positive(props.maxLocationAge, 60000),
    retries: Math.max(
      0,
      Math.min(
        3,
        Math.floor(
          Number.isFinite(props.locationRetryCount)
            ? props.locationRetryCount!
            : 1,
        ),
      ),
    ),
  };
}
export type PickerLocationPolicy = ReturnType<typeof pickerLocationPolicy>;
export function inspectPickerLocation(
  data: MapPickerLocation,
  policy: PickerLocationPolicy,
  now: number,
): string | undefined {
  if (
    !Number.isFinite(data.latitude) ||
    Math.abs(data.latitude) > 90 ||
    !Number.isFinite(data.longitude) ||
    Math.abs(data.longitude) > 180
  )
    return "coordinate_unavailable";
  if (
    data.accuracy !== undefined &&
    (!Number.isFinite(data.accuracy) || data.accuracy < 0)
  )
    return "location_metadata_invalid";
  if (
    data.timestamp !== undefined &&
    (!Number.isFinite(data.timestamp) ||
      data.timestamp <= 0 ||
      data.timestamp > now + 5000)
  )
    return "location_metadata_invalid";
  if (data.timestamp !== undefined && now - data.timestamp > policy.maxAge)
    return "location_stale";
  if (data.accuracy !== undefined && data.accuracy > policy.maxAccuracy)
    return "location_inaccurate";
}
/** 单个总截止时间覆盖重试；超时/取消后清理宿主请求并忽略迟到或重复回包。 */
export function startPickerLocation(
  request: MapPickerProps["requestLocation"],
  policy: PickerLocationPolicy,
  receive: (result: MapPickerLocationReply) => void,
  previous?: MapPickerLocation,
): () => void {
  "background only";
  let disposed = false,
    attempt = 0,
    generation = 0;
  let stop: (() => void) | void;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  const stopHost = () => {
    "background only";
    const cancel = stop;
    stop = undefined;
    try {
      cancel?.();
    } catch {
      /* 宿主取消异常不阻止超时收尾。 */
    }
  };
  const dispose = () => {
    "background only";
    disposed = true;
    generation++;
    clearTimeout(deadline);
    clearTimeout(retryTimer);
    stopHost();
  };
  const finish = (result: MapPickerLocationReply) => {
    "background only";
    if (disposed) return;
    dispose();
    receive(result);
  };
  const deadline = policy.timeout > 0
    ? setTimeout(() => finish({ error: "location_timeout" }), policy.timeout)
    : undefined;
  const run = () => {
    "background only";
    if (disposed) return;
    const id = ++generation;
    let answered = false;
    const reply = (result: MapPickerLocationReply) => {
      "background only";
      if (disposed || answered || id !== generation) return;
      answered = true;
      stopHost();
      const error = result.data
        ? inspectPickerLocation(result.data, policy, Date.now())
        : result.error || "location_unavailable";
      if (
        error &&
        [
          "location_stale",
          "location_inaccurate",
          "location_metadata_invalid",
        ].includes(error) &&
        attempt++ < policy.retries
      ) {
        retryTimer = setTimeout(run, 0);
        return;
      }
      finish(
        error
          ? { error }
          : {
              data: {
                ...result.data!,
                ...matchMapLocation(result.data!, previous),
              },
            },
      );
    };
    try {
      const cancel = request(reply);
      if (answered || disposed || id !== generation) {
        try {
          cancel?.();
        } catch {
          /* 同步回调同样需要释放资源。 */
        }
      } else stop = cancel;
    } catch (error) {
      reply({ error: String(error) });
    }
  };
  run();
  return dispose;
}
