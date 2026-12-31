import { expectType, type TypeEqual } from 'ts-expect';
import { stringifyJSON } from '../src';

const plain = stringifyJSON({ id: 1 });
expectType<TypeEqual<string, typeof plain>>(true);

const pretty = stringifyJSON({ id: 1 }, 2);
expectType<TypeEqual<string, typeof pretty>>(true);

const prettyTab = stringifyJSON({ id: 1 }, '\t');
expectType<TypeEqual<string, typeof prettyTab>>(true);

stringifyJSON({ bin: Buffer.from('a'), n: 1n });
stringifyJSON(null);
stringifyJSON(undefined);

// @ts-expect-error space 只能是 string 或 number
stringifyJSON({}, true);
// @ts-expect-error 不接受自定义 replacer
stringifyJSON({}, () => {});
