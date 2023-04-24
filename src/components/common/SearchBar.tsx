import React from 'react';
import './SearchBar.css';
import { Search } from '../../assets/icons';

export default function SearchBar({ onChange, ...props }) {
	return (
		<div className='searchbar'>
			<input type="text" onChange={onChange} { ...props } />
			<Search />
		</div>
	);
}
