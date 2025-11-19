import { Coordinates, CalculationMethod, PrayerTimes, Madhab, CalculationParameters } from 'adhan';
import { LocationData } from './LocationService';

// Mapping for manual selection
export const METHOD_KEYS = {
    UMM_AL_QURA: 'UmmAlQura',
    ISNA: 'NorthAmerica',
    KARACHI: 'Karachi',
    MUSLIM_WORLD_LEAGUE: 'MuslimWorldLeague',
    TEHRAN: 'Tehran',
    EGYPTIAN: 'Egyptian',
    KUWAIT: 'Kuwait',
    QATAR: 'Qatar',
    SINGAPORE: 'Singapore',
    TURKEY: 'Turkey',
    OTHER: 'Other', // Default to MWL
};

export const PrayerTimeService = {
    getCalculationMethodForCountry(countryCode: string | null): CalculationParameters {
        switch (countryCode) {
            case 'SA': return CalculationMethod.UmmAlQura();
            case 'US':
            case 'CA': return CalculationMethod.NorthAmerica();
            case 'PK':
            case 'IN':
            case 'BD': return CalculationMethod.Karachi();
            case 'IR': return CalculationMethod.Tehran();
            case 'EG': return CalculationMethod.Egyptian();
            case 'KW': return CalculationMethod.Kuwait();
            case 'QA': return CalculationMethod.Qatar();
            case 'SG': return CalculationMethod.Singapore();
            case 'TR': return CalculationMethod.Turkey();
            default: return CalculationMethod.MuslimWorldLeague();
        }
    },

    getMethodByKey(key: string): CalculationParameters {
        switch (key) {
            case METHOD_KEYS.UMM_AL_QURA: return CalculationMethod.UmmAlQura();
            case METHOD_KEYS.ISNA: return CalculationMethod.NorthAmerica();
            case METHOD_KEYS.KARACHI: return CalculationMethod.Karachi();
            case METHOD_KEYS.MUSLIM_WORLD_LEAGUE: return CalculationMethod.MuslimWorldLeague();
            case METHOD_KEYS.TEHRAN: return CalculationMethod.Tehran();
            case METHOD_KEYS.EGYPTIAN: return CalculationMethod.Egyptian();
            case METHOD_KEYS.KUWAIT: return CalculationMethod.Kuwait();
            case METHOD_KEYS.QATAR: return CalculationMethod.Qatar();
            case METHOD_KEYS.SINGAPORE: return CalculationMethod.Singapore();
            case METHOD_KEYS.TURKEY: return CalculationMethod.Turkey();
            default: return CalculationMethod.MuslimWorldLeague();
        }
    },

    calculateTimes(location: LocationData, date: Date, methodKey: string | null, madhab: 'hanafi' | 'shafi') {
        const coordinates = new Coordinates(location.latitude, location.longitude);

        let params: CalculationParameters;

        if (methodKey) {
            params = this.getMethodByKey(methodKey);
        } else {
            params = this.getCalculationMethodForCountry(location.countryCode);
        }

        if (madhab === 'hanafi') {
            params.madhab = Madhab.Hanafi;
        } else {
            params.madhab = Madhab.Shafi;
        }

        return new PrayerTimes(coordinates, date, params);
    }
};
