import {Component, OnDestroy, OnInit} from '@angular/core';
import {Clipboard} from '@angular/cdk/clipboard';

interface Settings {
    includeLowercaseLetters: boolean;
    includeUppercaseLetters: boolean;
    includeNumbers: boolean;
    includeSymbols: boolean;
}

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, OnDestroy {
    public password: string = '';
    public characterLength: number = 16;
    public strengthLevel = 1;
    public readonly strengthLabels = ['Weak', 'Medium', 'Strong', 'Perfect'] as const;
    public readonly characterOptions = [
        {key: 'includeLowercaseLetters', label: 'Lowercase letters', icon: 'aa', tone: 'blue'},
        {key: 'includeUppercaseLetters', label: 'Uppercase letters', icon: 'AA', tone: 'violet'},
        {key: 'includeNumbers', label: 'Numbers', icon: '123', tone: 'teal'},
        {key: 'includeSymbols', label: 'Symbols', icon: '#', tone: 'orange'},
    ] as const;

    public settings: Settings = {
        includeLowercaseLetters: true,
        includeUppercaseLetters: true,
        includeNumbers: true,
        includeSymbols: true,
    };

    public isGenerateButtonDisabled: boolean = false;
    public showCopiedNotice: boolean = false;
    public copyFailed = false;
    private copyNoticeTimeout?: ReturnType<typeof setTimeout>;

    public constructor(private clipboard: Clipboard) {}

    public ngOnInit(): void {
        this.password = this.generatePassword();
    }

    public ngOnDestroy(): void {
        clearTimeout(this.copyNoticeTimeout);
    }

    public settingsChangeHandler(): void {
        this.isGenerateButtonDisabled = this.generateEnabledSettingsIndices().length === 0;
    }

    public copyButtonClickHandler(): void {
        if (this.showCopiedNotice) return;

        this.showCopiedNotice = this.clipboard.copy(this.password);
        this.copyFailed = !this.showCopiedNotice;

        if (this.showCopiedNotice) {
            this.copyNoticeTimeout = setTimeout(() => (this.showCopiedNotice = false), 1600);
        }
    }

    public generateButtonClickHandler(): void {
        if (this.isGenerateButtonDisabled) return;

        clearTimeout(this.copyNoticeTimeout);
        this.showCopiedNotice = false;
        this.copyFailed = false;
        this.password = this.generatePassword();
    }

    private generatePassword(): string {
        const enabledSettingsIndices = this.generateEnabledSettingsIndices();
        const usedSettingsIndices = new Set<number>();
        let password = '';
        for (let i = 0; i < this.characterLength; i++) {
            const settingsIndex = this.generateRandomItem(enabledSettingsIndices);
            password += this.generateRandomCharacter(settingsIndex);
            usedSettingsIndices.add(settingsIndex);
        }

        this.strengthLevel = this.ratePassword(password.length, usedSettingsIndices.size);
        return password;
    }

    private ratePassword(length: number, characterTypes: number): number {
        if (length >= 16 && characterTypes >= 3) return 4;
        if (length >= 16 || (length >= 12 && characterTypes >= 2)) return 3;
        if (length >= 8) return 2;
        return 1;
    }

    private generateEnabledSettingsIndices(): number[] {
        return this.characterOptions
            .map((option, index) => ({key: option.key, index}))
            .filter(({key}) => this.settings[key])
            .map(({index}) => index);
    }

    private generateRandomItem<T>(items: T[]): T {
        const index = this.generateRandomInteger({max: items.length});
        return items[index];
    }

    private generateRandomInteger(options: {min?: number; max?: number}): number {
        const {min = 0, max = 4} = options;
        return Math.floor(Math.random() * (max - min) + min);
    }

    private generateRandomCharacter(settingsIndex: number): string {
        switch (settingsIndex) {
            case 0:
                return this.generateRandomLowercaseLetter();
            case 1:
                return this.generateRandomUppercaseLetter();
            case 2:
                return this.generateRandomNumber();
            case 3:
                return this.generateRandomSymbol();
            default:
                return '';
        }
    }

    private generateRandomLowercaseLetter(): string {
        return String.fromCharCode(this.generateRandomInteger({min: 97, max: 122 + 1}));
    }

    private generateRandomUppercaseLetter(): string {
        return String.fromCharCode(this.generateRandomInteger({min: 65, max: 90 + 1}));
    }

    private generateRandomNumber(): string {
        return String.fromCharCode(this.generateRandomInteger({min: 48, max: 57 + 1}));
    }

    private generateRandomSymbol(): string {
        return this.generateRandomItem([...'!@#$%^&*']);
    }
}
