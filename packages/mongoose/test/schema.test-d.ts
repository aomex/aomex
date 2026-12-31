import { type Decimal, type DecimalValidator, type Validator } from '@aomex/common';
import { mongo } from 'mongoose';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  defineMongooseModel,
  mongooseInput,
  mongooseOutput,
  type ModelInput,
  type ModelOutput,
  type MongooseInputSchema,
  type MongooseInputShape,
  type MongooseOutputSchema,
  type MongooseOutputShape,
  field,
} from '../src';
import type {
  BigIntValidator,
  BufferValidator,
  EmailValidator,
  EnumValidator,
  IntValidator,
  LiteralValidator,
} from '@aomex/common';

{
  const model = defineMongooseModel('typed_user', {
    schemas: {
      required: field.string(),
      optional: field.string().optional(),
      nullable: field.string().nullable(),
      nullableWithDefault: field.string().nullable().default('abc'),
      withDefault: field.string().default('abc'),
      owner: field.objectId(),
      amount: field.decimal128().optional(),
      count: field.number().nullable(),
      flag: field.boolean().default(false),
      when: field.date().optional(),
      tags: field.array(field.string()),
      meta: field.object({ a: field.string() }).optional(),
      extra: field.anyOf([field.string(), field.number()]),
    },
    timestamps: true,
  });

  const input = mongooseInput(model);
  const output = mongooseOutput(model);
  type Input = Validator.Infer<typeof input>;
  type Output = Validator.Infer<typeof output>;

  expectType<TypeEqual<MongooseInputSchema<typeof model>, typeof input>>(true);
  expectType<TypeEqual<MongooseOutputSchema<typeof model>, typeof output>>(true);

  expectType<TypeEqual<Input['required'], string>>(true);
  expectType<TypeEqual<Input['optional'], string | undefined>>(true);
  expectType<TypeEqual<Input['nullable'], string | null | undefined>>(true);
  expectType<TypeEqual<Input['withDefault'], string | undefined>>(true);
  expectType<TypeEqual<Input['nullableWithDefault'], string | null | undefined>>(true);
  expectType<TypeEqual<Input['owner'], mongo.ObjectId>>(true);
  expectType<TypeEqual<Input['amount'], mongo.Decimal128 | undefined>>(true);
  expectType<TypeEqual<Input['count'], number | null | undefined>>(true);
  expectType<TypeEqual<Input['flag'], boolean | undefined>>(true);
  expectType<TypeEqual<Input['when'], Date | undefined>>(true);
  expectType<TypeEqual<Input['tags'], string[]>>(true);
  expectType<TypeEqual<'createdAt' extends keyof Input ? true : false, false>>(true);
  expectType<TypeEqual<'__v' extends keyof Input ? true : false, false>>(true);
  expectType<TypeEqual<'_id' extends keyof Input ? true : false, false>>(true);

  expectType<TypeEqual<Output['id'], mongo.ObjectId>>(true);
  expectType<TypeEqual<'_id' extends keyof Output ? true : false, false>>(true);
  expectType<TypeEqual<Output['required'], string>>(true);
  expectType<TypeEqual<Output['withDefault'], string>>(true);
  expectType<TypeEqual<Output['nullable'], string | null>>(true);
  expectType<TypeEqual<Output['nullableWithDefault'], string | null>>(true);
  expectType<TypeEqual<Output['owner'], mongo.ObjectId>>(true);
  expectType<TypeEqual<Output['amount'], Decimal | undefined>>(true);
  expectType<TypeEqual<Output['createdAt'], Date>>(true);
  expectType<TypeEqual<Output['updatedAt'], Date>>(true);
  expectType<TypeEqual<'__v' extends keyof Output ? true : false, false>>(true);

  const inputFromModel = null as unknown as ModelInput<typeof model>;
  const outputFromModel = null as unknown as ModelOutput<typeof model>;
  expectType<Input>(inputFromModel);
  expectType<ModelInput<typeof model>>(null as unknown as Input);
  // 路由 output 与查询 ModelOutput 不是同一形态
  expectType<TypeEqual<Output, ModelOutput<typeof model>>>(false);
  expectType<TypeEqual<typeof outputFromModel._id, mongo.ObjectId>>(true);
}

