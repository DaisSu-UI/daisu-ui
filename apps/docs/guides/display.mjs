import { g, e } from "./shared.mjs";
export default {
  map: g(
    '页面内地图，原生使用高德，H5 使用 高德 JSAPI 2.0。统一 GCJ-02 坐标，支持标记、拖动选址、地图手势、倾斜视角及地点查询。',
    'MapView MapPicker MapLocation',
    e('只读用法', '固定位置详情', `const place: MapPlace = { id: 'saved', name: '机构位置', address: '机构详细地址', latitude: 36.6726, longitude: 117.1322, coordinateSystem: 'gcj02' }; return <view style={{ height: '600px' }}><MapLocation value={place} showDimensionControl onBack={() => { 'background only'; console.log('返回'); }} /></view>;`,
      'MapLocation 是轻量只读查看组件，允许拖动、缩放地图；固定标记的 GCJ-02 经纬度始终来自 value，标记不可拖动，点击或移动地图不会选点。底图铺满容器，返回按钮浮于左上角；右侧“回到定位点”图标把视野移回 value 坐标并保留当前缩放，不请求设备定位。初次进入和隐藏后重新打开默认以 2D 展示；右侧圆形玻璃 2D/3D 按钮只切换倾角与朝向，保持当前中心、缩放和固定标记。showDimensionControl 默认 true，传 false 可隐藏切换按钮。地址卡浮在地图底部，右侧两个按钮自动避让地址卡。组件不依赖 MapPicker 控制器，不申请设备定位，不执行地点搜索、附近查询或逆地理解析；无搜索、重定位或确认按钮。仅消费方更新 value 才能替换业务位置。value=null 或坐标无效时显示缺省状态；active=false 时卸载地图。应用自行提供 Popup 或页面路由，浏览器注册和原生地图能力与 MapView 相同。'),
    e('交互用法', '可复用地图选址', `return <MapPicker hideSearch maxSearchRadius={1000} requestLocation={receive => { 'background only'; receive({ error: 'location_unsupported' }); }} onConfirm={({ place }) => { 'background only'; console.log(place); }} />;`,
      'MapPicker 是包含搜索、附近地点列表、重定位按钮和 FloatingPanel 的业务选址组件，Demo 使用同一实现。顶部取消和确认使用圆形玻璃图标按钮，右侧重定位与 MapLocation 使用相同玻璃样式；按钮仍提供本地化无障碍名称，确认沿用未就绪、定位中、查询中和无选中项时禁用的行为。hideSearch 默认 false；true 时不渲染搜索区域，仍可拖动选址和选择附近地点。searchRadius 默认 10000 米，nearbyRadius 默认 1500 米；maxSearchRadius 是两类查询共同上限，默认 10000 米，有效范围 100–10000 米。直接使用 MapView 时也可设置 maxSearchRadius。requestLocation 必须由业务提供，回调返回 GCJ-02 坐标或错误，并可返回取消函数；本例明确返回定位不可用，接入时替换为真实宿主/浏览器定位，不使用示例坐标冒充当前位置。隐藏路由时设置 active=false。onConfirm 返回 {place}，由业务决定保存和关闭页面。'),
    e('交互用法', '已有地址回显与定位质量', `const [place, setPlace] = useState<MapPlace | null>(null);
return <MapPicker value={place} onChange={({ place }) => { 'background only'; setPlace(place); }} locationTimeout={20000} maxLocationAccuracy={100} maxLocationAge={60000} locationRetryCount={1} requestLocation={receive => { 'background only'; receive({ error: 'location_unsupported' }); }} onConfirm={({ place, location }) => { 'background only'; console.log(place, location); }} />;`,
      '编辑已有地址时传入 value 或 defaultValue（MapPlace，含 id/name/address/latitude/longitude）。value 为受控值，父组件需通过 onChange 接收候选值，传 null 可清空；defaultValue 只在首次读取。已有选值不自动发起设备定位，不会被附近地点回包覆盖；重新定位需用户主动触发。定位回调 data 可包含 accuracy（米）、timestamp（Unix 毫秒）及 address（真实坐标逆地理编码地址）。组件默认接受 100 米以内、60 秒内的结果，对过期/低精度结果最多重试一次，默认等待坐标回包及重试共 20 秒，坐标回包后的地址查询由 queryTimeout 单独限时。App 宿主如需等待系统授权，可传 locationTimeout={0}，由宿主在开始定位后限时并回传结果。元数据缺失会提示质量未知，不冒充高精度；地址失败保留有效坐标并提示。超时、卸载、路由隐藏或外部回填后会调用取消函数并忽略迟到回包，失败保留已有选址并允许手选。onConfirm 的 location 是设备真实定位信息，与用户最终选中的 place 独立。'),
    e('交互用法', '无定位搜索与分页', `return <MapPicker searchCenter={{latitude:36.6726,longitude:117.1322}} pageSize={10} queryTimeout={25000} requestLocation={receive=>{ 'background only'; receive({error:'location_permission_denied'}); }} onConfirm={({place})=>{ 'background only'; console.log(place.source,place.coordinateSystem,place.addressComponents,place.poiCoordinate,place.matchBasis); }} />;`,
      '定位失败或拒绝权限后，仍可按可见地图中心搜索；searchCenter 可指定无定位时的搜索中心，不能冒充真实位置。pageSize 为每页条数（1–30，默认 20），三端页码从 1 开始，支持加载更多、总数与到底提示，翻页追加按 ID 去重且不清空已选项。queryTimeout 默认 25000 毫秒，查询和地址解析独立超时，旧/重复/超时回包均不得覆盖状态；查询失败与地址失败各有重试入口。onConfirm.place 保留 id/name/address/latitude/longitude，并携带 source（location/map/poi/saved）、coordinateSystem=gcj02、poiId、poiCoordinate、addressComponents（province/city/district/adcode/township/street/streetNumber，按服务可用字段返回）和 matchBasis。匹配依据不是楼栋识别准确率承诺。底层 MapView 可独立使用 reverseQuery/onAddress；query.page/pageSize 与 onPlaces.page/total/hasMore 提供分页协议。原生宿主更新地图元素后需重新编译安装。'),
    e('组件类型', '原生地图', 'return <MapView center={{ latitude: 39.9087, longitude: 116.3975 }} zoom={14} markers={[{ id: "beijing", latitude: 39.9087, longitude: 116.3975, title: "北京", draggable: true }]} onSelect={point => { \'background only\'; console.log(point); }} />;',
      '默认 mode=auto，组件通过 SystemInfo.platform 和 initData.nativeElements 自行选择后端，业务不需要逐页判断平台。原生先注册 daisu-map 并声明能力；H5 入口调用 registerDaisuWebComponents。可用 native/browser/none 显式覆盖。高德 Key、隐私同意和 SDK 生命周期由宿主提供；H5 需要 Web端（JS API）的 Key 和 securityJsCode 或 serviceHost，不能复用原生 Key；底图与地点搜索统一使用高德，3D 建筑取决于数据覆盖。可通过 userLocation 传入 GCJ-02 真实定位坐标显示独立蓝点；蓝点不随选址相机移动，不启动定位服务；上方箭头固定朝屏幕上方，仅作视觉样式，不代表设备朝向。选址标点采用圆环与细杆。Demo 的地图选址使用 FloatingPanel，位置详情使用轻量 MapLocation，通过宿主或浏览器定位获取当前位置；列表以米显示查询中心到 POI 的距离，定位回包可先只含坐标和质量信息，组件立即移动地图并显示蓝点，再用 reverseQuery 补齐地址，与附近查询并行；附近列表先返回即可显示，地址补齐不再移动相机或重查列表；拖动、手选和重新定位后旧地址回包作废。宿主 location.current 可传 coordinateOnly:true 启用坐标优先，旧宿主可继续返回完整地址。定位成功后将真实坐标对应地点置顶并默认选中，不再自动选最近 POI，不代表所在楼栋识别。宿主可通过 geocoding 提供 buildingName、pois 和 areas；两端使用同一名称匹配规则：建筑区域明确包含定位点优先，其次具体建筑名，再以建筑区域边界与定位误差范围的关系、候选真实距离匹配楼栋；边界落在误差范围内且唯一明确时可细化名称，边界候选接近或精度未知时不推断。已有楼栋匹配遇到小幅定位抖动时，只有同一楼栋、边界超差不超过 5 米、位移不超过精度约束且没有冲突证据时才保留名称；更明确的新建筑证据优先，不改变真实坐标或定位精度。A/B 座距离接近时保留园区级名称，不按服务列表首项或单纯最近 POI 认定楼栋；子 POI 参与匹配，匹配过程不修改真实定位坐标。标题使用逆地理地点名称 name（不是“在某处附近”等定位描述），缺少时用完整地址，均缺失时显示坐标。定位项与附近 POI 优先按 poiId 去重；缺少 ID 时，仅名称、详细地址一致且相距不超过 10 米才合并，同名不同楼栋保留。已有地址回显对所有 source 都执行同地点去重；业务 ID、逆地理 ID 和搜索 ID 不同时，名称和完整地址一致且 10 米内仍合并，只保留回显行及原选中坐标；搜索结果不受该规则过滤。搜索时只显示搜索结果，手选 POI 不重排列表；拖动结束后立即显示居中 loading，覆盖查询防抖等待，不先展示未解析的经纬度地址行；取消旧定位地点置顶；逆地理与附近查询并行，逆地理以中心坐标解析名称、完整地址、省市区，附近查询只提供可选列表。中心点命名优先建筑包含证据和明确建筑名，POI 名称候选限于 25 米以内，不借用远处地点名称；名称无法确认时保留道路或区域地址。确认坐标仍为拖动中心，匹配 POI 的原始坐标单独放在 poiCoordinate；点击列表地点才采用该 POI 坐标。不重新启动设备定位。重新定位会选回真实坐标并刷新附近列表。定位超时、查询错误、空态与质量提示统一居中。'),
  ),
  video: g(
    '页面内嵌视频，原生使用 Lynx 4.3 的 XElement video，H5 使用 HTML5 video。提供播放控件、暂停、静音、循环和进度定位。',
    'Video',
    e('组件类型', '原生视频播放', 'return <Video src="https://media.w3.org/2010/05/sintel/trailer.mp4" controls />;',
      '默认 mode=auto。Android、iOS 和鸿蒙宿主注册 XElement video 后，通过 initData.nativeElements.video 声明能力。旧宿主可沿用 daisu-video；H5 入口调用 registerDaisuWebComponents。默认不自动播放。paused 控制播放状态，seekTime 配合递增 seekToken 发出定位请求；onEvent 回传状态。播放器收到宿主的暂停通知后暂停，卸载时释放。mode=none 显示不可播放提示。VideoPreview 和页面内视频共用 Video。'),
  ),
  "rich-text": g(
    "富文本用于展示 HTML 内容，支持段落、图片、表格和媒体内容，并提供点击、加载与预览事件。",
    "RichText",
    e(
      "组件类型",
      "展示 HTML",
      'return <RichText content="<h2>文章标题</h2><p>这里是文章正文。</p>" />;',
    ),
    e(
      "内容形态",
      "表格与列表",
      'return <RichText content="<ul><li>项目一</li><li>项目二</li></ul><table><tr><td>名称</td><td>数值</td></tr><tr><td>完成率</td><td>80%</td></tr></table>" />;',
    ),
    e(
      "交互用法",
      "链接点击",
      "return <RichText content='<p><a href=\"https://example.com\">查看详情</a></p>' onLinkClick={event => { 'background only'; console.log(event); }} />;",
    ),
  ),
  "qr-code": g(
    "二维码用于将文本或链接编码为可扫描图案，支持尺寸、颜色与导出。",
    "QrCode",
    e(
      "基础用法",
      "文本与链接",
      'return <QrCode text="https://example.com" />;',
    ),
    e(
      "组件样式",
      "颜色与尺寸",
      'return <QrCode text="Daisu UI" size={180} colorDark="#1c64fd" />;',
    ),
  ),
  "bar-code": g(
    "条形码用于展示可扫描的商品或业务编码，支持不同编码格式及文字展示。",
    "BarCode",
    e("基础用法", "生成条形码", 'return <BarCode value="123456789012" />;'),
    e(
      "组件样式",
      "尺寸与颜色",
      'return <BarCode value="123456789012" height={80} lineColor="#1c64fd" />;',
    ),
  ),
  table: g(
    "表格用于展示结构化数据，支持列配置、固定列、排序、合并单元格和固定行高的虚拟窗口。",
    "Table",
    e(
      "组件类型",
      "基础表格",
      'return <Table data={[{ name: "张三", score: 88 }, { name: "李四", score: 95 }]} columns={[{ prop: "name", label: "姓名" }, { prop: "score", label: "分数" }]} />;',
    ),
    e(
      "组件样式",
      "边框与表头",
      'return <Table border stripe height={240} data={[{ name: "商品一", price: 99 }]} columns={[{ prop: "name", label: "商品", fixed: true }, { prop: "price", label: "价格" }]} />;',
    ),
    e(
      "交互用法",
      "监听排序",
      'return <Table data={[{ name: "张三", score: 88 }]} columns={[{ prop: "name", label: "姓名" }, { prop: "score", label: "分数", sortable: true }]} onSortMethod={column => { \'background only\'; console.log(column.prop, column.sortDirection); }} />;',
      "排序事件报告当前列与方向，数据排序由调用方处理。",
    ),
  ),
  "image-preview": g(
    "图片预览用于全屏查看图片组，支持双指/双击缩放、放大后拖动、下拉关闭、分页、长按保存与自定义内容。",
    "ImagePreview",
    e(
      "基础用法",
      "打开预览",
      'const preview = useImagePreview(); return <><Button label="预览图片" onTap={() => { \'background only\'; preview.previewImage({ images: ["https://example.com/photo.jpg"] }); }} /><ImagePreview {...preview.props} /></>;',
    ),
    e(
      "内容形态",
      "多张图片",
      'const preview = useImagePreview(); return <><Button label="查看相册" onTap={() => { \'background only\'; preview.previewImage({ images: ["https://example.com/a.jpg", "https://example.com/b.jpg"], startPosition: 1 }); }} /><ImagePreview {...preview.props} /></>;',
    ),
    e(
      "手势与安全区",
      "缩放、拖动和手势关闭",
      'const preview = useImagePreview(); return <><Button label="查看可缩放图片" onTap={() => { \'background only\'; preview.previewImage(["https://example.com/photo.jpg"]); }} /><ImagePreview {...preview.props} zoomable maxScale={3} doubleTapScale={2} swipeToClose statusBarHeight={48} /></>;',
      "原生 Bundle 必须在 pluginLynxConfig 中配置 enableMultiTouch: true（默认关闭，Lynx 4.0 可用），仅升级 npm 包不会修改消费工程编译配置。默认支持双指缩放（1–3 倍）、双击放大/还原；放大后单指拖动受图片真实边界约束，恢复原始倍率后左右滑动切图。原始倍率下拖动以手指抓取点为锚，横向不额外衰减；参考 extended_image 将缩放下限设为0.8，背景按原始拖动距离渐隐，向下拖动超过视口高度1/6后关闭（以 extended_image 当前源码为准）；距离不足或 touchcancel 时图片和背景跟随同一线性进度在500ms内回弹，减少动效时缩短，关闭动效时直接复位；普通预览下滑松手后在主线程从当前位移继续下移并淡出，视觉退出结束后再提交关闭状态，不再叠加弹层的第二次退出；多指操作后抬起一指不会误触关闭或点击。zoomable=false 禁用双指和双击缩放；swipeToClose=false 仅关闭下拉退出。点击关闭在可双击时延后280ms辨别双击，closeOnClick=false不影响双击或手势关闭。statusBarHeight 传入预览视口实际被状态栏覆盖的逻辑像素；已由宿主避开的区域传0，避免重复累加。未显式传入时使用 ConfigProvider.themeVars['--cso-ui-safe-area-top'] 的逻辑 px 数值（例如 48px），缺省回退environment.statusBarHeight，再回退0px；关闭按钮、自定义关闭插槽及页码统一额外留16px。库不猜测业务宿主字段，宿主负责更新旋转后的安全区。根Portal同样遵守该值。共享转场从缩放/下拉后的当前图片几何衔接返回；取消、关闭和卸载清理计时器与手势，隐藏遮罩不保留原生滑动拦截。",
    ),
    e(
      "手势配置",
      "初始缩放、边界与分页缓存",
      `const ref = useRef<ImagePreviewRef>(null); return <><Button label="查看放大图片" onTap={() => { 'background only'; ref.current?.open({ images: ["https://example.com/a.jpg", "https://example.com/b.jpg"], maxScale: 4, gestureConfig: { minScale: .8, initialScale: 2, initialAlignment: "top-left", animationMinScale: .6, animationMaxScale: 5, cacheGesture: true, speed: 1, inertialSpeed: 80, animationDuration: 180 } }); }} /><ImagePreview ref={ref} closeOnClick={false} renderContent={({ current, total }) => <Button label="下一张" onTap={() => { 'background only'; ref.current?.setActive((current + 1) % total); }} />} /></>;`,
      "gestureConfig 接收可序列化配置，由主线程执行；组件直接属性、options、ref.open 的分组配置按字段合并，后者优先。minScale 默认1，范围0.1–maxScale；最大稳定倍率复用顶层 maxScale（默认3，范围1–20）。initialScale 默认1，限制在 minScale–maxScale。animationMinScale / animationMaxScale 默认等于稳定下/上限，范围分别为0.1–minScale、maxScale–20；双指可临时越界，松手回到稳定范围。initialAlignment 默认center，可选top/bottom/left/right/top-left/top-right/bottom-left/bottom-right，按真实图片边界对齐。speed 默认1，范围0.01–10，控制平移与捏合敏感度。inertialSpeed 默认0以保留旧行为，范围0–1000，是松手速度外推的毫秒系数，最终受图片边界约束，不等同于 Flutter 的惯性物理默认值。animationDuration 默认180ms，范围0–5000，控制双击缩放、越界修正与惯性目标的动画时长。cacheGesture 默认false；true仅缓存本次打开期间各图片的倍率与偏移，关闭、配置或视口尺寸变化会清理；图片地址变化不复用旧状态。放大时单指平移优先于默认分页，可通过 ref.setActive 或自定义按钮切图。zoomable=false禁用手指缩放，但仍可声明初始倍率。",
    ),
    e(
      "退出配置",
      "整页拖动、方向与回弹",
      `const preview = useImagePreview(); return <><Button label="整页双向拖动" onTap={() => { 'background only'; preview.previewImage({ images: ["https://example.com/photo.jpg"], slideConfig: { slideAxis: "vertical", slideDirection: "both", slideType: "wholePage", scaleAnchor: "center", lockCrossAxis: true, minScale: .6, closeThreshold: .12, scaleDistance: .5, backgroundFadeDistance: .4, resetPageDuration: 240 }, onSlidingPage: event => { 'background only'; if (event.phase === "end") console.log(event.willClose, event.slideOffset); } }); }} /><ImagePreview {...preview.props} /></>;`,
      "slideConfig.slideAxis 默认vertical，可选horizontal/both；slideDirection 默认positive（下/右），可选negative（上/左）或both。both轴的距离和阈值基准使用视口对角线，其余使用对应轴长度。horizontal/both退出优先于水平分页，需要分页时用ref.setActive或自定义按钮；swipeToClose=false禁用所有方向的滑动退出。slideType 默认onlyImage，仅移动图片；wholePage连同页码、关闭按钮及插槽移动。lockCrossAxis 默认false，允许对角跟手；true锁定选定轴（both轴仍为自由移动）。scaleAnchor 默认touch保持抓取点；center以中心缩放，配合lockCrossAxis=true对应extended_image的页面变换。minScale 默认0.8，范围0.1–1，是相对开始退出时倍率的缩放下限。closeThreshold 默认1/6，范围0.001–2，为关闭所需的视口比例；scaleDistance / backgroundFadeDistance 默认0.5，范围0.001–4，分别决定缩小速度和背景淡出距离；resetPageDuration 默认500ms，范围0–5000。距离不足或取消时图片和背景按同一线性进度回弹，遵守motion禁用/减少动效设置。onSlidingPage在后台接收{index,phase,offset,slideOffset,viewport,scale,opacity,willClose}，phase为start/move/end，offset为变换偏移，slideOffset为原始阈值位移，均为逻辑px；scale为图片最终倍率，willClose仅end判定有效。move约32ms节流，回弹不逐帧通知；它用于观察，不是同步几何处理器，避免每帧setState。公开类型ImagePreviewGestureConfig、ImagePreviewSlideConfig、ImagePreviewInitialAlignment、ImagePreviewSlideEvent均从@daisu-ui/ui导入。配置参考extended_image但不直接接受Flutter Widget/Route/HitTestBehavior或同步slideScaleHandler/slideOffsetHandler/slideEndHandler；用声明式配置、sharedTransition和宿主适配器组合，不提供无效参数。",
    ),
    e(
      "动画效果",
      "缩略图共享转场",
      'const preview = useImagePreview(); const source = useRef<ReturnType<ImagePreviewSharedTransition["getSource"]>>(null); return <><view ref={node => { \'background only\'; source.current = node; }} style={{ width: "88px", height: "88px" }} bindtap={() => { \'background only\'; preview.previewImage(["https://example.com/photo.jpg"]); }}><image src="https://example.com/photo.jpg" mode="aspectFill" style={{ width: "100%", height: "100%" }} /></view><ImagePreview {...preview.props} rootPortal sharedTransition={{ getSource: () => source.current, sourceRadius: 8, duration: { enter: 360, leave: 280 } }} /></>;',
      "sharedTransition 可选开启缩略图到完整图片的展开与返回，默认保持淡入淡出。getSource(index) 返回当前相册索引对应、仍挂载在同一 LynxView 内的缩略图 NodesRef；打开时预先测量已挂载的缩略图，切换图片后准备当前索引的动画图片，图片数组和节点索引必须一致；预览期间保持缩略图挂载且布局稳定。关闭直接从当前主线程显示的偏移和缩放收回，不重新等待图片加载或测量；按钮、图片点击和下拉共用返回过程，交互返回到达源图后才发出 onShowChange(false)，避免可见性更新在飞行中重置图片。准备失败则淡出，避免停留或返回错误缩略图。sourceRadius 默认8px；duration 为毫秒，可传数值或 {enter,leave}，默认360/280；easing 沿用 SharedTransitionEasingConfig，可分别配置进出曲线。源节点缺失、超出预览视口、测量失败或图片加载失败/超时会回退淡入淡出；遵循 ConfigProvider.motion 的禁用和 reducedMotion 配置。开启 rootPortal 需已有 RootPortalHost；缩略图保留挂载，不在业务复制动画内核。",
    ),
    e(
      "宿主能力",
      "注入保存适配器（模拟）",
      'const preview = useImagePreview(); const adapter = useMemo<ImageSaveAdapter>(() => ({ save: async () => { \'background only\'; return { status: "unsupported" }; } }), []); return <ConfigProvider imageSaveAdapter={adapter}><Button label="预览后长按（模拟）" onTap={() => { \'background only\'; preview.previewImage(["https://example.com/photo.jpg"]); }} /><ImagePreview {...preview.props} onSaveResult={event => { \'background only\'; console.log(event.url, event.result.status); }} /></ConfigProvider>;',
      "此例仅展示协议，不写入相册。真实适配器实现 ImageSaveAdapter.save({url,index})，在后台线程调用现有宿主保存能力，返回明确的 ImageSaveResult.status。UI 处理长按 ActionSheet、保存中防重和结果 Toast。saved 仅用于已完成写入；浏览器只能确认发起下载时返回 download-started。权限检查、申请及系统设置由宿主负责，不在 UI 库内调用 Flutter 或 NativeModules。未配置适配器不显示默认菜单；saveable=false 或 saveAdapter=null 可禁用，onLongPress 仍正常触发。局部 saveAdapter 覆盖全局注入；同一约定支持受控、hook 与 ref。适配器使用模块常量或 useMemo 保持引用稳定。结果状态为 saved / download-started / permission-denied / download-failed / save-failed / unsupported / invalid-source / busy；旧接口的 true 或空返回值按失败处理。onSaveMenuChange(show) 和 ref.closeSaveMenu():boolean 可让返回键先关菜单；ref.close() 始终关闭整个预览。关闭菜单不取消正在进行的保存，预览关闭或重开后旧结果不会回调或弹提示。",
    ),
  ),
  "video-preview": g(
    "视频预览在弹层内复用 Video，默认自动选择浏览器或已声明的原生播放器，支持独立实例、全屏选项和打开、关闭、错误事件。",
    "VideoPreview",
    e(
      "基础用法",
      "预览视频",
      'const preview = useVideoPreview(); return <><Button label="播放视频" onTap={() => { \'background only\'; preview.previewVideo({ url: "https://example.com/movie.mp4" }); }} /><VideoPreview {...preview.props} /></>;',
    ),
    e(
      "组件样式",
      "全屏预览",
      'const preview = useVideoPreview(); return <><Button label="全屏播放" onTap={() => { \'background only\'; preview.previewVideo({ url: "https://example.com/movie.mp4", fullScreen: true }); }} /><VideoPreview {...preview.props} /></>;',
    ),
  ),
  swiper: g(
    "轮播图用于在固定区域切换图片或自定义内容，支持自动播放、指示器和滑动控制。",
    "Swiper SwiperNav",
    e(
      "组件类型",
      "图片轮播",
      'return <Swiper list={["https://example.com/a.jpg", "https://example.com/b.jpg"]} height={192} />;',
    ),
    e(
      "交互用法",
      "关闭自动播放",
      'return <Swiper list={["https://example.com/a.jpg", "https://example.com/b.jpg"]} autoplay={false} onChange={event => { \'background only\'; console.log(event); }} />;',
    ),
    e(
      "内容形态",
      "自定义轮播项",
      'return <Swiper list={[{ value: "one", text: "内容一" }, { value: "two", text: "内容二" }]} renderItem={({ item }) => <text>{String(item)}</text>} />;',
    ),
  ),
  watermark: g(
    "水印用于在内容区域重复展示文字或图片标记，支持颜色、旋转和间距配置。",
    "Watermark",
    e(
      "基础用法",
      "文字水印",
      'return <view style={{ height: "200px" }}><text>内容区域</text><Watermark content="Daisu UI" /></view>;',
    ),
    e(
      "组件样式",
      "自定义文字",
      'return <view style={{ height: "200px" }}><Watermark content="内部资料" size={16} /></view>;',
    ),
  ),
  curtain: g(
    "幕帘用于展示活动图片或重要公告，支持关闭按钮、自定义位置和背景遮罩。",
    "Curtain",
    e(
      "基础用法",
      "展示活动",
      'const [show, setShow] = useState(false); return <><Button label="打开活动" onTap={() => { \'background only\'; setShow(true); }} /><Curtain value={show} onChange={setShow} src="https://example.com/banner.jpg" /></>;',
    ),
    e(
      "组件样式",
      "关闭按钮位置",
      'return <Curtain value={false} src="https://example.com/banner.jpg" closePosition="top-right" />;',
    ),
  ),
  "scroll-coordinator": g(
    "协调可折叠页头、固定工具栏与下方的纵向滚动区域。原生端复用 Lynx ScrollCoordinator。H5 固定页头和工具栏，保留槽内滚动。",
    "ScrollCoordinator",
    e(
      "基础用法",
      "页头折叠与列表滚动",
      'return <ScrollCoordinator style={{ height: "360px" }} toolbar={<view style={{ padding: "12px" }}><Text text="活动记录" /></view>} headers={<view style={{ height: "140px", padding: "16px" }}><Text text="本月活动" typography="Title_S" /></view>} slot={<scroll-view scroll-y scroll-orientation="vertical" enable-new-nested style={{ flex: 1, zIndex: 0 }}>{Array.from({ length: 20 }, (_, index) => <Cell key={index} title={`拜访记录 ${index + 1}`} />)}</scroll-view>} />;',
      "为容器提供确定的高度。toolbar 固定在顶部，headers 随滚动折叠，slot 接收一个纵向滚动容器。使用原生 scroll-view 时开启 enable-new-nested。原生宿主需注册 scroll-coordinator 系列元素。原生 ref 可展开或折叠页头，onOffsetChange 提供偏移。H5 保留三个区域和槽内滚动，原生折叠、刷新、偏移回调和 ref 方法仅在原生端生效。",
    ),
  ),
  sticky: g(
    "吸顶组件在滚动时将内容固定在容器顶部，适合分类标题、筛选栏和操作区。",
    "Sticky StickyBox",
    e(
      "基础用法",
      "吸顶内容",
      'return <StickyBox><Sticky><view style={{ height: "48px" }}><text>吸顶标题</text></view></Sticky><view style={{ height: "800px" }}><text>滚动内容</text></view></StickyBox>;',
    ),
    e(
      "组件样式",
      "顶部偏移",
      "return <Sticky offsetTop={44}><text>为导航栏预留位置</text></Sticky>;",
    ),
    e(
      "滚动同步",
      "通过实例重新测量",
      'const sticky = useRef<StickyRef>(null); return <scroll-view style={{ height: "480px" }} scroll-orientation="vertical" bindscroll={() => { \'background only\'; sticky.current?.refresh(); }}><view style={{ height: "120px" }} /><StickyBox><Sticky ref={sticky} offsetTop={44}><text>吸顶标题</text></Sticky><view style={{ height: "800px" }}><text>滚动内容</text></view></StickyBox></scroll-view>;',
      '在所属滚动容器的 bindscroll 中调用 StickyRef.refresh()，无需为每一帧 scrollTop 更新整页状态。refresh 只排入既有的16ms合并测量队列；容器末尾约束、动态内容和卸载取消保持生效。多个实例分别调用各自的 refresh；StickyRoot 使用同一实例契约。',
    ),
  ),
  steps: g(
    "步骤条用于展示任务流程和当前进度，支持方向、状态与自定义图标内容。",
    "Steps Step",
    e(
      "组件类型",
      "水平步骤条",
      'return <Steps active={1}><Step title="已下单" /><Step title="运输中" /><Step title="已完成" /></Steps>;',
    ),
    e(
      "布局能力",
      "垂直步骤条",
      'return <Steps active={1} vertical><Step title="提交申请" description="资料已提交" /><Step title="审核中" description="请耐心等待" /></Steps>;',
    ),
  ),
  skeleton: g(
    "骨架屏用于在数据加载期间展示页面结构占位，支持预设内容和自定义行。",
    "Skeleton",
    e("组件类型", "基础占位", "return <Skeleton />;"),
    e("组件样式", "动画与主题", 'return <Skeleton animation="gradient" />;'),
  ),
  img: g(
    "图片组件提供加载、失败、圆角和预览处理，支持不同填充方式与自定义占位内容。",
    "Img",
    e(
      "基础用法",
      "显示图片",
      'return <Img src="https://example.com/photo.jpg" width={120} height={120} />;',
    ),
    e(
      "组件样式",
      "圆形图片",
      'return <Img src="https://example.com/avatar.jpg" width={80} height={80} round />;',
    ),
    e(
      "内容形态",
      "加载失败处理",
      "return <Img src=\"https://example.com/photo.jpg\" width={120} height={120} onError={event => { 'background only'; console.log(event); }} />;",
    ),
  ),
  grid: g(
    "宫格用于展示一组并列入口，支持列数、边框、自定义内容和点击导航。",
    "Grid GridItem",
    e(
      "基础用法",
      "图标入口",
      'return <Grid column={3}><GridItem icon="home" text="首页" /><GridItem icon="image" text="相册" /><GridItem icon="user" text="我的" /></Grid>;',
    ),
    e(
      "布局能力",
      "四列宫格",
      'return <Grid column={4} border><GridItem text="入口一" /><GridItem text="入口二" /><GridItem text="入口三" /><GridItem text="入口四" /></Grid>;',
    ),
  ),
  "sort-button": g(
    "排序按钮循环切换默认、升序和降序状态，适合列表与表格的排序入口。",
    "SortButton",
    e(
      "基础用法",
      "受控排序",
      "const [value, setValue] = useState<SortButtonValue>(0); return <SortButton title=\"价格\" value={value} onChange={event => { 'background only'; setValue(event.value); }} />;",
    ),
    e("组件样式", "默认降序", 'return <SortButton title="销量" descFirst />;'),
  ),
  collapse: g(
    "折叠面板用于展开或收起分组内容，支持多项展开、手风琴和异步展开校验。",
    "Collapse CollapseViewMore",
    e(
      "基础用法",
      "多项展开",
      'return <Collapse items={[{ name: "one", title: "标题一", content: <text>内容一</text> }, { name: "two", title: "标题二", content: <text>内容二</text> }]} />;',
    ),
    e(
      "交互模式",
      "手风琴",
      'return <Collapse accordion defaultValue={["one"]} items={[{ name: "one", title: "标题一", content: <text>内容一</text> }, { name: "two", title: "标题二", content: <text>内容二</text> }]} />;',
    ),
    e(
      "组件状态",
      "禁用选项",
      'return <Collapse items={[{ name: "one", title: "禁用面板", disabled: true, content: <text>内容</text> }]} />;',
    ),
    e(
      "内容形态",
      "查看更多",
      'return <CollapseViewMore text="这是一段较长的说明文字，可以在折叠状态下展示摘要，并通过查看更多展开全部内容。" lineCount={2} />;',
    ),
  ),
  avatar: g(
    "头像用于展示用户或对象的图片、文字和图标，头像组可组合多个头像并折叠超出部分。",
    "Avatar AvatarGroup",
    e(
      "组件类型",
      "图片、文字和图标",
      'return <><Avatar src="https://example.com/avatar.jpg" alt="用户头像" /><Avatar text="张" /><Avatar icon="user" /></>;',
    ),
    e(
      "组件样式",
      "尺寸与形状",
      'return <><Avatar text="A" size="large" /><Avatar text="B" shape="square" bgColor="#1c64fd" /></>;',
    ),
    e(
      "组合用法",
      "头像组",
      'return <AvatarGroup items={[{ key: "a", text: "A" }, { key: "b", text: "B" }, { key: "c", text: "C" }]} maxCount={2} />;',
    ),
  ),
  badge: g(
    "徽标用于标记数量、未读或状态，可附着在图标和其他内容旁边。",
    "Badge",
    e(
      "组件类型",
      "数字与圆点",
      'return <><Badge value={5}><Icon name="notification" size={24} /></Badge><Badge isDot><Icon name="message" size={24} /></Badge></>;',
    ),
    e(
      "组件样式",
      "封顶与状态颜色",
      'return <Badge value={120} max={99} type="danger"><text>消息</text></Badge>;',
    ),
    e(
      "组件状态",
      "显示零值",
      "return <Badge value={0} showZero><text>待办</text></Badge>;",
    ),
  ),
  gap: g(
    "间隔槽用于在内容块之间保留指定高度，也可为底部安全区提供占位。",
    "Gap",
    e(
      "基础用法",
      "内容间隔",
      "return <><text>上方内容</text><Gap height={20} /><text>下方内容</text></>;",
    ),
    e("组件样式", "背景颜色", 'return <Gap height={12} bgColor="#f7f8fa" />;'),
  ),
  loadmore: g(
    "加载更多用于展示分页列表的加载中、全部加载和失败重试状态。",
    "Loadmore",
    e(
      "组件状态",
      "分页状态",
      'return <><Loadmore state="loading" /><Loadmore state="finished" /><Loadmore state="error" onReload={() => { \'background only\'; console.log("重试加载"); }} /></>;',
    ),
    e(
      "内容形态",
      "自定义文案",
      'return <Loadmore state="finished" finishedText="已经到底啦" />;',
    ),
  ),
  tag: g(
    "标签用于展示分类和状态，支持语义颜色、外观、图标、关闭和动态输入。",
    "Tag",
    e(
      "组件类型",
      "语义标签",
      'return <><Tag type="primary" label="主要标签" /><Tag type="success" label="已完成" /><Tag type="danger" label="待处理" /></>;',
    ),
    e(
      "组件样式",
      "圆角与镂空",
      'return <><Tag type="primary" round label="圆角标签" /><Tag type="primary" plain label="镂空标签" /></>;',
    ),
    e(
      "交互用法",
      "关闭标签",
      "const [show, setShow] = useState(true); return show ? <Tag closable label=\"可关闭\" onClose={() => { 'background only'; setShow(false); }} /> : null;",
    ),
  ),
};
