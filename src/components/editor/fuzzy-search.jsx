import { FastPriorityQueue } from './fast-priority-queue';

export default class FuzzySearch {
	static INT_MIN = -Infinity;
	static INT_MAX = Infinity;
	static noResults = [];
	static preparedCache = new Map();
	static preparedSearchCache = new Map();
	static matchesSimple = [];
	static matchesStrict = [];
	static queue = FastPriorityQueue();

	// prop = 'key'              2.5ms optimized for this case, seems to be about as fast as direct obj[prop]
	// prop = 'key1.key2'        10ms
	// prop = ['key1', 'key2']   27ms
	static getValue(obj, prop) {
		let temp = obj[prop];
		if (temp !== undefined) return temp;
		let segments = prop;
		if (!Array.isArray(prop)) segments = prop.split('.');
		let len = segments.length;
		let i = -1;
		while (obj && (++i < len)) obj = obj[segments[i]];
		return obj;
	};

	static go(search, targets, options) {
		let preparedSearch = FuzzySearch.#getPreparedSearch(search);
		let threshold = (options && options.threshold) || FuzzySearch.INT_MIN;
		let limit = (options && options.limit) || FuzzySearch.INT_MAX;

		let resultsLength = 0;
		let limitedCount = 0;

		// This code is copy/pasted 2 times for performance reasons [options.keys, no keys]

		if (options && options.keys) {
			let keys = options.keys;

			for (let i = 0; i < targets.length; ++i) {
				let obj = targets[i];
				let objResults = new Array(keys.length);

				for (let keyI = 0; keyI < keys.length; ++keyI) {
					let key = keys[keyI];
					let target = FuzzySearch.getValue(obj, key);
					if (!target) {
						objResults[keyI] = null;
						continue;
					}
					if (typeof target !== 'object')
						target = FuzzySearch.#getPrepared(target);

					if ((preparedSearch.bitflags & target._bitflags) !== preparedSearch.bitflags)
						objResults[keyI] = null;
					else
						objResults[keyI] = FuzzySearch.#algorithm(preparedSearch, target);
				}
				objResults.obj = obj;
				let score = FuzzySearch.#defaultScoreFn(objResults);
				if (score === null) continue;
				if (score < threshold) continue;
				objResults.score = score;
				if (resultsLength < limit) {
					FuzzySearch.queue.add(objResults);
					++resultsLength;
				} else {
					++limitedCount;
					if (score > FuzzySearch.queue.peek().score)
						FuzzySearch.queue.replaceTop(objResults);
				}
			}
		} else {
			for (let i = 0; i < targets.length; ++i) {
				let target = targets[i];
				if (!target) continue;
				if (typeof target !== 'object') target = FuzzySearch.#getPrepared(target);

				if ((preparedSearch.bitflags & target._bitflags) !== preparedSearch.bitflags) continue;
				let result = FuzzySearch.#algorithm(preparedSearch, target);
				if (result === null) continue;
				if (result.score < threshold) continue;
				if (resultsLength < limit) {
					FuzzySearch.queue.add(result);
					++resultsLength;
				} else {
					++limitedCount;
					if (result.score > FuzzySearch.queue.peek().score)
						FuzzySearch.queue.replaceTop(result);
				}
			}
		}

		if (resultsLength === 0) return FuzzySearch.noResults;
		let results = new Array(resultsLength);
		for (let i = resultsLength - 1; i >= 0; --i) {
			results[i] = FuzzySearch.queue.poll();
		}
		results.total = resultsLength + limitedCount;
		return results;
	};

