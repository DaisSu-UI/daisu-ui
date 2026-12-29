import type { MapPickerLocation, MapPickerLocationReply, MapPickerProps } from "./MapPicker.jsx";
/** 名称与真实定位绑定，不能从最近 POI 借用名称或坐标。 */
export declare function pickerLocationName(location: MapPickerLocation): string;
/** 只合并同一地点；同名不同地址/楼栋不能因名称相同而消失。 */
export declare function matchesPickerLocation(location: MapPickerLocation, place: import("./nativeElementModel.js").MapPlace): boolean;
export declare function validPickerPlace(value: unknown): value is import("./nativeElementModel.js").MapPlace;
export declare function pickerLocationPolicy(props: Pick<MapPickerProps, "locationTimeout" | "maxLocationAccuracy" | "maxLocationAge" | "locationRetryCount">): {
    timeout: number;
    maxAccuracy: number;
    maxAge: number;
    retries: number;
};
export type PickerLocationPolicy = ReturnType<typeof pickerLocationPolicy>;
export declare function inspectPickerLocation(data: MapPickerLocation, policy: PickerLocationPolicy, now: number): string | undefined;
/** 单个总截止时间覆盖重试；超时/取消后清理宿主请求并忽略迟到或重复回包。 */
export declare function startPickerLocation(request: MapPickerProps["requestLocation"], policy: PickerLocationPolicy, receive: (result: MapPickerLocationReply) => void, previous?: MapPickerLocation): () => void;
