import React from 'react';
import './SearchBar.css';

export default function SearchBar({ onChange, ...props }) {
	return (
		<div className='searchbar'>
			<input type="text" onChange={onChange} { ...props } />
		</div>
	);
}
