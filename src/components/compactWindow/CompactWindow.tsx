import React from 'react'
import './CompactWindow.css'
import PaddedButton from '../common/PaddedButton'
// @ts-ignore
import { RowButton } from './RowButton.tsx'

export default function CompactWindow() {
	return (
		<div className='compact'>
			<div className='compact__row compact__row--top'>
				<div className='compact__row-left'>
					<PaddedButton iconName='Fire' tooltip='Quick scene' tooltipDirection='right' />
					<PaddedButton iconName='Volume' />
				</div>
				<div className='compact__row-right'>
					<PaddedButton iconName='ExitCompact' onClick={() => window['electronAPI'].close()} tooltip='Exit compact mode' tooltipDirection='left' />
				</div>
			</div>
			<RowButton
				text="Fungus Bogs"
				alt="Select Scene"
				onPrimaryClick={() => { }}
				onSecondaryClick={() => { }}
			/>
			<RowButton
				text="Song Shmong"
				alt="View Playlists"
				onPrimaryClick={() => { }}
				onSecondaryClick={() => { }}
			/>
		</div>
	)
}
