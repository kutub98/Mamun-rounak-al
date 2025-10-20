# Language System Documentation

## Overview

The Health Sathi (স্বাস্থ্য সাথী) application now supports bilingual functionality with Bengali (বাংলা) and English languages. The system is designed to be dynamic and easily extensible.

## Features

- ✅ Bengali and English language support
- ✅ Dynamic language switching
- ✅ Persistent language preference (stored in localStorage)
- ✅ Language selector dropdown using shadcn/ui components
- ✅ Context-based state management
- ✅ No hardcoded text - all text is dynamically loaded

## File Structure

### Core Language Files

- `lib/languages.js` - Contains language configurations and translations
- `contexts/LanguageContext.js` - React context for language state management
- `components/LanguageSelector.js` - Language selector dropdown component

### Updated Components

- `app/layout.js` - Root layout with LanguageProvider
- `app/(auth)/login/page.js` - Login page with language support
- `components/DashboardLayout.js` - Dashboard layout with language support
- `app/(dashboard)/dashboard/[role]/page.js` - Dashboard pages with language support
- `app/(main)/page.js` - Main landing page with language support

## Usage

### Using the Language Hook

```javascript
import { useLanguage } from "@/contexts/LanguageContext";

function MyComponent() {
  const { t, currentLanguage, changeLanguage } = useLanguage();

  return (
    <div>
      <h1>{t("appName")}</h1>
      <button onClick={() => changeLanguage("bn")}>বাংলা</button>
    </div>
  );
}
```

### Adding New Translations

To add new translations, update the `translations` object in `lib/languages.js`:

```javascript
export const translations = {
  en: {
    // ... existing translations
    newKey: "New English Text",
  },
  bn: {
    // ... existing translations
    newKey: "নতুন বাংলা টেক্সট",
  },
};
```

### Using the Language Selector

The `LanguageSelector` component can be imported and used anywhere:

```javascript
import LanguageSelector from "@/components/LanguageSelector";

function MyComponent() {
  return (
    <div>
      <LanguageSelector />
    </div>
  );
}
```

## Language Codes

- `en` - English
- `bn` - Bengali (বাংলা)

## Default Language

The default language is set to English (`en`) but can be changed in `lib/languages.js`.

## Storage

Language preference is automatically saved to localStorage with the key `health-sathi-language` and persists across browser sessions.

## Project Name

The project name has been updated to "স্বাস্থ্য সাথী" (Health Sathi) throughout the application, with dynamic display based on the selected language.

## Future Enhancements

- Add more languages easily by extending the `languages` and `translations` objects
- Implement RTL (Right-to-Left) support for Arabic/Urdu if needed
- Add language-specific date/time formatting
- Implement pluralization rules for different languages
