import { GIF, gifToolDetails, toolCallArtifact, toolCallSubagent, toolCallSubagentDetails } from '@repo/contracts/universal';
import { toolEvent, toolEventsAppend } from '../tool-event/tool-event.utils';
import { TOOL_ARTIFACT_NAMES, TOOL_QUESTIONS, TOOL_SUBAGENT } from './tool.constants';
import type * as ToolTypes from '../../types/tool.types';

export function toolBlocks({ parts, hideVerbose = false }: ToolTypes.ToolBlocksParams): ToolTypes.ToolBlock[] {
  const all = parts.reduce<ToolTypes.ToolBlock[]>((blocks, part, index) => {
    const last = blocks.at(-1);

    if (part.type === 'text') {
      if (last?.kind === 'text') {
        last.parts.push(part);
      } else {
        blocks.push({
          kind: 'text',
          index,
          parts: [part],
        });
      }

      return blocks;
    }

    if (part.type === 'reasoning') {
      if (last?.kind === 'reasoning') {
        last.parts.push(part);
      } else {
        blocks.push({
          kind: 'reasoning',
          index,
          parts: [part],
        });
      }

      return blocks;
    }

    if (part.type === 'data-failure') {
      if (last?.kind === 'failure') {
        blocks.pop();
      }

      blocks.push({
        kind: 'failure',
        index,
        text: part.data.text,
      });

      return blocks;
    }

    if (part.type !== 'dynamic-tool') {
      return blocks;
    }

    const artifact = TOOL_ARTIFACT_NAMES.has(part.toolName) && part.state === 'output-available' ? toolCallArtifact.safeParse(part.output).data : undefined;

    if (artifact) {
      blocks.push({
        kind: 'artifact',
        index,
        artifact,
      });

      return blocks;
    }

    const gif = part.toolName === GIF.toolName && part.state === 'output-available' ? gifToolDetails.safeParse(part.toolMetadata?.details).data : undefined;

    if (gif) {
      blocks.push({
        kind: 'gif',
        index,
        gif,
      });

      return blocks;
    }

    if (part.toolName === GIF.toolName && !part.state.startsWith('output-')) {
      return blocks;
    }

    const subagentInput = part.toolName === TOOL_SUBAGENT ? toolCallSubagent.safeParse(part.input).data : undefined;
    const subagentDetails = toolCallSubagentDetails.safeParse(part.toolMetadata?.details).data;
    const subagent = subagentInput ? { ...subagentInput, conversationId: subagentDetails?.conversationId } : undefined;

    if (subagent) {
      blocks.push({
        kind: 'subagent',
        index,
        part,
        subagent,
      });

      return blocks;
    }

    const event = toolEvent(part);

    if (event) {
      if (last?.kind === 'events') {
        last.events = toolEventsAppend(last.events, event);
      } else {
        blocks.push({
          kind: 'events',
          index,
          events: [event],
        });
      }

      return blocks;
    }

    if (TOOL_QUESTIONS.has(part.toolName) && !part.state.startsWith('output-')) {
      return blocks;
    }

    if (last?.kind === 'tools') {
      last.parts.push(part);
    } else {
      blocks.push({
        kind: 'tools',
        index,
        parts: [part],
      });
    }

    return blocks;
  }, []);

  if (!hideVerbose) {
    return all;
  }

  return all.filter((block) => block.kind !== 'reasoning' && block.kind !== 'tools');
}
