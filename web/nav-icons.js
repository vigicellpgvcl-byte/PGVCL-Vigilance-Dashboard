// Decorative, local SVG icons. Report identifiers and navigation actions are unchanged.
const icons={
 overview:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 squad:'<circle cx="12" cy="7" r="3"/><path d="M6 21v-3a6 6 0 0 1 12 0v3M5 5a3 3 0 0 0 0 6M19 5a3 3 0 0 1 0 6M2 20v-3a5 5 0 0 1 3-4M22 20v-3a5 5 0 0 0-3-4"/>',
 employee:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M9 4V2h6v2M14 11h4M14 15h4"/><circle cx="8" cy="11" r="2"/><path d="M5 18v-1a3 3 0 0 1 6 0v1"/>',
 category:'<path d="M3 3h7l11 11-7 7L3 10V3Z"/><circle cx="7" cy="7" r="1"/><path d="m12 7 8 8"/>',
 nc:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0V8ZM12 17v5M18 19h4M20 17v4"/>',
 assessment:'<circle cx="12" cy="12" r="10"/><path d="M8 6h8M8 10h8M10 6c6 0 6 6 0 6H8l7 6"/>',
 date:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18m-13 6 3 3 6-6"/>',
 prm:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 17v-3M12 17v-5M17 17v-2"/>',
 targets:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="m12 12 9-9M16 3h5v5"/>',
 high:'<path d="m12 3 9 7-9 11L3 10l9-7ZM3 10h18M8 4l4 17 4-17"/>',
 feeder:'<path d="m12 2-7 20M12 2l7 20M7 8h10M5 13h14M3 8h4M17 8h4M2 13h3M19 13h3M8 17h8M9 4h6M7 22l9-9M17 22 8 13"/>',
 modus:'<path d="m12 2 9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6l9-4Z"/><path d="m13 6-5 7h4l-1 5 6-8h-5l1-4Z"/>',
 section:'<path d="M12 3v17M7 21h10M4 6h16M5 6l-3 7h6L5 6ZM19 6l-3 7h6l-3-7ZM2 13a3 3 0 0 0 6 0M16 13a3 3 0 0 0 6 0"/>',
 area:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
 quality:'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6m-7 4 2 2 4-4"/>',
 custom:'<path d="M5 3h10l4 4v14H5V3ZM14 3v5h5M8 11h8l-3 4v3l-2 1v-4l-3-4Z"/>',
 circle:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5ZM9 3v16M15 5v16"/><circle cx="15" cy="10" r="2"/>',
 comparison:'<path d="M4 20V10h5v10M15 20V4h5v16M2 22h20M4 5h7l-3-3M11 5 8 8"/>'
};
export function navigationIcon(name){const shape=icons[name]||icons.overview;return `<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">${shape}</svg></span>`;}
export function decorateNavigationLinks(root=document){root.querySelectorAll('.rail a[data-nav-icon]').forEach(link=>{const label=document.createElement('span');label.className='nav-link-text';label.textContent=link.textContent;link.innerHTML=navigationIcon(link.dataset.navIcon);link.append(label);});}
