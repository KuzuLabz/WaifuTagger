import { M3eActionList, M3eListAction } from '@m3e/react/list';
import { M3eDivider } from '@m3e/react/divider';
import { M3eSearchView, M3eSearchViewElement } from '@m3e/react/search';
import { useRef } from 'react';
import { SearchBarViewProps } from './types';

export const SearchBarView = ({ query, placeholder, results = [], onQueryChange, onSelect }: SearchBarViewProps) => {
    const listRef = useRef<M3eSearchViewElement>(null);

    const onSelection = (text: string) => {
        if (!listRef.current) return;

        onSelect(text);
        listRef.current.open = false;
        listRef.current.clear?.();
    };

    return(
        <M3eSearchView ref={listRef} mode='docked' contained defaultValue={query} onClear={() => onQueryChange("")}>
            <input slot="input" placeholder={placeholder} onChange={(e) => onQueryChange(e.currentTarget.value)} />
            <M3eActionList style={{gap: 2}}>
                {query.length > 0 && <M3eListAction onClick={() => onSelection(query)}>{query}</M3eListAction>}
                {query.length > 0 && <M3eDivider />}
                {results?.map((result, idx) => (
                    <M3eListAction key={idx} onClick={() => onSelection(result)}>{result}</M3eListAction>
                ))}
            </M3eActionList>
        </M3eSearchView>
    );
};
