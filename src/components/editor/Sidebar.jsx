import React, { useEffect, useState } from 'react';
import './Sidebar.css';

import SearchBar from '../common/SearchBar';
import IconButton from '../common/IconButton';
import SidebarSound from './SidebarSound';
import SidebarEffect from './SidebarEffect';

import FuzzySearch from './fuzzy-search';
import { filesPaths } from './constants';

function SceneSidebar() {

	// ========================================
	// Types
	// ========================================


	/**
	 * @typedef {Object} FileParameters
	 * @property {string} name File name without extension.
	 * @property {string} extension File extension without dot.
	 */


	// ========================================
	// State
	// ========================================


	/** @type [FileParameters[], Dispatch<SetStateAction<FileParameters[]>>]*/
	const soundsListState = useState([]);
	const [soundsList, setSoundsList] = soundsListState;
	/** @type [FileParameters[], Dispatch<SetStateAction<FileParameters[]>>] */
	const searchedSoundsListState = useState([]);
	const [searchedSoundsList, setSearchedSoundsList] = searchedSoundsListState;

	/** @type [NodeEffectParameters[], Dispatch<SetStateAction<NodeEffectParameters[]>>]*/
	const effectsListState = useState([
		{ name: 'Echo' },
		{ name: 'Distortion' }
	]);
	const [effectsList,] = effectsListState;
	/** @type [NodeEffectParameters[], Dispatch<SetStateAction<NodeEffectParameters[]>>] */
	const searchedEffectsListState = useState([]);
	const [searchedEffectsList, setSearchedEffectsList] = searchedEffectsListState;

	/** @type [NodeEffectParameters[], Dispatch<SetStateAction<NodeEffectParameters[]>>]*/
	const scenesListState = useState([]);
	const [scenesList, setScenesList] = scenesListState;
	/** @type [NodeEffectParameters[], Dispatch<SetStateAction<NodeEffectParameters[]>>] */
	const searchedScenesListState = useState([]);
	const [searchedScenesList, setSearchedScenesList] = searchedScenesListState;

	const [searchQuery, setSearchQuery] = useState('');
	const [currentTab, setCurrentTab] = useState('sounds');


	// ========================================
	// Hooks
	// ========================================


	useEffect(() => {
		const soundFiles = window['fileAPI'].getFilesFromFolder(filesPaths.SOUNDS_FOLDER);
		soundFiles.then(resolve => {
			if (resolve === null) return;

			setSoundsList(resolve.map(soundFile => {
				return {
					name: soundFile.substring(0, soundFile.lastIndexOf('.')),
					extension: soundFile.substring(soundFile.lastIndexOf('.') + 1)
				};
			}));
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		const sceneFiles = window['fileAPI'].getFilesFromFolder(filesPaths.SAVES_FOLDER);
		sceneFiles.then(resolve => {
			if (resolve === null) return;

			setScenesList(resolve.map(sceneFile => {
				return {
					name: sceneFile.substring(0, sceneFile.lastIndexOf('.'))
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
				case 'templates': {
					const searchedList = fuzzySearchInList(searchQuery, scenesList);
					setSearchedScenesList(searchedList);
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
				case 'templates': {
					setSearchedScenesList(scenesList);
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


	// ========================================
	// Render
	// ========================================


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
					iconName="EffectsFrameless"
					onClick={ () => {
						setCurrentTab('effects');
					} }
					active={ currentTab === `effects` }
				/>
				<IconButton
					iconName="Template"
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
			<div className="sidebar__content scrollable-y">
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
				{ currentTab === 'templates' ? (
					searchedScenesList.map((prop, i) =>
						<SidebarEffect
							key={ i }
							{ ...prop }/>
					)
				) : null }
			</div>
		</div>
	);
}

export default SceneSidebar;
