import { type Document } from '@zokugun/docon-document';
import { type DResult, ok } from '@zokugun/xtry';
import { type PrintOptions, resolveIndentOption, resolveNewlineOption } from './options.js';
import { type RenderContext } from './render-context.js';
import { renderNode } from './render-node.js';
import { renderTrivia } from './render-trivia.js';

export function printDocument(document: Document, options?: PrintOptions): DResult<string> { // {{{
	const context: RenderContext = {
		dialectal: document.dialect === 'jsonc',
		reformat: !(document.trivias ?? true),
		indent: resolveIndentOption(document, options),
		newline: resolveNewlineOption(document, options),
		output: [],
		trailingComma: options?.trailingComma ?? 'preserve',
	};

	let result: DResult;

	if((result = renderTrivia(document.leading, 0, context)).fails) {
		return result;
	}

	if((result = renderNode(document.root, 0, context)).fails) {
		return result;
	}

	if((result = renderTrivia(document.trailing, 0, context)).fails) {
		return result;
	}

	return ok(context.output.join(''));
} // }}}
