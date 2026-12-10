import { useEffect, useInitData, useMemo, useState } from '@lynx-js/react';
import { ActionSheet, Button, Calendar, Cascader, Cell, CellGroup, Checkbox, CheckboxGroup, ConfigProvider, DatetimePickerView, InputNumber, PickerView, Popover, Radio, RadioGroup, Rate, Segmented, SelectPicker, SlideVerify, Slider, SwipeAction, Switch, Tabs, Tabbar, Text, useHapticFeedback } from '@daisu-ui/ui';
import type { HapticFeedbackType } from '@daisu-ui/ui';
import { createDemoHaptics } from '../../../lib/haptics.js';
import { useDemoLocale } from '../demoLocale.js';
import { DemoGroup } from './shared.js';

export function HapticsExample() {
  const data = (useInitData() ?? {}) as { browserMedia?: boolean };
  const connection = useMemo(() => createDemoHaptics(!!data.browserMedia), [data.browserMedia]);
  const [enabled, setEnabled] = useState(true);
  const { t } = useDemoLocale();
  useEffect(() => () => connection.dispose(), [connection]);
  return <DemoGroup title="触感反馈适配器"><ConfigProvider hapticAdapter={connection.adapter} hapticFeedback={{ enabled, minInterval: 80 }}>
    <CellGroup border>
      <Cell title={t('启用演示触感')}><Switch enableHapticFeedback={false} value={enabled} onChange={({ value }) => setEnabled(value === true)} /></Cell>
      <Cell description={t('Flutter 还需开启设置中的震动反馈；浏览器和 Explorer 不支持时会安全跳过。')} />
      <HapticButtons />
      <HapticComponents />
    </CellGroup>
  </ConfigProvider></DemoGroup>;
}

