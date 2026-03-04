import { type CstToken, type ArrayElement, type ArrayGroup, type ArrayNode, type Trivia } from '@zokugun/docon-document';

export type ArrayContext = {
	array: ArrayNode;
	group: ArrayGroup;
	element?: ArrayElement;
	leading?: Trivia[];
	tokens: CstToken[];
	newline: boolean;
	onlyNL: boolean;
	adding: boolean;
	commaToken?: CstToken;
};
