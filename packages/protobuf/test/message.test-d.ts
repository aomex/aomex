import { type TypeEqual, expectType } from 'ts-expect';
import { rule, schema, type Validator, type ValidatorToken } from '@aomex/common';
import { message, type Infer, type Message } from '../src';
import { withWeb } from '../src/web';
import { withWebsocket } from '../src/websocket';

interface User {
  id: string;
  name: string;
  age: number;
  tags: string[];
  profile?: { displayName: string };
  email?: string;
}

declare const User: Message<User>;

expectType<TypeEqual<User, Infer<typeof User>>>(true);

User.encode({
  id: '1',
  name: 'alice',
  age: 18,
  tags: [],
});

User.encode({
  id: '1',
  name: 'alice',
  age: 18,
  tags: [],
  email: 'a@example.com',
  profile: { displayName: 'A' },
});

// @ts-expect-error encode 缺少必填标量
User.encode({
  id: '1',
  name: 'alice',
  tags: [],
});

// @ts-expect-error encode 缺少 repeated
User.encode({
  id: '1',
  name: 'alice',
  age: 18,
});

User.encode({
  id: '1',
  name: 'alice',
  // @ts-expect-error encode 字段类型错误
  age: '18',
  tags: [],
});

User.encode({
  id: '1',
  name: 'alice',
  age: 18,
  tags: [],
  // @ts-expect-error encode 多余未知键
  nope: true,
});

// withWeb / withWebsocket 不得把 encode 入参拓宽成 object
declare const ns: object;
const Wrapped = withWeb(withWebsocket(message<User>(ns, 'demo.User')));
expectType<TypeEqual<User, Infer<typeof Wrapped>>>(true);
expectType<TypeEqual<User, Parameters<typeof Wrapped.encode>[0]>>(true);

// @ts-expect-error 包装后 encode 仍拒绝未知键
Wrapped.encode({ x: 2 });

// @ts-expect-error 包装后 encode 仍要求必填字段
Wrapped.encode({
  id: '1',
  name: 'alice',
  tags: [],
});

Wrapped.response({ statusCode: 200 });
Wrapped.emit({ event: 'user.updated' });

// @ts-expect-error response 仅允许 2xx
Wrapped.response({ statusCode: 400 });

// @ts-expect-error emit 必须带 event
Wrapped.emit({});

// schema 重载：Infer 贯通到 Message
const columns = {
  id: rule.string(),
  name: rule.string(),
  age: rule.int(),
  tags: rule.array(rule.string()),
};
const userSchema = schema(columns);
const FromSchema = message(ns, 'demo.User', userSchema);
expectType<TypeEqual<Validator.Infer<typeof userSchema>, Infer<typeof FromSchema>>>(true);

// schema 重载挂上只读 schema（具体 Token 形态由 ValidatorToken 承接即可）
expectType<ValidatorToken>(FromSchema.schema);

// decode 为 Promise
expectType<
  TypeEqual<Promise<Infer<typeof FromSchema>>, ReturnType<typeof FromSchema.decode>>
>(true);
