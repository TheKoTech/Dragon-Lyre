import React from 'react';
import PaddedButton from '../../common/PaddedButton';
// @ts-ignore
import { RowButton } from './RowButton.tsx';
import './CompactMain.css';

export const CompactMain = () => {
	return (
		<div className="compact-main">
			<div className="compact-main__row compact-main__row--top">
				<div className="compact-main__row-left">
					<PaddedButton iconName="Fire" tooltip="Quick scene" tooltipDirection="right" />
					<PaddedButton iconName="Volume" />
				</div>
				<div className="compact-main__row-right">
					<PaddedButton
						iconName="ExitCompact"
						onClick={() => window['electronAPI'].close()}
						tooltip="Exit compact mode"
						tooltipDirection="left"
					/>
				</div>
			</div>
			<RowButton
				text="Fungus Bogs"
				alt="Select Scene"
				onPrimaryClick={() => window[`electronAPI`].createScenesSelectWindow()}
				onSecondaryClick={() => {}}
			/>
			<RowButton text="Song Shmong" alt="View Playlists" onPrimaryClick={() => {}} onSecondaryClick={() => {}} />
		</div>
	);
};
