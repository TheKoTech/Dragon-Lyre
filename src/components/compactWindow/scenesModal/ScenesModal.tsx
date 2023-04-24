import React, { useState } from 'react'
import PaddedButton from '../../common/PaddedButton'
// @ts-ignore
import { CompactTitlebar } from '../CompactTitlebar.tsx'
import './ScenesModal.css'
// @ts-ignore
import { SearchBar } from '../../common/SearchBar.tsx'

enum Tab {
	All,
	Moods,
	Campaign
}

export const ScenesModal = () => {

	const [tab, setTab] = useState<Tab>(Tab.All);
	const [searchQuery, setSearchQuery] = useState(``);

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
			<SearchBar
				className='scenes-modal__searchbar'
				value={searchQuery}
				onChange={val => setSearchQuery(val)}
			/>
		</div>
	)
}
