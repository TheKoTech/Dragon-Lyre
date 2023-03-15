import React, { useEffect, useState } from 'react';
import './Sidebar.css';
import SidebarSound from './SidebarSound';
import IconButton from '../common/IconButton';
import SearchBar from '../common/SearchBar';
import SidebarEffect from './SidebarEffect';

import FuzzySearch from './fuzzy-search';

function SceneSidebar() {
	/**
	 * @typedef {Object} FileParameters
	 * @property {string} name File name without extension.
	 * @property {string} extension File extension without dot.
	 */

	/** @type [FileParameters[], Dispatch<SetStateAction<FileParameters[]>>] */
	const filesListState = useState([]);
	const [filesList, setFilesList] = filesListState;
	/** @type [FileParameters[], Dispatch<SetStateAction<FileParameters[]>>]*/
	const soundsListState = useState([]);
	const [soundsList, setSoundsList] = soundsListState;
	const [searchQuery, setSearchQuery] = useState('');
	const [currentTab, setCurrentTab] = useState('sounds');

	const effectsList = [
		{
			name: `Echo`,
		},
		{
			name: `Distortion`,
		},
		{
			name: `Distance`,
		},
	];

	useEffect(() => {
		const files = window['sceneAPI'].getFilesFromFolder('./public/sounds');
		files.then(resolve => {
			setFilesList(resolve.map(file => {
				return {
					name: file.substring(0, file.lastIndexOf('.')),
					extension: file.substring(file.lastIndexOf('.') + 1)
				};
			}));
		});
	}, []);

	useEffect(() => {
		if (searchQuery) {
			setSoundsList(
				fuzzySearchSounds(searchQuery)
			);
		} else {
			setSoundsList(filesList);
		}
	}, [filesList, searchQuery]);

	/**
	 * Filters `filesList` by the given `query`. Supposed to search through `filesList` and fuzzily filter them.
	 * @param {string} query Search query.
	 * @returns {FileParameters[]}
	 */
	function fuzzySearchSounds(query) {
		let results = FuzzySearch.go(query, filesList, { limit: 100, all: true, keys: ['name'] });
		return results.map(result => result.obj);
	}

	return (
		<div className="sidebar">
			<div className="sidebar__tabs">
				<IconButton
					iconName="Sound"
					onClick={ () => { setCurrentTab('sounds') } }
					active={ currentTab === `sounds`}
				/>
				<IconButton
					iconName="Music"
					onClick={ () => { setCurrentTab('effects') } }
					active={ currentTab === `effects`}
				/>
				<IconButton
					iconName="Temp"
					onClick={ () => { setCurrentTab('templates') } }
					active={ currentTab === `templates`}
				/>
			</div>
			<SearchBar
				placeholder={ `Search ${ currentTab }...` }
				onChange={ (e) => setSearchQuery(e.target.value) }
			/>
			<div className="sidebar__sounds scrollable-y">
				{ currentTab === 'sounds' ? (
					soundsList.map((props, i) =>
						<SidebarSound
							key={ i }
							{ ...props }
							// todo: read tags from a file
							tags={ [
								{
									label: 'Nature',
									color: 'green',
								},
								{
									label: 'Animals',
									color: 'orange',
								}
							]
							}
						/>
					)
				) : null }
				{ currentTab === 'effects' ? (
					effectsList.map((prop, i) =>
						<SidebarEffect
							key={ i }
							{ ...prop }
							effect={ prop }/>
					)
				) : null }
			</div>
		</div>
	);
}

export default SceneSidebar;
