import { GestureResponderEvent, Pressable, TextStyle, View, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { ButtonGroupProps } from './types';
import { useAppTheme } from '../../../providers/theme';
import Color from 'color';
import { Icon } from 'react-native-paper';

type ButtonSize = "extra-small" | "small" | "medium" | "large" | "extra-large";
type ConnectedButtonDensity = 'small' | 'regular' | 'medium' | 'high';
type ConnectedButtonShape = 'round' | 'square';

type ConnectButtonItemProps = {
	action: ButtonGroupProps['actions'][0];
	density: ConnectedButtonDensity;
	selected?: boolean;
	onSelect: (index: number) => void;
	shape: ConnectedButtonShape;
	size: ButtonSize;
	index: number;
	total: number;
	isAllDisabled: boolean;
};

const minWidthHeight = 32;
const DEFAULT_PADDING = 9;

const brXS = 4;
const brSM = 8;
const brL = 16;
const brXL = 20;
const BorderRadius: Record<ButtonSize, number> = {
	'extra-small': brXS,
	small: brSM,
	medium: brSM,
	large: brXL,
	'extra-large': brL,
};

const getButtonDensityPadding = ({
	density,
}: {
	density?: 'regular' | 'small' | 'medium' | 'high';
}) => {
	let padding = DEFAULT_PADDING;

	switch (density) {
		case 'small':
			return padding - 2;
		case 'medium':
			return padding - 4;
		case 'high':
			return padding - 8;
		default:
			return padding;
	}
};

const getButtonLabelSize = (size: ButtonSize): TextStyle => {
	switch (size) {
		case 'extra-small':
		case 'small':
			return {
				fontWeight: 500,
				fontSize: 14,
				lineHeight: 20,
			};
		case 'medium':
			return {
				fontWeight: 500,
				fontSize: 16,
				lineHeight: 24,
			};
		case 'large':
			return {
				fontWeight: 400,
				fontSize: 24,
				lineHeight: 32,
			};
		case 'extra-large':
			return {
				fontWeight: 400,
				fontSize: 32,
				lineHeight: 40,
			};
		default:
			return {};
	}
};

const getShapeStyle = (
	shape: ConnectedButtonShape,
	size: ButtonSize,
	index: number,
	total: number,
	isToggled: boolean,
): Partial<ViewStyle> => {
	const squareShape: ViewStyle = {
		borderRadius: BorderRadius[size],
		borderTopLeftRadius: BorderRadius[size],
		borderBottomLeftRadius: BorderRadius[size],
		borderTopRightRadius: BorderRadius[size],
		borderBottomRightRadius: BorderRadius[size],
	};
	const roundShape: ViewStyle = {
		borderRadius: index !== 0 || index !== total - 1 ? BorderRadius[size] : undefined,
		borderTopLeftRadius: index === 0 ? 100 : BorderRadius[size],
		borderBottomLeftRadius: index === 0 ? 100 : BorderRadius[size],
		borderTopRightRadius: index === total - 1 ? 100 : BorderRadius[size],
		borderBottomRightRadius: index === total - 1 ? 100 : BorderRadius[size],
		minWidth: size === 'extra-small' || size === 'small' ? minWidthHeight : undefined,
		minHeight: size === 'extra-small' || size === 'small' ? minWidthHeight : undefined,
	};

	return {
		...(shape === 'round' ? roundShape : squareShape),
	};
};

const animDuration = 200;
const ButtonGroupItem = ({
	action,
	density,
	selected,
	onSelect,
	shape,
	size,
	index,
	total,
	isAllDisabled,
}: ConnectButtonItemProps) => {
	const paddingVertical = getButtonDensityPadding({ density });
	const { colors } = useAppTheme();

	const style = getShapeStyle(shape, size, index, total, selected);

	const onPress = (e: GestureResponderEvent) => {
		onSelect(index);
	};

	const toggledShape: ViewStyle = {
		borderRadius: 100,
		borderTopLeftRadius: 100,
		borderBottomLeftRadius: 100,
		borderTopRightRadius: 100,
		borderBottomRightRadius: 100,
	};

	return (
		<Animated.View
			style={[
				style,
				selected ? toggledShape : undefined,
				{
					flex: 1,
					overflow: 'hidden',
					transitionProperty: [
						'backgroundColor',
						'borderRadius',
						'borderBottomRightRadius',
						'borderTopRightRadius',
						'borderBottomLeftRadius',
						'borderTopLeftRadius',
					],
					transitionDuration: `${animDuration}ms`,
					backgroundColor:
						isAllDisabled || action.disabled
							? new Color(colors.onSurface).alpha(0.1).rgb().toString()
							: selected
								? colors.secondary
								: colors.secondaryContainer,
				},
			]}
		>
			<Pressable
				onPress={onPress}
				disabled={isAllDisabled || action.disabled}
				style={{
					paddingVertical,
					alignItems: 'center',
					justifyContent: 'center',
					minWidth: minWidthHeight,
					flexDirection: 'row',
					minHeight: style.minHeight,
                    gap: 8
					// flex: 1,
				}}
			>
                {action.icon && 
                    <Icon 
                        source={action.icon} 
                        size={16} 
                        color={selected ? colors.onSecondary : colors.onSecondaryContainer} 
                    />
                }
				<Animated.Text
					style={[
						{
							transitionProperty: ['color'],
							transitionDuration: `${animDuration}ms`,
							color:
								isAllDisabled || action.disabled
									? new Color(colors.onSurface).alpha(0.38).rgb().toString()
									: selected
										? colors.onSecondary
										: colors.onSecondaryContainer,
						},
						getButtonLabelSize(size),
					]}
				>
					{action.label}
				</Animated.Text>
			</Pressable>
		</Animated.View>
	);
};

export const ButtonGroup = ({
    actions,
    onValueChange,
    selectedIndex,
    style
}: ButtonGroupProps) => {
	return (
		<View style={[{ flexDirection: 'row', gap: 2 }, style]}>
			{actions.map((action, idx) => (
				<ButtonGroupItem
					key={idx}
					selected={idx === selectedIndex}
					onSelect={onValueChange}
					density={'small'}
					action={action}
					index={idx}
					total={actions.length}
					shape={'round'}
					size={'small'}
					isAllDisabled={false}
				/>
			))}
		</View>
	);
};
