import { expectType, type TypeEqual } from 'ts-expect';
import { mongo } from 'mongoose';
import {
  field,
  type InferField,
  type InferFieldInput,
  type InferFieldOutput,
} from '../src';

{
  expectType<TypeEqual<InferField<ReturnType<typeof field.string>>, string>>(true);
  const optional = field.string().optional();
  expectType<TypeEqual<InferField<typeof optional>, string | undefined>>(true);
  const nullable = field.string().nullable();
  expectType<TypeEqual<InferField<typeof nullable>, string | null>>(true);
}

{
  const status = field.string().enum(['on', 'off']);
  expectType<TypeEqual<InferField<typeof status>, 'on' | 'off'>>(true);
  const code = field.number().enum([1, 2]);
  expectType<TypeEqual<InferField<typeof code>, 1 | 2>>(true);
  const email = field.string().shape('email');
  expectType<TypeEqual<InferField<typeof email>, string>>(true);
}

{
  const nested = field.object({
    name: field.string(),
    age: field.number().optional(),
    bio: field.string().nullable(),
  });
  expectType<
    TypeEqual<
      InferField<typeof nested>,
      { name: string; bio: string | null; age?: number | undefined }
    >
  >(true);
  expectType<
    TypeEqual<
      InferFieldInput<typeof nested>,
      { name: string; bio?: string | null | undefined; age?: number | undefined }
    >
  >(true);
  expectType<
    TypeEqual<
      InferFieldOutput<typeof nested>,
      { name: string; bio: string | null; age?: number | undefined }
    >
  >(true);
}

{
  const rows = field.array({ sku: field.string(), qty: field.number().default(1) });
  expectType<
    TypeEqual<InferFieldInput<typeof rows>, { sku: string; qty?: number | undefined }[]>
  >(true);
  const pair = field.tuple([field.string(), field.number()]);
  expectType<TypeEqual<InferField<typeof pair>, [string, number]>>(true);
  const rest = field.tuple([field.string()]).rest(field.int());
  expectType<TypeEqual<InferField<typeof rest>, [string, ...number[]]>>(true);
  const dict = field.record(field.number());
  expectType<TypeEqual<InferField<typeof dict>, { [k: string]: number }>>(true);
  const combo = field.anyOf([field.string(), field.number()]);
  expectType<TypeEqual<InferField<typeof combo>, string | number>>(true);
  const oid = field.objectId();
  expectType<TypeEqual<InferField<typeof oid>, mongo.ObjectId>>(true);
  const uuid = field.uuid();
  expectType<TypeEqual<InferField<typeof uuid>, mongo.UUID>>(true);
}

{
  // @ts-expect-error 数组必须带元素形状
  field.array();
  // @ts-expect-error 对象必须带字段表
  field.object();
  // @ts-expect-error additional 必须带值形状
  field.object({ name: field.string() }).additional();
  // @ts-expect-error shape 只接受固定格式名
  field.string().shape('uuid');
  // @ts-expect-error ip 必须带版本
  field.string().shape('ip');
  // @ts-expect-error hash 必须带算法
  field.string().shape('hash');
  // @ts-expect-error number 没有 shape
  field.number().shape('email');
  // @ts-expect-error int 没有 min
  field.int().min(1);
  // @ts-expect-error int 没有 max
  field.int().max(2);
  // @ts-expect-error bigint 没有 min
  field.bigint().min(1n);
  // @ts-expect-error bigint 没有 max
  field.bigint().max(3n);
  // @ts-expect-error decimal128 没有 min
  field.decimal128().min('0');
  // @ts-expect-error decimal128 没有 max
  field.decimal128().max('9');
}
