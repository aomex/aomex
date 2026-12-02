import { rule } from '@aomex/common';
import { body, response, Router } from '@aomex/web';

export const router = new Router();

router.query('/search', {
  mount: [
    body({
      keyword: rule.string(),
      limit: rule.int().min(1).default(10),
    }),
    response({
      statusCode: 200,
      content: {
        items: rule.array(rule.string()),
      },
    }),
  ],
  action: async () => {},
});
