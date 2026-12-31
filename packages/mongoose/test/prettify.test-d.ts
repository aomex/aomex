import {
  rule,
  type AnyOfValidator,
  type ArrayValidator,
  type DateValidator,
  type NumberValidator,
  type ObjectValidator,
  type OneOfValidator,
  type StringValidator,
  type TransformedValidator,
  type TupleValidator,
  type Validator,
  type ValidatorSchema,
} from '@aomex/common';
import { mongo } from 'mongoose';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  defineMongooseModel,
  mongooseInput,
  mongooseOutput,
  type ModelInput,
  type ModelOutput,
  type MongoObjectIdValidator,
  type MongooseInputSchema,
  type MongooseInputShape,
  type MongooseOutputSchema,
  type MongooseOutputShape,
  field,
} from '../src';
import type { PrettifyValue } from '../src/type-d';

type InputOf<M extends Parameters<typeof mongooseInput>[0]> = Validator.Infer<
  MongooseInputSchema<M>
>;
type OutputOf<M extends Parameters<typeof mongooseOutput>[0]> = Validator.Infer<
  MongooseOutputSchema<M>
>;

// PrettifyValue：叶子类型保持原样
{
  expectType<TypeEqual<PrettifyValue<string>, string>>(true);
  expectType<TypeEqual<PrettifyValue<'a'>, 'a'>>(true);
  expectType<TypeEqual<PrettifyValue<number>, number>>(true);
  expectType<TypeEqual<PrettifyValue<boolean>, boolean>>(true);
  expectType<TypeEqual<PrettifyValue<bigint>, bigint>>(true);
  expectType<TypeEqual<PrettifyValue<symbol>, symbol>>(true);
  expectType<TypeEqual<PrettifyValue<null>, null>>(true);
  expectType<TypeEqual<PrettifyValue<undefined>, undefined>>(true);
  expectType<TypeEqual<PrettifyValue<never>, never>>(true);
  expectType<TypeEqual<PrettifyValue<unknown>, unknown>>(true);
  expectType<TypeEqual<PrettifyValue<any>, any>>(true);
  expectType<TypeEqual<PrettifyValue<Date>, Date>>(true);
  expectType<TypeEqual<PrettifyValue<Buffer>, Buffer>>(true);
  expectType<TypeEqual<PrettifyValue<mongo.ObjectId>, mongo.ObjectId>>(true);
  expectType<TypeEqual<PrettifyValue<mongo.Decimal128>, mongo.Decimal128>>(true);
  expectType<TypeEqual<PrettifyValue<Validator.TObject>, Validator.TObject>>(true);
  expectType<
    TypeEqual<
      PrettifyValue<string | null | Validator.TOptional | Validator.TDefault>,
      string | null | Validator.TOptional | Validator.TDefault
    >
  >(true);
  expectType<TypeEqual<PrettifyValue<() => void>, () => void>>(true);
}

// PrettifyValue：遇到校验器就停止，保留原类型
{
  type Str = StringValidator<string>;
  type Obj = ObjectValidator<{ a: string } & { b?: number }, { a: Str }>;
  type Arr = ArrayValidator<string[], Str>;
  type Transformed = TransformedValidator<string | Validator.TOptional>;
  type Fields = ValidatorSchema<{ a: Str }>;
  expectType<TypeEqual<PrettifyValue<Validator>, Validator>>(true);
  expectType<TypeEqual<PrettifyValue<Validator<never>>, Validator<never>>>(true);
  expectType<TypeEqual<PrettifyValue<Str>, Str>>(true);
  expectType<TypeEqual<PrettifyValue<Obj>, Obj>>(true);
  expectType<TypeEqual<PrettifyValue<Arr>, Arr>>(true);
  expectType<TypeEqual<PrettifyValue<Transformed>, Transformed>>(true);
  expectType<TypeEqual<PrettifyValue<MongoObjectIdValidator>, MongoObjectIdValidator>>(
    true,
  );
  expectType<TypeEqual<PrettifyValue<Fields>, Fields>>(true);
  expectType<TypeEqual<PrettifyValue<Str | null>, Str | null>>(true);
  expectType<TypeEqual<PrettifyValue<Str[]>, Str[]>>(true);
  expectType<TypeEqual<PrettifyValue<[Str, Obj]>, [Str, Obj]>>(true);
  expectType<
    TypeEqual<PrettifyValue<{ v: Str } & { s?: Fields }>, { v: Str; s?: Fields }>
  >(true);
}

