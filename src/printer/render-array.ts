import { type ArrayNode, type Node } from '@zokugun/docon-document';
import { type DResult, OK } from '@zokugun/xtry';
import { type RenderContext } from './render-context.js';
import { renderNode } from './render-node.js';
import { renderTrivia } from './render-trivia.js';

export function renderArray(node: ArrayNode, depth: number, context: RenderContext): DResult { // {{{
	let result: DResult;

	context.output.push('[');

	const inlineDepth = depth + 1;
	const last = node.length - 1;
	let index = 0;

	for(const group of node.groups) {
		if((result = renderTrivia(group.leading, depth, context)).fails) {
			return result;
		}

		for(const element of group.elements) {
			if((result = renderTrivia(element.leading, inlineDepth, context)).fails) {
				return result;
			}

			if(!element.empty) {
				if((result = renderNode(element.value as Node, inlineDepth, context)).fails) {
					return result;
				}

				if(element.separator && (result = renderTrivia(element.separator, inlineDepth, context)).fails) {
					return result;
				}
			}

			if(index !== last) {
				context.output.push(',');
			}

			if((result = renderTrivia(element.trailing, inlineDepth, context)).fails) {
				return result;
			}

			index += 1;
		}

		if((result = renderTrivia(group.trailing, depth, context)).fails) {
			return result;
		}
	}

	context.output.push(']');

	return OK;
} // }}}
