import { useState } from "react";
import { useAnimatedScrollHandler } from "react-native-reanimated";
import { runOnJS } from "react-native-worklets";

export const useScrollDetect = () => {
	const [isScrolled, setIsScrolled] = useState(false);

	const scrollHandler = useAnimatedScrollHandler((event) => {
		runOnJS(setIsScrolled)(event.contentOffset.y > 30);
	});

	return { scrollHandler, isScrolled }
};