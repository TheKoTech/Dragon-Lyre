import { CrossSmall } from '../../assets/icons';
import './Tag.css';

export function Tag({ label, color, closable, ...props }) {
	return (
		<div
			className={`tag${closable ? ' tag--closable' : ''}`}
			style={{ background: `${color}52`, borderColor: `${color}52` }}
			{...props}
		>
			{label}
			{closable ? <CrossSmall /> : null}
		</div>
	);
}
