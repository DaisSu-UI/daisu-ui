import { Cell, ScrollCoordinator, Text } from '@daisu-ui/ui';
import { useDemoLocale } from '../demoLocale.js';
import './scroll-coordinator.css';

const activities = [
  '医疗机构拜访',
  '药店走访',
  '项目成果整理',
  '活动材料复核',
];

export function ScrollCoordinatorExample() {
  const { text } = useDemoLocale();
  return <ScrollCoordinator className="demo-scroll-coordinator"
    toolbar={<view className="demo-scroll-coordinator-toolbar">
      <Text typography="Subtitle_M" text={text('活动记录')} />
    </view>}
    headers={<view className="demo-scroll-coordinator-header">
      <Text typography="Title_S" text={text('本月活动')} />
      <Text typography="Body_M" color="var(--cso-ui-text-secondary)" text={text('上滑查看活动记录')} />
    </view>}
    slot={<scroll-view className="demo-scroll-coordinator-list" style={{ zIndex: 0 }} scroll-orientation="vertical" scroll-y enable-new-nested>
      {Array.from({ length: 24 }, (_, index) => <Cell
        key={index}
        title={text(activities[index % activities.length]!)}
        value={`12/${String(24 - index).padStart(2, '0')}`}
        border={index < 23}
      />)}
    </scroll-view>}
  />;
}