// PrettifyValue：对象、数组、元组、联合
{
  expectType<TypeEqual<PrettifyValue<{}>, {}>>(true);
  expectType<TypeEqual<PrettifyValue<{ a: 1 } & { b?: 2 }>, { a: 1; b?: 2 }>>(true);
  expectType<TypeEqual<PrettifyValue<{ a: 1 } & { b?: 2 }>, { a: 1 } & { b?: 2 }>>(false);
  expectType<TypeEqual<PrettifyValue<{ readonly a: 1 }>, { a: 1 }>>(true);
  expectType<
    TypeEqual<
      PrettifyValue<{ a: { b: { c: 1 } & { d: 2 } } }>,
      { a: { b: { c: 1; d: 2 } } }
    >
  >(true);
  expectType<
    TypeEqual<
      PrettifyValue<{ a: any; b: never; c: undefined }>,
      { a: any; b: never; c: undefined }
    >
  >(true);
  expectType<TypeEqual<PrettifyValue<any[]>, any[]>>(true);
  expectType<TypeEqual<PrettifyValue<readonly string[]>, string[]>>(true);
  expectType<TypeEqual<PrettifyValue<({ a: 1 } & { b: 2 })[]>, { a: 1; b: 2 }[]>>(true);
  expectType<TypeEqual<PrettifyValue<[]>, []>>(true);
  expectType<
    TypeEqual<
      PrettifyValue<readonly [{ a: 1 } & { b: 2 }, string]>,
      [{ a: 1; b: 2 }, string]
    >
  >(true);
  expectType<
    TypeEqual<
      PrettifyValue<[string, ...({ a: 1 } & { b: 2 })[]]>,
      [string, ...{ a: 1; b: 2 }[]]
    >
  >(true);
  expectType<
    TypeEqual<
      PrettifyValue<({ a: 1 } & { b: 2 }) | ({ c: 3 } & { d: 4 }) | null>,
      { a: 1; b: 2 } | { c: 3; d: 4 } | null
    >
  >(true);
  expectType<
    TypeEqual<
      PrettifyValue<{ a: string } & { [k: string]: string | number }>,
      { [k: string]: string | number; a: string }
    >
  >(true);
}

// 模型读写类型：顶层与嵌套都是单个对象
{
  const model = defineMongooseModel('pretty_model', {
    schemas: {
      name: field.string(),
      age: field.number().default(1),
      owner: field.objectId(),
      profile: { bio: field.string().nullable(), city: field.string() },
      rows: field.array({ sku: field.string(), qty: field.number().optional() }),
    },
    timestamps: true,
  });
  type Input = ModelInput<typeof model>;
  type Output = ModelOutput<typeof model>;

  expectType<
    TypeEqual<
      Input,
      {
        name: string;
        age?: number | undefined;
        owner: mongo.ObjectId;
        profile: { bio?: string | null | undefined; city: string };
        rows: { sku: string; qty?: number | undefined }[];
      }
    >
  >(true);
  expectType<
    TypeEqual<
      Output,
      {
        _id: mongo.ObjectId;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        age: number;
        owner: mongo.ObjectId;
        profile: { bio: string | null; city: string };
        rows: { sku: string; qty?: number | undefined }[];
      }
    >
  >(true);

  const input: Input = {
    name: 'neo',
    owner: new mongo.ObjectId(),
    profile: { city: 'a' },
    rows: [],
  };
  input.name = 'trinity';
  input.profile.city = 'b';
  // @ts-expect-error 缺少必填字段
  expectType<Input>({ name: 'neo' });
  // @ts-expect-error 嵌套字段类型错误
  expectType<Input['profile']>({ city: 1 });
  // @ts-expect-error 多余字段
  expectType<Input['profile']>({ city: 'a', other: 1 });

  const output = null as unknown as Output;
  output.name = 'neo';
  output.profile.city = 'b';
  // @ts-expect-error 不存在的字段
  output.missing;

  // 路由推导：嵌套层展开，且不再带 readonly
  type RouteInput = InputOf<typeof model>;
  type RouteOutput = OutputOf<typeof model>;
  expectType<TypeEqual<RouteInput['profile'], Input['profile']>>(true);
  expectType<TypeEqual<RouteInput['rows'], Input['rows']>>(true);
  expectType<
    TypeEqual<
      RouteOutput,
      {
        id: mongo.ObjectId;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        age: number;
        owner: mongo.ObjectId;
        profile: { bio: string | null; city: string };
        rows: { sku: string; qty?: number | undefined }[];
      }
    >
  >(true);
  const routeInput = null as unknown as RouteInput;
  routeInput.name = 'neo';
  const routeOutput = null as unknown as RouteOutput;
  routeOutput.profile.city = 'b';
}

