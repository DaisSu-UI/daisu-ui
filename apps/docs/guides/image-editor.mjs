import { g, e } from './shared.mjs';
export default {
  'image-editor': {
    ...g('图片编辑器在 Lynx 中提供裁剪框、拖动缩放、90°旋转、水平/垂直翻转、比例切换、撤销重做及重置。它与头像裁剪 ImgCropper 共用图片处理协议，保持独立的交互定位。默认 mode="auto"，浏览器使用 Canvas，App 使用宿主适配器。',
      'ImageEditor createImageEditorAdapter',
      e('基础用法', '自动选择平台', `const [show, setShow] = useState(false); return <><Button label="编辑图片" onTap={() => { 'background only'; setShow(true); }} /><ImageEditor show={show} src="https://example.com/photo.jpg" onShowChange={setShow} onConfirm={result => { 'background only'; console.log(result.tempFilePath); }} /></>;`, 'show/onShowChange控制显示，src指定原图，onConfirm仅在导出完成后触发。mode默认为auto，无需业务判断平台。'),
      e('App 接入', '统一宿主能力', `const host = { call: async (_method: string, _params: Record<string, unknown>): Promise<unknown> => { throw new Error("请替换为应用宿主请求/回包桥"); } }; const adapter = useMemo(() => createImageEditorAdapter((method, params) => host.call(method, params)), []); return <ConfigProvider imageEditorAdapter={adapter}><ImageEditor show src="file:///path/photo.jpg" onConfirm={result => { 'background only'; console.log(result); }} /></ConfigProvider>;`,
        'host.call 为应用现有的异步请求/回包桥。Flutter Android/iOS 优先使用独立 image-native 仓库的 daisu_lynx_image pub Git 插件；共享原生核心与接线方式见 examples/flutter-image-editor/README.md。浏览器挂载 lynx-view 前调用 registerDaisuWebComponents；业务组件无需导入浏览器 API。')),
    details: `## 平台与导出协议

mode 默认 auto：SystemInfo.platform 为 web/web-ssr 时使用 browser，其他平台使用 app。可显式设 browser/app/none。App 的 adapter 局部覆盖 ConfigProvider.imageEditorAdapter；undefined 继承，null 禁用。适配器使用稳定实例，不在 render 中重复创建。

prepare({uri}) 必须返回已消除 EXIF 方向的静态图片 {uri,width,height}，预览和导出必须使用同一份像素。原生 uri 应使用 file:// 等宿主 image 服务支持的地址。内置浏览器后端和 Flutter 示例支持 PNG/JPEG/WebP/GIF，最大20MB、2400万像素，动图只处理首帧，不输出动图。

export(request) 协议 version=1：先将 source 顺时针旋转 rotation（0/90/180/270），再在旋转后的坐标轴执行 flipX/flipY，最后裁剪 crop={x,y,width,height} 并缩放到 output。crop 单位为修正方向后的原图像素，允许小数，不是屏幕或设备像素；output.width/height 为整数，fileType 为 png/jpg，quality 为0–1。PNG保留透明；JPEG白底。默认保留裁剪区域像素，上限4096px；exportScale 可指定按视口尺寸导出。Browser Canvas与各宿主后端的重采样内核不同，不承诺插值后的逐字节一致。

createImageEditorAdapter(call) 映射 media.image.prepare、media.image.export、media.image.release；选图可选 media.image.choose，取消返回null，成功返回{uri}。错误必须拒绝Promise，禁止将请求已发送当成处理成功。Flutter 优先使用独立 image-native 仓库的 daisu_lynx_image（Git v0.1.0），原生 Lynx 使用该仓库的 Autolink 入口，两者共享 Bitmap/ImageIO 核心；Flutter 不运行 npm/Autolink。仓库为私有，消费方需读取权限。examples/flutter-image-editor/lib/daisu_image_editor.dart 仅保留可选 Dart 协议参考；同一调用链选择一个处理器。宿主负责现有桥的请求ID、错误回包、鉴权和系统权限。

仅编码成功且路径、尺寸、格式符合请求时触发 onConfirm(result,request)，然后请求关闭。导出期间禁止重复提交和编辑；关闭、更换图片/适配器及卸载会隔离迟到回包。timeout默认60000毫秒；超时不会取消宿主CPU任务，迟到文件会尝试释放。确认结果归调用方持有，可通过ref.releaseResult释放；App路径为临时文件，上传/持久化后再清理。浏览器为Blob URL，刷新后失效，调用方也可用URL.revokeObjectURL释放。

## 编辑边界

aspectRatio支持original、free或正数宽:高。自由模式允许四角独立改变宽高，固定比例保持宽高比；图片始终覆盖裁剪框。最大缩放默认8倍。完成一次手势或工具操作保存一次历史，最多100项。新操作清除重做分支，重新打开从原图开始。首版不包含涂鸦、文字、贴纸、滤镜、透视校正或任意角度旋转。

Lynx App交互源码已实现，独立图片插件的 Android 编译、Flutter 分析及协议测试已通过；iOS 尚需 Xcode 编译，插件鸿蒙未实现。触摸、图片服务和实际文件导出仍须在目标设备验收。浏览器结果不等同于真机验收。`,
  },
};
