# NutriLens AI – Database Design (MongoDB / Mongoose)

All user-owned collections carry a `userId` reference (`ObjectId` -> `User._id`) and are always queried with `{ _id, userId: currentUser.id }` to enforce strict ownership. Public/API responses use safe DTOs excluding `passwordHash` and internal fields.

## Planned Collections

1. **User**
   - `name`, `email` (unique, indexed), `passwordHash`, `createdAt`, `updatedAt`
2. **HealthProfile**
   - `userId` (unique, indexed), `age`, `heightCm`, `weightKg`, `activityLevel`, `dietaryPreferences[]`, `allergies[]`, `healthGoals[]`, `updatedAt`
3. **LabelScan**
   - `userId` (indexed), `productName`, `servingSize`, `extractedNutrition` (nullable numeric fields), `confirmedNutrition`, `nutritionScore`, `scoreBreakdown`, `ingredients[]`, `allergens[]`, `status` (`draft` | `confirmed`), `warnings[]`, `createdAt`
4. **Product**
   - Standardized catalog/reference item linked from confirmed scans for comparison (`name`, `brand`, `nutritionPerServing`, `nutritionScore`).
5. **LabReport**
   - `userId` (indexed), `fileName`, `mimeType`, `reportDate`, `status` (`draft` | `confirmed`), `warnings[]`, `createdAt`
6. **LabMarker**
   - `userId` (indexed), `reportId` (indexed -> `LabReport._id`), `markerName`, `value`, `unit`, `referenceRange`, `uncertain`, `confirmed`
7. **Food**
   - Curated nutrition catalog (`name`, `category`, `dietaryTags[]`, `allergens[]`, `calories`, `proteinG`, `carbsG`, `fatG`, `fiberG`, `sugarG`, `sodiumMg`).
8. **Recommendation**
   - `userId` (indexed), `profileSnapshot`, `recommendedItems[]` (`foodId`, `score`, `reason`, `aiExplanation`), `createdAt`
9. **TrackingEntry**
   - `userId` (indexed), `type` (`bmi` | `weight`), `weightKg`, `heightCm`, `bmi`, `category`, `recordedAt` (indexed)
10. **ChatSession**
    - `userId` (indexed), `title`, `messages[]` (`role`, `content`, `sources[]`, `createdAt`), `updatedAt`
