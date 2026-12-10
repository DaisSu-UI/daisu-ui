# Form 表单

表单用于组织字段布局与校验。密集表单标签、字段值和输入/选择文字采用Body_M 14/400，常规行高20；连续阅读正文仍16/24常规400，列表及卡内标题16/500，不能将全部字段改成标题字重。Form 管理数据模型和校验规则，FormItem 描述字段并承载输入控件。zodAdapter(schema, options?) 将支持 safeParseAsync 的 schema 转为 FormSchema；字段错误路径使用点分隔，根级错误使用空路径，不会自动使用 schema 的转换结果更新 model。options 可传 isRequired(path) 函数或 { isRequired }，必填推断由调用方提供，不从 schema 内部结构猜测。Zod 是消费项目自选依赖；业务状态仍以受控 model 管理。

```tsx
import { Form, FormItem, zodAdapter } from '@daisu-ui/ui';
import { FormRoot, FormItemRoot, FormFrame, FormItemFrame, FormItemContent, FormItemPlaceholder, FormItemError } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 受控表单

通过 `model` 绑定表单数据，`FormItem.prop` 对应字段路径，输入控件通过 `onChange` 更新数据。标题统一预留必填标记列，有无星号保持文字对齐。

```tsx
import { useState } from '@lynx-js/react';

import { Input } from '@daisu-ui/ui';

const [model, setModel] = useState({ name: '' });

<Form model={model} border>
  <FormItem title="姓名" prop="name" required>
    <Input
      value={model.name}
      onChange={(name) => {
        'background only';
        setModel({ name });
      }}
    />
  </FormItem>
</Form>
```

## 校验用法

### 提交时校验

通过 `schema` 配置校验，在提交时调用 `ref.validate()`，检查结果中的 `valid` 后再处理数据。

```tsx
import { useRef } from '@lynx-js/react';

import type { FormRef, FormSchema } from '@daisu-ui/ui';

import { Button } from '@daisu-ui/ui';

const form = useRef<FormRef>(null);

const [model, setModel] = useState({ name: '' });

const schema: FormSchema = {
  validate: (data) =>
    data.name ? [] : [{ path: 'name', message: '请输入姓名' }],
};

<Form ref={form} model={model} schema={schema}>
  <FormItem title="姓名" prop="name">
    <Input
      value={model.name}
      onChange={(name) => {
        'background only';
        setModel({ name });
      }}
    />
  </FormItem>
</Form>
<Button
  label="提交"
  onTap={async () => {
    'background only';
    const result = await form.current?.validate();
    if (result?.valid) console.log(model);
  }}
/>
```

### message 与 toast 同时展示

所有错误字段显示各自 message；一次校验只展示第一条错误 toast，后续校验替换当前 toast，不按字段排队。

```tsx
const form = useRef<FormRef>(null);

const schema: FormSchema = {
  validate: () => [
    { path: 'name', message: '请输入姓名' },
    { path: 'phone', message: '请输入手机号' },
  ],
};

<Form
  ref={form}
  model={{ name: '', phone: '' }}
  schema={schema}
  errorType={['message', 'toast']}
>
  <FormItem title="姓名" prop="name" required />
  <FormItem title="手机号" prop="phone" required />
</Form>
<Button
  label="校验"
  onTap={() => {
    'background only';
    void form.current?.validate();
  }}
/>
```

## 组件状态

### 整体禁用

设置 `Form.disabled`，表单中的关联控件统一进入禁用状态。

```tsx
<Form model={{ name: '张三' }} disabled>
  <FormItem title="姓名" prop="name">
    <Input value="张三" />
  </FormItem>
