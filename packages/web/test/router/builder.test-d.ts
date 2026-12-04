import { expectType } from 'ts-expect';
import { Builder } from '../../src';

const action = { action: () => {} };
const builder = new Builder('', '/users/:id', ['GET'], action);

expectType<string>(builder.uri);
