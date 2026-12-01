import { useInitData, useState } from '@lynx-js/react';
import { Button, Cell, CellGroup, Input, Popup, Radio, RadioGroup, useConfigProvider } from '@daisu-ui/ui';
import { version, license } from '@daisu-ui/ui/package.json';
import type { UiLocaleName } from '@daisu-ui/ui';
import { DemoIcon } from './DemoIcon.js';
import { DemoNavbar } from './DemoNavbar.js';
import { DemoTabbar } from './DemoTabbar.js';
import { DemoThemeToolbar } from './DemoThemeToolbar.js';
import { demoLanguages, demoLanguageLabels, useDemoLocale } from './demoLocale.js';
import { componentGroups } from './catalog.js';
import { demoProjectLinks } from './demoProject.js';

const fontOptions = [
  { value: 'system', label: '跟随系统', scale: undefined },
  { value: '1', label: '标准', scale: 1 },
  { value: '1.25', label: '较大', scale: 1.25 },
  { value: '1.5', label: '大号', scale: 1.5 },
  { value: '2', label: '特大', scale: 2 },
] as const;

export function DemoAboutPage({ onBack, onHome, statusBarHeight = 0, theme, onThemeChange }: { onBack: () => void; onHome: () => void; statusBarHeight?: number; theme: 'light' | 'dark'; onThemeChange: (theme: 'light' | 'dark') => void }) {
  const { locale, setLocale, fontScale, setFontScale, t } = useDemoLocale();
  const { environment } = useConfigProvider();
  const data = useInitData() as { browserMedia?: boolean } | undefined;
  const [link, setLink] = useState<{ title: string; url: string } | null>(null);
  const [fontPreview, setFontPreview] = useState(false);
  const total = componentGroups.reduce((count, group) => count + group.items.length, 0);
  const openLink = (item: typeof demoProjectLinks[number]) => {
    'background only';
    if (data?.browserMedia) NativeModules.DemoBridge.postMessage(JSON.stringify({ type: 'open-link', url: item.url }));
    else setLink(item);
  };
  return <view className="page ui-demo-page">
    <DemoNavbar title={t('关于我们')} onBack={onBack} statusBarHeight={statusBarHeight} />
    <scroll-view className="ui-demo-component-scroll" style={{ zIndex: 0 }} scroll-orientation="vertical" scroll-y>
      <view className="demo-about-content">
        <view className="demo-about-hero">
          <view className="demo-about-logo"><DemoIcon name="about" /></view>
          <text className="demo-about-name">Daisu UI · {t('袋鼠 UI')}</text>
          <text className="demo-about-version">v{version}</text>
          <text className="demo-about-description">{t('面向 ReactLynx 的开源组件库，为 Flutter 宿主与 Web 提供一致的组件示例、主题与交互体验。')}</text>
        </view>
        <CellGroup title={t('偏好设置')} border>
          <Cell title={t('字体大小')} vertical>
            <RadioGroup<string> className="demo-about-font-options" type="button" value={fontScale === undefined ? 'system' : String(fontScale)} onChange={value => {
              'background only';
              const option = fontOptions.find(option => option.value === value);
              if (option) setFontScale?.(option.scale);
            }}>
              {fontOptions.map(option => <Radio key={option.value} value={option.value}>
                {option.scale === undefined ? t(option.label) : `${t(option.label)} ${Math.round(option.scale * 100)}%`}
              </Radio>)}
            </RadioGroup>
          </Cell>
          <Cell className="demo-about-font-status" title={t('当前字号')} value={`${Math.round(environment.fontScale * 100)}%`} description={t('字号会应用到整个 Demo，可返回组件示例查看效果。选择跟随系统可恢复自动调整。')} />
          <view className="demo-about-font-preview">
            <text className="demo-about-font-heading">{t('字号预览')}</text>
            <text className="demo-about-font-body">{t('文字、按钮和输入框会一起调整。')}</text>
            <Input placeholder={t('输入内容，切换字号试试')} />
            <Button block label={t('预览弹层')} onTap={() => { 'background only'; setFontPreview(true); }} />
          </view>
          <Cell title={t('语言')} vertical>
            <RadioGroup<UiLocaleName> className="demo-about-languages" type="button" value={locale as UiLocaleName} onChange={value => { 'background only'; if (value) setLocale?.(value); }}>
              {demoLanguages.map(value => <Radio key={value} value={value}>{demoLanguageLabels[value]}</Radio>)}
            </RadioGroup>
          </Cell>
          <Cell description={t('语言设置会同步应用到组件、导航和示例说明。')} />
          <DemoThemeToolbar theme={theme} onChange={onThemeChange} />
        </CellGroup>
        <CellGroup title={t('项目信息')} border>
          <Cell title={t('当前版本')} value={`v${version}`} />
          <Cell title={t('组件数量')} value={String(total)} />
          <Cell title={t('开源许可')} value={license} />
          <Cell title={t('技术栈')} value="ReactLynx · TypeScript" />
          <Cell title={t('支持语言')} description={t('简体中文、英语、繁体中文')} />
        </CellGroup>
        <CellGroup title={t('项目链接')} border>
          {demoProjectLinks.map((item, index) => <Cell key={item.url} title={t(item.title)} titleWidth="calc(100% - 24px)" description={item.url} arrow last={index === demoProjectLinks.length - 1} onTap={() => { 'background only'; openLink(item); }} />)}
        </CellGroup>
        <text className="demo-about-footer">{t('由 DaisSu-UI 维护，感谢开源社区的贡献。')}</text>
      </view>
    </scroll-view>
    <DemoTabbar active="about" onDemo={onHome} />
    <Popup show={fontPreview} onChange={setFontPreview} position="bottom" rootPortal round closable title={t('字号预览')}>
      <view className="demo-about-font-preview">
        <text className="demo-about-font-body">{t('弹层字号也会同步调整。')}</text>
        <Button block label={t('关闭预览')} onTap={() => { 'background only'; setFontPreview(false); }} />
      </view>
    </Popup>
    <Popup show={!!link} onChange={show => { 'background only'; if (!show) setLink(null); }} position="bottom" rootPortal round closable title={t(link?.title ?? '项目链接')}>
      <view className="demo-about-content"><text className="demo-about-description">{t('请在浏览器中访问以下地址')}</text><text className="demo-about-url">{link?.url}</text></view>
    </Popup>
  </view>;
}
