/**
 * Basic setup test to verify TypeScript compilation and Jest configuration
 */

import { Language, InformationCategory, OccupationType } from '../types/enums';
import { UserProfile, Location } from '../types/core';

describe('Project Setup', () => {
  test('should import and use enums correctly', () => {
    expect(Language.KANNADA).toBe('kn');
    expect(Language.TULU).toBe('tu');
    expect(Language.ENGLISH).toBe('en');
    
    expect(InformationCategory.GOVERNMENT_SCHEMES).toBe('schemes');
    expect(OccupationType.FARMER).toBe('farmer');
  });

  test('should create core data structures', () => {
    const location: Location = {
      state: 'Karnataka',
      district: 'Dakshina Kannada',
      taluk: 'Mangalore',
      village: 'Ullal'
    };

    const userProfile: UserProfile = {
      id: 'test-user-1',
      location,
      occupation: {
        primary: OccupationType.FARMER,
        farmingType: undefined,
        landSize: 5
      },
      language: Language.KANNADA,
      interests: ['agriculture', 'government-schemes'],
      interactionHistory: []
    };

    expect(userProfile.id).toBe('test-user-1');
    expect(userProfile.location.state).toBe('Karnataka');
    expect(userProfile.occupation.primary).toBe(OccupationType.FARMER);
    expect(userProfile.language).toBe(Language.KANNADA);
  });

  test('should handle optional properties correctly', () => {
    const basicLocation: Location = {
      state: 'Karnataka',
      district: 'Udupi',
      taluk: 'Udupi',
      village: 'Manipal'
    };

    expect(basicLocation.coordinates).toBeUndefined();
    
    const locationWithCoords: Location = {
      ...basicLocation,
      coordinates: {
        latitude: 13.3467,
        longitude: 74.7926
      }
    };

    expect(locationWithCoords.coordinates).toBeDefined();
    expect(locationWithCoords.coordinates?.latitude).toBe(13.3467);
  });
});