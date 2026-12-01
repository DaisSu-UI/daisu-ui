import { useDemoLocale } from '../demoLocale.js';
import { useState } from '@lynx-js/react';
import { PickerView } from '@daisu-ui/ui';
import type { PickerValue, PickerViewProps } from '@daisu-ui/ui';
import { DemoGroup, ExampleBlock } from './shared.js';
import { pickerOptions, pickerDisabledOptions, pickerUniversity, pickerAreas } from './pickerShared.js';

const custom = [{ id: 1, text: '选项一' }, { id: 2, text: '选项二' }, { id: 3, text: '选项三' }];
type PickerViewPanelProps = Pick<PickerViewProps, 'columns' | 'cascade' | 'immediateChange' | 'valueKey' | 'labelKey'> & {
  title: string;
  initialValue?: PickerValue[];
};

// Each example owns its wheel value and feedback. Changing one wheel must not
// diff the other five examples, including their columns and option trees.
function PickerViewPanel({ title, initialValue = [], columns, immediateChange, ...props }: PickerViewPanelProps) {
  const { text: demoText, copy: demoCopy } = useDemoLocale();
  const [value, setValue] = useState<PickerValue[]>(initialValue);
  const [report, setReport] = useState(''), [message, setMessage] = useState('');
  return (
    <ExampleBlock title={title} noPadding>
      <text className="demo-picker-view-result">{demoText(`当前值：${report}`)}</text>
      {immediateChange ? <text className="demo-picker-view-result">{demoText(`变更信息：${message}`)}</text> : null}
      <PickerView
        {...props}
        value={value}
        columns={demoCopy(columns)}
        immediateChange={immediateChange}
        onChange={({ value: next, selectedLabels, columnIndex }) => {
          'background only';
          setValue(next);
          setReport(next.join(' / '));
          if (immediateChange) setMessage(`${selectedLabels.join(' / ')}，第 ${columnIndex} 列`);
        }}
      />
    </ExampleBlock>
  );
}

export function PickerViewExample() {
  return (
    <view className="demo-picker-view-page">
      <DemoGroup title="组件类型">
        <PickerViewPanel title="基本用法" columns={pickerOptions} />
      </DemoGroup>
      <DemoGroup title="组件状态">
        <PickerViewPanel title="禁用选项" columns={pickerDisabledOptions} />
      </DemoGroup>
      <DemoGroup title="组件变体">
        <PickerViewPanel title="立即触发" columns={pickerDisabledOptions} immediateChange />
        <PickerViewPanel title="多列" columns={pickerUniversity} initialValue={['中南大学', '软件工程']} />
        <PickerViewPanel title="多级联动" columns={pickerAreas} initialValue={['110000', '110100', '110102']} cascade />
      </DemoGroup>
      <DemoGroup title="特殊用法">
        <PickerViewPanel title="自定义字段" columns={custom} initialValue={[1]} valueKey="id" labelKey="text" />
      </DemoGroup>
    </view>
  );
}
