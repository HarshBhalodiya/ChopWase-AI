# Phase 6: Dish-to-Ingredients & Ingredients-to-Recipes Assistant

**Academic Schedule:** Week 6  
**Deliverables:** Two-Way Recipe Intelligence, Curated Recipe Database, Catalogue SKU Mapping, Serving-Scale Logic  
**Primary Focus:** Implementing the core recipe assistant that maps dish requests to ingredient carts and discovers recipes from selected ingredients.

---

## 1. Product Requirements Document (PRD)

### 1.1 Problem & Vision
Customers need two recipe workflows: (1) Enter a dish name and serving count to receive a suggested ingredient cart mapped to real catalogue SKUs, and (2) Select available ingredients to discover matching recipes with missing-ingredient identification. All suggestions must be editable and catalogue-grounded.

### 1.2 Target Personas & Core Journeys
*   **Customer (Dish-to-Ingredients):** Enters "Paneer Butter Masala, 4 servings" → sees ingredient list with quantities scaled → reviews/edits → adds to cart.
*   **Customer (Ingredients-to-Recipes):** Selects "Tomato, Onion, Garlic" → sees matching recipes ranked by overlap → picks one → sees missing ingredients → adds missing to cart.

### 1.3 Scope Boundaries
*   **In Scope for Phase 6:**
    *   Curated recipe database (20-30 recipes with ingredient mappings).
    *   `POST /recipes/dish-to-cart`: Parse dish name, match recipe, scale servings, map to SKUs.
    *   `POST /recipes/ingredient-search`: Match recipes by ingredient overlap, rank, return missing ingredients.
    *   LLM-assisted dish name parsing with schema validation (optional, fallback to exact match).
    *   Frontend recipe assistant UI with editable suggestions.
*   **Out of Scope for Phase 6:**
    *   LLM-generated recipes (must use curated data).
    *   Advanced substitution rules (basic only).
    *   Nutritional information.

### 1.4 Success Criteria & Definition of Done
1.  Dish-to-ingredients returns editable cart suggestions for 15+ common Indian dishes.
2.  Ingredient quantities scale correctly from baseline servings (e.g., 2 servings → 4 servings doubles quantities).
3.  All ingredients mapped to real catalogue SKUs with cut options and kitchen availability.
4.  Ingredients-to-recipes returns ranked recipes with matched/missing ingredient breakdown.
5.  Customer can edit quantities, remove items, and add suggestions to cart.

---

## 2. Functional Requirements (FR)

*   **FR-6.1 Recipe Data Model:**
    *   `recipes` table: `id`, `dish_name`, `cuisine`, `baseline_servings`, `instructions`, `source`, `review_status`.
    *   `recipe_ingredients` table: `recipe_id`, `product_id`, `quantity`, `unit`, `preparation_note`, `optional_flag`.
    *   `ingredient_aliases` table: `alias`, `product_id` for synonym matching.
*   **FR-6.2 Dish-to-Ingredients API:**
    *   `POST /recipes/dish-to-cart`: Accepts `{ "dish_name": "Paneer Butter Masala", "servings": 4 }`.
    *   Pipeline: Parse dish → Match recipe (exact or fuzzy) → Scale quantities (servings / baseline) → Map to SKUs → Check kitchen availability → Return structured cart.
    *   Response: `{ "recipe_id", "recipe_name", "baseline_servings", "requested_servings", "scale_factor", "items": [{ "product_id", "product_name", "quantity", "unit", "cut_option_id", "price", "available" }] }`.
*   **FR-6.3 Ingredients-to-Recipes API:**
    *   `POST /recipes/ingredient-search`: Accepts `{ "ingredient_ids": [1, 2, 3], "max_results": 5 }`.
    *   Pipeline: Find recipes with ≥1 matching ingredient → Calculate overlap score → Rank by match count → Return with matched/missing breakdown.
    *   Response: `{ "recipes": [{ "recipe_id", "dish_name", "match_score", "matched_ingredients": [...], "missing_ingredients": [...], "total_ingredients" }] }`.
