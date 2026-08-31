# KrushiRaah — ML Crop Recommendation Implementation Specification

## 1. Objective

Replace the existing rule-based crop recommendation logic in KrushiRaah with a real, pre-trained machine-learning crop recommendation model.

The current feature accepts:
- Nitrogen
- Phosphorus
- Potassium
- Soil pH
- Temperature
- Humidity
- Rainfall

The existing backend currently uses rule-based scoring across five crops. Replace that logic with the pre-trained Random Forest crop recommendation model.

### Scope

Do not:
- add satellite imagery
- add weather APIs
- add sliders
- add a separate Node.js/ML server
- retrain the model
- redesign the entire page
- modify unrelated features

Use the existing seven input fields and existing FastAPI backend.

Add unit-selection dropdowns where useful, while ensuring values are converted into the exact representation expected by the ML model.

---

## 2. Existing Architecture

KrushiRaah uses:

Frontend:
- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Hook Form + Zod
- Axios
- TanStack React Query

Backend:
- FastAPI
- Python
- Pydantic
- SQLAlchemy
- SQLite

Existing frontend/backend communication is RESTful through Axios.

The frontend uses:
`VITE_API_BASE_URL || "http://localhost:8000"`

The existing crop recommendation page is:
`src/pages/CropRecommendation.tsx`

The existing API service is:
`src/services/api.ts`

The existing backend route is:
`backend/app/routes/recommendation.py`

---

## 3. Model

Use the publicly available PAIshanMadusha Crop Recommendation Model.

### Model type

Random Forest Classifier.

### Pre-trained model

Use:
`crop_model_complete.pkl`

Do not retrain the model for this implementation.

The model is based on a crop recommendation dataset containing seven numerical features.

### Model input order

The feature order is critical:

1. N / Nitrogen
2. P / Phosphorus
3. K / Potassium
4. Temperature
5. Humidity
6. pH
7. Rainfall

Construct the feature vector in exactly this order:

[
    nitrogen,
    phosphorus,
    potassium,
    temperature,
    humidity,
    ph,
    rainfall
]

Do not change the order.

---

## 4. Model Output

The model performs multiclass crop classification.

The model supports multiple crops, including crops such as:
- Rice
- Maize
- Chickpea
- Kidney Beans
- Pigeon Peas
- Moth Beans
- Mung Bean
- Black Gram
- Lentil
- Pomegranate
- Banana
- Mango
- Grapes
- Watermelon
- Muskmelon
- Apple
- Orange
- Papaya
- Coconut
- Cotton
- Jute
- Coffee

Do not independently hardcode the class list if it can be obtained from the loaded model.

Use:
`model.classes_`

where supported.

---

## 5. Recommendation Output

Do not return only one crop.

Use:
`model.predict_proba()`

to obtain class scores.

Pair each probability with the corresponding class from:
`model.classes_`

Sort descending by confidence.

Return the top 3 recommendations to the frontend.

Example response:

{
  "recommendations": [
    {
      "crop": "Rice",
      "confidence": 94.2
    },
    {
      "crop": "Maize",
      "confidence": 81.7
    },
    {
      "crop": "Cotton",
      "confidence": 68.4
    }
  ]
}

The confidence value should be a percentage from 0–100.

### Terminology

Do not tell the farmer:
"94% chance of success."

The model does not predict farming success.

Use:
- "Model confidence"
or
- "Suitability score"

Prefer "Model confidence" for technical accuracy.

---

## 6. Model Accuracy Disclaimer

The public model reports approximately 99.32% test accuracy on its dataset.

Do not display this accuracy as a guaranteed real-world accuracy for KrushiRaah.

Do not put:
"AI accuracy: 99.32%"
on the farmer-facing UI.

Instead use wording such as:
"AI-based crop suitability recommendation"

The model should be treated as a decision-support system, not a guarantee of crop success.

---

## 7. Input Fields

Keep the existing seven inputs.

### Soil parameters

- Nitrogen (N)
- Phosphorus (P)
- Potassium (K)
- Soil pH

### Environmental parameters

- Temperature
- Humidity
- Rainfall

The current backend API uses:

