import { browser } from '$app/environment';

export const theme = $state({
	isDark: false
});

function applyToDom(isDark: boolean) {
	if (!browser) return;
	document.documentElement.classList.toggle('dark', isDark);
	document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
}

export function initTheme() {
	if (!browser) return;
	theme.isDark = document.documentElement.classList.contains('dark');
	applyToDom(theme.isDark);
}

export function toggleTheme() {
	theme.isDark = !theme.isDark;
	applyToDom(theme.isDark);
	try {
		localStorage.setItem('theme', theme.isDark ? 'dark' : 'light');
	} catch {}
}
