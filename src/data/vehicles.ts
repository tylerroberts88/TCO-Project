export interface Vehicle {
  id: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  bodyStyle: string;
  engine: string;
  transmission: string;
  drivetrain: string;
  fuelType: "gasoline" | "diesel" | "hybrid" | "phev" | "electric";
  mpgCity: number;
  mpgHighway: number;
  mpgCombined: number;
  msrp: number;
  safetyRating: number;
  image?: string;
}

export interface MaintenanceSchedule {
  vehicleId: string;
  serviceType: string;
  intervalMiles: number;
  intervalMonths: number;
  estimatedCostLow: number;
  estimatedCostMid: number;
  estimatedCostHigh: number;
  isCritical: boolean;
}

export interface DepreciationCurve {
  vehicleId: string;
  yearOffset: number;
  valueRetentionPct: number;
  mileageAssumption: number;
}

export interface RegionalCostFactors {
  zipCode: string;
  state: string;
  fuelPriceRegular: number;
  fuelPricePremium: number;
  fuelPriceDiesel: number;
  electricityRateKwh: number;
  salesTaxRate: number;
  registrationFeeAnnual: number;
  insuranceCostIndex: number;
  laborRatePerHour: number;
}

// ============================================================
// VEHICLE DATABASE
// ============================================================
export const vehicles: Vehicle[] = [
  // ===== Toyota =====
  { id: "2025-toyota-camry-le", year: 2025, make: "Toyota", model: "Camry", trim: "LE", bodyStyle: "Sedan", engine: "2.5L 4-Cylinder", transmission: "8-Speed Automatic", drivetrain: "FWD", fuelType: "gasoline", mpgCity: 28, mpgHighway: 39, mpgCombined: 32, msrp: 28855, safetyRating: 5 },
  { id: "2025-toyota-camry-xle", year: 2025, make: "Toyota", model: "Camry", trim: "XLE Hybrid", bodyStyle: "Sedan", engine: "2.5L 4-Cylinder Hybrid", transmission: "CVT", drivetrain: "FWD", fuelType: "hybrid", mpgCity: 51, mpgHighway: 53, mpgCombined: 52, msrp: 33745, safetyRating: 5 },
  { id: "2020-toyota-camry-le", year: 2020, make: "Toyota", model: "Camry", trim: "LE", bodyStyle: "Sedan", engine: "2.5L 4-Cylinder (203 hp)", transmission: "8-Speed Automatic", drivetrain: "FWD", fuelType: "gasoline", mpgCity: 28, mpgHighway: 39, mpgCombined: 32, msrp: 25045, safetyRating: 5 },
  { id: "2015-toyota-camry-le", year: 2015, make: "Toyota", model: "Camry", trim: "LE", bodyStyle: "Sedan", engine: "2.5L 4-Cylinder (178 hp)", transmission: "6-Speed Automatic", drivetrain: "FWD", fuelType: "gasoline", mpgCity: 25, mpgHighway: 35, mpgCombined: 28, msrp: 23795, safetyRating: 5 },
  { id: "2025-toyota-rav4-xle", year: 2025, make: "Toyota", model: "RAV4", trim: "XLE", bodyStyle: "SUV", engine: "2.5L 4-Cylinder", transmission: "8-Speed Automatic", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 27, mpgHighway: 35, mpgCombined: 30, msrp: 33245, safetyRating: 5 },
  { id: "2025-toyota-rav4-hybrid", year: 2025, make: "Toyota", model: "RAV4 Hybrid", trim: "XLE", bodyStyle: "SUV", engine: "2.5L 4-Cylinder Hybrid", transmission: "eCVT", drivetrain: "AWD", fuelType: "hybrid", mpgCity: 41, mpgHighway: 38, mpgCombined: 40, msrp: 35480, safetyRating: 5 },

  // ===== Honda =====
  { id: "2025-honda-civic-sport", year: 2025, make: "Honda", model: "Civic", trim: "Sport", bodyStyle: "Sedan", engine: "2.0L 4-Cylinder", transmission: "CVT", drivetrain: "FWD", fuelType: "gasoline", mpgCity: 31, mpgHighway: 40, mpgCombined: 35, msrp: 27300, safetyRating: 5 },
  { id: "2025-honda-accord-sport", year: 2025, make: "Honda", model: "Accord", trim: "Sport", bodyStyle: "Sedan", engine: "1.5L Turbo 4-Cylinder", transmission: "CVT", drivetrain: "FWD", fuelType: "gasoline", mpgCity: 29, mpgHighway: 37, mpgCombined: 32, msrp: 31590, safetyRating: 5 },
  { id: "2025-honda-crv-exl", year: 2025, make: "Honda", model: "CR-V", trim: "EX-L", bodyStyle: "SUV", engine: "1.5L Turbo 4-Cylinder", transmission: "CVT", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 28, mpgHighway: 34, mpgCombined: 30, msrp: 37700, safetyRating: 5 },
  { id: "2020-honda-civic-sport", year: 2020, make: "Honda", model: "Civic", trim: "Sport", bodyStyle: "Sedan", engine: "2.0L 4-Cylinder (158 hp)", transmission: "CVT", drivetrain: "FWD", fuelType: "gasoline", mpgCity: 30, mpgHighway: 37, mpgCombined: 33, msrp: 22680, safetyRating: 5 },
  { id: "2015-honda-civic-lx", year: 2015, make: "Honda", model: "Civic", trim: "LX", bodyStyle: "Sedan", engine: "1.8L 4-Cylinder (143 hp)", transmission: "CVT", drivetrain: "FWD", fuelType: "gasoline", mpgCity: 31, mpgHighway: 41, mpgCombined: 35, msrp: 18690, safetyRating: 4 },

  // ===== Ford =====
  { id: "2025-ford-f150-xlt", year: 2025, make: "Ford", model: "F-150", trim: "XLT", bodyStyle: "Truck", engine: "2.7L EcoBoost V6", transmission: "10-Speed Automatic", drivetrain: "4WD", fuelType: "gasoline", mpgCity: 20, mpgHighway: 26, mpgCombined: 22, msrp: 44970, safetyRating: 5 },
  { id: "2018-ford-f150-xlt", year: 2018, make: "Ford", model: "F-150", trim: "XLT", bodyStyle: "Truck", engine: "2.7L EcoBoost V6 (325 hp)", transmission: "10-Speed Automatic", drivetrain: "4WD", fuelType: "gasoline", mpgCity: 20, mpgHighway: 26, mpgCombined: 22, msrp: 40925, safetyRating: 5 },
  { id: "2025-ford-mustang-gt", year: 2025, make: "Ford", model: "Mustang", trim: "GT", bodyStyle: "Coupe", engine: "5.0L V8", transmission: "10-Speed Automatic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 15, mpgHighway: 24, mpgCombined: 18, msrp: 44090, safetyRating: 4 },

  // ===== Chevrolet =====
  { id: "2025-chevrolet-silverado-lt", year: 2025, make: "Chevrolet", model: "Silverado 1500", trim: "LT", bodyStyle: "Truck", engine: "2.7L Turbo 4-Cylinder", transmission: "8-Speed Automatic", drivetrain: "4WD", fuelType: "gasoline", mpgCity: 19, mpgHighway: 24, mpgCombined: 21, msrp: 46695, safetyRating: 4 },
  { id: "2025-chevrolet-equinox-ev-lt", year: 2025, make: "Chevrolet", model: "Equinox EV", trim: "LT", bodyStyle: "SUV", engine: "Single Motor Electric", transmission: "1-Speed Direct", drivetrain: "FWD", fuelType: "electric", mpgCity: 126, mpgHighway: 106, mpgCombined: 116, msrp: 34995, safetyRating: 5 },

  // ===== BMW =====
  { id: "2025-bmw-3series-330i", year: 2025, make: "BMW", model: "3 Series", trim: "330i", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder", transmission: "8-Speed Automatic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 26, mpgHighway: 36, mpgCombined: 30, msrp: 44450, safetyRating: 5 },
  { id: "2025-bmw-m3-competition", year: 2025, make: "BMW", model: "M3", trim: "Competition", bodyStyle: "Sedan", engine: "3.0L Twin-Turbo I6 (503 hp)", transmission: "8-Speed Automatic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 16, mpgHighway: 23, mpgCombined: 19, msrp: 78800, safetyRating: 5 },
  { id: "2025-bmw-x5-xdrive40i", year: 2025, make: "BMW", model: "X5", trim: "xDrive40i", bodyStyle: "SUV", engine: "3.0L Turbo I6 Mild Hybrid (375 hp)", transmission: "8-Speed Automatic", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 22, mpgHighway: 29, mpgCombined: 25, msrp: 67200, safetyRating: 5 },
  { id: "2024-bmw-i4-edrive40", year: 2024, make: "BMW", model: "i4", trim: "eDrive40", bodyStyle: "Sedan", engine: "Single Motor Electric (335 hp)", transmission: "1-Speed Direct", drivetrain: "RWD", fuelType: "electric", mpgCity: 109, mpgHighway: 97, mpgCombined: 103, msrp: 52200, safetyRating: 5 },
  { id: "2020-bmw-3series-330i", year: 2020, make: "BMW", model: "3 Series", trim: "330i", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder (255 hp)", transmission: "8-Speed Automatic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 26, mpgHighway: 36, mpgCombined: 30, msrp: 41250, safetyRating: 5 },
  { id: "2015-bmw-3series-328i", year: 2015, make: "BMW", model: "3 Series", trim: "328i", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder (240 hp)", transmission: "8-Speed Automatic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 23, mpgHighway: 35, mpgCombined: 28, msrp: 37900, safetyRating: 5 },
  { id: "2010-bmw-3series-328i", year: 2010, make: "BMW", model: "3 Series", trim: "328i", bodyStyle: "Sedan", engine: "3.0L Inline-6 (230 hp)", transmission: "6-Speed Automatic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 18, mpgHighway: 28, mpgCombined: 22, msrp: 35300, safetyRating: 5 },
  { id: "2005-bmw-3series-325i", year: 2005, make: "BMW", model: "3 Series", trim: "325i", bodyStyle: "Sedan", engine: "2.5L Inline-6 (184 hp)", transmission: "5-Speed Automatic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 20, mpgHighway: 29, mpgCombined: 23, msrp: 30300, safetyRating: 4 },

  // ===== Audi =====
  { id: "2025-audi-a5-premium-plus", year: 2025, make: "Audi", model: "A5", trim: "Premium Plus S-Line", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder (261 hp)", transmission: "7-Speed DCT", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 24, mpgHighway: 33, mpgCombined: 28, msrp: 48200, safetyRating: 5 },
  { id: "2025-audi-q5-premium-plus", year: 2025, make: "Audi", model: "Q5", trim: "Premium Plus", bodyStyle: "SUV", engine: "2.0L Turbo 4-Cylinder Mild Hybrid (268 hp)", transmission: "7-Speed DCT", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 24, mpgHighway: 30, mpgCombined: 26, msrp: 51700, safetyRating: 5 },
  { id: "2025-audi-etron-gt", year: 2025, make: "Audi", model: "e-tron GT", trim: "quattro", bodyStyle: "Sedan", engine: "Dual Motor Electric (522 hp)", transmission: "2-Speed Automatic", drivetrain: "AWD", fuelType: "electric", mpgCity: 91, mpgHighway: 95, mpgCombined: 93, msrp: 106900, safetyRating: 5 },
  { id: "2020-audi-a4-premium", year: 2020, make: "Audi", model: "A4", trim: "Premium", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder (248 hp)", transmission: "7-Speed DCT", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 24, mpgHighway: 31, mpgCombined: 27, msrp: 39900, safetyRating: 5 },
  { id: "2015-audi-a4-premium", year: 2015, make: "Audi", model: "A4", trim: "Premium", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder (220 hp)", transmission: "8-Speed CVT", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 24, mpgHighway: 32, mpgCombined: 27, msrp: 36400, safetyRating: 5 },
  { id: "2008-audi-a4-20t", year: 2008, make: "Audi", model: "A4", trim: "2.0T", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder (200 hp)", transmission: "CVT", drivetrain: "FWD", fuelType: "gasoline", mpgCity: 21, mpgHighway: 31, mpgCombined: 25, msrp: 31450, safetyRating: 4 },

  // ===== Porsche =====
  { id: "2025-porsche-911-carrera", year: 2025, make: "Porsche", model: "911", trim: "Carrera", bodyStyle: "Coupe", engine: "3.0L Twin-Turbo Flat-6 (388 hp)", transmission: "8-Speed PDK", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 18, mpgHighway: 24, mpgCombined: 20, msrp: 120050, safetyRating: 5 },
  { id: "2025-porsche-cayenne", year: 2025, make: "Porsche", model: "Cayenne", trim: "Base", bodyStyle: "SUV", engine: "3.0L Turbo V6 (348 hp)", transmission: "8-Speed Tiptronic", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 18, mpgHighway: 23, mpgCombined: 20, msrp: 82850, safetyRating: 5 },
  { id: "2025-porsche-macan-electric", year: 2025, make: "Porsche", model: "Macan", trim: "Electric", bodyStyle: "SUV", engine: "Dual Motor Electric (335 hp)", transmission: "1-Speed Direct", drivetrain: "AWD", fuelType: "electric", mpgCity: 90, mpgHighway: 82, mpgCombined: 86, msrp: 75300, safetyRating: 5 },
  { id: "2025-porsche-taycan", year: 2025, make: "Porsche", model: "Taycan", trim: "Base", bodyStyle: "Sedan", engine: "Single Motor Electric (402 hp)", transmission: "2-Speed Automatic", drivetrain: "RWD", fuelType: "electric", mpgCity: 97, mpgHighway: 90, mpgCombined: 93, msrp: 92850, safetyRating: 5 },
  { id: "2020-porsche-911-carrera", year: 2020, make: "Porsche", model: "911", trim: "Carrera", bodyStyle: "Coupe", engine: "3.0L Twin-Turbo Flat-6 (379 hp)", transmission: "8-Speed PDK", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 18, mpgHighway: 24, mpgCombined: 20, msrp: 99200, safetyRating: 5 },
  { id: "2015-porsche-911-carrera", year: 2015, make: "Porsche", model: "911", trim: "Carrera", bodyStyle: "Coupe", engine: "3.4L Flat-6 (350 hp)", transmission: "7-Speed PDK", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 20, mpgHighway: 28, mpgCombined: 23, msrp: 89400, safetyRating: 5 },
  { id: "2005-porsche-911-carrera", year: 2005, make: "Porsche", model: "911", trim: "Carrera", bodyStyle: "Coupe", engine: "3.6L Flat-6 (325 hp)", transmission: "5-Speed Tiptronic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 18, mpgHighway: 25, mpgCombined: 21, msrp: 69300, safetyRating: 4 },

  // ===== Mercedes-Benz =====
  { id: "2025-mercedes-c300", year: 2025, make: "Mercedes-Benz", model: "C-Class", trim: "C 300", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder", transmission: "9-Speed Automatic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 23, mpgHighway: 33, mpgCombined: 27, msrp: 46150, safetyRating: 5 },
  { id: "2025-mercedes-e350", year: 2025, make: "Mercedes-Benz", model: "E-Class", trim: "E 350", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder Mild Hybrid (295 hp)", transmission: "9-Speed Automatic", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 23, mpgHighway: 32, mpgCombined: 27, msrp: 58900, safetyRating: 5 },
  { id: "2025-mercedes-gle-350", year: 2025, make: "Mercedes-Benz", model: "GLE", trim: "350", bodyStyle: "SUV", engine: "2.0L Turbo 4-Cylinder Mild Hybrid (255 hp)", transmission: "9-Speed Automatic", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 21, mpgHighway: 27, mpgCombined: 23, msrp: 62750, safetyRating: 5 },
  { id: "2020-mercedes-c300", year: 2020, make: "Mercedes-Benz", model: "C-Class", trim: "C 300", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder (255 hp)", transmission: "9-Speed Automatic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 23, mpgHighway: 34, mpgCombined: 27, msrp: 41600, safetyRating: 5 },
  { id: "2015-mercedes-c300", year: 2015, make: "Mercedes-Benz", model: "C-Class", trim: "C 300", bodyStyle: "Sedan", engine: "2.0L Turbo 4-Cylinder (241 hp)", transmission: "7-Speed Automatic", drivetrain: "RWD", fuelType: "gasoline", mpgCity: 24, mpgHighway: 33, mpgCombined: 28, msrp: 38950, safetyRating: 5 },

  // ===== Tesla =====
  { id: "2025-tesla-model3-lr", year: 2025, make: "Tesla", model: "Model 3", trim: "Long Range", bodyStyle: "Sedan", engine: "Dual Motor Electric", transmission: "1-Speed Direct", drivetrain: "AWD", fuelType: "electric", mpgCity: 136, mpgHighway: 123, mpgCombined: 130, msrp: 42490, safetyRating: 5 },
  { id: "2025-tesla-modely-lr", year: 2025, make: "Tesla", model: "Model Y", trim: "Long Range", bodyStyle: "SUV", engine: "Dual Motor Electric", transmission: "1-Speed Direct", drivetrain: "AWD", fuelType: "electric", mpgCity: 129, mpgHighway: 116, mpgCombined: 123, msrp: 44990, safetyRating: 5 },
  { id: "2020-tesla-model3-sr-plus", year: 2020, make: "Tesla", model: "Model 3", trim: "Standard Range Plus", bodyStyle: "Sedan", engine: "Single Motor Electric (283 hp)", transmission: "1-Speed Direct", drivetrain: "RWD", fuelType: "electric", mpgCity: 148, mpgHighway: 132, mpgCombined: 141, msrp: 37990, safetyRating: 5 },

  // ===== Hyundai / Kia =====
  { id: "2025-hyundai-tucson-sel", year: 2025, make: "Hyundai", model: "Tucson", trim: "SEL", bodyStyle: "SUV", engine: "2.5L 4-Cylinder", transmission: "8-Speed Automatic", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 26, mpgHighway: 33, mpgCombined: 29, msrp: 32550, safetyRating: 5 },
  { id: "2022-hyundai-ioniq5-se", year: 2022, make: "Hyundai", model: "Ioniq 5", trim: "SE Standard Range", bodyStyle: "SUV", engine: "Single Motor Electric (168 hp)", transmission: "1-Speed Direct", drivetrain: "RWD", fuelType: "electric", mpgCity: 132, mpgHighway: 98, mpgCombined: 114, msrp: 43650, safetyRating: 5 },
  { id: "2025-kia-telluride-ex", year: 2025, make: "Kia", model: "Telluride", trim: "EX", bodyStyle: "SUV", engine: "3.8L V6", transmission: "8-Speed Automatic", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 19, mpgHighway: 24, mpgCombined: 21, msrp: 40090, safetyRating: 5 },

  // ===== Subaru / Mazda =====
  { id: "2025-subaru-outback-premium", year: 2025, make: "Subaru", model: "Outback", trim: "Premium", bodyStyle: "SUV", engine: "2.5L 4-Cylinder", transmission: "CVT", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 26, mpgHighway: 32, mpgCombined: 29, msrp: 34395, safetyRating: 5 },
  { id: "2025-mazda-cx5-preferred", year: 2025, make: "Mazda", model: "CX-5", trim: "Preferred", bodyStyle: "SUV", engine: "2.5L 4-Cylinder", transmission: "6-Speed Automatic", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 25, mpgHighway: 31, mpgCombined: 28, msrp: 32850, safetyRating: 5 },

  // ===== Lexus =====
  { id: "2025-lexus-rx350-premium", year: 2025, make: "Lexus", model: "RX", trim: "350 Premium", bodyStyle: "SUV", engine: "2.4L Turbo 4-Cylinder", transmission: "8-Speed Automatic", drivetrain: "AWD", fuelType: "gasoline", mpgCity: 22, mpgHighway: 29, mpgCombined: 25, msrp: 52550, safetyRating: 5 },
];

// ============================================================
// DEPRECIATION CURVES - Research-backed, 15-year data
// Sources: iSeeCars, Edmunds TCO, KBB depreciation studies
// ============================================================
export const depreciationCurves: Record<string, number[]> = {
  // [year1, year2, ..., year15] value retention percentages
  economy:   [0.85, 0.74, 0.66, 0.59, 0.52, 0.46, 0.41, 0.36, 0.32, 0.28, 0.25, 0.22, 0.19, 0.17, 0.15],
  midrange:  [0.82, 0.71, 0.62, 0.55, 0.48, 0.42, 0.37, 0.33, 0.29, 0.26, 0.23, 0.20, 0.18, 0.16, 0.14],
  luxury:    [0.71, 0.56, 0.45, 0.37, 0.31, 0.26, 0.22, 0.18, 0.15, 0.13, 0.11, 0.10, 0.09, 0.08, 0.07],
  luxurysuv: [0.74, 0.60, 0.50, 0.42, 0.36, 0.31, 0.27, 0.23, 0.20, 0.17, 0.15, 0.13, 0.11, 0.10, 0.09],
  sport:     [0.88, 0.79, 0.72, 0.65, 0.59, 0.53, 0.48, 0.44, 0.40, 0.37, 0.34, 0.31, 0.28, 0.26, 0.24],
  truck:     [0.87, 0.77, 0.69, 0.62, 0.56, 0.50, 0.45, 0.41, 0.37, 0.34, 0.31, 0.28, 0.25, 0.23, 0.21],
  ev:        [0.76, 0.62, 0.51, 0.43, 0.37, 0.32, 0.27, 0.23, 0.20, 0.17, 0.15, 0.13, 0.11, 0.10, 0.09],
  hybrid:    [0.83, 0.72, 0.63, 0.56, 0.49, 0.43, 0.38, 0.34, 0.30, 0.27, 0.24, 0.21, 0.19, 0.17, 0.15],
  usedCar:   [0.89, 0.80, 0.72, 0.65, 0.59, 0.53, 0.48, 0.44, 0.40, 0.37, 0.34, 0.31, 0.28, 0.26, 0.24],
};

// ============================================================
// MAINTENANCE COSTS - Brand-specific, year-by-year
// Sources: RepairPal, YourMechanic, Consumer Reports
// [year1, year2, ..., year12] annual costs
// ============================================================
export const maintenanceCosts: Record<string, number[]> = {
  // Toyota/Honda — avg $435/yr, highly reliable
  economy:     [350, 400, 450, 550, 750, 950, 1100, 1300, 1600, 1900, 2200, 2500],
  // Hyundai/Kia/Mazda — avg $470/yr
  midrange:    [400, 450, 550, 700, 900, 1100, 1350, 1600, 1900, 2300, 2600, 3000],
  // BMW/Audi — avg $975/yr, major spikes after warranty (year 4-5)
  luxury:      [600, 700, 900, 1200, 1700, 2300, 2900, 3500, 4200, 5000, 5800, 6500],
  // Mercedes — avg $1,075/yr, highest German luxury
  luxuryplus:  [650, 750, 1000, 1350, 1850, 2500, 3100, 3700, 4500, 5500, 6300, 7000],
  // Porsche — avg $1,192/yr but more reliable than BMW/Merc
  sport:       [500, 600, 800, 1100, 1500, 2000, 2600, 3200, 3900, 4600, 5300, 6000],
  // BMW/Audi SUV — luxury maintenance + SUV components
  luxurysuv:   [650, 750, 950, 1300, 1800, 2400, 3000, 3600, 4300, 5100, 5900, 6600],
  // Ford F-150 / Chevy Silverado — avg $775/yr
  truck:       [500, 550, 650, 850, 1100, 1400, 1700, 2100, 2500, 3000, 3500, 4000],
  // Tesla/EV — dramatically lower years 1-5, spikes after 7-8 (battery risk)
  ev:          [200, 220, 250, 300, 350, 500, 650, 900, 1200, 1500, 1800, 2200],
  // Toyota/Honda Hybrid
  hybrid:      [300, 350, 400, 550, 750, 950, 1150, 1400, 1650, 1950, 2250, 2550],
  // Subaru — avg $617/yr, head gasket issues on older models
  subaru:      [400, 450, 550, 700, 950, 1200, 1500, 1800, 2200, 2700, 3100, 3500],
  // Lexus — Toyota reliability with luxury pricing
  lexus:       [450, 500, 600, 750, 950, 1200, 1450, 1700, 2000, 2400, 2800, 3200],
};

// ============================================================
// INSURANCE COSTS - Category-based annual estimates
// Sources: Insurance industry averages (2024-2025)
// ============================================================
export const insuranceCosts: Record<string, { low: number; mid: number; high: number }> = {
  economy:   { low: 1200, mid: 1650, high: 2200 },
  midrange:  { low: 1350, mid: 1850, high: 2500 },
  luxury:    { low: 1900, mid: 2700, high: 3700 },
  luxurysuv: { low: 2100, mid: 3000, high: 4200 },
  sport:     { low: 2200, mid: 3200, high: 4500 },
  truck:     { low: 1500, mid: 2150, high: 2900 },
  ev:        { low: 1800, mid: 2500, high: 3300 },
  hybrid:    { low: 1300, mid: 1800, high: 2400 },
  luxuryplus:{ low: 2000, mid: 2850, high: 3900 },
  subaru:    { low: 1350, mid: 1850, high: 2500 },
  lexus:     { low: 1700, mid: 2400, high: 3200 },
};

// ============================================================
// REAL-WORLD MPG ADJUSTMENT FACTORS
// EPA figures are optimistic; these correct for real driving
// Sources: Edmunds long-term testing, Consumer Reports, Fuelly.com
// ============================================================
export const realWorldMpgAdjustment: Record<string, number> = {
  economy: 0.93,     // 7% worse than EPA
  midrange: 0.91,    // 9% worse
  luxury: 0.88,      // 12% worse (premium fuel, heavier)
  luxurysuv: 0.86,   // 14% worse
  luxuryplus: 0.87,  // 13% worse
  truck: 0.87,       // 13% worse (towing, payload)
  ev: 0.82,          // 18% worse (weather, HVAC, speed)
  hybrid: 0.90,      // 10% worse
  sport: 0.80,       // 20% worse (driven aggressively)
  subaru: 0.90,      // 10% worse
  lexus: 0.89,       // 11% worse
};

// ============================================================
// VEHICLE CATEGORY CLASSIFICATION
// ============================================================
export function getVehicleCategory(vehicle: Vehicle): string {
  const make = vehicle.make.toLowerCase();

  // EVs first
  if (vehicle.fuelType === "electric") return "ev";
  if (vehicle.fuelType === "hybrid" || vehicle.fuelType === "phev") return "hybrid";

  // Brand-specific categories
  if (make === "porsche") return "sport";
  if (make === "lexus") return "lexus";
  if (make === "subaru") return "subaru";

  // Trucks
  if (vehicle.bodyStyle === "Truck") return "truck";

  // Sport cars (non-Porsche)
  if (vehicle.bodyStyle === "Coupe" && vehicle.msrp > 40000) return "sport";

  // Luxury brands
  if (make === "bmw" || make === "audi") {
    return vehicle.bodyStyle === "SUV" ? "luxurysuv" : "luxury";
  }
  if (make === "mercedes-benz") {
    return vehicle.bodyStyle === "SUV" ? "luxurysuv" : "luxuryplus";
  }

  // Price-based fallback
  if (vehicle.msrp > 60000) return "luxurysuv";
  if (vehicle.msrp > 45000) return "luxury";
  if (vehicle.msrp > 30000) return "midrange";
  return "economy";
}

// For depreciation, map maintenance categories to depreciation curves
export function getDepreciationCategory(vehicle: Vehicle): string {
  const cat = getVehicleCategory(vehicle);
  if (cat === "luxuryplus") return "luxury";
  if (cat === "subaru" || cat === "lexus") return "midrange";
  if (depreciationCurves[cat]) return cat;
  return "midrange";
}

// ============================================================
// REGIONAL DATA
// ============================================================
export const regionalDefaults: RegionalCostFactors = {
  zipCode: "00000",
  state: "National Average",
  fuelPriceRegular: 3.30,
  fuelPricePremium: 4.10,
  fuelPriceDiesel: 3.75,
  electricityRateKwh: 0.167,
  salesTaxRate: 0.065,
  registrationFeeAnnual: 150,
  insuranceCostIndex: 1.0,
  laborRatePerHour: 120,
};

export const regionalData: Record<string, Partial<RegionalCostFactors>> = {
  // Northeast
  "10001": { state: "New York", fuelPriceRegular: 3.55, fuelPricePremium: 4.45, salesTaxRate: 0.08, registrationFeeAnnual: 85, insuranceCostIndex: 1.27, laborRatePerHour: 150, electricityRateKwh: 0.22 },
  "07001": { state: "New Jersey", fuelPriceRegular: 3.35, fuelPricePremium: 4.15, salesTaxRate: 0.06625, registrationFeeAnnual: 90, insuranceCostIndex: 1.22, laborRatePerHour: 140, electricityRateKwh: 0.18 },
  "02101": { state: "Massachusetts", fuelPriceRegular: 3.45, fuelPricePremium: 4.25, salesTaxRate: 0.0625, registrationFeeAnnual: 60, insuranceCostIndex: 1.18, laborRatePerHour: 140, electricityRateKwh: 0.28 },
  "06101": { state: "Connecticut", fuelPriceRegular: 3.50, fuelPricePremium: 4.30, salesTaxRate: 0.0635, registrationFeeAnnual: 120, insuranceCostIndex: 1.20, laborRatePerHour: 140, electricityRateKwh: 0.25 },
  "19101": { state: "Pennsylvania", fuelPriceRegular: 3.55, fuelPricePremium: 4.35, salesTaxRate: 0.06, registrationFeeAnnual: 75, insuranceCostIndex: 1.10, laborRatePerHour: 120, electricityRateKwh: 0.16 },

  // Southeast
  "33101": { state: "Florida", fuelPriceRegular: 3.30, fuelPricePremium: 4.10, salesTaxRate: 0.06, registrationFeeAnnual: 225, insuranceCostIndex: 1.28, laborRatePerHour: 115, electricityRateKwh: 0.14 },
  "30301": { state: "Georgia", fuelPriceRegular: 2.95, fuelPricePremium: 3.65, salesTaxRate: 0.04, registrationFeeAnnual: 20, insuranceCostIndex: 1.18, laborRatePerHour: 110, electricityRateKwh: 0.13 },
  "27601": { state: "North Carolina", fuelPriceRegular: 3.05, fuelPricePremium: 3.75, salesTaxRate: 0.03, registrationFeeAnnual: 40, insuranceCostIndex: 0.86, laborRatePerHour: 105, electricityRateKwh: 0.12 },
  "22101": { state: "Virginia", fuelPriceRegular: 3.15, fuelPricePremium: 3.85, salesTaxRate: 0.0415, registrationFeeAnnual: 50, insuranceCostIndex: 1.00, laborRatePerHour: 115, electricityRateKwh: 0.13 },

  // Midwest
  "60601": { state: "Illinois", fuelPriceRegular: 3.45, fuelPricePremium: 4.25, salesTaxRate: 0.0625, registrationFeeAnnual: 151, insuranceCostIndex: 1.15, laborRatePerHour: 125, electricityRateKwh: 0.15 },
  "48201": { state: "Michigan", fuelPriceRegular: 3.25, fuelPricePremium: 3.95, salesTaxRate: 0.06, registrationFeeAnnual: 200, insuranceCostIndex: 1.30, laborRatePerHour: 115, electricityRateKwh: 0.18 },
  "43001": { state: "Ohio", fuelPriceRegular: 3.05, fuelPricePremium: 3.75, salesTaxRate: 0.0575, registrationFeeAnnual: 35, insuranceCostIndex: 0.82, laborRatePerHour: 100, electricityRateKwh: 0.13 },
  "55101": { state: "Minnesota", fuelPriceRegular: 3.15, fuelPricePremium: 3.85, salesTaxRate: 0.065, registrationFeeAnnual: 100, insuranceCostIndex: 1.05, laborRatePerHour: 115, electricityRateKwh: 0.14 },

  // South / Southwest
  "77001": { state: "Texas", fuelPriceRegular: 2.85, fuelPricePremium: 3.55, salesTaxRate: 0.0625, registrationFeeAnnual: 75, insuranceCostIndex: 1.10, laborRatePerHour: 110, electricityRateKwh: 0.13 },
  "85001": { state: "Arizona", fuelPriceRegular: 3.35, fuelPricePremium: 4.05, salesTaxRate: 0.056, registrationFeeAnnual: 120, insuranceCostIndex: 1.05, laborRatePerHour: 115, electricityRateKwh: 0.13 },
  "70112": { state: "Louisiana", fuelPriceRegular: 2.90, fuelPricePremium: 3.60, salesTaxRate: 0.0445, registrationFeeAnnual: 30, insuranceCostIndex: 1.25, laborRatePerHour: 100, electricityRateKwh: 0.10 },

  // West
  "90001": { state: "California", fuelPriceRegular: 4.75, fuelPricePremium: 5.35, salesTaxRate: 0.0725, registrationFeeAnnual: 250, insuranceCostIndex: 1.25, laborRatePerHour: 145, electricityRateKwh: 0.30 },
  "98101": { state: "Washington", fuelPriceRegular: 4.05, fuelPricePremium: 4.75, salesTaxRate: 0.065, registrationFeeAnnual: 110, insuranceCostIndex: 1.05, laborRatePerHour: 135, electricityRateKwh: 0.11 },
  "97201": { state: "Oregon", fuelPriceRegular: 3.75, fuelPricePremium: 4.45, salesTaxRate: 0.0, registrationFeeAnnual: 120, insuranceCostIndex: 0.87, laborRatePerHour: 125, electricityRateKwh: 0.12 },
  "80201": { state: "Colorado", fuelPriceRegular: 3.15, fuelPricePremium: 3.85, salesTaxRate: 0.029, registrationFeeAnnual: 100, insuranceCostIndex: 1.10, laborRatePerHour: 120, electricityRateKwh: 0.14 },
  "89101": { state: "Nevada", fuelPriceRegular: 3.85, fuelPricePremium: 4.55, salesTaxRate: 0.0685, registrationFeeAnnual: 180, insuranceCostIndex: 1.15, laborRatePerHour: 120, electricityRateKwh: 0.13 },

  // New England (cheapest insurance states)
  "03101": { state: "New Hampshire", fuelPriceRegular: 3.15, fuelPricePremium: 3.85, salesTaxRate: 0.0, registrationFeeAnnual: 40, insuranceCostIndex: 0.78, laborRatePerHour: 110, electricityRateKwh: 0.21 },
};

export function getRegionalFactors(zipCode: string): RegionalCostFactors {
  const regional = regionalData[zipCode];
  if (regional) {
    return { ...regionalDefaults, ...regional, zipCode };
  }
  // Match by first 3 digits (same region)
  const prefix = zipCode.substring(0, 3);
  for (const [zip, data] of Object.entries(regionalData)) {
    if (zip.startsWith(prefix)) {
      return { ...regionalDefaults, ...data, zipCode };
    }
  }
  // Match by first 2 digits (same state area)
  const prefix2 = zipCode.substring(0, 2);
  for (const [zip, data] of Object.entries(regionalData)) {
    if (zip.startsWith(prefix2)) {
      return { ...regionalDefaults, ...data, zipCode };
    }
  }
  return { ...regionalDefaults, zipCode };
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================
export function getAvailableMakes(): string[] {
  return [...new Set(vehicles.map(v => v.make))].sort();
}

export function getModelsForMake(make: string): string[] {
  return [...new Set(vehicles.filter(v => v.make === make).map(v => v.model))].sort();
}

export function getTrimsForModel(make: string, model: string): string[] {
  return vehicles.filter(v => v.make === make && v.model === model).map(v => v.trim);
}

export function findVehicle(make: string, model: string, trim: string): Vehicle | undefined {
  return vehicles.find(v => v.make === make && v.model === model && v.trim === trim);
}

export function findVehicleById(id: string): Vehicle | undefined {
  return vehicles.find(v => v.id === id);
}

export function getYearsForModel(make: string, model: string): number[] {
  return [...new Set(vehicles.filter(v => v.make === make && v.model === model).map(v => v.year))].sort((a, b) => b - a);
}
