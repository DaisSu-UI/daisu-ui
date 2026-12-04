import '@daisu-ui/ui/router/runtime';
import { root } from '@lynx-js/react';
import * as UI from '@daisu-ui/ui';
import * as Primitives from '@daisu-ui/ui/primitives';
import * as Motion from '@daisu-ui/ui/motion';
import * as Router from '@daisu-ui/ui/router';
import { parseRoutePath } from '@daisu-ui/ui/router/location';
import { datetimePad } from '@daisu-ui/ui/utils';

// Keep all public values reachable so the consumer compiler checks every export.
const exports = [...Object.keys(UI), ...Object.keys(Primitives), ...Object.keys(Motion), ...Object.keys(Router)].join(', ');
const button: UI.ButtonProps = { label: 'Packed package', onTap: () => { 'background only'; } };
const imageSave: UI.ImageSaveAdapter = { save: async (_request: UI.ImageSaveRequest): Promise<UI.ImageSaveResult> => { 'background only'; return { status: 'unsupported' }; } };
const upload: UI.UploadAdapter = { chooseAndUpload: async () => { 'background only'; return null; } };

root.render(
  <UI.ConfigProvider imageSaveAdapter={imageSave}>
    <UI.RootPortalHost>
      <UI.Button {...button} />
      <UI.Upload adapter={upload} />
      <UI.Signature />
      <UI.ImagePreview images={["https://example.com/image.jpg"]} saveable onSaveResult={(event: UI.ImageSaveResultEvent) => { 'background only'; console.log(event.result.status); }} />
      <UI.MapLocation value={{ id: 'saved', name: '位置', address: '地址', latitude: 36.67, longitude: 117.13 }} />
      <UI.BarCode value="123456789012" />
      <UI.QrCode text="@daisu-ui/ui" />
      <UI.Popover mode="menu" content={[{ content: '禁用项', disabled: true }, { content: '加载项', loading: true }]}>
        <UI.Button label="菜单状态" />
      </UI.Popover>
      <text>{datetimePad(1)}: {parseRoutePath('/demo').path}: {exports}</text>
    </UI.RootPortalHost>
  </UI.ConfigProvider>,
);