{
  const model = defineMongooseModel('typed_plain', {
    schemas: { name: field.string() },
    timestamps: false,
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<Output['id'], mongo.ObjectId>>(true);
  expectType<TypeEqual<'_id' extends keyof Output ? true : false, false>>(true);
  expectType<TypeEqual<Output['name'], string>>(true);
  expectType<TypeEqual<'__v' extends keyof Output ? true : false, false>>(true);
  expectType<TypeEqual<'createdAt' extends keyof Output ? true : false, false>>(true);
  expectType<TypeEqual<Output, ModelOutput<typeof model>>>(false);
}

{
  const model = defineMongooseModel('typed_version', {
    schemas: { name: field.string() },
    timestamps: { createdAt: 'created_at', updatedAt: false },
  });
  const output = mongooseOutput(model);
  type Output = Validator.Infer<typeof output>;
  expectType<TypeEqual<Output['id'], mongo.ObjectId>>(true);
  expectType<TypeEqual<Output['created_at'], Date>>(true);
  expectType<TypeEqual<'__v' extends keyof Output ? true : false, false>>(true);
  expectType<TypeEqual<'updatedAt' extends keyof Output ? true : false, false>>(true);
  expectType<TypeEqual<Output, ModelOutput<typeof model>>>(false);
}

{
  const viaLiteral = defineMongooseModel('typed_nested', {
    schemas: {
      profile: { bio: field.string(), age: field.number().optional() },
    },
  });
  type Input = Validator.Infer<ReturnType<typeof mongooseInput<typeof viaLiteral>>>;
  expectType<TypeEqual<Input['profile'], { bio: string; age?: number | undefined }>>(
    true,
  );
  expectType<ModelInput<typeof viaLiteral>>(null as unknown as Input);
  expectType<Input>(null as unknown as ModelInput<typeof viaLiteral>);
}

{
  const model = defineMongooseModel('typed_nested_input_flags', {
    schemas: {
      profile: {
        bio: field.string().nullable(),
        age: field.number().default(1),
      },
      amount: field.decimal128().nullable(),
      fee: field.decimal128().default('1.25'),
    },
  });
  type Input = Validator.Infer<ReturnType<typeof mongooseInput<typeof model>>>;
  expectType<string | null | undefined>(null as unknown as Input['profile']['bio']);
  expectType<number | undefined>(null as unknown as Input['profile']['age']);
  expectType<Input['profile']>({});
  expectType<Input['profile']>({ bio: null, age: 2 });
  expectType<TypeEqual<Input['amount'], mongo.Decimal128 | null | undefined>>(true);
  expectType<TypeEqual<Input['fee'], mongo.Decimal128 | undefined>>(true);
  expectType<ModelInput<typeof model>>(null as unknown as Input);
  expectType<Input>(null as unknown as ModelInput<typeof model>);
  expectType<ModelInput<typeof model>>({
    profile: {},
  });
}

{
  const model = defineMongooseModel('typed_nested_object_input_flags', {
    schemas: {
      profile: field.object({
        name: field.string(),
        bio: field.string().nullable(),
        age: field.number().default(1),
      }),
      rows: field.array({
        qty: field.number().default(1),
        sku: field.string(),
      }),
    },
  });
  type Input = Validator.Infer<ReturnType<typeof mongooseInput<typeof model>>>;
  expectType<string | null | undefined>(null as unknown as Input['profile']['bio']);
  expectType<number | undefined>(null as unknown as Input['profile']['age']);
  expectType<number | undefined>(null as unknown as Input['rows'][number]['qty']);
  expectType<Input['profile']>({ name: 'neo' });
  expectType<Input['rows']>([{ sku: 'a' }]);
  expectType<Input>({ profile: { name: 'neo' }, rows: [{ sku: 'a' }] });
  expectType<ModelInput<typeof model>>(null as unknown as Input);
  expectType<Input>(null as unknown as ModelInput<typeof model>);
  expectType<ModelInput<typeof model>>({
    profile: { name: 'neo' },
    rows: [{ sku: 'a' }],
  });
}

{
  const model = defineMongooseModel('typed_nested_tuple_input_flags', {
    schemas: {
      pair: field.tuple([
        field.object({
          name: field.string(),
          age: field.number().default(1),
        }),
        field.number(),
      ]),
    },
  });
  type Input = Validator.Infer<ReturnType<typeof mongooseInput<typeof model>>>;
  expectType<Input>({ pair: [{ name: 'neo' }, 1] });
  expectType<number | undefined>(null as unknown as Input['pair'][0]['age']);
  expectType<ModelInput<typeof model>>(null as unknown as Input);
  expectType<Input>(null as unknown as ModelInput<typeof model>);
}

{
  const model = defineMongooseModel('typed_nested_combinator_input_flags', {
    schemas: {
      value: field.anyOf([
        field.object({
          name: field.string(),
          age: field.number().default(1),
        }),
        field.string(),
      ]),
    },
  });
  type Input = Validator.Infer<ReturnType<typeof mongooseInput<typeof model>>>;
  expectType<Input>({ value: { name: 'neo' } });
  expectType<Input>({ value: 'neo' });
  expectType<ModelInput<typeof model>>(null as unknown as Input);
  expectType<Input>(null as unknown as ModelInput<typeof model>);
}

{
  const model = defineMongooseModel('typed_nested_record_input_flags', {
    schemas: {
      dict: field.record(
        field.object({
          name: field.string(),
          age: field.number().default(1),
        }),
      ),
      extra: field.record(
        field.object({
          qty: field.number().default(1),
        }),
      ),
    },
  });
  type Input = Validator.Infer<ReturnType<typeof mongooseInput<typeof model>>>;
  expectType<Input>({
    dict: { a: { name: 'neo' } },
    extra: { more: {} },
  });
  expectType<number | undefined>(null as unknown as Input['dict'][string]['age']);
  expectType<number | undefined>(null as unknown as Input['extra'][string]['qty']);
  expectType<ModelInput<typeof model>>(null as unknown as Input);
  expectType<Input>(null as unknown as ModelInput<typeof model>);
}

{
  const model = defineMongooseModel('typed_props_additional_input', {
    schemas: {
      bag: field.object({ name: field.string() }).additional(
        field.object({
          qty: field.number().default(1),
        }),
      ),
      extra: field.object({ name: field.string() }).additional(field.number()),
      keyed: field.object({ name: field.string() }).additional(field.number()),
      nullableExtra: field
        .object({ name: field.string() })
        .additional(field.number())
        .nullable(),
    },
  });
  type Input = Validator.Infer<ReturnType<typeof mongooseInput<typeof model>>>;
  expectType<Input>({
    bag: { name: 'neo', dyn: {} },
    extra: { name: 'neo', other: 1 },
    keyed: { name: 'neo', x_1: 2 },
    nullableExtra: { name: 'neo', other: 1 },
  });
  expectType<Input>({
    bag: { name: 'neo' },
    extra: { name: 'neo' },
    keyed: { name: 'neo' },
    nullableExtra: null,
  });
  expectType<string>(null as unknown as Input['bag']['name']);
  expectType<number | undefined>(
    null as unknown as Exclude<
      NonNullable<Input['bag'][string]>,
      Input['bag']['name']
    >['qty'],
  );
  expectType<ModelInput<typeof model>>(null as unknown as Input);
  expectType<Input>(null as unknown as ModelInput<typeof model>);
  expectType<ModelInput<typeof model>>({
    bag: { name: 'neo', dyn: {} },
    extra: { name: 'neo', other: 1 },
    keyed: { name: 'neo' },
    nullableExtra: null,
  });
  type AdditionalModelOutput = ModelOutput<typeof model>;
  expectType<string>(null as unknown as AdditionalModelOutput['bag']['name']);
  expectType<string>(null as unknown as AdditionalModelOutput['extra']['name']);
  type AdditionalRouteOutput = Validator.Infer<
    ReturnType<typeof mongooseOutput<typeof model>>
  >;
  expectType<string>(null as unknown as AdditionalRouteOutput['bag']['name']);
  expectType<string>(null as unknown as AdditionalRouteOutput['extra']['name']);
}

{
  const model = defineMongooseModel('typed_optional_structured_items', {
    schemas: {
      rows: field.array(field.object({ name: field.string() }).optional()),
      pair: field.tuple([
        field.object({ name: field.string() }).optional(),
        field.number(),
      ]),
      value: field.anyOf([
        field.object({ name: field.string() }).optional(),
        field.string(),
      ]),
      exact: field.anyOf([
        field.object({ name: field.string() }).default({ name: 'neo' }),
        field.literal('none'),
      ]),
    },
  });
  type Input = Validator.Infer<ReturnType<typeof mongooseInput<typeof model>>>;
  expectType<{ name: string } | undefined>(null as unknown as Input['rows'][number]);
  expectType<{ name: string } | undefined>(null as unknown as Input['pair'][0]);
  expectType<{ name: string } | undefined | string>(null as unknown as Input['value']);
  expectType<{ name: string } | 'none' | undefined>(null as unknown as Input['exact']);
  expectType<Input['rows'][number]>(undefined);
  expectType<Input['pair'][0]>(undefined);
  expectType<Input['value']>(undefined);
  expectType<ModelInput<typeof model>>(null as unknown as Input);
  expectType<Input>(null as unknown as ModelInput<typeof model>);
}

// @ts-expect-error 必须传入模型
mongooseInput();

// @ts-expect-error 必须传入模型
mongooseOutput();

// @ts-expect-error 不能传入字符串
mongooseInput('user');

// @ts-expect-error 不能传入字符串
mongooseOutput('user');

// @ts-expect-error 不能传入多余参数
mongooseInput(defineMongooseModel('typed_extra', { schemas: {} }), 1);

// @ts-expect-error 不能传入多余参数
mongooseOutput(defineMongooseModel('typed_extra_out', { schemas: {} }), 1);

// 扩展字段：mongooseInput / mongooseOutput 保留原校验器，literal 能精准还原
{
  const model = defineMongooseModel('typed_extended', {
    schemas: {
      email: field.string().shape('email'),
      emailDefault: field.string().shape('email').default('a@example.com'),
      count: field.int(),
      countNullable: field.int().nullable(),
      status: field.string().enum(['on', 'off']),
      statusDefault: field.string().enum(['on', 'off']).default('on'),
      role: field.literal('admin'),
      roleDefault: field.literal('admin').default('admin'),
      roleOptional: field.literal('admin').optional(),
      yes: field.literal(true),
      empty: field.literal(null),
      payload: field.buffer(),
      payloadDefault: field.buffer().default(Buffer.from('a')),
      big: field.bigint(),
      bigOptional: field.bigint().optional(),
      pair: field.tuple([field.string(), field.number()]),
      pairDefault: field.tuple([field.string(), field.number()]).default(['a', 1]),
      value: field.anyOf([field.string(), field.number()]),
      valueOptional: field.anyOf([field.string(), field.number()]).optional(),
      amount: field.decimal128(),
      amountOptional: field.decimal128().optional(),
    },
  });

  const input = mongooseInput(model);
  const output = mongooseOutput(model);
  type Input = Validator.Infer<typeof input>;
  type Output = Validator.Infer<typeof output>;

  expectType<TypeEqual<MongooseInputSchema<typeof model>, typeof input>>(true);
  expectType<TypeEqual<MongooseOutputSchema<typeof model>, typeof output>>(true);

  expectType<TypeEqual<Input['email'], string>>(true);
  expectType<TypeEqual<Input['emailDefault'], string | undefined>>(true);
  expectType<TypeEqual<Input['count'], number>>(true);
  expectType<TypeEqual<Input['countNullable'], number | null | undefined>>(true);
  expectType<TypeEqual<Input['status'], 'on' | 'off'>>(true);
  expectType<TypeEqual<Input['statusDefault'], 'on' | 'off' | undefined>>(true);
  expectType<TypeEqual<Input['role'], 'admin'>>(true);
  expectType<TypeEqual<Input['yes'], true>>(true);
  expectType<TypeEqual<Input['empty'], null>>(true);
  expectType<TypeEqual<Input['roleDefault'], 'admin' | undefined>>(true);
  expectType<TypeEqual<Input['roleOptional'], 'admin' | undefined>>(true);
  expectType<TypeEqual<Input['payload'], Buffer>>(true);
  expectType<TypeEqual<Input['payloadDefault'], Buffer | undefined>>(true);
  expectType<TypeEqual<Input['big'], bigint>>(true);
  expectType<TypeEqual<Input['bigOptional'], bigint | undefined>>(true);
  expectType<TypeEqual<Input['pair'], [string, number]>>(true);
  expectType<TypeEqual<Input['pairDefault'], [string, number] | undefined>>(true);
  expectType<TypeEqual<Input['value'], string | number>>(true);
  expectType<TypeEqual<Input['valueOptional'], string | number | undefined>>(true);
  expectType<TypeEqual<Input['amount'], mongo.Decimal128>>(true);
  expectType<TypeEqual<Input['amountOptional'], mongo.Decimal128 | undefined>>(true);

  expectType<TypeEqual<Output['role'], 'admin'>>(true);
  expectType<TypeEqual<Output['yes'], true>>(true);
  expectType<TypeEqual<Output['empty'], null>>(true);
  expectType<TypeEqual<Output['roleDefault'], 'admin'>>(true);
  expectType<TypeEqual<Output['roleOptional'], 'admin' | undefined>>(true);
  expectType<TypeEqual<Output['status'], 'on' | 'off'>>(true);
  expectType<TypeEqual<Output['statusDefault'], 'on' | 'off'>>(true);
  expectType<TypeEqual<Output['count'], number>>(true);
  expectType<TypeEqual<Output['payload'], Buffer>>(true);
  expectType<TypeEqual<Output['big'], bigint>>(true);
  expectType<TypeEqual<Output['bigOptional'], bigint | undefined>>(true);
  expectType<TypeEqual<Output['amount'], Decimal>>(true);
  expectType<TypeEqual<Output['amountOptional'], Decimal | undefined>>(true);
  expectType<TypeEqual<Output['id'], mongo.ObjectId>>(true);

  type InputShape = MongooseInputShape<typeof model>;
  expectType<TypeEqual<InputShape['role'], LiteralValidator<'admin'>>>(true);
  expectType<TypeEqual<InputShape['yes'], LiteralValidator<true>>>(true);
  expectType<TypeEqual<InputShape['empty'], LiteralValidator<null>>>(true);
  expectType<
    TypeEqual<InputShape['roleDefault'], LiteralValidator<'admin' | Validator.TOptional>>
  >(true);
  expectType<TypeEqual<InputShape['status'], EnumValidator<'on' | 'off'>>>(true);
  expectType<
    TypeEqual<
      InputShape['statusDefault'],
      EnumValidator<'on' | 'off' | Validator.TOptional>
    >
  >(true);
  expectType<TypeEqual<InputShape['email'], EmailValidator<string>>>(true);
  expectType<
    TypeEqual<InputShape['emailDefault'], EmailValidator<string | Validator.TOptional>>
  >(true);
  expectType<TypeEqual<InputShape['count'], IntValidator<number>>>(true);
  expectType<TypeEqual<InputShape['payload'], BufferValidator<Buffer>>>(true);
  expectType<TypeEqual<InputShape['big'], BigIntValidator<bigint>>>(true);

  type OutputShape = MongooseOutputShape<typeof model>;
  expectType<TypeEqual<OutputShape['role'], LiteralValidator<'admin'>>>(true);
  expectType<TypeEqual<OutputShape['yes'], LiteralValidator<true>>>(true);
  expectType<TypeEqual<OutputShape['empty'], LiteralValidator<null>>>(true);
  expectType<TypeEqual<OutputShape['roleDefault'], LiteralValidator<'admin'>>>(true);
  expectType<TypeEqual<OutputShape['status'], EnumValidator<'on' | 'off'>>>(true);
  expectType<TypeEqual<OutputShape['payload'], BufferValidator<Buffer>>>(true);
  expectType<TypeEqual<OutputShape['big'], BigIntValidator<bigint>>>(true);
  expectType<TypeEqual<OutputShape['amount'], DecimalValidator<Decimal>>>(true);

  expectType<Input>(null as unknown as ModelInput<typeof model>);
  expectType<TypeEqual<Output, ModelOutput<typeof model>>>(false);
}

{
  const model = defineMongooseModel('typed_custom_pk', {
    schemas: { _id: field.string(), name: field.string() },
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<Output['id'], string>>(true);
  expectType<TypeEqual<'_id' extends keyof Output ? true : false, false>>(true);
  expectType<TypeEqual<ModelOutput<typeof model>['_id'], string>>(true);
  expectType<TypeEqual<ModelOutput<typeof model>['_id'], mongo.ObjectId & string>>(false);
}

{
  const model = defineMongooseModel('typed_number_pk', {
    schemas: { _id: field.number(), name: field.string() },
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<Output['id'], number>>(true);
  expectType<TypeEqual<'_id' extends keyof Output ? true : false, false>>(true);
  expectType<TypeEqual<ModelOutput<typeof model>['_id'], number>>(true);
}

{
  const model = defineMongooseModel('typed_user_id_field', {
    schemas: { id: field.string(), owner: field.objectId(), name: field.string() },
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<Output['id'], string>>(true);
  expectType<TypeEqual<Output['_id'], mongo.ObjectId>>(true);
  expectType<TypeEqual<Output['owner'], mongo.ObjectId>>(true);
}

{
  const model = defineMongooseModel('typed_both_ids', {
    schemas: { _id: field.string(), id: field.string(), name: field.string() },
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<Output['id'], string>>(true);
  expectType<TypeEqual<Output['_id'], string>>(true);
}

{
  const model = defineMongooseModel('typed_nested_output', {
    schemas: {
      profile: {
        owner: field.objectId(),
        amount: field.decimal128().optional(),
      },
    },
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<Output['profile']['owner'], mongo.ObjectId>>(true);
  expectType<TypeEqual<Output['profile']['amount'], Decimal | undefined>>(true);
}

{
  const model = defineMongooseModel('typed_nested_output_id', {
    schemas: {
      child: { _id: field.objectId(), name: field.string() },
      __v: field.string(),
      profile: { age: field.number().default(1), bio: field.string().nullable() },
    },
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<Output['child']['id'], mongo.ObjectId>>(true);
  expectType<TypeEqual<'_id' extends keyof Output['child'] ? true : false, false>>(true);
  expectType<TypeEqual<Output['__v'], string>>(true);
  expectType<TypeEqual<Output['profile']['age'], number>>(true);
  expectType<TypeEqual<Output['profile']['bio'], string | null>>(true);
}

{
  const model = defineMongooseModel('typed_nested_output_id_keep', {
    schemas: {
      bag: { id: field.string(), _id: field.objectId() },
      rows: field.array({ _id: field.objectId(), n: field.number() }),
    },
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<Output['bag']['id'], string>>(true);
  expectType<TypeEqual<Output['bag']['_id'], mongo.ObjectId>>(true);
  expectType<TypeEqual<Output['rows'][number]['id'], mongo.ObjectId>>(true);
  expectType<TypeEqual<'_id' extends keyof Output['rows'][number] ? true : false, false>>(
    true,
  );
}

{
  const model = defineMongooseModel('typed_combo_nested_output_id', {
    schemas: {
      child: field.anyOf([
        field.object({ _id: field.objectId(), name: field.string() }),
        field.object({ title: field.string() }),
      ]),
    },
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<Output['child']>({ id: new mongo.ObjectId(), name: 'kid' });
  expectType<Output['child']>({ title: 'neo' });
  expectType<mongo.ObjectId | undefined>(
    null as unknown as Extract<Output['child'], { name?: string }>['id'],
  );
}

{
  const model = defineMongooseModel('typed_combinator_default_route', {
    schemas: {
      same: field.anyOf([field.string().default('user'), field.string().default('user')]),
      conflict: field.anyOf([
        field.string().default('user'),
        field.string().default('admin'),
      ]),
      pair: field.tuple([
        field.object({ n: field.number().default(2) }),
        field.object({ n: field.number().default(3) }),
      ]),
    },
  });
  type Input = Validator.Infer<ReturnType<typeof mongooseInput<typeof model>>>;
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<Input>({ pair: [{}, {}] });
  expectType<TypeEqual<Input['same'], string | undefined>>(true);
  expectType<TypeEqual<Output['same'], string>>(true);
  expectType<TypeEqual<Output['conflict'], string>>(true);
  expectType<TypeEqual<Output['pair'][0]['n'], number>>(true);
}

{
  const model = defineMongooseModel('typed_tuple_item_default_route', {
    schemas: {
      pair: field.tuple([field.string(), field.number().default(1)]),
    },
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<Output['pair'], [string, number]>>(true);
}

{
  const nestedValue = field.object({
    n: field.number().default(2),
    bio: field.string().nullable(),
  });
  const model = defineMongooseModel('typed_mixed_unfilled_route', {
    schemas: {
      dict: field.record(nestedValue),
      mixedObj: field.record(nestedValue),
      bag: field
        .object({
          name: field.string(),
          n: field.number().default(2),
          bio: field.string().nullable(),
        })
        .additional(nestedValue),
      hetero: field.anyOf([nestedValue, field.string()]),
      nested: {
        n: field.number().default(2),
        bio: field.string().nullable(),
      },
      mixedRows: field.array(field.record(nestedValue)),
      heteroPair: field.tuple([nestedValue, field.number()]),
    },
  });
  type Output = Validator.Infer<ReturnType<typeof mongooseOutput<typeof model>>>;
  expectType<TypeEqual<NonNullable<Output['dict'][string]>['n'], number>>(true);
  expectType<TypeEqual<NonNullable<Output['dict'][string]>['bio'], string | null>>(true);
  expectType<TypeEqual<NonNullable<Output['mixedObj'][string]>['n'], number>>(true);
  expectType<TypeEqual<Output['bag']['n'], number>>(true);
  expectType<TypeEqual<Output['bag']['bio'], string | null>>(true);
  expectType<TypeEqual<Output['nested']['n'], number>>(true);
  expectType<TypeEqual<Output['nested']['bio'], string | null>>(true);
  expectType<TypeEqual<Output['hetero'], string | { n: number; bio: string | null }>>(
    true,
  );
  expectType<TypeEqual<NonNullable<Output['mixedRows'][number][string]>['n'], number>>(
    true,
  );
  expectType<TypeEqual<Output['heteroPair'][0]['n'], number>>(true);
  expectType<Output['dict']>({ a: { n: 2, bio: null } });
  expectType<Output['mixedObj']>({ a: { n: 2, bio: null } });
  expectType<Output['hetero']>({ n: 2, bio: null });
  expectType<Output['heteroPair']>([{ n: 2, bio: null }, 1]);
}
