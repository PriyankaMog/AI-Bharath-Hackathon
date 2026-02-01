/**
 * Example property-based test using fast-check
 * This demonstrates the testing framework setup for future property tests
 */

import * as fc from 'fast-check';
import { Language, OccupationType, InformationCategory } from '../types/enums';
import { Location, UserProfile } from '../types/core';

describe('Property-Based Testing Setup', () => {
  // Generators for property-based testing
  const languageArbitrary = fc.constantFrom(Language.KANNADA, Language.TULU, Language.ENGLISH);
  const occupationArbitrary = fc.constantFrom(
    OccupationType.FARMER, 
    OccupationType.LABORER, 
    OccupationType.SHOPKEEPER,
    OccupationType.STUDENT,
    OccupationType.HOMEMAKER,
    OccupationType.OTHER
  );

  const locationArbitrary = fc.record({
    state: fc.string({ minLength: 1, maxLength: 50 }),
    district: fc.string({ minLength: 1, maxLength: 50 }),
    taluk: fc.string({ minLength: 1, maxLength: 50 }),
    village: fc.string({ minLength: 1, maxLength: 50 })
  });

  test('Property: User profiles should always have valid required fields', () => {
    fc.assert(fc.property(
      fc.string({ minLength: 1 }),
      locationArbitrary,
      occupationArbitrary,
      languageArbitrary,
      fc.array(fc.string()),
      (id, location, occupation, language, interests) => {
        const userProfile: UserProfile = {
          id,
          location,
          occupation: { primary: occupation },
          language,
          interests,
          interactionHistory: []
        };

        // Property: All user profiles must have non-empty IDs
        expect(userProfile.id).toBeTruthy();
        expect(userProfile.id.length).toBeGreaterThan(0);
        
        // Property: All user profiles must have valid locations
        expect(userProfile.location.state).toBeTruthy();
        expect(userProfile.location.district).toBeTruthy();
        expect(userProfile.location.taluk).toBeTruthy();
        expect(userProfile.location.village).toBeTruthy();
        
        // Property: All user profiles must have valid languages
        expect(Object.values(Language)).toContain(userProfile.language);
        
        // Property: All user profiles must have valid primary occupations
        expect(Object.values(OccupationType)).toContain(userProfile.occupation.primary);
      }
    ), { numRuns: 100 });
  });

  test('Property: Location coordinates should be valid when present', () => {
    fc.assert(fc.property(
      locationArbitrary,
      fc.option(fc.record({
        latitude: fc.float({ min: -90, max: 90, noNaN: true }),
        longitude: fc.float({ min: -180, max: 180, noNaN: true })
      })),
      (location, coordinates) => {
        const locationWithCoords: Location = {
          ...location,
          coordinates: coordinates || undefined
        };

        if (locationWithCoords.coordinates) {
          // Property: Latitude must be between -90 and 90
          expect(locationWithCoords.coordinates.latitude).toBeGreaterThanOrEqual(-90);
          expect(locationWithCoords.coordinates.latitude).toBeLessThanOrEqual(90);
          expect(locationWithCoords.coordinates.latitude).not.toBeNaN();
          
          // Property: Longitude must be between -180 and 180
          expect(locationWithCoords.coordinates.longitude).toBeGreaterThanOrEqual(-180);
          expect(locationWithCoords.coordinates.longitude).toBeLessThanOrEqual(180);
          expect(locationWithCoords.coordinates.longitude).not.toBeNaN();
        }
      }
    ), { numRuns: 100 });
  });

  test('Example unit test for specific case', () => {
    // This demonstrates how unit tests complement property tests
    const karnataka: Location = {
      state: 'Karnataka',
      district: 'Dakshina Kannada',
      taluk: 'Mangalore',
      village: 'Ullal',
      coordinates: {
        latitude: 12.8056,
        longitude: 74.8556
      }
    };

    expect(karnataka.state).toBe('Karnataka');
    expect(karnataka.coordinates?.latitude).toBeCloseTo(12.8056, 4);
    expect(karnataka.coordinates?.longitude).toBeCloseTo(74.8556, 4);
  });
});