function HapticComponents() {
  const [enabled, setEnabled] = useState(true);
  const [type, setType] = useState<HapticFeedbackType>('selection');
  const [slider, setSlider] = useState(40);
  const [checked, setChecked] = useState(false);
  const [picked, setPicked] = useState<readonly (string | number)[]>(['a']);
  const [date, setDate] = useState<number | string>(Date.now());
  const [modal, setModal] = useState('');
  const { t } = useDemoLocale();
  return <>
    <Cell title="enableHapticFeedback"><Switch enableHapticFeedback={false} value={enabled} onChange={({ value }) => setEnabled(value === true)} /></Cell>
    <Cell title="hapticFeedbackType"><RadioGroup<HapticFeedbackType> enableHapticFeedback={false} type="button" direction="horizontal" value={type} onChange={value => { if (value) setType(value); }}>
      {(['selection', 'light', 'medium', 'heavy'] as const).map(value => <Radio key={value} value={value}>{value}</Radio>)}
    </RadioGroup></Cell>
    <Cell title={t('开关切换反馈')}><Switch value={checked} onChange={({ value }) => setChecked(value === true)} enableHapticFeedback={enabled} hapticFeedbackType={type} /></Cell>
    <Cell title={t('滑动条刻度反馈')}><Slider step={10} value={slider} onChange={value => { if (typeof value === 'number') setSlider(value); }} enableHapticFeedback={enabled} hapticFeedbackType={type} /></Cell>
    <PickerView columns={[{ value: 'a', label: t('选项一') }, { value: 'b', label: t('选项二') }, { value: 'c', label: t('选项三') }]} value={picked} onChange={({ value }) => setPicked(value)} visibleItemCount={3} enableHapticFeedback={enabled} hapticFeedbackType={type} />
    <DatetimePickerView type="date" value={date} onChange={({ value }) => setDate(value)} visibleItemCount={3} enableHapticFeedback={enabled} hapticFeedbackType={type} />
    <Cell title={t('多选反馈')}><CheckboxGroup enableHapticFeedback={enabled} hapticFeedbackType={type} direction="horizontal"><Checkbox name="a">A</Checkbox><Checkbox name="b">B</Checkbox></CheckboxGroup></Cell>
    <Cell title={t('单选反馈')}><RadioGroup enableHapticFeedback={enabled} hapticFeedbackType={type} direction="horizontal"><Radio value="a">A</Radio><Radio value="b">B</Radio></RadioGroup></Cell>
    <Cell title={t('评分反馈')}><Rate enableHapticFeedback={enabled} hapticFeedbackType={type} /></Cell>
    <Cell title={t('加减反馈')}><InputNumber min={0} max={10} enableHapticFeedback={enabled} hapticFeedbackType={type} /></Cell>
    <Cell title={t('分段切换反馈')}><Segmented options={['A', 'B']} enableHapticFeedback={enabled} hapticFeedbackType={type} /></Cell>
    <Tabs items={[{ name: 'a', title: 'A' }, { name: 'b', title: 'B' }]} enableHapticFeedback={enabled} hapticFeedbackType={type} />
    <Tabbar items={[{ name: 'a', title: 'A' }, { name: 'b', title: 'B' }]} defaultValue="a" enableHapticFeedback={enabled} hapticFeedbackType={type} />
    <Cell title={t('弹窗选择反馈')}><Button size="small" label="SelectPicker" onTap={() => setModal('select')} /><Button size="small" label="Cascader" onTap={() => setModal('cascade')} /><Button size="small" label="Calendar" onTap={() => setModal('calendar')} /></Cell>
    <Cell title={t('菜单反馈')}><Button size="small" label="ActionSheet" onTap={() => setModal('actions')} /><Popover rootPortal mode="menu" content={[{ content: 'A' }, { content: 'B' }]} enableHapticFeedback={enabled} hapticFeedbackType={type}><Button size="small" label="Popover" /></Popover></Cell>
    <SwipeAction right={<Button label={t('操作')} />} enableHapticFeedback={enabled} hapticFeedbackType={type}><Cell title={t('左滑展开操作栏')} /></SwipeAction>
    <SlideVerify enableHapticFeedback={enabled} hapticFeedbackType={type} />
    <SelectPicker visible={modal === 'select'} onVisibleChange={show => { if (!show) setModal(''); }} columns={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} rootPortal enableHapticFeedback={enabled} hapticFeedbackType={type} />
    <Cascader visible={modal === 'cascade'} onVisibleChange={show => { if (!show) setModal(''); }} options={[{ value: 'a', label: 'A', children: [{ value: 'a1', label: 'A1' }, { value: 'a2', label: 'A2' }] }, { value: 'b', label: 'B' }]} rootPortal enableHapticFeedback={enabled} hapticFeedbackType={type} />
    <Calendar visible={modal === 'calendar'} onVisibleChange={show => { if (!show) setModal(''); }} rootPortal enableHapticFeedback={enabled} hapticFeedbackType={type} />
    <ActionSheet show={modal === 'actions'} onChange={show => { if (!show) setModal(''); }} actions={[{ name: 'A' }, { name: 'B' }]} rootPortal enableHapticFeedback={enabled} hapticFeedbackType={type} />
  </>;
}

function HapticButtons() {
  const trigger = useHapticFeedback();
  const [status, setStatus] = useState('');
  const { t } = useDemoLocale();
  const labels = { selection: '选择反馈', light: '轻度反馈', medium: '中度反馈', heavy: '重度反馈' };
  const results = { triggered: '已提交触感反馈', disabled: '触感反馈已关闭', throttled: '操作过快，已跳过', unsupported: '当前环境不支持触感反馈', failed: '触感反馈未执行' };
  return <>
    {(Object.keys(labels) as HapticFeedbackType[]).map(type => <Cell key={type} title={t(labels[type])}>
      <Button size="small" label={t('测试')} onTap={() => {
        'background only';
        void trigger(type).then(result => setStatus(t(results[result.status])));
      }} />
    </Cell>)}
    {status ? <Cell><Text text={status} /></Cell> : null}
  </>;
}
