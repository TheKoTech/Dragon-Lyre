import React, { useRef } from 'react'
import './SearchBar.css'
import { Search } from '../../assets/icons'
import PaddedButton from '../common/PaddedButton'

export type SearchBarProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type' | 'onKeyDown'> & {
	value?: string,
	onChange?: (value: string) => void
}

export const SearchBar = (
	{ value, onChange, placeholder, className, style, ...props }: SearchBarProps
) => {

	const inputRef: React.MutableRefObject<HTMLInputElement | null> = useRef(null)

	function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
		if (!inputRef.current) return

		if (e.key === `Escape`) {
			inputRef.current.blur()
		}

	}

	return (
		<div
			className={`searchbar ${className ?? ``}`}
			style={{ paddingRight: value?.length ? 2 : 7, ...style }}
			onClick={() => inputRef.current?.focus()}
			tabIndex={-1}
		>
			<input
				value={value}
				onChange={e => onChange && onChange(e.target.value)}
				ref={inputRef}
				type="text"
				placeholder={placeholder || `Search...`}
				onKeyDown={handleKeyDown}
				{...props}
			/>
			{
				value?.length
					? <PaddedButton
						iconName='CrossSmall'
						onClick={() => onChange && onChange(``)}
					/>
					: <Search />
			}
		</div>
	)
}