</Form>
```

## Attributes 属性

### Form

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| disabled | 是否禁用 | `boolean` | — |
| border | 是否显示边框 | `boolean` | — |
| center | 标题与内容是否垂直居中 | `boolean` | — |
| size | 尺寸 | `'medium' \| 'large'` | — |
| titleWidth | 标题区域宽度 | `number \| string` | — |
| layout | 排列方式 | `'horizontal' \| 'vertical'` | — |
| valueAlign | 值区域对齐方式 | `'left' \| 'center' \| 'right'` | — |
| asteriskPosition | 必填标记位置 | `'start' \| 'end'` | — |
| hideAsterisk | 是否隐藏必填标记 | `boolean` | — |
| ellipsis | 是否截断超出范围的文字 | `boolean` | — |
| model | 受控表单数据对象 | `FormModel` | 必填 |
| schema | 表单校验适配器 | `FormSchema` | — |
| validateTrigger | 触发校验的时机 | `FormValidateTrigger \| readonly FormValidateTrigger[]` | — |
| resetOnChange | 数据变化时是否清除对应校验结果 | `boolean` | — |
| errorType | 校验错误展示方式 | `'message' \| 'toast' \| 'none' \| readonly ('message' \| 'toast')[]` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |

### FormItem

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| disabled | 是否禁用 | `boolean` | — |
| border | 是否显示边框 | `boolean` | — |
| center | 标题与内容是否垂直居中 | `boolean` | — |
| size | 尺寸 | `'medium' \| 'large'` | — |
| titleWidth | 标题区域宽度 | `number \| string` | — |
| layout | 排列方式 | `'horizontal' \| 'vertical'` | — |
| valueAlign | 值区域对齐方式 | `'left' \| 'center' \| 'right'` | — |
| asteriskPosition | 必填标记位置 | `'start' \| 'end'` | — |
| hideAsterisk | 是否隐藏必填标记 | `boolean` | — |
| ellipsis | 是否截断超出范围的文字 | `boolean` | — |
| prop | 字段路径 | `string` | — |
| title | 标题内容 | `ReactNode` | — |
| value | 当前值；传入后由调用方更新 | `string \| number` | — |
| placeholder | 占位内容或输入提示 | `string` | — |
| prefixIcon | 前置图标名称 | `string` | — |
| iconSize | 图标尺寸 | `number` | `16` |
| icon | 图标内容 | `ReactNode` | — |
| label | 显示文案 | `string` | — |
| required | 是否显示必填标记 | `boolean` | — |
| validateTrigger | 触发校验的时机 | `FormProps['validateTrigger']` | — |
| clickable | 是否显示可点击状态 | `boolean` | — |
| isLink | 是否展示链接入口 | `boolean` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |

### zodAdapter

```ts
zodAdapter(schema: { safeParseAsync: (model: unknown) => Promise<{ success: boolean; error?: { issues: readonly { path: readonly PropertyKey[]; message: string; }[]; }; }>; }, options?: FormSchema["isRequired"] | { isRequired?: FormSchema["isRequired"]; }): FormSchema
```

### FormRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| disabled | 是否禁用 | `boolean` | — |
| border | 是否显示边框 | `boolean` | — |
| center | 标题与内容是否垂直居中 | `boolean` | — |
| size | 尺寸 | `'medium' \| 'large'` | — |
| titleWidth | 标题区域宽度 | `number \| string` | — |
| layout | 排列方式 | `'horizontal' \| 'vertical'` | — |
| valueAlign | 值区域对齐方式 | `'left' \| 'center' \| 'right'` | — |
| asteriskPosition | 必填标记位置 | `'start' \| 'end'` | — |
| hideAsterisk | 是否隐藏必填标记 | `boolean` | — |
| ellipsis | 是否截断超出范围的文字 | `boolean` | — |
| model | 受控表单数据对象 | `FormModel` | 必填 |
| schema | 表单校验适配器 | `FormSchema` | — |
| validateTrigger | 触发校验的时机 | `FormValidateTrigger \| readonly FormValidateTrigger[]` | — |
| resetOnChange | 数据变化时是否清除对应校验结果 | `boolean` | — |
| errorType | 校验错误展示方式 | `'message' \| 'toast' \| 'none' \| readonly ('message' \| 'toast')[]` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |

### FormItemRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| disabled | 是否禁用 | `boolean` | — |
| border | 是否显示边框 | `boolean` | — |
| center | 标题与内容是否垂直居中 | `boolean` | — |
| size | 尺寸 | `'medium' \| 'large'` | — |
| titleWidth | 标题区域宽度 | `number \| string` | — |
| layout | 排列方式 | `'horizontal' \| 'vertical'` | — |
| valueAlign | 值区域对齐方式 | `'left' \| 'center' \| 'right'` | — |
| asteriskPosition | 必填标记位置 | `'start' \| 'end'` | — |
| hideAsterisk | 是否隐藏必填标记 | `boolean` | — |
| ellipsis | 是否截断超出范围的文字 | `boolean` | — |
| prop | 字段路径 | `string` | — |
| title | 标题内容 | `ReactNode` | — |
| value | 当前值；传入后由调用方更新 | `string \| number` | — |
| placeholder | 占位内容或输入提示 | `string` | — |
| prefixIcon | 前置图标名称 | `string` | — |
| iconSize | 图标尺寸 | `number` | `16` |
| icon | 图标内容 | `ReactNode` | — |
| label | 显示文案 | `string` | — |
| required | 是否显示必填标记 | `boolean` | — |
| validateTrigger | 触发校验的时机 | `FormProps['validateTrigger']` | — |
| clickable | 是否显示可点击状态 | `boolean` | — |
| isLink | 是否展示链接入口 | `boolean` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| FormFrame | ViewPartProps |
| FormItemFrame | ViewPartProps |
| FormItemContent | ViewPartProps |
| FormItemPlaceholder | TextPartProps |
| FormItemError | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Form.onValidate | 对应操作发生时触发 | (result: FormValidateResult) => void |
| Form.onValidateError | 对应操作发生时触发 | (error: unknown) => void |
| FormItem.onTap | 点击时触发 | () => void |
| FormRoot.onValidate | 对应操作发生时触发 | (result: FormValidateResult) => void |
| FormRoot.onValidateError | 对应操作发生时触发 | (error: unknown) => void |
| FormItemRoot.onTap | 点击时触发 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Form.children | 自定义内容 | ReactNode |
| FormItem.title | 标题内容 | ReactNode |
| FormItem.icon | 图标内容 | ReactNode |
| FormItem.children | 自定义内容 | ReactNode |
| FormRoot.children | 自定义内容 | ReactNode |
| FormRoot.render | 自定义区域内容 | (state: FormRootState) => ReactNode |
| FormItemRoot.title | 标题内容 | ReactNode |
| FormItemRoot.icon | 图标内容 | ReactNode |
| FormItemRoot.children | 自定义内容 | ReactNode |
| FormItemRoot.render | 自定义区域内容 | (state: FormItemRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| validate | 执行校验 | (prop?: string \| readonly string[]) => Promise<FormValidateResult> |
| reset | 重置状态 | (prop?: string \| readonly string[]) => void |

## 数据类型

```tsx
export type FormModel = Record<string, unknown>;

