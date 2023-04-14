import React, { MouseEventHandler } from 'react'
import './CompactWindow.css'
import IconButton from '../common/IconButton'


type RowProps = {
	label: string,
	onClick: MouseEventHandler,
	onEdit: MouseEventHandler,
}

function TextButton({ label, onClick, onEdit }: RowProps) {
	return (
		<div className='text-button' onClick={onClick}>
			<div className="text-button__content">
				{label}
			</div>
		</div>
	);
}


export default function CompactWindow() {
	return (
		<div className='compact'>
			<div className='compact__row compact__row--top'>
				<div className='compact__row-left'>
					<IconButton iconName='Fire' />
					<IconButton iconName='EffectsActive' />
				</div>
				<div className='compact__row-right'>
					<IconButton iconName='Volume' />
					<IconButton iconName='CrossSmall' onClick={() => window['electronAPI'].close()} />
				</div>
			</div>
			<div className='compact__row compact__row--scene'>
				<IconButton iconName='List' />
				<TextButton label={`Castle - day`} onClick={() => { }} onEdit={() => { }} />
			</div>
			<div className='compact__row compact__row--music'>
				<IconButton iconName='Music' />
				<TextButton label={`Muzique`} onClick={() => { }} onEdit={() => { }} />
			</div>
		</div>
	)
}
