import { type Trivia } from '@zokugun/docon-document';
import { type DResult, err, OK } from '@zokugun/xtry';
import { type RenderContext } from './render-context.js';

export function renderTrivia(trivias: Trivia[] | undefined, depth: number, context: RenderContext): DResult { // {{{
	if(!trivias || !context.dialectal || trivias.length === 0) {
		return OK;
	}

	for(const trivia of trivias) {
		if(trivia.kind === 'comment') {
			if(trivia.style === 'line') {
				context.output.push(`//${trivia.text}`);
			}
			else {
				const last = trivia.lines.length - 1;

				for(const [index, line] of trivia.lines.entries()) {
					if(line.leading) {
						context.output.push(line.leading);
					}

					context.output.push(line.text);

					if(line.trailing) {
						context.output.push(line.trailing);
					}

					if(index !== last) {
						context.output.push(context.newline);
					}
				}
			}
		}
		else if(trivia.kind === 'newline') {
			context.output.push(context.newline);
		}
		else if(trivia.kind === 'whitespace') {
			context.output.push(trivia.text);
		}
		else if(trivia.kind === 'indent') {
			if(context.indent) {
				context.output.push(context.indent.repeat(depth));
			}
			else {
				context.output.push(trivia.text);
			}
		}
		else {
			return err(`Cannot render style node of kind: ${trivia.kind}`);
		}
	}

	return OK;
} // }}}
