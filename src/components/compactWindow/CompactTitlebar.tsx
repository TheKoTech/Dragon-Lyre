import React, { ReactNode } from 'react';
import PaddedButton from '../common/PaddedButton';
import './CompactTitlebar.css';

type CompactTitlebarProps = {
	title: string;
	children?: ReactNode[] | ReactNode;
};

export const CompactTitlebar = ({ title, children }: CompactTitlebarProps) => {
	return (
		<div className="compact-titlebar">
			<div className="compact-titlebar__tabs">
				<div className="compact-titlebar__title">{title}</div>
				<span className="compact-titlebar__separator" />
				{children}
				<span className="compact-titlebar__separator" />
			</div>
			<PaddedButton iconName="CrossSmall" onClick={window['electronAPI'].close} />
		</div>
	);
};
