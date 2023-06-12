import { base64DecToArr } from '../../components/editor/constants';

export function ReverberationNode(audioContext, _) {
	this.name = 'Reverberation';

	window['fileAPI'].readImpulseFile().then(async (bufferFile) => {
		const arrayBuffer = base64DecToArr(bufferFile).buffer;
		this.buffer = await window.audioContext.decodeAudioData(arrayBuffer);
	});
}