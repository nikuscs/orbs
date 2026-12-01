import { defineExtension, hook, ToolTask } from '@earendil-works/pi-durable';
import * as m from '@repo/i18n/messages';
import { match, P } from 'ts-pattern';
import { runtimeActionRequestApproval } from './runtime-action.request-approval';
import { runtimeBot } from './runtime.constants';
import type { RuntimeApprovalOutcome, RuntimeToolsDeps } from '../../types/runtime.types';

export function runtimeToolsExtension({ harness, readOnlyTools, ownTools, permissions }: RuntimeToolsDeps) {
  return defineExtension({
    name: 'bots.tools',
    hooks: [hook(ToolTask, {
      beforeTool: async (call, api, context) => {
        const bot = await api.snapshot(runtimeBot, api.conversationId, context);

        return match(bot?.botId)
          .with(P.string, async (botId) => {
            const conversation = await harness.conversation(api.conversationId, context);
            const agent = await conversation?.agent(context);
            const tools = [...(agent?.tools ?? []), ...(agent?.callable ?? []), ...(agent?.deferred ?? [])];
            const tool = tools.find((candidate) => candidate.name === call.name);

            const input = {
              botId,
              taskId: api.taskId,
              name: call.name,
              arguments: call.arguments,
              isReadOnly: tool !== undefined && readOnlyTools.includes(tool),
              isOwn: tool !== undefined && ownTools.includes(tool),
              getRequest: async () => {
                const view = await conversation?.context(context);
                const message = [...(view?.messages ?? [])].reverse().find((item) => item.role === 'user');

                return match(message?.content)
                  .with(P.string, (text) => text)
                  .with(P.array(), (parts) => parts.flatMap((part) => (
                    match(part)
                      .with({ type: 'text' }, ({ text }) => [text])
                      .otherwise(() => [])
                  )).join('\n'))
                  .otherwise(() => '');
              },
            };

            const decision = await permissions.authorize(input, context);

            context.abortSignal?.throwIfAborted();

            const outcome = await match(decision)
              .with('allow', (): RuntimeApprovalOutcome => ({ isApproved: true, reason: null }))
              .with('deny', (): RuntimeApprovalOutcome => ({ isApproved: false, reason: null }))
              .with('ask', async (): Promise<RuntimeApprovalOutcome> => {
                const answer = await runtimeActionRequestApproval({ harness }, {
                  call: input,
                  taskId: api.taskId,
                  timeoutMs: await permissions.approvalTimeoutMs(),
                  context,
                });

                const isApproved = answer.isApproved && await permissions.authorize({ ...input, approved: true }, context) === 'allow';

                return { isApproved, reason: answer.reason };
              })
              .exhaustive();

            return match(outcome)
              .with({ isApproved: true }, () => undefined)
              .with({ reason: P.string }, ({ reason }) => ({ block: m.ui_tool_denied_with_reason({ reason }) }))
              .otherwise(() => ({ block: 'Tool permission was denied or expired.' }));
          })
          .otherwise(() => ({ block: 'This conversation has no bot identity.' }));
      },
    })],
  });
}
