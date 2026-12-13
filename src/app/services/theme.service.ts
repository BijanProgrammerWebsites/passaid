import {Injectable} from '@angular/core';

import {ReplaySubject} from 'rxjs';

import {Theme} from '../models/theme';

@Injectable({
    providedIn: 'root',
})
export class ThemeService {
    public static readonly DARK_THEME_LOCALSTORAGE_KEY = 'isDarkTheme';
    public static readonly DARK_THEME_CLASSNAME = 'theme--dark';

    public theme$ = new ReplaySubject<Theme>();

    public constructor() {
        const isDarkTheme = localStorage.getItem(ThemeService.DARK_THEME_LOCALSTORAGE_KEY);
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
        this.theme = (isDarkTheme === null ? systemTheme.matches : isDarkTheme === 'true') ? Theme.DARK : Theme.LIGHT;

        systemTheme.addEventListener('change', ({matches}) => {
            if (localStorage.getItem(ThemeService.DARK_THEME_LOCALSTORAGE_KEY) === null) {
                this.theme = matches ? Theme.DARK : Theme.LIGHT;
            }
        });
    }

    private _theme: Theme = Theme.DARK;

    public get theme(): Theme {
        return this._theme;
    }

    public set theme(value: Theme) {
        document.documentElement.classList.toggle(ThemeService.DARK_THEME_CLASSNAME, value === Theme.DARK);
        this._theme = value;
        this.theme$.next(this._theme);
    }

    public toggleTheme(): void {
        this.theme = this.theme === Theme.LIGHT ? Theme.DARK : Theme.LIGHT;
        localStorage.setItem(ThemeService.DARK_THEME_LOCALSTORAGE_KEY, String(this.theme === Theme.DARK));
    }
}