// 字段表与 schema：单个对象，可直接与普通 ValidatorSchema 互认
{
  const model = defineMongooseModel('pretty_shape', {
    schemas: { name: field.string(), age: field.number().default(1) },
    timestamps: { createdAt: 'created_at', updatedAt: false },
  });
  type InShape = {
    name: StringValidator<string>;
    age: NumberValidator<number | Validator.TOptional>;
  };
  type OutShape = {
    id: MongoObjectIdValidator;
    name: StringValidator<string>;
    age: NumberValidator<number>;
    created_at: DateValidator<Date>;
  };
  expectType<TypeEqual<MongooseInputShape<typeof model>, InShape>>(true);
  expectType<TypeEqual<MongooseOutputShape<typeof model>, OutShape>>(true);
  expectType<TypeEqual<MongooseInputSchema<typeof model>, ValidatorSchema<InShape>>>(
    true,
  );
  expectType<TypeEqual<MongooseOutputSchema<typeof model>, ValidatorSchema<OutShape>>>(
    true,
  );

  const input = mongooseInput(model);
  const output = mongooseOutput(model);
  const picked = input.pick('name');
  expectType<TypeEqual<Validator.Infer<typeof picked>, { name: string }>>(true);
  const omitted = output.omit('created_at', 'age');
  expectType<
    TypeEqual<Validator.Infer<typeof omitted>, { id: mongo.ObjectId; name: string }>
  >(true);
  const partial = input.partial();
  expectType<
    TypeEqual<
      Validator.Infer<typeof partial>,
      { name?: string | undefined; age?: number | undefined }
    >
  >(true);
  const extended = output.extend({ extra: rule.boolean() }).pick('extra');
  expectType<TypeEqual<Validator.Infer<typeof extended>, { extra: boolean }>>(true);
  // @ts-expect-error 不能挑选不存在的字段
  input.pick('missing');
  // @ts-expect-error 路由 output 没有 _id
  output.omit('_id');
}

// 主键组合
{
  const custom = defineMongooseModel('pretty_custom_pk', {
    schemas: { _id: field.string() },
    timestamps: true,
  });
  expectType<
    TypeEqual<
      ModelOutput<typeof custom>,
      { _id: string; createdAt: Date; updatedAt: Date }
    >
  >(true);
  expectType<
    TypeEqual<
      MongooseOutputShape<typeof custom>,
      { id: StringValidator<string>; createdAt: DateValidator; updatedAt: DateValidator }
    >
  >(true);

  const withId = defineMongooseModel('pretty_with_id', {
    schemas: { id: field.number() },
  });
  expectType<
    TypeEqual<
      MongooseOutputShape<typeof withId>,
      { _id: MongoObjectIdValidator; id: NumberValidator<number> }
    >
  >(true);

  const both = defineMongooseModel('pretty_both_ids', {
    schemas: { _id: field.string(), id: field.number() },
  });
  expectType<
    TypeEqual<
      MongooseOutputShape<typeof both>,
      { _id: StringValidator<string>; id: NumberValidator<number> }
    >
  >(true);
}

