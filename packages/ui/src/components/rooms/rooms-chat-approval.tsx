import { ROOMS_APPROVAL_CHOICES, roomsApprovalText, toolPresentation } from '@repo/client/client';
import { useChatApproval } from '@repo/client/react';
import { m } from '@repo/i18n/client';
import IconArrowRight from '~icons/lucide/arrow-right';
import { PromptInputSubmit } from '../ai/prompt-input';
import { Question, QuestionDescription, QuestionField, QuestionHeader, QuestionHeading, QuestionOption, QuestionOptions, QuestionTitle } from '../ai/question';
import { ToolCodeBlock } from '../ai/tool';
import { ToolInput } from '../tools/tool-input';
import type { ToolApproval } from '@repo/contracts/universal';

interface RoomsChatApprovalProps {
  approval: ToolApproval
  botName: string
  className?: string
}

export function RoomsChatApproval({ approval, botName, className }: RoomsChatApprovalProps) {
  const answer = useChatApproval(approval);
  const text = roomsApprovalText({ input: approval.arguments });

  return (
    <Question className={className}>
      <QuestionHeader>
        <QuestionHeading>
          <QuestionTitle>{m.rooms_chat_approval_title({ bot: botName })}</QuestionTitle>
          <QuestionDescription title={approval.toolName}>{toolPresentation({ toolName: approval.toolName }).label}</QuestionDescription>
          {text.description ? <QuestionDescription>{text.description}</QuestionDescription> : null}
        </QuestionHeading>
      </QuestionHeader>
      {text.code ? <ToolCodeBlock>{text.code}</ToolCodeBlock> : <ToolInput input={approval.arguments} />}
      <QuestionOptions>
        {ROOMS_APPROVAL_CHOICES.map((choice, index) => (
          <QuestionOption
            aria-pressed={answer.chosen === choice.decision}
            disabled={answer.isAnswered}
            index={index}
            key={choice.decision}
            tone={choice.tone}
            onClick={() => answer.answer(choice.decision)}
          >
            {choice.label()}
          </QuestionOption>
        ))}
      </QuestionOptions>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          answer.decline();
        }}
      >
        <QuestionField
          action={(
            <PromptInputSubmit
              aria-label={m.rooms_chat_approval_reason_send()}
              disabled={answer.isAnswered || !answer.canDecline}
              size="icon-md"
              title={m.rooms_chat_approval_reason_send()}
            >
              <IconArrowRight />
            </PromptInputSubmit>
          )}
          aria-label={m.rooms_chat_approval_reason()}
          disabled={answer.isAnswered}
          maxLength={500}
          placeholder={m.rooms_chat_approval_reason()}
          value={answer.typed}
          onChange={(event) => answer.setTyped(event.target.value)}
        />
      </form>
      {answer.problem ? <p className="px-1 text-xs text-destructive" role="alert">{answer.problem}</p> : null}
    </Question>
  );
}
