import { isArray, isRecord } from '@zokugun/is-it-type';
import { type DResult, err, ok, parseJSON, stringifyError } from '@zokugun/xtry';

const UNDEF_SENTINEL = '__JSON__UNDEFINED__';

export function parseWithSentinel(value: string): DResult<unknown> {
	const parsed = parseJSON(value);
	if(parsed.fails) {
		return err(stringifyError(parsed.error));
	}

	return ok(restore(parsed.value));
}

export function stringifyWithSentinel(value: unknown, space?: string | number): string {
	return JSON.stringify(value, (_, v: unknown) => (v === undefined ? UNDEF_SENTINEL : v), space);
}

function restore(value: unknown): unknown {
	if(isArray(value)) {
		return value.map(restore);
	}
	else if(isRecord(value)) {
		for(const k of Object.keys(value)) {
			value[k] = restore(value[k]);
		}

		return value;
	}
	else {
		return value === UNDEF_SENTINEL ? undefined : value;
	}
}
