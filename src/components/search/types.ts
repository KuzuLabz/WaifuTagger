export type SearchBarViewProps = {
    query?: string;
    results?: string[];
    placeholder?: string;
    onQueryChange?: (text: string) => void;
    onSelect: (tag: string) => void;
};