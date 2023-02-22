import React, { useEffect, useState } from 'react';
import './Sidebar.css';
import SidebarSound from './SidebarSound';
import IconButton from '../common/IconButton'
import { useDrag } from 'react-dnd';

function SceneSidebar() {
	/**
	 * @typedef {Object} FileParameters
	 * @property {number} id
	 * @property {string} title
	 * @property {string} path
	 */

	/** @type [FileParameters[], Dispatch<SetStateAction<FileParameters[]>>]*/
	const [fileList, setFileList] = useState([]);

	

	useEffect(() => {
		const files = window['sceneAPI'].getFilesFromFolder('./public/sounds');
		files.then(resolve => {
			setFileList(resolve.map(file => {
				return {
					id: file,
					title: file.substring(0, file.lastIndexOf('.')),
					path: './public/sounds/' + file
				};
			}));
		});
	}, [setFileList]);

	function handleDragOverNewSound(e) {
		console.log('onDragOver');
	}

	function handleDragEnd(e) {
		console.log({ e });
	}

	return (
		<div className='sidebar'>

			<div className='sidebar__tabs'>
				<IconButton iconName='Sound' onClick={ () => { } } />
			</div>
			<div className='sidebar__sounds scrollable-y'>
				{ fileList.map(props =>
					<SidebarSound
						key={ props.id }
						title={ props.title }
						path={ props.path }
						onDragEnd={ handleDragEnd }
					/>
				) }
			</div>
		</div>
	);
}

export default SceneSidebar;
