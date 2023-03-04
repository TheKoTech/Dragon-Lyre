import React, { useEffect, useState } from 'react';
import './Sidebar.css';
import SidebarSound from './SidebarSound';
import IconButton from '../common/IconButton';
import SearchBar from '../common/SearchBar';

function SceneSidebar() {
	/**
	 * @typedef {Object} FileParameters
	 * @property {string} name File name without extension.
	 * @property {string} extension File extension without dot.
	 */

	/** @type [FileParameters[], Dispatch<SetStateAction<FileParameters[]>>] */
	const fileListState = useState([]);
	const [fileList, setFileList] = fileListState;
	/** @type [FileParameters[], Dispatch<SetStateAction<FileParameters[]>>]*/
	const [soundsList, setSoundsList] = useState([]);
	const [searchQuery, setSearchQuery] = useState('');

	useEffect(() => {
		const files = window['sceneAPI'].getFilesFromFolder('./public/sounds');
		files.then(resolve => {
			setFileList(resolve.map(file => {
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
			setSoundsList(fileList);
		}
	}, [fileList, searchQuery]);

	// todo: write the fuzzy search algo
	/**
	 * Filters `fileList` by the given `query`. Supposed to search through `fileList` and fuzzily filter them.
	 * @param {string} query Search query.
	 * @returns {FileParameters[]}
	 */
	function fuzzySearchSounds(query) {
		return [...fileList.filter((file) => file.name.includes(query))];
	}

	return (
		<div className="sidebar">
			<div className="sidebar__tabs">
				<IconButton iconName="Sound" onClick={ () => {
				} }/>
			</div>
			<SearchBar
				placeholder="Search sounds..."
				onChange={ (e) => {
					setSearchQuery(e.target.value);
				} }
			/>
			<div className="sidebar__sounds scrollable-y">
				{ soundsList.map((props, i) =>
					<SidebarSound
						key={ i }
						name={ props.name }
						extension={ props.extension }
						// todo: read tags from a file
						tags={ [
							{
								label: 'Nature',
								color: 'green'
							},
							{
								label: 'Animals',
								color: 'orange'
							}
						]
						}
					/>
				) }
			</div>
		</div>
	);
}

export default SceneSidebar;
