import { ReactNode } from "react";
import { ColorScheme, ContrastLevel, M3eTheme, ThemeVariant } from "@m3e/react/theme";
import { Variant } from "@material/material-color-utilities";
import { useThemeStore } from "../store/theme";
import { useAppTheme } from "./theme";
import { MD3Colors } from "react-native-paper/lib/typescript/types";

const getWebVariant = (variant: Variant): ThemeVariant => {
    switch(variant) {
        case Variant.CONTENT:
            return 'content';
        case Variant.EXPRESSIVE:
            return 'expressive';
        case Variant.FIDELITY:
            return 'fidelity';
        case Variant.FRUIT_SALAD:
            return 'fruit-salad';
        case Variant.MONOCHROME:
            return 'monochrome';
        case Variant.NEUTRAL:
            return 'neutral';
        case Variant.RAINBOW:
            return 'rainbow';
        case Variant.TONAL_SPOT:
            return 'tonal-spot';
        case Variant.VIBRANT:
            return 'vibrant';
    }
};

const getContrast = (contrast: number): ContrastLevel => {
    switch(contrast) {
        case 0.5:
            return 'medium';
        case 1:
            return 'high';
        default:
            return 'standard';
    }
};

function toKebabCase(key: string): string {
  return key.replace(/([A-Z])/g, '-$1').toLowerCase();
}

function buildThemeCss(colors: MD3Colors & ColorScheme): string {
  const declarations = Object.keys(colors).filter((k) => k !== 'elevation')
    .map((key) => {
      const value = colors[key];
      if (!value) return null;
      return `  --md-sys-color-${toKebabCase(key)}: ${value};`;
    })
    .filter((line): line is string => line !== null)
    .join('\n');

  return `m3e-theme.brand-theme {\n${declarations}\n}`;
}

export const WebThemeProvider = ({children}: {children: ReactNode;}) => {
    const darkMode = useThemeStore((state) => state.darkMode);
    const colorMode = useThemeStore((state) => state.colorMode);
    const color = useThemeStore((state) => state.color);
    const contrast = useThemeStore((state) => state.contrast);

    const { colors } = useAppTheme();
    
    return(
        <M3eTheme color={color} className="brand-theme" variant={getWebVariant(colorMode)} scheme={darkMode ? 'dark' : 'light'} contrast={getContrast(contrast)} motion="expressive">
            {children}
            <style type="text/css">{buildThemeCss(colors)}</style>
        </M3eTheme>
    );
};