import { type CstToken, type ElementGroup, type Trivia } from '@zokugun/docon-document';
import { type ParserState } from '../state.js';
import { toTrivias } from './to-trivias.js';

type ElementContext = {
	adding: boolean;
	element?: unknown;
	group: ElementGroup<unknown>;
	onlyNL: boolean;
	tokens: CstToken[];
};

export function toElementLeading(context: ElementContext, state: ParserState): Trivia[] | undefined {
	let leading: Trivia[] | undefined;

	if(context.tokens.length > 0 && context.onlyNL) {
		if(context.element) {
			context.group = {
				elements: [],
				leading: toTrivias(context.tokens, null, state),
			};

			context.adding = true;
		}
		else {
			context.group.leading = toTrivias(context.tokens, context.group.leading, state);
		}
	}
	else {
		leading = toTrivias(context.tokens, null, state);
	}

	context.tokens = [];

	return leading;
}
