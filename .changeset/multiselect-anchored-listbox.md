---
'@minneapolisstartribune/design-system': patch
---

MultiSelect positions its listbox like Select: it portals to the nearest dialog or `data-theme` region, so tables, scrolling panels and `overflow: hidden` parents no longer clip it, and it flips above the trigger when there's no room below. Escape on an open MultiSelect inside a Dialog now closes only the list, and arrow keys scroll only the list, never the page.
