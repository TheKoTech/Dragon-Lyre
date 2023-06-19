import React, { useEffect, useState } from 'react';
import './Sidebar.css';

import { SearchBar } from '../common/SearchBar.tsx';
import SidebarScene from './SidebarScene';
import SidebarSound from './SidebarSound';
import SidebarEffect from './SidebarEffect';

import FuzzySearch from '../../model/fuzzy-search';
import { effectList } from './constants';
import PaddedButton from '../common/PaddedButton';
import { Tag } from '../common/Tag';

function SceneSidebar({ width, tab, sidebarSoundHandlers, searchRef }) {
	// ========================================
	// State
	// ========================================

	/** @type [{name: string, extension: string}[], Dispatch<SetStateAction<{name: string, extension: string}[]>>]*/
	const soundsListState = useState([]);
	const [soundsList, setSoundsList] = soundsListState;
	/** @type [{name: string, extension: string}[], Dispatch<SetStateAction<{name: string, extension: string}[]>>]*/
	const searchedSoundsListState = useState([]);
	const [searchedSoundsList, setSearchedSoundsList] = searchedSoundsListState;

	/** @type [{name: string}[], Dispatch<SetStateAction<{name: string}[]>>]*/
	const effectsListState = useState(
		effectList.map((effect) => ({ name: effect }))
	);
	const [effectsList] = effectsListState;
	/** @type [{name: string}[], Dispatch<SetStateAction<{name: string}[]>>] */
	const searchedEffectsListState = useState([]);
	const [searchedEffectsList, setSearchedEffectsList] =
		searchedEffectsListState;
	/** @type [{name: string}[], Dispatch<SetStateAction<{name: string}[]>>] */
	const scenesListState = useState([]);
	const [scenesList, setScenesList] = scenesListState;
	/** @type [{name: string}[], Dispatch<SetStateAction<{name: string}[]>>] */
	const searchedScenesListState = useState([]);
	const [searchedScenesList, setSearchedScenesList] = searchedScenesListState;
	const [isTagPickerOpen, setIsTagPickerOpen] = useState(false);
	const [isTagPicked, setIsTagPicked] = useState(false);

	const [searchQuery, setSearchQuery] = useState('');

	// ========================================
	// Hooks
	// ========================================

	useEffect(() => {
		const soundFiles = window['fileAPI'].getFileNames('sounds');
		soundFiles.then((resolve) => {
			if (resolve === null) return;

			setSoundsList(
				resolve.map((soundFile) => {
					return {
						name: soundFile.substring(0, soundFile.lastIndexOf('.')),
						extension: soundFile.substring(soundFile.lastIndexOf('.') + 1)
					};
				})
			);
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		const sceneFiles = window['fileAPI'].getFileNames('scenes');
		sceneFiles.then((resolve) => {
			if (resolve === null) return;

			setScenesList(
				resolve.map((sceneFile) => {
					return {
						name: sceneFile.substring(0, sceneFile.lastIndexOf('.'))
					};
				})
			);
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (searchQuery)
			switch (tab) {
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
				default: {
					const searchedList = fuzzySearchInList(searchQuery, scenesList);
					setSearchedScenesList(searchedList);
					break;
				}
			}
		else
			switch (tab) {
				case 'sounds': {
					setSearchedSoundsList(soundsList);
					break;
				}
				case 'effects': {
					setSearchedEffectsList(effectsList);
					break;
				}
				default: {
					setSearchedScenesList(scenesList);
					break;
				}
			}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [searchQuery, tab, soundsList, effectsList]);

	/**
	 * Fuzzily filters list by the given query.
	 * @param {string} query Search query.
	 * @param {Object[]} list List to filter.
	 * @returns {Object[]}
	 */
	function fuzzySearchInList(query, list) {
		let results = FuzzySearch.go(query, list, { limit: 20, keys: ['name'] });
		return results.map((result) => result.obj);
	}

	// ========================================
	// Render
	// ========================================

	const tags = [
		{ label: 'Animals', color: '#FFA928' },
		{ label: 'Battle', color: '#FF1B1B' },
		{ label: 'Creepy', color: '#6028FF' },
		{ label: 'City', color: '#28F2FF' },
		{ label: 'Downtime', color: '#288BFF' },
		{ label: 'Journey', color: '#FFD028' },
		{ label: 'Misc', color: '#888888' },
		{ label: 'Monsters', color: '#FF284F' },
		{ label: 'Weather', color: '#28FFFF' },
		{ label: 'Nature', color: '#2DFF28' },
		{ label: 'People', color: '#FFEA28' },
		{ label: 'Underground', color: '#4628FF' }
	];

	return (
		<div className={`sidebar`} style={{ width }}>
			<div className="sidebar__title">{tab}</div>
			<div className="sidebar__search-wrapper">
				<SearchBar
					placeholder={`Search...`}
					value={searchQuery}
					className="sidebar__search"
					onChange={(value) => setSearchQuery(value)}
					ref={searchRef}
				/>
				<PaddedButton
					tooltip="Tags"
					iconName="Tag"
					tooltipDirection="bottom"
					onClick={() => setIsTagPickerOpen((itpo) => !itpo)}
				/>
				{isTagPickerOpen ? (
					<div className="tag-picker">
						{tags.map((t, i) => (
							<Tag
								key={i}
								{...t}
								onClick={() => {
									setIsTagPickerOpen(false);
									setIsTagPicked(true);
								}}
							/>
						))}
					</div>
				) : null}
			</div>
			{isTagPicked && tab === 'sounds' ? (
				<div className="sidebar__tag-list">
					<Tag {...tags[4]} closable onClick={() => setIsTagPicked(false)} />
				</div>
			) : null}
			<div className="sidebar__content scrollable-y">
				{tab === 'sounds'
					? searchedSoundsList.map((props, i) => (
							<SidebarSound
								key={i}
								{...props}
								// todo: read tags from a file
								sidebarSoundHandlers={sidebarSoundHandlers}
								isTagPicked={isTagPicked}
							/>
					  ))
					: null}
				{tab === 'effects'
					? searchedEffectsList.map((prop, i) => (
							<SidebarEffect
								key={i}
								{...prop}
								effect={prop}
							/>
					  ))
					: null}
				{tab === 'templates'
					? searchedScenesList.map((prop, i) => (
							<SidebarScene key={i} {...prop} />
					  ))
					: null}
			</div>
		</div>
	);
}

export default SceneSidebar;
