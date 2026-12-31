import { Channel } from '../../../src';

export const channel = new Channel();

channel.on('fixture.ping', {
  action: async (ctx) => {
    ctx.client.emit('fixture.pong', ctx.rawPayload);
  },
});
