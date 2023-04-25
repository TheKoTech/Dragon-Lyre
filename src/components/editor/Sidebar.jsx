import React, { useEffect, useState } from 'react';
import './Sidebar.css';

import { SearchBar } from '../common/SearchBar.tsx';
import SidebarScene from './SidebarScene';
import SidebarSound from './SidebarSound';
import SidebarEffect from './SidebarEffect';

import FuzzySearch from '../../model/fuzzy-search';
import { effectList } from './constants';

const SceneSidebar = (
	function ({
		width,
		tab,
		sidebarSoundHandlers,
		searchRef
	}) {

		// ========================================
		// State
		// ========================================


		/** @type [{name: string, extension: string}[], Dispatch<SetStateAction<{name: string, extension: string}[]>>]*/
		const soundsState = useState([]);
		const [sounds, setSounds] = soundsState;
		/** @type [{name: string, extension: string}[], Dispatch<SetStateAction<{name: string, extension: string}[]>>]*/
		const searchedSoundsState = useState([]);
		const [searchedSounds, setSearchedSounds] = searchedSoundsState;

		/** @type [{name: string}[], Dispatch<SetStateAction<{name: string}[]>>]*/
		const effectsState = useState(effectList.map(effect => ({ name: effect })));
		const [effects,] = effectsState;
		/** @type [{name: string}[], Dispatch<SetStateAction<{name: string}[]>>] */
		const searchedEffectsState = useState([]);
		const [searchedEffects, setSearchedEffects] = searchedEffectsState;

		/** @type [{name: string}[], Dispatch<SetStateAction<{name: string}[]>>] */
		const scenesState = useState([]);
		const [scenes, setScenes] = scenesState;
		/** @type [{name: string}[], Dispatch<SetStateAction<{name: string}[]>>] */
		const searchedScenesState = useState([]);
		const [searchedScenes, setSearchedScenes] = searchedScenesState;

		const [searchQuery, setSearchQuery] = useState('');


		// ========================================
		// Hooks
		// ========================================


		useEffect(() => {
			const soundFiles = window['fileAPI'].getFileNames('sounds');
			soundFiles.then(resolve => {
				if (resolve === null) return;

				setSounds(resolve.map(soundFile => {
					return {
						name: soundFile.substring(0, soundFile.lastIndexOf('.')),
						extension: soundFile.substring(soundFile.lastIndexOf('.') + 1)
					};
				}));
			});
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, []);

		useEffect(() => {
			const sceneFiles = window['fileAPI'].getFileNames('scenes');
			sceneFiles.then(resolve => {
				if (resolve === null) return;

				setScenes(resolve.map(sceneFile => {
					return {
						name: sceneFile.substring(0, sceneFile.lastIndexOf('.'))
					};
				}));
			});
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, []);

		useEffect(() => {
			if (searchQuery)
				switch (tab) {
					case 'sounds': {
						const searchedList = fuzzySearchInList(searchQuery, sounds);
						setSearchedSounds(searchedList);
						break;
					}
					case 'effects': {
						const searchedList = fuzzySearchInList(searchQuery, effects);
						setSearchedEffects(searchedList);
						break;
					}
					default: {
						const searchedList = fuzzySearchInList(searchQuery, scenes);
						setSearchedScenes(searchedList);
						break;
					}
				}
			else
				switch (tab) {
					case 'sounds': {
						setSearchedSounds(sounds);
						break;
					}
					case 'effects': {
						setSearchedEffects(effects);
						break;
					}
					default: {
						setSearchedScenes(scenes);
						break;
					}
				}
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, [searchQuery, tab, sounds, effects]);

		/** Fuzzily filters list by the given query.
		 * @param {string} query Search query.
		 * @param {Object[]} list List to filter.
		 * @returns {Object[]} */
		function fuzzySearchInList(query, list) {
			let results = FuzzySearch.go(query, list, { limit: 20, keys: ['name'] });
			return results.map(result => result.obj);
		}


		// ========================================
		// Render
		// ========================================


		return (
			<div className={ `sidebar` } style={ { width } }>
				<SearchBar
					placeholder={ `Search ${ tab }...` }
					value={ searchQuery }
					ref={ searchRef }
					className="sidebar__search"
					onChange={ (value) => setSearchQuery(value) }
				/>
				<div className="sidebar__content scrollable-y">
					{ tab === 'sounds' ? (
						searchedSounds.map((props, i) =>
							<SidebarSound
								key={ i }
								{ ...props }
								// todo: read tags from a file
								tags={ [
									{
										label: 'Tag',
										color: 'gray',
									}
								] }
								sidebarSoundHandlers={ sidebarSoundHandlers }
							/>
						)
					) : null }
					{ tab === 'effects' ? (
						searchedEffects.map((prop, i) =>
							<SidebarEffect
								key={ i }
								{ ...prop }
								effect={ prop }/>
						)
					) : null }
					{ tab === 'templates' ? (
						searchedScenes.map((prop, i) =>
							<SidebarScene
								key={ i }
								{ ...prop } />
						)
					) : null }
				</div>
			</div>
		);
	}
);

export default SceneSidebar;
