export default class TimeoutTimer {

	id = undefined;
	handler = undefined;
	timeout = undefined;
	startTime = undefined;
	remainingTime = undefined;
	isRunning = false;

	/**
	 * @param {TimerHandler} handler A function to be executed after the timer expires.
	 * @param {number} timeout The time, in milliseconds that the timer should wait before the specified function is
	 *     executed.
	 */
	constructor(handler, timeout) {
		this.handler = handler;
		this.timeout = timeout;
	}

	start() {
		this.id = setTimeout(this.handler, this.timeout);
		this.startTime = new Date().getTime();
		this.remainingTime = this.timeout;
		this.isRunning = true;
	}

	pause() {
		clearTimeout(this.id);
		this.id = undefined;
		this.remainingTime -= new Date().getTime() - this.startTime;
		this.isRunning = false;
	}

	continue() {
		this.id = setTimeout(this.handler, this.remainingTime);
		this.startTime = new Date().getTime();
		this.isRunning = true;
	}

	stop() {
		clearTimeout(this.id);
		this.id = undefined;
		this.startTime = undefined;
		this.remainingTime = undefined;
		this.isRunning = false;
	}
}