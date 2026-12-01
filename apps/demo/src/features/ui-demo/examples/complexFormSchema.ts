import { z } from 'zod';
import { zodAdapter } from '@daisu-ui/ui';
import type { FormSchema, FormSchemaIssue, UploadFile } from '@daisu-ui/ui';

export type Coupon = {
  couponName: string;
  platform: string[];
  promotion: string[];
  threshold: string;
  price: string;
  date: number | null;
  time: string | number;
  address: string;
  count: number;
  content: string;
  switchVal: boolean;
  cardId: string;
  phone: string;
  read: boolean;
  fileList: UploadFile[];
  discount: number | string;
  priority: number;
  tags: (string | number | boolean)[];
  rate: number;
  budget: number;
  verified: boolean;
};

const required = new Set(['couponName', 'content', 'threshold', 'platform', 'promotion', 'time', 'date', 'address', 'count', 'cardId', 'phone', 'fileList', 'discount', 'priority', 'tags', 'rate', 'budget', 'verified']);
const requiredPath = (path: string) => required.has(path);
const nameMessage = '优惠券名称6个字以上';
const amountMessage = '请输入满减金额';
const discountMessage = '请输入优惠金额';
const validName = (value: string) => Array.from(value.trim()).length >= 6;
const missing = (value: unknown) => value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

// Demo contract: trim the name for its six-character minimum; both amounts
// belong to the threshold FormItem; discount is required only while shown.
const couponShape = z.object({
  couponName: z.string().refine(validName, nameMessage),
  content: z.string().min(3, '请输入活动细则信息'),
  threshold: z.string(),
  price: z.string().optional(),
  platform: z.array(z.string()).min(1, '请选择推广平台'),
  promotion: z.array(z.string()).min(1, '请选择优惠方式'),
  time: z.union([z.string(), z.number()]).refine(value => !!value, '请选择时间'),
  date: z.number().nullable().refine(value => !!value, '请选择日期'),
  address: z.string().min(1, '请选择地址'),
  count: z.number().gt(1, '发货数量需要大于1'),
  cardId: z.string().min(1, '请输入歪比巴卜'),
  phone: z.string().min(1, '请输入玛卡巴卡'),
  fileList: z.array(z.unknown()).min(1, '请选择活动图片'),
  switchVal: z.boolean(),
  discount: z.union([z.string(), z.number()]).optional(),
  priority: z.number(),
  tags: z.array(z.union([z.string(), z.number(), z.boolean()])).min(1, '请至少选择一个投放标签'),
  rate: z.number(),
  budget: z.number(),
  verified: z.boolean().refine(value => value, '请完成滑块验证'),
}).superRefine((model, context) => {
  if (missing(model.threshold) || missing(model.price)) {
    context.addIssue({ code: 'custom', path: ['threshold'], message: amountMessage });
  }
  if (model.switchVal && missing(model.discount)) {
    context.addIssue({ code: 'custom', path: ['discount'], message: discountMessage });
  }
});

export const couponZodSchema = zodAdapter(couponShape, { isRequired: requiredPath });

export const couponCustomSchema: FormSchema = {
  isRequired: requiredPath,
  validate(model) {
    const issues: FormSchemaIssue[] = [];
    const push = (path: string, message: string) => issues.push({ path, message });
    if (!validName(String(model.couponName ?? ''))) push('couponName', nameMessage);
    if (String(model.content).length <= 2) push('content', '请输入活动细则信息');
    if (missing(model.threshold) || missing(model.price)) push('threshold', amountMessage);
    for (const [path, message] of Object.entries({ platform: '请选择推广平台', promotion: '请选择优惠方式', time: '请选择时间', date: '请选择日期', address: '请选择地址', cardId: '请输入歪比巴卜', phone: '请输入玛卡巴卡', fileList: '请选择活动图片', tags: '请至少选择一个投放标签', verified: '请完成滑块验证' })) {
      const value = model[path];
      if (Array.isArray(value) ? !value.length : !value) push(path, message);
    }
    if (model.switchVal && missing(model.discount)) push('discount', discountMessage);
    if (Number(model.count) <= 1) push('count', '发货数量需要大于1');
    return issues;
  },
};
