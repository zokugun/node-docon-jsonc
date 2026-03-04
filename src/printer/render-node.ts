import { type Node } from '@zokugun/docon-document';
import { type DResult, err, OK } from '@zokugun/xtry';
import { renderArray } from './render-array.js';
import { type RenderContext } from './render-context.js';
import { renderObject } from './render-object.js';
import { renderTrivia } from './render-trivia.js';

export function renderNode(node: Node, depth: number, context: RenderContext): DResult { // {{{
	if(node.leading) {
		const result = renderTrivia(node.leading, 0, context);
		if(result.fails) {
			return result;
		}
	}

	const { kind } = node;

	if(kind === 'array') {
		const result = renderArray(node, depth, context);
		if(result.fails) {
			return result;
		}
	}
	else if(kind === 'boolean') {
		context.output.push(String(node.value));
	}
	else if(kind === 'null') {
		context.output.push('null');
	}
	else if(kind === 'number') {
		context.output.push(node.raw);
	}
	else if(kind === 'object') {
		const result = renderObject(node, depth, context);
		if(result.fails) {
			return result;
		}
	}
	else if(kind === 'string') {
		context.output.push(JSON.stringify(node.value));
	}
	else if(kind === 'undefined') {
		context.output.push('undefined');
	}
	else {
		return err('Unsupported node kind');
	}

	if(node.trailing) {
		const result = renderTrivia(node.trailing, 0, context);
		if(result.fails) {
			return result;
		}
	}

	return OK;
} // }}}
