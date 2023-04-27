import React, { forwardRef, useRef } from 'react';
import './SearchBar.css';
import { Search } from '../../assets/icons';
import PaddedButton from '../common/PaddedButton';
// @ts-ignore
import { useLocalHotkey } from '../../hooks/useLocalHotkey.tsx';

export type SearchBarProps = Omit<
	React.InputHTMLAttributes<HTMLInputElement>,
	'onChange' | 'type'
> & {
	value?: string;
	onChange?: (value: string) => void;
};

export const SearchBar = forwardRef(function (
	{ value, onChange, placeholder, className, style, ...props }: SearchBarProps,
	ref: React.ForwardedRef<HTMLInputElement>
) {
	const ownRef: React.MutableRefObject<HTMLInputElement | null> = useRef(null);

	const unfocusHandler = useLocalHotkey(
		{ key: `Escape` },
		() => ownRef?.current && ownRef.current.blur()
	);

	return (
		<div
			className={`searchbar ${className ?? ``}`}
			style={{
				paddingRight: value?.length ? 2 : 7,
				...style
			}}
			onClick={() => ownRef.current?.focus()}
			tabIndex={-1}
		>
			<input
				value={value}
				onChange={(e) => onChange && onChange(e.target.value)}
				onKeyDown={unfocusHandler}
				ref={(el) => {
					ownRef.current = el;
					if (ref && 'current' in ref) {
						ref.current = el;
					}
				}}
				type="text"
				placeholder={placeholder || `Search...`}
				{...props}
			/>
			{value?.length ? (
				<PaddedButton
					iconName="CrossSmall"
					onClick={() => onChange && onChange(``)}
				/>
			) : (
				<Search />
			)}
		</div>
	);
});
