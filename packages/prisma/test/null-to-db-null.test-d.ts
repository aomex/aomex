import { rule, validate } from '@aomex/common';
import { DbNull } from '@prisma/client/runtime/client';
import { type TypeEqual, expectType } from 'ts-expect';
import { nullToDbNull } from '../src/null-to-db-null';

const data = await validate(
  { title: 't', tags: null, keep: null },
  {
    title: rule.string(),
    tags: rule.array(rule.string()).nullable(),
    keep: rule.string().nullable(),
  },
);

const out = nullToDbNull(data, ['tags']);

expectType<TypeEqual<string, typeof out.title>>(true);
expectType<TypeEqual<string[] | typeof DbNull, typeof out.tags>>(true);
expectType<TypeEqual<string | null, typeof out.keep>>(true);