{
  "nitrogen": number,
  "phosphorus": number,
  "potassium": number,
  "ph": number,
  "temperature": number,
  "humidity": number,
  "rainfall": number
}

Preserve these field names unless there is a strong technical reason to change them.

---

## 8. Unit Dropdowns

The goal is to allow farmers to specify units without sending incompatible units directly into the model.

General flow:

Farmer input
→ selected unit
→ unit conversion
→ model-compatible numerical value
→ ML model

Never send a value to the model in the wrong unit.

### Nitrogen

UI:

Nitrogen
[value]
[ kg/ha ▼ ]

For the MVP, it is safer to support only a verified model-compatible representation.

Do not invent a conversion between arbitrary soil-test units.

### Phosphorus

UI:

Phosphorus
[value]
[ kg/ha ▼ ]

Again, only implement conversions that are scientifically verified and compatible with the model's training representation.

### Potassium

UI:

Potassium
[value]
[ kg/ha ▼ ]

Do not invent unit conversions.

### pH

pH has no conventional physical unit.

Use:

Soil pH
[value]

No unit dropdown is required.

### Temperature

UI:

Temperature
[value]
[ °C ▼ ]

Optional support:
- °C
- °F

If °F is selected, convert to Celsius before inference:

C = (F - 32) × 5/9

The model expects Celsius.

### Humidity

Use:
[value] %

Do not add arbitrary alternative units.

### Rainfall

UI:

Rainfall
[value]
[ mm ▼ ]

Optional verified alternatives:
- mm
- cm
- inches

Convert to millimetres before model inference:

1 cm = 10 mm
1 inch = 25.4 mm

The model input must always use millimetres.

---

## 9. Important Unit Rule

The model was trained on a particular numerical representation.

Therefore:

Farmer input
→ selected unit
→ conversion
→ model unit
→ Random Forest

Never pass an arbitrary unit directly into the model.

For N/P/K specifically, do not implement conversions unless the source unit and target representation have been verified as scientifically compatible.

For the first implementation, restricting N/P/K to the model-compatible representation is preferable to implementing potentially incorrect conversions.

---

## 10. Recommended Frontend Layout

Do not redesign the entire Crop Recommendation page.

Modify the existing form.

Suggested layout:

### Soil Conditions

Nitrogen       [ value ] [ kg/ha ▼ ]
Phosphorus     [ value ] [ kg/ha ▼ ]
Potassium      [ value ] [ kg/ha ▼ ]
Soil pH        [ value ]

### Climate Conditions

Temperature    [ value ] [ °C ▼ ]
Humidity       [ value ] [ % ]
Rainfall       [ value ] [ mm ▼ ]

Then:

[ Get Recommendation ]

Use the existing KrushiRaah visual design, Tailwind classes, shadcn/ui components, animations, and responsive behavior.

Do not manually modify generated shadcn/ui component files.

---

## 11. Frontend State

A suitable form interface is:

interface CropRecommendationForm {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  temperature: number;
  humidity: number;
  rainfall: number;

  nitrogenUnit: string;
  phosphorusUnit: string;
  potassiumUnit: string;
  temperatureUnit: string;
  rainfallUnit: string;
}

Unit fields only need to be included in the API request if the backend performs the conversion.

The model should receive only normalized numerical values.

---

## 12. Frontend API Service

Reuse:
`src/services/api.ts`

Reuse the existing:
`cropService.predict`

Do not create a second Axios instance.

Update the TypeScript response interfaces from the current single-result format to:

interface CropRecommendation {
  crop: string;
  confidence: number;
}

interface CropRecommendationResponse {
  recommendations: CropRecommendation[];
}

---

## 13. Backend Implementation

Modify:
`backend/app/routes/recommendation.py`

Remove the existing rule-based `CROP_RULES` logic.

The existing implementation currently scores only:
- Rice
- Wheat
- Maize
- Cotton
- Sugarcane

Replace that logic with inference from the pre-trained Random Forest model.

---

## 14. Model File Location

Add the model as:

`backend/models/crop_model_complete.pkl`

Keep the model artifact separate from route/business logic.

Do not commit secrets or unrelated generated files.

---

## 15. Model Loading

Load the model once rather than loading it for every API request.

Preferred pattern:

Application startup
→ load model
→ keep model in memory
→ API requests reuse loaded model

