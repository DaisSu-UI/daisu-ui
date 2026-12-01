import { useDemoLocale } from '../demoLocale.js';
import { memo, useEffect, useMemo, useRef, useState } from '@lynx-js/react';
import type { RefObject } from '@lynx-js/react';
import { List } from '@lynx-js/lynx-ui';
import type { ListRef } from '@lynx-js/lynx-ui';
import { Icon, Input } from '@daisu-ui/ui';
import { iconCategories } from './iconCatalog.js';
import { usePressState } from '@daisu-ui/ui/utils';
import type { IconName } from '@daisu-ui/ui';

function IconTile({ name, onSelect }: { name: IconName; onSelect: (name: string) => void }) {
  const { text: demoText, copy: demoCopy } = useDemoLocale();
  const press = usePressState(true);
  return (
    <view
      className={`demo-icon-item ${press.pressed ? 'demo-icon-item-pressed' : ''}`}
      accessibility-element
      accessibility-traits="button"
      accessibility-label={demoText(name)}
      {...demoCopy(press.events)}
      bindtap={() => {
        'background only';
        onSelect(name);
      }}
    >
      <view className="demo-icon-glyph">
        <Icon name={name} size={24} />
      </view>
      <text className="demo-icon-name">{demoText(name)}</text>
    </view>
  );
}

// Keep each native list cell small: mounting a whole category recreates hundreds
// of SVG paths when a search is cleared. Rows retain the original grid spacing.
const IconCatalog = memo(function IconCatalog({ keyword, columns, onSelect, listId, listRef }: {
  keyword: string;
  columns: number;
  onSelect: (name: string) => void;
  listId: string;
  listRef?: RefObject<ListRef | null>;
}) {
  const { text: demoText } = useDemoLocale();
  const list = useRef<ListRef>(null);
  const categories = useMemo(() => iconCategories
    .map((category) => ({
      ...category,
      names: category.names.filter((name) =>
        name.toLowerCase().includes(keyword.trim().toLowerCase()),
      ),
    }))
    .filter((category) => category.names.length), [keyword]);
  useEffect(() => {
    list.current?.scrollTo(false, 'top', 0);
  }, [keyword]);
  return (
    <List ref={listRef ?? list} listId={listId} listType="single" spanCount={1}
      scrollOrientation="vertical" style={{ width: '100%', height: '100%', zIndex: 0 }}>
      {categories.flatMap(category => [
        <list-item key={`${category.title}-title`} item-key={`${category.title}-title`} estimated-main-axis-size-px={42}>
          <text className="demo-icon-category-title">{demoText(category.title)}</text>
        </list-item>,
        ...Array.from({ length: Math.ceil(category.names.length / columns) }, (_, row) => {
          const names = category.names.slice(row * columns, (row + 1) * columns);
          const first = row === 0;
          const last = (row + 1) * columns >= category.names.length;
          const rowKey = `${category.title}-${names[0]}`;
          return <list-item key={rowKey} item-key={rowKey} estimated-main-axis-size-px={126}>
            <view className="demo-icon-grid demo-icon-grid-row" style={{
              gridTemplateColumns: `repeat(${columns}, 1fr)`,
              paddingTop: first ? '12px' : '0px',
              paddingBottom: last ? '16px' : '8px',
            }}>
              {names.map(name => <IconTile key={name} name={name} onSelect={onSelect} />)}
            </view>
          </list-item>;
        }),
      ])}
      {!categories.length ? (
        <list-item key="empty" item-key="empty" estimated-main-axis-size-px={160}>
          <view className="demo-icon-empty">
            <Icon name="search-line" size={64} />
            <text>{demoText('当前无相关图标')}</text>
          </view>
        </list-item>
      ) : null}
    </List>
  );
});

export function IconExample() {
  const { text: demoText } = useDemoLocale();
  const [keyword, setKeyword] = useState('');
  const [selected, setSelected] = useState('');
  const [columns, setColumns] = useState(4);
  const fullCatalog = useRef<ListRef>(null);
  const query = keyword.trim().toLowerCase();
  useEffect(() => {
    if (!query) fullCatalog.current?.scrollTo(false, 'top', 0);
  }, [query]);
  useEffect(() => {
    if (!selected) return;
    const timer = setTimeout(() => setSelected(''), 1500);
    return () => clearTimeout(timer);
  }, [selected]);
  return (
    <view className="demo-icon-page" bindlayoutchange={event => {
      'background only';
      const width = event.detail.width;
      if (Number.isFinite(width) && width > 0)
        setColumns(width >= 1024 ? 8 : width >= 600 ? 6 : 4);
    }}>
      <view className="demo-icon-search">
        <view className="demo-icon-search-field">
          <Icon name="search-line" size={16} color="#4e5369" />
          <Input
            compact
            clearable
            avoidKeyboard={false}
            softInputMode="nothing"
            className={`demo-icon-search-input ${keyword ? '' : 'demo-icon-search-input-empty'}`}
            value={keyword}
            placeholder={demoText('搜你所想')}
            onChange={setKeyword}
          />

        </view>
      </view>
      <view className="demo-icon-scroll">
        {/* Keep the complete background tree mounted as well as virtualizing
            native cells: clearing a search must not remount every SVG. */}
        <view style={{ display: query ? 'none' : 'flex', width: '100%', height: '100%' }}>
          <IconCatalog keyword="" columns={columns} onSelect={setSelected}
            listId="demo-icon-catalog" listRef={fullCatalog} />
        </view>
        {query ? <IconCatalog keyword={query} columns={columns} onSelect={setSelected}
          listId="demo-icon-search-results" /> : null}
      </view>
      {selected ? (
        <view className="demo-icon-notice" user-interaction-enabled={false}>
          <text>{demoText(`<Icon name="${selected}" size={24} />`)}</text>
        </view>
      ) : null}
    </view>
  );
}