// 空模型与全可选模型
{
  const empty = defineMongooseModel('pretty_empty', { schemas: {} });
  expectType<TypeEqual<ModelInput<typeof empty>, {}>>(true);
  expectType<TypeEqual<ModelOutput<typeof empty>, { _id: mongo.ObjectId }>>(true);
  expectType<TypeEqual<MongooseInputShape<typeof empty>, {}>>(true);
  expectType<TypeEqual<InputOf<typeof empty>, {}>>(true);
  expectType<TypeEqual<OutputOf<typeof empty>, { id: mongo.ObjectId }>>(true);

  const allOptional = defineMongooseModel('pretty_all_optional', {
    schemas: { a: field.string().optional(), b: field.number().nullable() },
  });
  type AllOptional = { a?: string | undefined; b?: number | null | undefined };
  expectType<TypeEqual<ModelInput<typeof allOptional>, AllOptional>>(true);
  expectType<TypeEqual<InputOf<typeof allOptional>, AllOptional>>(true);
}

// 元组、组合器、record、additional
{
  const inner = field.object({ n: field.number().default(2), s: field.string() });
  const model = defineMongooseModel('pretty_structured', {
    schemas: {
      pair: field.tuple([inner, field.number()]),
      rest: field.tuple([field.string()]).rest(inner),
      combo: field.anyOf([inner, field.string()]),
      exact: field.anyOf([inner, field.literal('none')]).nullable(),
      dict: field.record(inner),
      bag: field.object({ name: field.string() }).additional(inner),
      extra: field.object({ name: field.string() }).additional(field.number()),
      bare: field.object({}),
      arr: field.array(field.string()),
      meta: field.object({ s: field.string() }).nullable(),
      list: field.array(inner).default([]),
    },
  });
  type Inner = { n?: number | undefined; s: string };
  type Expected = {
    pair: [Inner, number];
    rest: [string, ...Inner[]];
    combo: Inner | string;
    exact?: Inner | 'none' | null | undefined;
    dict: { [k: string]: Inner };
    bag: { [k: string]: string | Inner; name: string };
    extra: { [k: string]: string | number; name: string };
    bare: {};
    arr: string[];
    meta?: { s: string } | null | undefined;
    list?: Inner[] | undefined;
  };
  expectType<TypeEqual<ModelInput<typeof model>, Expected>>(true);

  type RouteInput = InputOf<typeof model>;
  expectType<{
    [K in keyof Expected]-?: TypeEqual<RouteInput[K], Expected[K]>;
  }>({
    pair: true,
    rest: true,
    combo: true,
    exact: true,
    dict: true,
    bag: true,
    extra: true,
    bare: true,
    arr: true,
    meta: true,
    list: true,
  });
}

// 读出侧的组合器与 additional
{
  const model = defineMongooseModel('pretty_structured_output', {
    schemas: {
      same: field.anyOf([
        field.object({ n: field.number().default(2), s: field.string() }),
        field.object({ n: field.number().default(3), s: field.string() }),
      ]),
      bag: field.object({ name: field.string() }).additional(field.number()),
      anyv: field.anyOf([field.string(), field.number()]),
    },
  });
  type Same = { n: number; s: string };
  expectType<Same>(null as unknown as OutputOf<typeof model>['same']);
  expectType<OutputOf<typeof model>['same']>({ n: 2, s: 'a' });
  expectType<TypeEqual<OutputOf<typeof model>['same']['n'], number>>(true);
  expectType<
    TypeEqual<
      ModelOutput<typeof model>['bag'],
      { [k: string]: string | number; name: string }
    >
  >(true);
  expectType<TypeEqual<OutputOf<typeof model>['anyv'], string | number>>(true);
}

