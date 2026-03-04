import { createBooleanNode, createNullNode, createNumberNode, createStringNode, createUndefinedNode, type CstToken, type ScalarNode } from '@zokugun/docon-document';
import { type DResult, err, ok } from '@zokugun/xtry';
import { commit, type ParserState } from '../state.js';

export function parseScalar(token: CstToken, state: ParserState): DResult<ScalarNode> { // {{{
	let scalarNode: ScalarNode;

	switch(token.kind) {
		case 'string': {
			scalarNode = createStringNode(token.text, token);
			break;
		}

		case 'number': {
			scalarNode = createNumberNode(Number(token.text), token);
			break;
		}

		case 'boolean': {
			scalarNode = createBooleanNode(token.text === 'true', token);
			break;
		}

		case 'null': {
			scalarNode = createNullNode(token);
			break;
		}

		case 'identifier': {
			if(token.text === 'undefined') {
				scalarNode = createUndefinedNode(token);
				break;
			}

			return err(`Unsupported identifier '${token.text}' in JSONC value`);
		}

		default: {
			return err(`Expected scalar but got token '${token.text}'`);
		}
	}

	commit(state);

	return ok(scalarNode);
} // }}}
