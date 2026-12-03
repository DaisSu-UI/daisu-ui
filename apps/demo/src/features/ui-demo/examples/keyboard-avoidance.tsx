import { useState } from '@lynx-js/react';
import { Button, Input, Textarea, Popup, KeyboardProvider, KeyboardScrollView, useKeyboard } from '@daisu-ui/ui';
import { DemoGroup, ExampleBlock } from './shared.js';
import { useDemoLocale } from '../demoLocale.js';
function Sample() {
  const { text: t } = useDemoLocale();
  const [show, setShow] = useState(false);
  const [value, setValue] = useState('');
  const { height } = useKeyboard();
  return <><DemoGroup title="键盘避让"><ExampleBlock title="表单内容避让"><view style={{ height: '260px', display: 'flex', flexDirection: 'column' }}><KeyboardScrollView><text>{t('点击底部输入框，只有内容滚动')}</text><view style={{ height: '180px', flexShrink: 0 }} /><Input value={value} onChange={setValue} placeholder={t('请输入')} /><Textarea placeholder={t('请输入')} /></KeyboardScrollView></view><text>{t('键盘高度')} {height}px</text></ExampleBlock><ExampleBlock title="筛选弹层避让"><Button label={t('打开筛选')} onTap={() => setShow(true)} /></ExampleBlock></DemoGroup><Popup show={show} position="bottom" title={t('筛选')} closable round onClose={() => setShow(false)}><view style={{ display: 'flex', flexDirection: 'column', maxHeight: '500px' }}><KeyboardScrollView mode="overlay" flexible={false}><view style={{ height: '180px', flexShrink: 0 }} /><Input value={value} onChange={setValue} placeholder={t('请输入')} /></KeyboardScrollView><Button label={t('查询')} onTap={() => setShow(false)} /><text>{t('键盘覆盖按钮，不上推弹窗')}</text></view></Popup></>;
}
export function KeyboardAvoidanceExample() { return <KeyboardProvider><Sample /></KeyboardProvider>; }
