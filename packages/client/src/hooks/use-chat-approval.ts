import { ORPCError } from '@orpc/client';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { match } from 'ts-pattern';
import { chatAnswerProblem } from '../services/chat/chat.utils';
import { useRpc } from './use-rpc';
import type { ChatApprovalDecision } from '../types/chat.types';
import type { ToolApproval } from '@repo/contracts/universal';

export function useChatApproval(approval: ToolApproval) {
  const { rpc } = useRpc();
  const [typed, setTyped] = useState('');
  const answer = useMutation(rpc.tools.answer.mutationOptions({ meta: { invalidates: [rpc.tools.pending.key()] } }));
  const isGone = (answer.error instanceof ORPCError && answer.error.code === 'NOT_FOUND') || answer.data?.accepted === false;
  const reason = match(typed.trim()).with('', () => undefined).otherwise((value) => value);

  const reply = (choice: ChatApprovalDecision, note?: string) => answer.mutate({
    botId: approval.botId,
    id: approval.id,
    approved: choice !== 'deny',
    always: choice === 'always',
    reason: note,
  });

  return {
    chosen: match(answer.variables)
      .with({ approved: true, always: true }, () => 'always' as const)
      .with({ approved: true }, () => 'approve' as const)
      .with({ approved: false }, () => 'deny' as const)
      .otherwise(() => undefined),
    isAnswered: answer.isPending || answer.data?.accepted === true,
    problem: chatAnswerProblem({ isGone, isError: answer.isError }),
    typed,
    setTyped,
    canDecline: reason !== undefined,
    answer: (choice: ChatApprovalDecision) => reply(choice, match(choice).with('deny', () => reason).otherwise(() => undefined)),
    decline: () => match(reason)
      .with(undefined, () => undefined)
      .otherwise((value) => reply('deny', value)),
  };
}
