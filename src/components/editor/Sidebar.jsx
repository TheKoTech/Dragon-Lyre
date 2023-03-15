import React, { useEffect, useState } from 'react';
import './Sidebar.css';

import SearchBar from '../common/SearchBar';
import IconButton from '../common/IconButton';
import SidebarSound from './SidebarSound';
import SidebarEffect from './SidebarEffect';

import FuzzySearch from './fuzzy-search';
import { filesPaths } from './constants';

function SceneSidebar() {

	/** @type [FileParameters[], Dispatch<SetStateAction<FileParameters[]>>]*/
	const soundsListState = useState([]);
	const [soundsList, setSoundsList] = soundsListState;
	/** @type [FileParameters[], Dispatch<SetStateAction<FileParameters[]>>] */
	const searchedSoundsListState = useState([]);
	const [searchedSoundsList, setSearchedSoundsList] = searchedSoundsListState;
	/** @type [EffectParameters[], Dispatch<SetStateAction<EffectParameters[]>>]*/
	const effectsListState = useState([
		{ name: 'Echo' },
		{ name: 'Distortion' }
	]);
	const [effectsList,] = effectsListState;
	/** @type [EffectParameters[], Dispatch<SetStateAction<EffectParameters[]>>] */
	const searchedEffectsListState = useState([]);
	const [searchedEffectsList, setSearchedEffectsList] = searchedEffectsListState;

	const [searchQuery, setSearchQuery] = useState('');
	const [currentTab, setCurrentTab] = useState('sounds');

	useEffect(() => {
		const files = window['sceneAPI'].getFilesFromFolder(filesPaths.ROOT_FOLDER + filesPaths.SOUNDS_FOLDER);
		files.then(resolve => {
			setSoundsList(resolve.map(file => {
				return {
					name: file.substring(0, file.lastIndexOf('.')),
					extension: file.substring(file.lastIndexOf('.') + 1)
				};
			}));
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (searchQuery)
			switch (currentTab) {
				case 'sounds': {
					const searchedList = fuzzySearchInList(searchQuery, soundsList);
					setSearchedSoundsList(searchedList);
					break;
				}
				case 'effects': {
					const searchedList = fuzzySearchInList(searchQuery, effectsList);
					setSearchedEffectsList(searchedList);
					break;
				}
			}
		else
			switch (currentTab) {
				case 'sounds': {
					setSearchedSoundsList(soundsList);
					break;
				}
				case 'effects': {
					setSearchedEffectsList(effectsList);
					break;
				}
			}
	}, [searchQuery, currentTab, soundsList, effectsList]);

	/**
	 * Fuzzily filters list by the given query.
	 * @param {string} query Search query.
	 * @param {[]} list List to filter.
	 * @returns {[]}
	 */
	function fuzzySearchInList(query, list) {
		let results = FuzzySearch.go(query, list, { limit: 20, keys: ['name'] });
		return results.map(result => result.obj);
	}

	return (
		<div className="sidebar">
			<div className="sidebar__tabs">
				<IconButton
					iconName="Sound"
					onClick={ () => {
						setCurrentTab('sounds');
					} }
					active={ currentTab === `sounds` }
				/>
				<IconButton
					iconName="Effects"
					onClick={ () => {
						setCurrentTab('effects');
					} }
					active={ currentTab === `effects` }
				/>
				<IconButton
					iconName="Temp"
					onClick={ () => {
						setCurrentTab('templates');
					} }
					active={ currentTab === `templates` }
				/>
			</div>
			<SearchBar
				placeholder={ `Search ${ currentTab }...` }
				onChange={ (e) => setSearchQuery(e.target.value) }
			/>
			<div className="sidebar__sounds scrollable-y">
				{ currentTab === 'sounds' ? (
					searchedSoundsList.map((props, i) =>
						<SidebarSound
							key={ i }
							{ ...props }
							// todo: read tags from a file
							tags={ [
								{
									label: 'Tag',
									color: 'gray',
								}
							]
							}
						/>
					)
				) : null }
				{ currentTab === 'effects' ? (
					searchedEffectsList.map((prop, i) =>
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
