import React, { useRef, useState } from 'react'
import './CompactSearchBar.css'
import { Search } from '../../assets/icons'
import PaddedButton from '../common/PaddedButton'

export const CompactSearchBar = () => {

	const inputRef: React.MutableRefObject<HTMLInputElement | null> = useRef(null)

	const [searchQuery, setSearchQuery] = useState(``)

	function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
		if (!inputRef.current) return

		if (e.key === `Escape`) {
			inputRef.current.blur()
		}

	}

	// todo: implement search

	return (
		<div
			className="compact-search-bar"
			style={{ paddingRight: searchQuery.length ? 2 : 7 }}
			onClick={() => inputRef.current?.focus()}
			tabIndex={-1}
		>
			<input
				value={searchQuery}
				onChange={e => setSearchQuery(e.target.value)}
				ref={inputRef}
				type="text"
				placeholder='Search scenes...'
				onKeyDown={handleKeyDown} />
			{
				searchQuery.length
					? <PaddedButton
						iconName='CrossSmall'
						onClick={() => setSearchQuery(``)}
					/>
					: <Search />
			}
		</div>
	)
}