Use the loading mechanism compatible with the supplied `.pkl` file.

For example, depending on the model:

`joblib.load(...)`

or:

`pickle.load(...)`

Inspect the actual model/repository requirements before deciding.

Do not repeatedly load the model inside the prediction endpoint.

---

## 16. Dependencies

The backend already uses Python/FastAPI.

Add only dependencies actually required by the model, likely:
- scikit-learn
- numpy
- joblib

If the model requires pickle only, joblib may not be needed.

Do not unnecessarily upgrade existing project dependencies.

---

## 17. Backend Request Schema

Use Pydantic.

Base request:

class CropRecommendationRequest(BaseModel):
    nitrogen: float
    phosphorus: float
    potassium: float
    ph: float
    temperature: float
    humidity: float
    rainfall: float

If unit conversion is supported:

class CropRecommendationRequest(BaseModel):
    nitrogen: float
    nitrogen_unit: str

    phosphorus: float
    phosphorus_unit: str

    potassium: float
    potassium_unit: str

    ph: float

    temperature: float
    temperature_unit: str

    humidity: float

    rainfall: float
    rainfall_unit: str

Normalize units before creating the ML feature vector.

---

## 18. Validation

Validate inputs before inference.

Approximate model-domain ranges:

Nitrogen:
0–140

Phosphorus:
5–145

Potassium:
5–205

Temperature:
approximately 8–44 °C

Humidity:
approximately 14–100 %

pH:
approximately 3.5–10

Rainfall:
approximately 20–300 mm

These are model-domain boundaries, not agricultural safety recommendations.

Do not describe them as "safe agricultural ranges."

They represent the approximate range covered by the model's training data.

If a value is outside the supported domain, return a clear validation error rather than blindly passing it to the model.

---

## 19. Prediction Algorithm

The backend should perform:

1. Receive request
2. Validate parameters
3. Convert units
4. Construct the seven-feature vector
5. Call `model.predict_proba()`
6. Get class labels using `model.classes_`
7. Pair crop names with probabilities
8. Sort descending
9. Select top 3
10. Return JSON

Feature vector:

features = [[
    nitrogen,
    phosphorus,
    potassium,
    temperature_celsius,
    humidity_percent,
    ph,
    rainfall_mm
]]

The feature order must never change.

---

## 20. Example Request

POST:

`/recommendation/predict`

Request:

{
  "nitrogen": 90,
  "phosphorus": 42,
  "potassium": 43,
  "ph": 6.5,
  "temperature": 25,
  "humidity": 80,
  "rainfall": 200
}

---

## 21. Example Response

{
  "recommendations": [
    {
      "crop": "rice",
      "confidence": 94.2
    },
    {
      "crop": "maize",
      "confidence": 81.7
    },
    {
      "crop": "cotton",
      "confidence": 68.4
    }
  ]
}

Ensure:
- at least 3 recommendations
- no duplicate crops
- results sorted by confidence descending
- confidence is numeric
- crop is a string

---

## 22. Frontend Results

Display:

Crop Recommendation

1. Rice
   Model confidence: 94%

2. Maize
   Model confidence: 82%

3. Cotton
   Model confidence: 68%

Use cards consistent with the existing KrushiRaah design.

Do not describe confidence as probability of harvest success.

---

## 23. Loading State

When the farmer clicks:

Get Recommendation

Disable repeated submission and show a loading state such as:

"Analyzing conditions..."

or a spinner.

Restore the button after success or failure.

---

## 24. Error Handling

Handle:

### Invalid input

"Please enter valid soil and climate values."

### Out-of-range input

"This value is outside the supported range for the crop recommendation model."

### ML service/model error

"Crop recommendation is temporarily unavailable. Please try again."

### Network error

"Unable to connect to the recommendation service."

Do not expose Python stack traces or internal exceptions to the farmer.

---

## 25. Internationalization

KrushiRaah supports 23 languages.

All user-facing text must use the existing:
`t()`

Do not hardcode user-facing strings.

Add appropriate translation keys, for example:

