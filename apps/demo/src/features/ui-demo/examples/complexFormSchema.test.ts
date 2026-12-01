import { expect, test } from '@rstest/core';
import type { FormSchema } from '@daisu-ui/ui';
import { couponCustomSchema, couponZodSchema } from './complexFormSchema.js';
import type { Coupon } from './complexFormSchema.js';

const validCoupon = (): Coupon => ({
  couponName: '夏日活动优惠', platform: ['1'], promotion: ['1'], threshold: '100', price: '10',
  date: 1735689600000, time: '11:12', address: '上海', count: 2, content: '活动细则说明',
  switchVal: true, cardId: 'card', phone: '123', read: true, fileList: [{ url: 'test.png' }],
  discount: 1, priority: 2, tags: [1], rate: 3.5, budget: 35, verified: true,
});
const issues = async (schema: FormSchema, model: Record<string, unknown>) =>
  (await schema.validate(model)).map(issue => ({
    path: Array.isArray(issue.path) ? issue.path.join('.') : issue.path,
    message: issue.message,
  }));

for (const [name, schema] of [['Zod adapter', couponZodSchema], ['custom schema', couponCustomSchema]] as const) {
  test(`${name}: six Chinese characters and a complete amount pair are valid`, async () => {
    expect(await issues(schema, validCoupon())).toEqual([]);
    expect(await issues(schema, { ...validCoupon(), couponName: '  夏日活动优惠  ' })).toEqual([]);
  });

  test(`${name}: name length excludes surrounding whitespace and counts Unicode characters`, async () => {
    for (const couponName of ['夏日活动优', '  夏日活动优  ', ' 🌞夏日活动 ']) {
      expect(await issues(schema, { ...validCoupon(), couponName })).toEqual([
        { path: 'couponName', message: '优惠券名称6个字以上' },
      ]);
    }
  });

  test(`${name}: either missing amount produces one error on the combined threshold row`, async () => {
    for (const amounts of [{ price: '' }, { price: undefined }, { price: '   ' }, { threshold: '' }, { threshold: '', price: '' }]) {
      expect(await issues(schema, { ...validCoupon(), ...amounts })).toEqual([
        { path: 'threshold', message: '请输入满减金额' },
      ]);
    }
  });

  test(`${name}: discount is required while displayed and ignored while hidden`, async () => {
    expect(await issues(schema, { ...validCoupon(), discount: '' })).toEqual([
      { path: 'discount', message: '请输入优惠金额' },
    ]);
    expect(await issues(schema, { ...validCoupon(), switchVal: false, discount: '' })).toEqual([]);
    expect(await issues(schema, { ...validCoupon(), switchVal: false, discount: undefined })).toEqual([]);
    expect(await issues(schema, { ...validCoupon(), discount: 0 })).toEqual([]);
  });

  test(`${name}: missing promotion describes its own field`, async () => {
    expect(await issues(schema, { ...validCoupon(), promotion: [] })).toEqual([
      { path: 'promotion', message: '请选择优惠方式' },
    ]);
  });
}
