import { type CstToken, type ObjectElement, type ObjectGroup, type ObjectNode, type Trivia } from '@zokugun/docon-document';

export type ObjectContext = {
	object: ObjectNode;
	group: ObjectGroup;
	element?: ObjectElement;
	leading?: Trivia[];
	tokens: CstToken[];
	newline: boolean;
	onlyNL: boolean;
	adding: boolean;
};

export type ObjectTerminatorResult = {
	terminated: true;
	terminators: CstToken[];
	token: CstToken;
} | {
	terminated: false;
	elements: CstToken[];
	groups: CstToken[];
	token: CstToken;
};

