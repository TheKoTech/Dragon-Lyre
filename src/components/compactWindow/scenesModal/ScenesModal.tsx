import React, { useState } from 'react'
import PaddedButton from '../../common/PaddedButton'
// @ts-ignore
import { CompactTitlebar } from '../CompactTitlebar.tsx'
// @ts-ignore
import { CompactSearchBar } from '../CompactSearchBar.tsx'
import './ScenesModal.css'

enum Tab {
	All,
	Moods,
	Campaign
}

export const ScenesModal = () => {

	const [tab, setTab] = useState<Tab>(Tab.All);

	return (
		<div className='scenes-modal'>
			<CompactTitlebar title={`Select scene`}>
				<PaddedButton
					iconName='List'
					label='All'
					active={tab === Tab.All}
					onClick={() => setTab(Tab.All)}
				/>
				<PaddedButton
					iconName='Template'
					label='Moods'
					active={tab === Tab.Moods}
					onClick={() => setTab(Tab.Moods)}
				/>
				<PaddedButton
					iconName='Folder'
					label='Tomb of Annihilation'
					active={tab === Tab.Campaign}
					onClick={() => setTab(Tab.Campaign)}
				/>
			</CompactTitlebar>
			<CompactSearchBar />
		</div>
	)
}
