import { useState } from '@lynx-js/react';
import { Button, Input, Radio, RadioGroup, Tag, Text, Toast, useToast } from '@daisu-ui/ui';
import { DemoGroup, ExampleBlock } from './shared.js';

/** Composition sample; it consumes only public UI APIs and project role rules. */
export function VisualSpecExample() {
  const [value, setValue] = useState('常规拜访');
  const toast = useToast();
  return <DemoGroup title="项目视觉样板">
    <ExampleBlock title="列表：先读标题，再读摘要" description="标题16，摘要14，时间12；卡内16，主次文本间4，同层卡片间12。" noPadding>
      <view className="demo-spec-stack demo-visual-spec">
        <view className="demo-spec-card">
          <view className="demo-spec-list-heading"><view className="demo-spec-list-copy"><Text typography="Subtitle_M" text="南城社区医疗服务中心" lines={2} /><Text typography="Body_M" lineHeight={20} color="var(--cso-ui-font-secondary)" text="机构备案 · 城市社区卫生服务中心" /></view><Tag type="success" variant="light">已通过</Tag></view>
          <view className="demo-spec-summary"><Text typography="Body_M" lineHeight={20} color="var(--cso-ui-font-secondary)" text="负责人：陈先生" /><Text typography="Body_M" lineHeight={20} color="var(--cso-ui-font-secondary)" text="地址：南城街道健康路18号" /></view>
          <view className="demo-spec-meta"><Text typography="Caption_L" color="var(--cso-ui-font-secondary)" text="更新于今天 09:30" /><Text typography="Body_M" type="primary" text="查看详情" /></view>
        </view>
        <view className="demo-spec-card"><Text typography="Subtitle_M" text="下一条列表信息" /><view className="demo-spec-copy-gap"><Text typography="Body_M" lineHeight={20} color="var(--cso-ui-font-secondary)" text="同类信息沿用相同字号、内边距和层级，不用额外放大字号突出每一张卡片。" /></view></view>
      </view>
    </ExampleBlock>
    <ExampleBlock title="详情与正文：留白表达层级" description="分组18，正文16/24；标题到内容8，段落间12，说明14/20。" noPadding>
      <view className="demo-spec-section demo-visual-spec">
        <view className="demo-spec-section-heading"><Text typography="Subtitle_L" text="基本信息" /></view>
        <view className="demo-spec-card demo-spec-section-card">
          <Text typography="Body_L" bold={false} lineHeight={24} text="关键内容使用清楚、稳定的正文层级。长文字自然换行，卡片高度跟随内容增长。" />
          <view className="demo-spec-paragraph"><Text typography="Body_L" bold={false} lineHeight={24} text="段落之间留出12的间距，阅读说明使用次级文字色。不会为塞进一行而缩小字号。" /></view>
          <view className="demo-spec-content-gap"><Text typography="Body_M" lineHeight={20} color="var(--cso-ui-font-secondary)" text="辅助说明：时间、地点等需要阅读的信息，也要保留足够对比度。" /></view>
        </view>
      </view>
    </ExampleBlock>
    <ExampleBlock title="表单与操作：不挤压可点击区域" description="密集表单标签、输入和选项14/400；正文保持16/24；字段组间16，标签到输入8，按钮间12。" noPadding>
      <view className="demo-spec-stage"><view className="demo-spec-card demo-spec-form demo-visual-spec">
        <Text typography="Body_M" lineHeight={20} text="计划名称" />
        <view className="demo-spec-content-gap"><Input defaultValue="社区健康服务计划" placeholder="请输入计划名称" /></view>
        <view className="demo-spec-field"><Text typography="Body_M" lineHeight={20} text="服务类型" /><view className="demo-spec-content-gap"><RadioGroup value={value} onChange={next => setValue(String(next))} direction="horizontal"><Radio value="常规拜访">常规拜访</Radio><Radio value="学术推广">学术推广</Radio></RadioGroup></view></view>
        <view className="demo-spec-actions"><Button block tone="neutral" variant="plain" label="取消" onTap={() => toast.show('已取消示例操作')} /><Button block label="保存" onTap={() => toast.show('示例操作已触发')} /></view>
      </view></view>
    </ExampleBlock>
    <Toast {...toast.props} rootPortal />
  </DemoGroup>;
}
