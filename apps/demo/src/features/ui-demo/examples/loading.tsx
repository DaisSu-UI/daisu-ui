import { useDemoLocale } from '../demoLocale.js';
import { Loading } from '@daisu-ui/ui';
import type { LoadingType } from '@daisu-ui/ui';
import { DemoGroup, ExampleBlock } from './shared.js';
const types: readonly LoadingType[] = ['circular', 'spinner', 'dots', 'wave'];
export function LoadingExample() {
  const { text: demoText } = useDemoLocale();
  return <view className="demo-loading-page">
    <DemoGroup title="组件类型"><ExampleBlock title="类型"><view className="demo-loading-row">{types.map(type => <Loading key={type} type={type} />)}</view></ExampleBlock></DemoGroup>
    <DemoGroup title="组件样式">
      <ExampleBlock title="颜色"><view className="demo-loading-row">{types.map(type => <Loading key={type} type={type} color="#ff357c" />)}</view></ExampleBlock>
      <ExampleBlock title="大小">{[20, 30, '50px'].map(size => <view key={String(size)} className="demo-loading-row">{types.map(type => <Loading key={type} type={type} size={size} />)}</view>)}</ExampleBlock>
    </DemoGroup>
    <DemoGroup title="内容形态">
      <ExampleBlock title="显示文字"><view className="demo-loading-row"><Loading text={demoText("加载中...")} />{(['circular', 'spinner', 'wave'] as const).map((type, index) => <Loading key={index} type={type}>{demoText("加载中...")}</Loading>)}</view></ExampleBlock>
      <ExampleBlock title="水平方向"><view className="demo-loading-row demo-loading-horizontal"><Loading direction="horizontal" text={demoText("加载中...")} />{(['circular', 'spinner', 'wave'] as const).map((type, index) => <Loading key={index} type={type} direction="horizontal">{demoText("加载中...")}</Loading>)}</view></ExampleBlock>
    </DemoGroup>
    <DemoGroup title="布局对齐"><ExampleBlock title="跟随父容器居中">
      <view className="demo-loading-parent-center" style={{ height: '120px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Loading text={demoText('加载中...')} />
      </view>
    </ExampleBlock></DemoGroup>
  </view>;
}
