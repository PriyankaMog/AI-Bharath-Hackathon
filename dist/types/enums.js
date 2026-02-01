"use strict";
/**
 * Core enumerations for the GramAI Civic Assistant system
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportFormat = exports.ConflictType = exports.Season = exports.EducationType = exports.HealthInfoType = exports.FarmingType = exports.EntityType = exports.SeverityLevel = exports.OccupationType = exports.InformationCategory = exports.Language = void 0;
var Language;
(function (Language) {
    Language["KANNADA"] = "kn";
    Language["TULU"] = "tu";
    Language["ENGLISH"] = "en";
})(Language || (exports.Language = Language = {}));
var InformationCategory;
(function (InformationCategory) {
    InformationCategory["GOVERNMENT_SCHEMES"] = "schemes";
    InformationCategory["HEALTHCARE"] = "healthcare";
    InformationCategory["EDUCATION"] = "education";
    InformationCategory["AGRICULTURE"] = "agriculture";
})(InformationCategory || (exports.InformationCategory = InformationCategory = {}));
var OccupationType;
(function (OccupationType) {
    OccupationType["FARMER"] = "farmer";
    OccupationType["LABORER"] = "laborer";
    OccupationType["SHOPKEEPER"] = "shopkeeper";
    OccupationType["STUDENT"] = "student";
    OccupationType["HOMEMAKER"] = "homemaker";
    OccupationType["OTHER"] = "other";
})(OccupationType || (exports.OccupationType = OccupationType = {}));
var SeverityLevel;
(function (SeverityLevel) {
    SeverityLevel["LOW"] = "low";
    SeverityLevel["MEDIUM"] = "medium";
    SeverityLevel["HIGH"] = "high";
    SeverityLevel["EMERGENCY"] = "emergency";
})(SeverityLevel || (exports.SeverityLevel = SeverityLevel = {}));
var EntityType;
(function (EntityType) {
    EntityType["LOCATION"] = "location";
    EntityType["PERSON"] = "person";
    EntityType["ORGANIZATION"] = "organization";
    EntityType["DATE"] = "date";
    EntityType["AMOUNT"] = "amount";
    EntityType["SCHEME_NAME"] = "scheme_name";
    EntityType["CROP_TYPE"] = "crop_type";
    EntityType["DISEASE"] = "disease";
    EntityType["FACILITY"] = "facility";
    EntityType["HEALTH_CONDITION"] = "health_condition";
    EntityType["EDUCATION_LEVEL"] = "education_level";
})(EntityType || (exports.EntityType = EntityType = {}));
var FarmingType;
(function (FarmingType) {
    FarmingType["SUBSISTENCE"] = "subsistence";
    FarmingType["COMMERCIAL"] = "commercial";
    FarmingType["ORGANIC"] = "organic";
    FarmingType["MIXED"] = "mixed";
})(FarmingType || (exports.FarmingType = FarmingType = {}));
var HealthInfoType;
(function (HealthInfoType) {
    HealthInfoType["GENERAL"] = "general";
    HealthInfoType["PREVENTIVE"] = "preventive";
    HealthInfoType["EMERGENCY"] = "emergency";
    HealthInfoType["FACILITY"] = "facility";
    HealthInfoType["SCHEME"] = "scheme";
})(HealthInfoType || (exports.HealthInfoType = HealthInfoType = {}));
var EducationType;
(function (EducationType) {
    EducationType["PRIMARY"] = "primary";
    EducationType["SECONDARY"] = "secondary";
    EducationType["HIGHER"] = "higher";
    EducationType["VOCATIONAL"] = "vocational";
    EducationType["SKILL_DEVELOPMENT"] = "skill_development";
})(EducationType || (exports.EducationType = EducationType = {}));
var Season;
(function (Season) {
    Season["KHARIF"] = "kharif";
    Season["RABI"] = "rabi";
    Season["ZAID"] = "zaid";
    Season["YEAR_ROUND"] = "year_round";
})(Season || (exports.Season = Season = {}));
var ConflictType;
(function (ConflictType) {
    ConflictType["VERSION_MISMATCH"] = "version_mismatch";
    ConflictType["DATA_CORRUPTION"] = "data_corruption";
    ConflictType["SCHEMA_CHANGE"] = "schema_change";
})(ConflictType || (exports.ConflictType = ConflictType = {}));
var ExportFormat;
(function (ExportFormat) {
    ExportFormat["PDF"] = "pdf";
    ExportFormat["CSV"] = "csv";
    ExportFormat["JSON"] = "json";
})(ExportFormat || (exports.ExportFormat = ExportFormat = {}));
//# sourceMappingURL=enums.js.map