// 写入校验器的嵌套值类型也展开成单个对象
{
  const post = field.object({
    id: field.string(),
    title: field.string(),
    summary: field.string().nullable().optional(),
    tags: field.array(field.string()).nullable().optional(),
  });
  const model = defineMongooseModel('pretty_input_nested', {
    schemas: {
      content: field.array(post).optional(),
      one: post,
      tup: field.tuple([post, field.string()]).rest(post),
      combo: field.anyOf([post, field.string()]),
      exact: field.anyOf([post, field.literal('none')]),
      rec: field.record(post),
      bag: field.object({ name: field.string() }).additional(post),
      deep: field.array(field.array(post)),
      s: field.string().optional(),
      oid: field.objectId().nullable(),
    },
  });
  const rules = mongooseInput(model)['rules'];
  type Flat = {
    id: string;
    title: string;
    summary?: string | null | undefined;
    tags?: string[] | null | undefined;
  };
  type ItemOfArray<T> = T extends ArrayValidator<any, infer Item> ? Item : never;
  type ValueOf<T> = T extends Validator<infer U> ? U : never;
  type ItemsOf<T> = T extends TupleValidator<any, any, infer Items> ? Items : never;
  type RestOf<T> = T extends TupleValidator<any, any, any, infer Rest> ? Rest : never;
  type MembersOf<T> = T extends
    AnyOfValidator<any, infer Members> | OneOfValidator<any, infer Members>
    ? Members
    : never;
  type AdditionalOf<T> =
    T extends ObjectValidator<any, any, infer Additional> ? Additional : never;

  expectType<TypeEqual<ValueOf<ItemOfArray<typeof rules.content>>, Flat>>(true);
  expectType<
    TypeEqual<
      ValueOf<ItemOfArray<typeof rules.content>>,
      { id: string; title: string } & {
        summary?: string | null | undefined;
        tags?: string[] | null | undefined;
      }
    >
  >(false);
  expectType<TypeEqual<ValueOf<typeof rules.one>, Flat>>(true);
  expectType<TypeEqual<ValueOf<ItemsOf<typeof rules.tup>[0]>, Flat>>(true);
  expectType<TypeEqual<ValueOf<RestOf<typeof rules.tup>>, Flat>>(true);
  expectType<TypeEqual<ValueOf<MembersOf<typeof rules.combo>[0]>, Flat>>(true);
  expectType<TypeEqual<ValueOf<MembersOf<typeof rules.exact>[0]>, Flat>>(true);
  expectType<TypeEqual<ValueOf<AdditionalOf<typeof rules.rec>>, Flat>>(true);
  expectType<TypeEqual<ValueOf<AdditionalOf<typeof rules.bag>>, Flat>>(true);
  expectType<TypeEqual<ValueOf<ItemOfArray<ItemOfArray<typeof rules.deep>>>, Flat>>(true);

  // 叶子校验器仍保留原来的子类
  expectType<StringValidator<string | Validator.TOptional>>(rules.s);
  expectType<MongoObjectIdValidator<mongo.ObjectId | Validator.TOptional | null>>(
    rules.oid,
  );
  expectType<Flat>(null as unknown as Validator.Infer<typeof rules.one>);
  // @ts-expect-error 缺少必填字段
  expectType<Flat>({ id: '1' });
}

// @ts-expect-error 必须传入模型类型
type _BadInput = ModelInput<{ name: string }>;
// @ts-expect-error 必须传入模型类型
type _BadOutput = ModelOutput<{ name: string }>;
// @ts-expect-error 必须传入模型类型
type _BadShape = MongooseInputShape<string>;
// @ts-expect-error 必须传入模型类型
type _BadSchema = MongooseOutputSchema<string>;

// 泛型模型未确定时，ModelInput 仍可展开与解构
type AnyModel = Parameters<typeof mongooseInput>[0];
function spreadInput<M extends AnyModel>(value: ModelInput<M>) {
  const copy = { ...value, extra: 1 };
  const { ...rest } = value;
  return [copy, rest];
}
{
  const model = defineMongooseModel('pretty_spread', {
    schemas: { name: field.string() },
  });
  spreadInput<typeof model>({ name: 'neo' });
  // @ts-expect-error 缺少必填字段
  spreadInput<typeof model>({});
}
