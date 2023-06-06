import React, { useState } from 'react';
import { useDrag } from 'react-dnd';
import { Tag } from '../common/Tag';
import './SidebarSound.css';

import { ddTypes } from './constants.js';

/** This is the SceneSidebar's list item the user can drag onto the scene. */
function SidebarSound({ name, extension, sidebarSoundHandlers, isTagPicked }) {
	const tags = [];

	if (
		[
			'Chirping birds',
			'Crickets',
			'Growling wolves',
			'Howling',
			'Roars',
			'Weird distant animals',
			'Wildlife'
		].find((fileName) => fileName === name)
	) {
		tags.push({ label: 'Animals', color: '#FFA928' });
	}

	if (
		['Dragon in the sky', 'Grunts and shouts', 'Shouts and cries'].find(
			(fileName) => fileName === name
		)
	) {
		tags.push({ label: 'Battle', color: '#FF1B1B' });
	}

	if (
		['Creepy cave sounds', 'Desolate house', 'Howling', 'Unsetting wind'].find(
			(fileName) => fileName === name
		)
	) {
		tags.push({ label: 'Creepy', color: '#6028FF' });
	}

	if (
		[
			'Carriages',
			'City crowd',
			'Desolate house',
			'Distant church bell',
			'Kitchen in another room',
			'Kitchen',
			'Library',
			'Opening doors',
			'Reading books',
			'Dwarfen fortress'
		].find((fileName) => fileName === name)
	) {
		tags.push({ label: 'City', color: '#28F2FF' });
	}

	if (
		[
			'Burning wood',
			'Campfire chatting',
			'Campfire cracks',
			'Crickets',
			'Fireplace',
			'Kitchen in another room',
			'Kitchen',
			'Library',
			'People talking',
			'Reading books'
		].find((fileName) => fileName === name)
	) {
		tags.push({ label: 'Downtime', color: '#288BFF' });
	}

	if (['Carriages'].find((fileName) => fileName === name)) {
		tags.push({ label: 'Journey', color: '#FFD028' });
	}

	if (
		[
			'Boiling water',
			'Coins',
			'Opening doors',
			'Footsteps in hall',
			'Footsteps on gravel',
			'Footsteps on grass',
			'Footsteps on carpet'
		].find((fileName) => fileName === name)
	) {
		tags.push({ label: 'Misc', color: '#888888' });
	}

	if (['Dragon in the sky'].find((fileName) => fileName === name)) {
		tags.push({ label: 'Monsters', color: '#FF284F' });
	}

	if (
		['Thunder', 'Quiet raining', 'Distant thunder'].find(
			(fileName) => fileName === name
		)
	) {
		tags.push({ label: 'Weather', color: '#28FFFF' });
	}

	if (
		[
			'Campfire cracks',
			'Chirping birds',
			'Campfire chatting',
			'Unsetting wind',
			'Distant thunder',
			'Thunder',
			'Quiet raining',
			'Wildlife',
			'Weird distant animals'
		].find((fileName) => fileName === name)
	) {
		tags.push({ label: 'Nature', color: '#2DFF28' });
	}

	if (
		[
			'Campfire chatting',
			'City crowd',
			'Footsteps in hall',
			'Footsteps on gravel',
			'Footsteps on grass',
			'Footsteps on carpet',
			'Grunts and shouts',
			'People talking',
			'Shouts and cries',
			'Dwarfen fortress'
		].find((fileName) => fileName === name)
	) {
		tags.push({ label: 'People', color: '#FFEA28' });
	}

	if (['Creepy cave sounds'].find((fileName) => fileName === name)) {
		tags.push({ label: 'Underground', color: '#4628FF' });
	}

	const [isPlaying, setIsPlaying] = useState(false);

	const [{ isDragging }, dragRef] = useDrag(
		() => ({
			type: ddTypes.SIDEBAR_SOUND,
			item: {
				name: name,
				extension: extension
			},
			collect: (monitor) => ({
				isDragging: monitor.isDragging()
			})
		}),
		[name, extension]
	);

	const handlePlay = () => {
		if (isPlaying) {
			sidebarSoundHandlers.onOnetimeSoundStop();
		} else {
			sidebarSoundHandlers.onOnetimeSoundStart(`${name}.${extension}`);
		}
		setIsPlaying((ip) => !ip);
	};

	return (
		<div
			className={`sidebar-sound`}
			ref={dragRef}
			style={{
				opacity: isDragging ? 0 : 1,
				outline: isPlaying ? `3px solid var(--clr-blue)` : ``,
				display:
					isTagPicked &&
					[
						'Burning wood',
						'Campfire chatting',
						'Campfire cracks',
						'Crickets',
						'Fireplace',
						'Kitchen in another room',
						'Kitchen',
						'Library',
						'People talking',
						'Reading books'
					].find((elem) => elem !== name)
						? 'none'
						: undefined
			}}
			onClick={handlePlay}
		>
			<h3>{name}</h3>
			{tags ? (
				<div className="sidebar-sound__tags">
					{tags.map((tag, i) => (
						<Tag key={i} {...tag} />
					))}
				</div>
			) : null}
		</div>
	);
}

export default SidebarSound;