export type FormSchema = {
  validate: (
    model: FormModel,
  ) => readonly FormSchemaIssue[] | Promise<readonly FormSchemaIssue[]>;
  isRequired?: (path: string) => boolean | undefined;
};

export type FormValidateTrigger = 'submit' | 'change' | 'blur';

export type FormValidateResult = {
  valid: boolean;
  errors: FormError[];
  outOfDate?: boolean;
};

export type FormRootState = NonNullable<ReturnType<typeof useFormController>>;

export type FormItemRootState = NonNullable<
  ReturnType<typeof useFormItemController>
>;
```

## 主题定制

页面主题可通过 [ConfigProvider 全局配置](config-provider.md) 统一设置。局部外观使用本组件属性表中的颜色、尺寸及自定义类名调整。

```tsx
import { ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider theme="dark">
  {/* 页面内容 */}
</ConfigProvider>
```

### CSS 变量

以下变量可通过 ConfigProvider 的 themeVars 覆盖，未设置时使用当前主题与组件的默认样式。

| 变量 | 作用范围 |
| --- | --- |
| `--cso-ui-body-m-font-size` | 共享主题 |
| `--cso-ui-body-m-font-weight` | 共享主题 |
| `--cso-ui-danger` | 共享主题 |
| `--cso-ui-danger-text` | 共享主题 |
| `--cso-ui-disabled-text` | 共享主题 |
| `--cso-ui-font-12` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-font-secondary` | 共享主题 |
| `--cso-ui-form-font-size` | 共享主题 |
| `--cso-ui-form-line-height` | 共享主题 |
| `--cso-ui-length-16` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-28` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-text-disabled` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |
| `--cso-ui-text-placeholder` | 共享主题 |

## 源代码

[Form 组件源码](./sources/form-detail/Form.tsx.txt) · [FormItem 组件源码](./sources/form-detail/Form.tsx.txt) · [zodAdapter 组件源码](./sources/form-detail/formModel.ts.txt) · [FormRoot 组件源码](./sources/form-detail/Form.tsx.txt) · [FormItemRoot 组件源码](./sources/form-detail/Form.tsx.txt) · [FormFrame 组件源码](./sources/form-detail/Form.tsx.txt) · [FormItemFrame 组件源码](./sources/form-detail/Form.tsx.txt) · [FormItemContent 组件源码](./sources/form-detail/Form.tsx.txt) · [FormItemPlaceholder 组件源码](./sources/form-detail/Form.tsx.txt) · [FormItemError 组件源码](./sources/form-detail/Form.tsx.txt) · [示例源码](./sources/form-detail/demo.tsx.txt) · [文档源码](./sources/form-detail/docs.md.txt)
