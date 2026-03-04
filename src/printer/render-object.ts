import { type Node, type ObjectNode } from '@zokugun/docon-document';
import { type DResult, OK } from '@zokugun/xtry';
import { type RenderContext } from './render-context.js';
import { renderNode } from './render-node.js';
import { renderTrivia } from './render-trivia.js';

export function renderObject(node: ObjectNode, depth: number, context: RenderContext): DResult { // {{{
	let result: DResult;

	context.output.push('{');

	const inlineDepth = depth + 1;
	let index = 0;

	for(const group of node.groups) {
		if((result = renderTrivia(group.leading, depth, context)).fails) {
			return result;
		}

		for(const element of group.elements) {
			if((result = renderTrivia(element.leading, inlineDepth, context)).fails) {
				return result;
			}

			context.output.push(JSON.stringify(element.key));

			if((result = renderTrivia(element.separatorLeading, inlineDepth, context)).fails) {
				return result;
			}

			context.output.push(':');

			if((result = renderTrivia(element.separatorTrailing, inlineDepth, context)).fails) {
				return result;
			}

			if((result = renderNode(element.value as Node, inlineDepth, context)).fails) {
				return result;
			}

			if((result = renderTrivia(element.terminator, inlineDepth, context)).fails) {
				return result;
			}

			if(context.trailingComma === 'always') {
				context.output.push(',');
			}
			else if(context.trailingComma === 'preserve' && element.terminated) {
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

	context.output.push('}');

	return OK;
} // }}}

