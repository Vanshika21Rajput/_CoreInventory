import { useEffect } from 'react';

/**
 * Sets the browser document title for the current page.
 * Automatically resets to the default title on unmount.
 * @param {string} title - Page-specific title segment
 */
export default function useDocumentTitle(title) {
  useEffect(() => {
    const prev = document.title;
    document.title = title ? `${title} | CoreInventory` : 'CoreInventory | Inventory Management System';
    return () => { document.title = prev; };
  }, [title]);
}