*   **FR-6.4 LLM Integration (Optional):**
    *   LLM parses natural-language dish requests into structured `{ dish_name, servings, constraints }`.
    *   Output schema-validated against known recipe database.
    *   Fallback to fuzzy string matching if LLM unavailable.
*   **FR-6.5 Frontend Recipe Assistant:**
    *   Dish-to-Ingredients tab: Text input for dish name, number input for servings, "Generate Cart" button.
    *   Ingredients-to-Recipes tab: Multi-select ingredient picker, "Find Recipes" button.
    *   Results: Editable item list with quantity steppers, cut selectors, remove buttons.
    *   "Add to Cart" button transfers suggestions to cart store.

---

## 3. Non-Functional Requirements (NFR)

*   **NFR-6.1 Accuracy:**
    *   Ingredient extraction precision ≥ 90% on test set of 20 dishes.
    *   SKU mapping accuracy ≥ 95% (all ingredients must map to valid SKUs).
    *   Serving-scale quantity deviation ≤ 5% from expected.
*   **NFR-6.2 Performance:**
    *   Dish-to-cart response < 1s (without LLM) or < 3s (with LLM).
    *   Ingredient search response < 500ms.
*   **NFR-6.3 Safety:**
    *   LLM output must be schema-validated; invalid output falls back to fuzzy matching.
    *   No hallucinated SKUs or prices; all data sourced from curated database.

---

## 4. Operational & Real-World Requirements (ORR)

*   **ORR-6.1 Recipe Dataset:**
    *   Minimum 20 recipes covering common Indian dishes (Paneer Butter Masala, Dal Tadka, Aloo Gobi, etc.).
    *   Each recipe has 5-12 ingredients with quantities in standard units (g, ml, pieces).
    *   Ingredient aliases for common synonyms (e.g., "coriander" → "dhania").
*   **ORR-6.2 Evaluation Test Set:**
    *   Manually verified test set of 20 dish requests and 10 ingredient combinations.
    *   Metrics: precision, recall, SKU mapping accuracy, serving-scale deviation, top-3 relevance, missing ingredient accuracy.
*   **ORR-6.3 Customer Confirmation:**
    *   All recipe suggestions require explicit customer confirmation before adding to cart.
    *   Editable: customer can adjust quantities, change cuts, or remove items.

---

## 5. UI Design System & Color Palette

### 5.1 Phase 6 UI Elements

*   **Recipe Assistant Page (`/customer/recipes`):**
    *   Tab navigation: "Dish to Ingredients" and "Ingredients to Recipes".
    *   Active tab: `#2C1F17` text with `#E06D3B` underline (recipe-mode accent).
*   **Dish-to-Ingredients Form:**
    *   Dish name input: `#FFFBF5` field, `#E3D4BE` border, `#354024` focus ring.
    *   Servings stepper: `#FFFBF5` field, `#E3D4BE` border.
    *   "Generate Cart" CTA: `#E06D3B` fill, `#FFFBF5` text, `#C55829` hover.
*   **Ingredient Suggestions:**
    *   Matched/in-stock ingredient: `#E4E9DC` fill, `#354024` text.
    *   Missing ingredient: `#FBE7DE` fill, `#9E431D` text, `#E06D3B` border.
    *   Serving-scale delta pill: `#F6EAD9` fill, `#2C1F17` text (e.g., "×2.0").
    *   Quantity stepper: `#FFFBF5` field, `#E3D4BE` border.
*   **Ingredients-to-Recipes Results:**
    *   Recipe cards: `#F6EAD9` surface with `#E3D4BE` border.
    *   Match score badge: `#3B6E4C` fill, `#FFFBF5` text (e.g., "4/6 matched").
    *   Matched ingredients: `#E4E9DC` chips.
    *   Missing ingredients: `#FBE7DE` chips with `#E06D3B` border.
    *   "Add Missing to Cart" CTA: `#E06D3B` fill.
*   **Edit Suggestions Modal:**
    *   Modal surface: `#FDF7EE`.
    *   Editable quantity fields: `#FFFBF5` background.
    *   Remove item: `#A8382B` text on hover.
    *   Confirm button: `#354024` fill, `#FFFBF5` text.
