import { expectType, type TypeEqual } from 'ts-expect';
import '@aomex/common';

expectType<TypeEqual<'cli' | undefined, typeof process.env.AOMEX_RUNTIME>>(true);
