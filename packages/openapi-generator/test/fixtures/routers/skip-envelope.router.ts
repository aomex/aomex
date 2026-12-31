import { rule } from '@aomex/common';
import { response, Router } from '@aomex/web';

export const router = new Router();

router.get('/raw', {
  mount: [
    response({
      statusCode: 200,
      content: { id: rule.number() },
      skipEnvelope: true,
    }),
  ],
  action: async () => {},
});

router.get('/mixed', {
  mount: [
    response({
      statusCode: 200,
      content: { id: rule.number() },
      skipEnvelope: true,
    }),
    response({
      statusCode: 400,
    }),
  ],
  action: async () => {},
});

router.get('/keep-error', {
  mount: [
    response({
      statusCode: 200,
      content: { id: rule.number() },
    }),
    response({
      statusCode: 400,
      skipEnvelope: true,
    }),
  ],
  action: async () => {},
});
