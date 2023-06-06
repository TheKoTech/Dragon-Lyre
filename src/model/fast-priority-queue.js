const defaultComparator = function (a, b) {
	return a < b;
};

// The provided comparator function should take a, b and return *true* when a < b.
export function FastPriorityQueue(comparator) {
	if (!(this instanceof FastPriorityQueue)) {
		return new FastPriorityQueue(comparator);
	}
	this.array = [];
	this.size = 0;
	this.compare = comparator || defaultComparator;
}

// Add an element into the queue runs in O(log n) time.
FastPriorityQueue.prototype.add = function (myval) {
	let i = this.size;
	this.array[this.size] = myval;
	this.size += 1;
	let p;
	let ap;
	while (i > 0) {
		p = (i - 1) >> 1;
		ap = this.array[p];
		if (!this.compare(myval, ap)) {
			break;
		}
		this.array[i] = ap;
		i = p;
	}
	this.array[i] = myval;
};

// Look at the top of the queue (one of the smallest elements) without removing it executes in constant time
//
// Calling peek on an empty priority queue returns the "undefined" value.
// https://developer.mozilla.org/en/docs/Web/JavaScript/Reference/Global_Objects/undefined
FastPriorityQueue.prototype.peek = function () {
	if (this.size === 0) return undefined;
	return this.array[0];
};

// Remove the element on top of the heap (one of the smallest elements) runs in logarithmic time
//
// If the priority queue is empty, the function returns the "undefined" value.
// https://developer.mozilla.org/en/docs/Web/JavaScript/Reference/Global_Objects/undefined
//
// For long-running and large priority queues, or priority queues storing large objects, you may want to call the trim
// function at strategic times to recover allocated memory.
FastPriorityQueue.prototype.poll = function () {
	if (this.size === 0) return undefined;
	let ans = this.array[0];
	if (this.size > 1) {
		this.array[0] = this.array[--this.size];
		this._percolateDown(0);
	} else {
		this.size -= 1;
	}
	return ans;
};

// for internal use
FastPriorityQueue.prototype._percolateDown = function (i) {
	let size = this.size;
	let hSize = this.size >>> 1;
	let ai = this.array[i];
	let l;
	let r;
	let bestC;
	while (i < hSize) {
		l = (i << 1) + 1;
		r = l + 1;
		bestC = this.array[l];
		if (r < size) {
			if (this.compare(this.array[r], bestC)) {
				l = r;
				bestC = this.array[r];
			}
		}
		if (!this.compare(bestC, ai)) {
			break;
		}
		this.array[i] = bestC;
		i = l;
	}
	this.array[i] = ai;
};

// This function adds the provided value to the heap, while removing and returning one of the smallest elements (like
// poll). The size of the queue thus remains unchanged.
FastPriorityQueue.prototype.replaceTop = function (myval) {
	if (this.size === 0) return undefined;
	let ans = this.array[0];
	this.array[0] = myval;
	this._percolateDown(0);
	return ans;
};
