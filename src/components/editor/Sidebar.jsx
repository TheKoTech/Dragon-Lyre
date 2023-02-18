import React, { useEffect, useState } from 'react';
import './Sidebar.css';
import SidebarSound from './SidebarSound';
import IconButton from '../common/IconButton'

function SceneSidebar() {
	/**
	 * @typedef {Object} FileParameters
	 * @property {number} id
	 * @property {string} title
	 * @property {string} path
	 */

	/**
	 * @type [FileParameters[], Dispatch<SetStateAction<FileParameters[]>>]
	 */
	const fileState = useState([]);
	const [fileList, setFileList] = fileState;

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


	return (
		<div className='sidebar'>

			<div className='sidebar__tabs'>
				<IconButton iconName='Sound' onClick={ () => { } } />
			</div>
			<div className='sidebar__sounds scrollable'>
				{ fileList.map(props =>
					<SidebarSound
						key={ props.id }
						title={ props.title }
						path={ props.path }
					/>
				) }
			</div>
		</div>
	);
}

export default SceneSidebar;
