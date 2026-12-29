import { useEffect, useRef, useState } from "@lynx-js/react";
import { useConfigProvider } from "../configContext.js";
import { normalizeMapConfig } from "../nativeElementModel.js";
import { describeMapPlace, withMapPlaceMetadata } from "../mapAddress.js";
import { locationErrorMessage } from "../mapPickerModel.js";
import { matchesPickerLocation, pickerLocationName, pickerLocationPolicy, startPickerLocation, validPickerPlace, } from "../mapPickerLocation.js";
import { useMapPickerText } from "../mapPickerLocale.js";
const defaultPoint = { latitude: 39.9087, longitude: 116.3975 };
const coordinate = (place) => ({
    latitude: place.latitude,
    longitude: place.longitude,
});
const placeKey = (place) => JSON.stringify([
    place.id,
    place.name,
    place.address,
    place.latitude,
    place.longitude,
]);
function useMapPickerController(props) {
    const { text } = useMapPickerText();
    const { variant: kind = "picker", active = true, requestLocation, defaultCenter = defaultPoint, hideSearch = false, } = props;
    const config = useConfigProvider(), environment = config.environment;
    const theme = props.dark === undefined ? config.theme : props.dark ? "dark" : "light";
    const controlled = props.value !== undefined;
    const supplied = controlled ? props.value : props.defaultValue;
    const initial = validPickerPlace(supplied) ? supplied : null;
    const [innerSelected, setInnerSelected] = useState(initial);
    // 回显/地图选点是当前查询的固定展示基准，手选只更新勾选，不增删列表行。
    const [listSelection, setListSelection] = useState(initial);
    const selected = controlled
        ? validPickerPlace(props.value)
            ? props.value
            : null
        : innerSelected;
    const selection = useRef({ controlled, value: selected });
    selection.current = { controlled, value: selected };
    const latest = useRef(props);
    latest.current = props;
    const seed = initial
        ? coordinate(initial)
        : (props.searchCenter ?? defaultCenter);
    const maxSearchRadius = normalizeMapConfig({
        maxSearchRadius: props.maxSearchRadius,
    }).maxSearchRadius;
    const searchRadius = Number.isFinite(props.searchRadius)
        ? Math.max(100, Math.min(maxSearchRadius, props.searchRadius))
        : maxSearchRadius;
    const nearbyRadius = Number.isFinite(props.nearbyRadius)
        ? Math.max(100, Math.min(maxSearchRadius, props.nearbyRadius))
        : Math.min(1500, maxSearchRadius);
    const pageSize = Math.max(1, Math.min(30, Math.floor(Number.isFinite(props.pageSize) ? props.pageSize : 20)));
    const [height, setHeight] = useState(environment.viewportHeight || 760);
    const [panelHeight, setPanelHeight] = useState();
    const high = Math.max(100, Math.min(kind === "picker" ? height * 0.7 : 420, height * 0.8));
    const low = Math.min(high, kind === "picker"
        ? Math.round(height * 0.3)
        : Math.max(140, Math.round(height * 0.17)));
    const shown = Math.max(low, Math.min(high, panelHeight ?? low));
    const [camera, setCamera] = useState(seed), [browse, setBrowse] = useState(seed);
    const [userLocation, setUserLocation] = useState();
    const [locationPlace, setLocationPlace] = useState(null);
    const [locationInfo, setLocationInfo] = useState();
    const [pinCurrentLocation, setPinCurrentLocation] = useState(false);
    const [zoom, setZoom] = useState(kind === "picker" ? 16 : 16.7);
    const [located, setLocated] = useState(false), [locating, setLocating] = useState(false);
    const [locationError, setLocationError] = useState("");
    const [places, setPlaces] = useState([]);
    const [reverseQuery, setReverseQuery] = useState();
    const [resolving, setResolving] = useState(false);
    const [resolvingLocation, setResolvingLocation] = useState(false);
    const [addressError, setAddressError] = useState("");
    const reverseSerial = useRef(0);
    const reverseContext = useRef();
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState();
    const [hasMore, setHasMore] = useState(false);
    const lastRequest = useRef();
    const [query, setQuery] = useState();
    const [keyword, setKeyword] = useState(""), [resultKeyword, setResultKeyword] = useState("");
    const [ready, setReady] = useState(false), [loading, setLoading] = useState(false), [focused, setFocused] = useState(false);
    const [mapError, setMapError] = useState(""), [queryError, setQueryError] = useState("");
    const [threeD, setThreeD] = useState(kind === "location");
    const [queryVersion, setQueryVersion] = useState(0);
    const serial = useRef(0), timer = useRef();
    const search = useRef(null), cancelLocation = useRef();
    const locationPending = useRef(false), preserveSelection = useRef(!!initial);
    const pendingSelection = useRef();
    const queryContext = useRef();
    const setSelected = (place) => {
        "background only";
        if (!selection.current.controlled)
            setInnerSelected(place);
    };
    const invalidateReverse = () => {
        "background only";
        ++reverseSerial.current;
        reverseContext.current = undefined;
        setReverseQuery(undefined);
        setResolving(false);
        setResolvingLocation(false);
    };
    const invalidate = () => {
        "background only";
        if (timer.current)
            clearTimeout(timer.current);
        ++serial.current;
        invalidateReverse();
        setLoadingMore(false);
        queryContext.current = undefined;
        setQuery(undefined);
        setLoading(false);
    };
    const updateSelected = (place, source = "auto") => {
        "background only";
        place = withMapPlaceMetadata(place, source === "choose"
            ? "poi"
            : source === "map"
                ? "map"
                : place.id === "current-coordinate"
                    ? "location"
                    : "saved");
        if (selection.current.controlled)
            pendingSelection.current = { key: placeKey(place), source };
        if (source !== "choose" && !selection.current.controlled)
            setListSelection(place);
        setSelected(place);
        latest.current.onChange?.({ place });
    };
    const request = (value, point, requestedPage = 1) => {
        "background only";
        if (timer.current)
            clearTimeout(timer.current);
        value = hideSearch ? "" : value.trim();
        // 定位被拒绝仍可围绕可见地图/业务指定中心搜索，不把该中心冒充设备位置。
        if (!active || !ready || (!located && !value) || locationPending.current)
            return;
        const center = !located && props.searchCenter
            ? coordinate(props.searchCenter)
            : coordinate(point);
        const id = ++serial.current;
        const more = requestedPage > 1;
        setLoading(!more);
        setLoadingMore(more);
        setQueryError("");
        setResultKeyword(value);
        if (!more) {
            setHasMore(false);
            setTotal(undefined);
        }
        lastRequest.current = { keyword: value, center, page: requestedPage };
        queryContext.current = {
            id,
            keyword: value,
            center,
            preserve: preserveSelection.current,
            page: requestedPage,
        };
        if (value) {
            invalidateReverse();
            setAddressError("");
            if (!more)
                setSelected(null);
        }
        const current = selection.current.value;
        if (!value && !more && current?.id === "map-center" && !current.address) {
            const reverse = { id: ++reverseSerial.current, center };
            reverseContext.current = reverse;
            setReverseQuery(reverse);
            setResolving(true);
            setAddressError("");
        }
        setQuery({
            id,
            center,
            keyword: value,
            radius: value ? searchRadius : nearbyRadius,
            page: requestedPage,
            pageSize: pageSize,
        });
    };
    const retryQuery = () => {
        "background only";
        const previous = lastRequest.current;
        if (previous)
            request(previous.keyword, previous.center, previous.page);
    };
    const loadMore = () => {
        "background only";
        if (hasMore && !loading && !loadingMore && !resolving)
            request(resultKeyword, lastRequest.current?.center ?? browse, page + 1);
    };
    const relocate = () => {
        "background only";
        if (!active || !ready || locationPending.current)
            return;
        cancelLocation.current?.();
        invalidate();
        setPlaces([]);
        setKeyword("");
        setResultKeyword("");
        setQueryError("");
        setLocationError("");
        setAddressError("");
        setHasMore(false);
        setLocated(false);
        setListSelection(selection.current.value);
        setLocating(true);
        locationPending.current = true;
        search.current?.blur();
        setFocused(false);
        setPanelHeight(low);
        cancelLocation.current = startPickerLocation(requestLocation, pickerLocationPolicy(latest.current), (result) => {
            "background only";
            locationPending.current = false;
            setLocating(false);
            if (!result.data) {
                setUserLocation(undefined);
                setLocationInfo(undefined);
                setLocationPlace(null);
                setLocationError(locationErrorMessage(result.error || "", text));
                return;
            }
            const point = coordinate(result.data);
            // 真实定位与附近 POI 是不同的数据，不能把最近楼栋当作当前位置。
            preserveSelection.current = true;
            setLocationInfo(result.data);
            setPinCurrentLocation(true);
            const place = describeMapPlace(point, result.data, "location", locationInfo);
            setLocationPlace(place);
            updateSelected(place);
            setLoading(true);
            setUserLocation(point);
            setCamera(point);
            setBrowse(point);
            setLocated(true);
            setQueryVersion((value) => value + 1);
            // 坐标先显示；未带地址的宿主回包由地图补齐，与附近 POI 查询互不等待。
            if (!result.data.address?.trim()) {
                const reverse = { id: ++reverseSerial.current, center: point };
                reverseContext.current = { ...reverse, location: result.data, previous: locationInfo };
                setReverseQuery(reverse);
                setResolvingLocation(true);
            }
        }, locationInfo);
    };
    const restore = (place) => {
        "background only";
        setListSelection(place);
        setPinCurrentLocation(false);
        setAddressError("");
        cancelLocation.current?.();
        locationPending.current = false;
        setLocating(false);
        invalidate();
        pendingSelection.current = undefined;
        setPlaces([]);
        preserveSelection.current = true;
        setQueryVersion((value) => value + 1);
        setCamera(coordinate(place));
        setBrowse(coordinate(place));
        setLocated(true);
        setLoading(true);
        setKeyword("");
        setResultKeyword("");
        setQueryError("");
        setLocationError("");
    };
    useEffect(() => {
        if (!ready || !active)
            return;
        const current = selection.current.value;
        if (current)
            restore(current);
        else
            relocate();
        return () => {
            cancelLocation.current?.();
            locationPending.current = false;
            setLocating(false);
        };
    }, [ready, active]);
    // 受控回填只响应值变化；defaultValue 的后续修改不重置用户正在编辑的内容。
    const valueKey = controlled && selected ? placeKey(selected) : "null";
    useEffect(() => {
        if (!controlled || !ready || !active)
            return;
        if (selected) {
            const pending = pendingSelection.current;
            pendingSelection.current = undefined;
            if (pending?.key === placeKey(selected) && pending.source !== "map") {
                // 接收刚选中的搜索结果只移动标点，保持搜索列表与顺序，不重新搜索。
                preserveSelection.current = true;
                if (pending.source !== "choose")
                    setListSelection(selected);
                setCamera(coordinate(selected));
            }
            else
                restore(selected);
        }
        else {
            setListSelection(null);
            pendingSelection.current = undefined;
            cancelLocation.current?.();
            locationPending.current = false;
            setLocating(false);
            invalidate();
            setPlaces([]);
            setLocated(false);
        }
    }, [controlled, valueKey]);
    useEffect(() => {
        if (!ready || !active || !located)
            return;
        timer.current = setTimeout(() => request("", browse), 450);
        return () => {
            if (timer.current)
                clearTimeout(timer.current);
        };
    }, [ready, active, located, browse.latitude, browse.longitude, queryVersion]);
    const queryDeadline = Number.isFinite(props.queryTimeout) && props.queryTimeout > 0
        ? props.queryTimeout
        : 25000;
    useEffect(() => {
        if ((!loading && !loadingMore) || !query)
            return;
        const id = query.id;
        const timeout = setTimeout(() => {
            if (serial.current !== id)
                return;
            ++serial.current;
            queryContext.current = undefined;
            setQuery(undefined);
            setLoading(false);
            setLoadingMore(false);
            setQueryError("地点查询超时，可重试或直接选择地图坐标");
        }, queryDeadline);
        return () => clearTimeout(timeout);
    }, [query?.id, loading, loadingMore, queryDeadline]);
    useEffect(() => {
        if (!reverseQuery || (!resolving && !resolvingLocation))
            return;
        const id = reverseQuery.id;
        const timeout = setTimeout(() => {
            if (reverseSerial.current !== id)
                return;
            invalidateReverse();
            setAddressError("地址解析超时，请重试");
        }, queryDeadline);
        return () => clearTimeout(timeout);
    }, [reverseQuery?.id, resolving, resolvingLocation, queryDeadline]);
    useEffect(() => {
        if (!active) {
            setListSelection(null);
            invalidate();
            setReady(false);
            setUserLocation(undefined);
            setLocationInfo(undefined);
            setLocationPlace(null);
            setPinCurrentLocation(false);
            setPlaces([]);
            setLocated(false);
            setLocating(false);
        }
    }, [active]);
    const choose = (place) => {
        "background only";
        if (!active || !ready || locationPending.current)
            return;
        invalidate();
        preserveSelection.current = true;
        updateSelected(place, "choose");
        if (!selection.current.controlled)
            setCamera(coordinate(place));
        if (focused)
            search.current?.blur();
        setFocused(false);
        setPanelHeight(low);
    };
    const select = (point) => {
        "background only";
        if (!active || point.source === "programmatic")
            return;
        // 用户操作优先；停止定位后，较晚的回包不能再移动地图或刷新列表。
        cancelLocation.current?.();
        locationPending.current = false;
        setLocating(false);
        invalidate();
        preserveSelection.current = true;
        const center = coordinate(point), place = {
            id: "map-center",
            name: `${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}`,
            address: "",
            ...center,
        };
        updateSelected(place, "map");
        if (selection.current.controlled) {
            setCamera(coordinate(selection.current.value ?? seed));
            return;
        }
        setPinCurrentLocation(false);
        // 防抖等待也属于加载阶段，不能先把未解析坐标作为地址行展示。
        setLoading(true);
        setResolving(true);
        setAddressError("");
        setQueryVersion((value) => value + 1);
        setCamera(center);
        setZoom(point.zoom);
        setBrowse(center);
        setLocated(true);
        setKeyword("");
        setResultKeyword("");
        setLocationError("");
    };
    const receiveAddress = (value) => {
        "background only";
        const context = reverseContext.current;
        const current = selection.current.value;
        if (!context ||
            value.requestId !== reverseSerial.current ||
            value.requestId !== context.id ||
            value.center.latitude !== context.center.latitude ||
            value.center.longitude !== context.center.longitude)
            return;
        invalidateReverse();
        if (value.message ||
            !value.result ||
            (!value.result.address?.trim() && !value.result.name?.trim())) {
            setAddressError(value.message || "地址暂未解析，可使用坐标选址");
            return;
        }
        setAddressError("");
        if (context.location) {
            const location = { ...context.location, ...value.result, ...context.center };
            const place = describeMapPlace(context.center, location, "location", context.previous);
            setLocationInfo(location);
            setLocationPlace(place);
            if (current?.id === "current-coordinate" &&
                current.latitude === context.center.latitude && current.longitude === context.center.longitude) {
                updateSelected(place);
            }
            return;
        }
        if (current?.id === "map-center" &&
            current.latitude === context.center.latitude &&
            current.longitude === context.center.longitude)
            updateSelected(describeMapPlace(context.center, value.result, "map"));
    };
    const retryAddress = () => {
        "background only";
        const current = selection.current.value;
        if (!current || (current.source !== "map" && current.source !== "location"))
            return;
        const reverse = {
            id: ++reverseSerial.current,
            center: coordinate(current),
        };
        reverseContext.current = current.source === "location" && locationInfo
            ? { ...reverse, location: locationInfo }
            : reverse;
        setReverseQuery(reverse);
        setResolving(current.source !== "location");
        setResolvingLocation(current.source === "location");
        setAddressError("");
    };
    const receive = (value) => {
        "background only";
        const context = queryContext.current;
        if (!context ||
            value.requestId !== serial.current ||
            context.id !== value.requestId)
            return;
        queryContext.current = undefined;
        ++serial.current; // 单次回包收敛，超时或重复回包不能重新改变列表。
        setQuery(undefined);
        setLoading(false);
        setLoadingMore(false);
        setQueryError(value.message ?? "");
        if (value.message)
            return;
        const incoming = value.places.map((place) => withMapPlaceMetadata(place, "poi"));
        setPlaces((previous) => {
            const seen = new Set();
            return [...(context.page > 1 ? previous : []), ...incoming].filter((place) => {
                if (seen.has(place.id))
                    return false;
                seen.add(place.id);
                return true;
            });
        });
        setPage(context.page);
        setTotal(value.total);
        setHasMore(value.hasMore ??
            (value.total !== undefined
                ? context.page * pageSize < value.total
                : value.places.length >= pageSize));
    };
    useEffect(() => {
        if (hideSearch) {
            search.current?.blur();
            setFocused(false);
            setKeyword("");
            setResultKeyword("");
            setPanelHeight(low);
        }
        if (ready && active && located && !locationPending.current)
            request(hideSearch ? "" : keyword, browse);
    }, [hideSearch, searchRadius, nearbyRadius, maxSearchRadius, pageSize]);
    const currentPlace = locationPlace;
    // 受控新值会先渲染再执行恢复 effect；这一帧也必须隐藏未解析坐标。
    const acceptingMapPoint = controlled &&
        pendingSelection.current?.source === "map" &&
        !!selected &&
        pendingSelection.current.key === placeKey(selected);
    const waiting = loading || resolving || acceptingMapPoint;
    // 回显和附近搜索可能使用不同 ID；所有来源均去掉与回显相同的地点，保留已选坐标。
    // 搜索列表保持服务顺序，不因已选地址插入、删除或重排。
    const nearbyPlaces = !resultKeyword && listSelection
        ? places.filter((place) => place.id === listSelection.id || !matchesPickerLocation(listSelection, place))
        : places;
    // 仅设备定位后的附近列表置顶定位项；拖动后保留新中心的查询结果与顺序。
    const visiblePlaces = locating || waiting
        ? []
        : currentPlace && pinCurrentLocation && !resultKeyword && !resolvingLocation
            ? [
                currentPlace,
                ...nearbyPlaces.filter((place) => place.id !== currentPlace.id &&
                    !matchesPickerLocation(locationInfo, place)),
            ]
            : nearbyPlaces;
    const savedSelection = listSelection &&
        !(resolvingLocation && listSelection.id === "current-coordinate") &&
        !resultKeyword &&
        !visiblePlaces.some((place) => place.id === listSelection.id)
        ? listSelection
        : null;
    return {
        props,
        text,
        kind,
        active,
        theme,
        height,
        setHeight,
        shown,
        low,
        high,
        camera,
        userLocation,
        locationInfo,
        resolvingLocation,
        savedSelection,
        zoom,
        threeD,
        setThreeD,
        ready,
        locating,
        selected,
        places: visiblePlaces,
        loading: waiting,
        loadingMore,
        hasMore,
        total,
        page,
        loadMore,
        retryQuery,
        retryAddress,
        addressError,
        reverseQuery,
        receiveAddress,
        locationError,
        queryError,
        mapError,
        query,
        keyword,
        setKeyword,
        resultKeyword,
        focused,
        setFocused,
        setPanelHeight,
        search,
        locationPending,
        relocate,
        request,
        select,
        receive,
        setCamera,
        setZoom,
        setReady,
        setMapError,
        setSelected,
        setPlaces,
        setLoading,
        browse,
        maxSearchRadius,
        hideSearch,
        choose,
    };
}
/** 无样式选址控制器，生命周期负责取消过期定位与查询。 */
export function MapPickerRoot({ render, ...props }) {
    const state = useMapPickerController(props);
    return props.active === false ? null : render(state);
}
