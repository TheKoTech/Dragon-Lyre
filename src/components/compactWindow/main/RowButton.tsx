import React, { MouseEventHandler } from 'react'
import './RowButton.css'
import PaddedButton from '../../common/PaddedButton'

type RowButtonProps = {
	text: string,
	alt: string,
	playing?: boolean,
	onPrimaryClick: MouseEventHandler,
	onSecondaryClick: MouseEventHandler
}

export const RowButton = ({ text, alt, playing, onPrimaryClick, onSecondaryClick }: RowButtonProps) => {
	return (
		<div className='compact-row-btn'>
			<PaddedButton
				iconName={playing ? `PauseSmall` : `PlaySmall`}
				className="compact-row-btn__secondary"
				onClick={onSecondaryClick}
			/>
			<SwapButton text={text} alt={alt} onClick={onPrimaryClick} />
		</div>
	)
}


type SwapButtonProps = {
	text: string,
	alt: string,
	onClick: MouseEventHandler
}

function SwapButton({ text, alt, onClick }: SwapButtonProps) {
	return (
		<div className="swap-button" onClick={onClick}>
			<div className="swap-button__content">
				<div className="swap-button__text">
					{text}
				</div>
				<div className="swap-button__alt">
					{alt}
				</div>
			</div>
		</div>
	);
}