	static #getPreparedSearch(search) {
		// Don't cache huge searches.
		if (search.length > 999) return FuzzySearch.#prepareSearch(search);
		let searchPrepared = FuzzySearch.preparedSearchCache.get(search);
		if (searchPrepared !== undefined) return searchPrepared;
		searchPrepared = FuzzySearch.#prepareSearch(search);
		FuzzySearch.preparedSearchCache.set(search, searchPrepared);
		return searchPrepared;
	};

	static #prepareSearch(search) {
		if (typeof search !== 'string') search = '';
		search = search.trim();
		let info = FuzzySearch.#prepareLowerInfo(search);

		let spaceSearches = [];
		if (info.containsSpace) {
			let searches = search.split(/\s+/);
			searches = [...new Set(searches)]; // distinct
			for (let i = 0; i < searches.length; i++) {
				if (searches[i] === '') continue;
				let _info = FuzzySearch.#prepareLowerInfo(searches[i]);
				spaceSearches.push({
					lowerCodes: _info.lowerCodes,
					_lower: searches[i].toLowerCase(),
					containsSpace: false
				});
			}
		}

		return {
			lowerCodes: info.lowerCodes,
			bitflags: info.bitflags,
			containsSpace: info.containsSpace,
			_lower: info._lower,
			spaceSearches: spaceSearches
		};
	};

	// For use with keys. Just returns the maximum score.
	static #defaultScoreFn(a) {
		let max = FuzzySearch.INT_MIN;
		let len = a.length;
		for (let i = 0; i < len; ++i) {
			let result = a[i];
			if (result === null) continue;
			let score = result.score;
			if (score > max) max = score;
		}
		if (max === FuzzySearch.INT_MIN) return null;
		return max;
	};

	static #getPrepared(target) {
		if (target.length > 999) return FuzzySearch.#prepare(target); // don't cache huge targets
		let targetPrepared = FuzzySearch.preparedCache.get(target);
		if (targetPrepared !== undefined) return targetPrepared;
		targetPrepared = FuzzySearch.#prepare(target);
		FuzzySearch.preparedCache.set(target, targetPrepared);
		return targetPrepared;
	};

	static #prepare(target) {
		if (typeof target !== 'string') target = '';
		let info = FuzzySearch.#prepareLowerInfo(target);
		return {
			'target': target,
			_targetLower: info._lower,
			_targetLowerCodes: info.lowerCodes,
			_nextBeginningIndexes: null,
			_bitflags: info.bitflags,
			'score': null,
			_indexes: [0],
			'obj': null
		}; // hidden
	};

	static #prepareLowerInfo(str) {
		let strLen = str.length;
		let lower = str.toLowerCase();
		let lowerCodes = []; // new Array(strLen) sparse array is too slow.
		let bitflags = 0;
		let containsSpace = false; // Space isn't stored in bitflags because of how searching with a space works.

		for (let i = 0; i < strLen; ++i) {
			let lowerCode = lowerCodes[i] = lower.charCodeAt(i);

			if (lowerCode === 32) {
				containsSpace = true;
				continue; // It is important we don't set any bitflags for space.
			}

			let bit = lowerCode >= 97 && lowerCode <= 122
				? lowerCode - 97 // alphabet
				: lowerCode >= 48 && lowerCode <= 57
					? 26 // numbers
					// 3 bits available
					: lowerCode <= 127
						? 30 // other ascii
						: 31; // other utf8
			bitflags |= 1 << bit;
		}

		return { lowerCodes: lowerCodes, bitflags: bitflags, containsSpace: containsSpace, _lower: lower };
	};

	static #algorithm(preparedSearch, prepared, allowSpaces = false) {
		if (allowSpaces === false && preparedSearch.containsSpace) {
			return FuzzySearch.#algorithmSpaces(preparedSearch, prepared);
		}

		let searchLower = preparedSearch._lower;
		let searchLowerCodes = preparedSearch.lowerCodes;
		let searchLowerCode = searchLowerCodes[0];
		let targetLowerCodes = prepared._targetLowerCodes;
		let searchLen = searchLowerCodes.length;
		let targetLen = targetLowerCodes.length;
		let searchI = 0; // where we at
		let targetI = 0; // where you at
		let matchesSimpleLen = 0;

		// Basic fuzzy match; to remove non-matching targets ASAP!
		// Walk through target. Find sequential matches.
		// If all chars aren't found then exit.
		for (; ;) {
			let isMatch = searchLowerCode === targetLowerCodes[targetI];
			if (isMatch) {
				(FuzzySearch.matchesSimple)[matchesSimpleLen++] = targetI;
				++searchI;
				if (searchI === searchLen) break;
				searchLowerCode = searchLowerCodes[searchI];
			}
			++targetI;
			if (targetI >= targetLen) return null; // Failed to find searchI
		}

		searchI = 0;
		let successStrict = false;
		let matchesStrictLen = 0;

		let nextBeginningIndexes = prepared._nextBeginningIndexes;
		if (nextBeginningIndexes === null) {
			prepared._nextBeginningIndexes = FuzzySearch.#prepareNextBeginningIndexes(prepared.target);
			nextBeginningIndexes = prepared._nextBeginningIndexes;
		}
		targetI = (FuzzySearch.matchesSimple)[0] === 0
			? 0
			: nextBeginningIndexes[(FuzzySearch.matchesSimple)[0] - 1];

		// Our target string successfully matched all characters in sequence!
		// Let's try a more advanced and strict test to improve the score
		// only count it as a match if it is consecutive or a beginning character!
		let backtrackCount = 0;
		if (targetI !== targetLen) for (; ;) {
			if (targetI >= targetLen) {
				// We failed to find a good spot for this search char, go back to the previous search char and force it
				// forward.
				if (searchI <= 0) break; // We failed to push chars forward for a better match

				++backtrackCount;
				// Exponential backtracking is taking too long, just give up and return a bad match.
				if (backtrackCount > 200) break;

				--searchI;
				let lastMatch = (FuzzySearch.matchesStrict)[--matchesStrictLen];
				targetI = nextBeginningIndexes[lastMatch];

			} else {
				let isMatch = searchLowerCodes[searchI] === targetLowerCodes[targetI];
				if (isMatch) {
					(FuzzySearch.matchesStrict)[matchesStrictLen++] = targetI;
					++searchI;
					if (searchI === searchLen) {
						successStrict = true;
						break;
					}
					++targetI;
				} else {
					targetI = nextBeginningIndexes[targetI];
				}
			}
		}

		// Check if it is a substring match. Performance is slow.
		let substringIndex = prepared._targetLower.indexOf(searchLower, (FuzzySearch.matchesSimple)[0]);
		let isSubstring = ~substringIndex;
		if (isSubstring && !successStrict) { // rewrite the indexes from basic to the substring
			for (let i = 0; i < matchesSimpleLen; ++i) {
				(FuzzySearch.matchesSimple)[i] = substringIndex + i;
			}
		}
		let isSubstringBeginning = false;
		if (isSubstring) {
			isSubstringBeginning = prepared._nextBeginningIndexes[substringIndex - 1] === substringIndex;
		}

		// Tally up the score & keep track of matches for highlighting later.
		{
			let matchesBest;
			let matchesBestLen;
			if (successStrict) {
				matchesBest = FuzzySearch.matchesStrict;
				matchesBestLen = matchesStrictLen;
			} else {
				matchesBest = FuzzySearch.matchesSimple;
				matchesBestLen = matchesSimpleLen;
			}

			let score = 0;

			let extraMatchGroupCount = 0;
			for (let i = 1; i < searchLen; ++i) {
				if (matchesBest[i] - matchesBest[i - 1] !== 1) {
					score -= matchesBest[i];
					++extraMatchGroupCount;
				}
			}
			let unmatchedDistance = matchesBest[searchLen - 1] - matchesBest[0] - (searchLen - 1);

			// Penalty for more groups.
			score -= (12 + unmatchedDistance) * extraMatchGroupCount;

			// Penalty for not starting near the beginning.
			if (matchesBest[0] !== 0) score -= matchesBest[0] * matchesBest[0] * .2;

			if (!successStrict) {
				score *= 1000;
			} else {
				// successStrict on a target with too many beginning indexes loses points for being a bad target.
				let uniqueBeginningIndexes = 1;
				for (let i = nextBeginningIndexes[0]; i < targetLen; i = nextBeginningIndexes[i]) ++uniqueBeginningIndexes;

				// Arbitrary numbers here...
				if (uniqueBeginningIndexes > 24) score *= (uniqueBeginningIndexes - 24) * 10;
			}

			// Bonus for being a full substring.
			if (isSubstring) score /= 1 + searchLen * searchLen;
			// Bonus for substring starting on a beginningIndex.
			if (isSubstringBeginning) score /= 1 + searchLen * searchLen;

			// Penalty for longer targets
			score -= targetLen - searchLen;
			prepared.score = score;

			for (let i = 0; i < matchesBestLen; ++i) prepared._indexes[i] = matchesBest[i];
			prepared._indexes.len = matchesBestLen;

			return prepared;
		}
	};

	static #prepareNextBeginningIndexes(target) {
		let targetLen = target.length;
		let beginningIndexes = FuzzySearch.#prepareBeginningIndexes(target);
		let nextBeginningIndexes = []; // new Array(targetLen) sparse array is too slow.
		let lastIsBeginning = beginningIndexes[0];
		let lastIsBeginningI = 0;
		for (let i = 0; i < targetLen; ++i) {
			if (lastIsBeginning > i) {
				nextBeginningIndexes[i] = lastIsBeginning;
			} else {
				lastIsBeginning = beginningIndexes[++lastIsBeginningI];
				nextBeginningIndexes[i] = lastIsBeginning === undefined ? targetLen : lastIsBeginning;
			}
		}
		return nextBeginningIndexes;
	};

	static #prepareBeginningIndexes(target) {
		let targetLen = target.length;
		let beginningIndexes = [];
		let beginningIndexesLen = 0;
		let wasUpper = false;
		let wasAlphanumeric = false;
		for (let i = 0; i < targetLen; ++i) {
			let targetCode = target.charCodeAt(i);
			let isUpper = targetCode >= 65 && targetCode <= 90;
			let isAlphanumeric = isUpper || (targetCode >= 97 && targetCode <= 122) || (targetCode >= 48 && targetCode <= 57);
			let isBeginning = (isUpper && !wasUpper) || !wasAlphanumeric || !isAlphanumeric;
			wasUpper = isUpper;
			wasAlphanumeric = isAlphanumeric;
			if (isBeginning) beginningIndexes[beginningIndexesLen++] = i;
		}
		return beginningIndexes;
	};

	static #algorithmSpaces(preparedSearch, target) {
		let seen_indexes = new Set();
		let score = 0;
		let result = null;

		let first_seen_index_last_search = 0;
		let searches = preparedSearch.spaceSearches;
		for (let i = 0; i < searches.length; ++i) {
			let search = searches[i];

			result = FuzzySearch.#algorithm(search, target);
			if (result === null) return null;

			score += result.score;

			// Dock points based on order otherwise "c man" returns Manifest.cpp instead of CheatManager.h.
			if (result._indexes[0] < first_seen_index_last_search) {
				score -= first_seen_index_last_search - result._indexes[0];
			}
			first_seen_index_last_search = result._indexes[0];

			for (let j = 0; j < result._indexes.len; ++j) seen_indexes.add(result._indexes[j]);
		}

		// Allows a search with spaces that's an exact substring to score well.
		let allowSpacesResult = FuzzySearch.#algorithm(preparedSearch, target, /*allowSpaces=*/true);
		if (allowSpacesResult !== null && allowSpacesResult.score > score) {
			return allowSpacesResult;
		}

		result.score = score;

		let i = 0;
		for (let index of seen_indexes) result._indexes[i++] = index;
		result._indexes.len = i;

		return result;
	};
}