recommendation.title
recommendation.soilConditions
recommendation.climateConditions
recommendation.nitrogen
recommendation.phosphorus
recommendation.potassium
recommendation.ph
recommendation.temperature
recommendation.humidity
recommendation.rainfall
recommendation.getRecommendation
recommendation.analyzing
recommendation.modelConfidence
recommendation.suitability
recommendation.invalidInput
recommendation.outOfRange
recommendation.serviceUnavailable

At minimum update `src/locales/en.json`; follow the existing locale conventions for the remaining languages.

---

## 26. Database

Do not add a database table for this feature.

The first version does not need to persist recommendation history.

The feature should simply:
request → prediction → response.

Do not modify unrelated database models.

---

## 27. Authentication

Do not modify the authentication system for this feature.

Preserve the existing authentication behavior of the recommendation endpoint unless the current implementation specifically requires otherwise.

Do not change:
- AuthContext
- bearer-token implementation
- session handling
- operator authentication

---

## 28. Testing

### Backend

Test:

POST `/recommendation/predict`

with:

{
  "nitrogen": 90,
  "phosphorus": 42,
  "potassium": 43,
  "ph": 6.5,
  "temperature": 25,
  "humidity": 80,
  "rainfall": 200
}

Verify:
- HTTP 200
- recommendations exists
- at least 3 recommendations
- crop values are strings
- confidence values are numeric
- results are sorted descending
- no duplicate crops

### Boundary tests

Test:
- minimum supported values
- maximum supported values
- values slightly outside supported ranges
- missing parameters
- negative values
- invalid strings

Example:
N = -10

must fail validation.

---

## 29. Frontend Testing

Verify:

Form renders
→ values can be entered
→ unit selectors work
→ submit calls `cropService.predict`
→ loading state appears
→ response is displayed
→ errors are displayed correctly

Also verify mobile layout.

---

## 30. Future Enhancements — Do Not Implement Now

Keep these out of the current task:

### Automatic weather

Farmer location
→ weather API
→ temperature/humidity/rainfall
→ crop model

### Soil report extraction

Soil-test image
→ OCR
→ N/P/K extraction
→ crop recommendation

### Economic recommendation

Crop recommendation
+
market price
+
expected yield
→ economically preferable crop

### Yield prediction

The current crop recommendation model does NOT predict yield.

Do not add a yield percentage based on this model.

---

## 31. Files to Inspect/Modify

Primary files:

`backend/app/routes/recommendation.py`

`src/pages/CropRecommendation.tsx`

`src/services/api.ts`

Add:

`backend/models/crop_model_complete.pkl`

Potentially modify:

`backend/requirements.txt`

Translation files:

`src/locales/en.json`

and other locale files as appropriate.

Potentially modify:

`backend/app/main.py`

only if required for model initialization or router registration.

Do not modify unrelated features.

---

## 32. Definition of Done

The implementation is complete when:

- Existing rule-based crop recommendation has been removed.
- Pre-trained Random Forest model loads successfully.
- No model training occurs during normal application startup.
- Seven existing parameters remain supported.
- Inputs are validated.
- Unit selectors are implemented where useful.
- Unit conversion occurs before inference.
- Model receives exactly seven correctly ordered numerical features.
- `predict_proba()` is used for ranked recommendations.
- Top 3 crops are returned.
- Results contain crop name and confidence.
- Confidence is not described as probability of farming success.
- Existing `cropService` is reused.
- Existing FastAPI architecture is preserved.
- Existing design system is preserved.
- No unnecessary database changes are introduced.
- Loading state works.
- Error state works.
- Mobile layout works.
- Translation system is respected.
- Backend tests pass.
- Frontend build passes.
- End-to-end prediction has been verified.

---

## 33. Final Architecture

Frontend:

Crop Recommendation Page
→ seven input fields
→ unit selectors
→ Get Recommendation
→ `cropService.predict()`

Backend:

`POST /recommendation/predict`
→ Pydantic validation
→ unit normalization
→ feature vector construction
→ pre-trained Random Forest
→ `predict_proba()`
→ sort results
→ top 3
→ JSON response

Model:

`crop_model_complete.pkl`

Input:

`N, P, K, temperature, humidity, ph, rainfall`

Output:

`ranked crop recommendations + model confidence`

The implementation should remain minimal, maintainable, and consistent with the existing KrushiRaah architecture.
