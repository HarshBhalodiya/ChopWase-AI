# ChopWase AI --- Complete Project Documentation

**Date:** 28 December 2026\
**Project type:** Sixth-semester academic software project with a
possible startup pathway

> **Naming note:** "ChopWase AI" is a working academic project name, not
> a legally cleared brand. The future startup may use a separate
> consumer-facing name without "AI". Check trademark, company-name and
> domain availability before adopting any name commercially.

------------------------------------------------------------------------

## 1. Executive Summary

ChopWase AI is a proposed role-based, multi-kitchen platform for ordering
cleaned, peeled and pre-cut vegetables in customer-selected cuts and
quantities. Customers can browse vegetables or use two recipe workflows:

1.  **Dish-to-ingredients:** Enter a dish and serving count to receive a
    suggested ingredient cart.
2.  **Ingredients-to-recipes:** Select ingredients and receive relevant
    recipe suggestions, including missing ingredients.

The platform has three interfaces---Customer, Kitchen and
Admin---implemented in one React application with separate role-based
layouts. A shared FastAPI backend and PostgreSQL database support the
application. Multiple kitchens are supported from the beginning, with
kitchen-scoped orders, staff memberships, inventory and reporting.

The academic demonstration focuses on secure multi-kitchen workflows,
two-way recipe intelligence, inventory management and demand
forecasting. Real-world delivery operations, commercial food safety,
payment settlement and startup economics require separate validation.

### Recommended academic positioning

**ChopWase AI: An Intelligent Multi-Kitchen Vegetable Ordering and
Kitchen Management System with Two-Way Recipe Intelligence and Demand
Forecasting.**

------------------------------------------------------------------------

## 2. Problem Statement

Customers who cook at home may spend time washing, peeling, cutting and
managing vegetable waste. Many grocery-ordering experiences offer whole
vegetables or fixed prepared packs rather than flexible cut types and
quantities. Kitchens and food businesses also need to coordinate orders,
stock, preparation and wastage.

ChopWase AI proposes a platform where customers can order vegetables with
supported preparation choices, discover ingredients from recipes or
recipes from ingredients, and receive orders prepared by an eligible
kitchen. Kitchen staff manage orders and inventory, while administrators
oversee the catalogue, kitchens, users and operational summaries.

This is a proposed solution and market hypothesis. Customer demand,
willingness to pay, competitor coverage and profitable fulfilment must
be validated.

## 3. Objectives

-   Build one web application with separate Customer, Kitchen and Admin
    interfaces.
-   Support multiple kitchens from the beginning.
-   Let customers choose supported vegetable cuts and quantities.
-   Implement dish-to-ingredients and ingredients-to-recipes workflows.
-   Map recipe ingredients to real catalogue products and available
    kitchen stock.
-   Allow kitchen staff to process orders assigned to their kitchen.
-   Track inventory batches, stock transactions and recorded waste.
-   Provide low-stock and near-expiry alerts using configurable rules.
-   Forecast demand per vegetable SKU and kitchen, comparing a model
    with a baseline.
-   Enforce role-based and kitchen-scoped access in the backend.

## 4. Project Scope

### 4.1 Academic MVP --- Build Now

**Customer** - Registration and login. - Browse vegetable catalogue and
availability. - Select supported cut type, quantity and unit. -
Dish-to-ingredients recipe assistant. - Ingredients-to-recipes search. -
Editable recipe suggestions and cart. - Cart, mock/sandbox checkout,
order history and status tracking.

**Kitchen** - Kitchen-specific order queue. - Accept and process
assigned orders. - Update preparation and packing status. - Manage
permitted inventory batches. - Record stock consumption, waste and
adjustments. - View low-stock and near-expiry alerts.

**Admin** - Manage kitchens and kitchen staff memberships. - Manage
users, products, cut options and product-cut compatibility. - Manage
kitchen catalogue, prices and availability. - View aggregate order,
inventory, waste and forecast summaries. - View audit events.

**AI/ML** - Recipe parsing and mapping supported by a curated recipe
database. - Two-way recipe discovery. - Demand forecasting with a simple
baseline and a candidate model where data allows. - Model evaluation and
limitations documented.

### 4.2 Next Phase

-   More advanced kitchen capacity planning.
-   Scheduled orders and subscriptions.
-   Notifications.
-   Supplier and purchase planning.
-   Improved forecasting after collecting sufficient real sales history.
-   Delivery partner interface.
-   Route optimization.
-   Better customer and kitchen analytics.

### 4.3 Later Startup Expansion

-   Real payment processing and refunds.
-   Live courier integration and tracking.
-   Multi-city operations.
-   Dynamic pricing with business guardrails.
-   Computer-vision quality inspection after collecting a labelled
    dataset.
-   Pulses and other pantry products.
-   B2B procurement portal.
-   Advanced personalization and demand planning.

**Important:** The original ten-week schedule is for a sixth-semester
software demonstration. It is not a commitment to launch a fully
operational commercial service in ten weeks.

------------------------------------------------------------------------

## 5. User Roles and Interfaces

Use one React codebase with separate layouts and route groups. Separate
user experiences do not require separate websites or codebases.

  -----------------------------------------------------------------------
  Role                    Example routes          Main permissions
  ----------------------- ----------------------- -----------------------
  Customer                `/customer/*`           Browse, choose cuts,
                                                  use recipe tools, cart,
                                                  own orders and feedback

  Kitchen staff           `/kitchen/*`            View and process orders
                                                  for assigned
                                                  kitchen(s), manage
                                                  permitted stock and
                                                  waste

  Admin                   `/admin/*`              Manage kitchens, users,
                                                  catalogue, prices,
                                                  permissions and reports

  Delivery partner ---    `/delivery/*`           View assigned
  later                                           deliveries and update
                                                  delivery status
  -----------------------------------------------------------------------

### Security requirements

Hiding a page or navigation link in React is not sufficient security.
FastAPI must authenticate and authorize every protected API request.

-   Verify the user's role and permissions on the backend.
-   Use a `kitchen_memberships` table to link staff to authorized
    kitchens.
-   Derive allowed kitchen IDs from server-side membership data.
-   Do not trust a `kitchen_id` supplied by the browser without checking
    membership.
-   Kitchen A staff must not access Kitchen B orders, inventory or waste
    records.
-   Customers must only access their own orders.
-   Admin operations must be permission-controlled and audited.
-   Store password hashes, never plaintext passwords.
-   Keep API keys and secrets in environment variables.

### Multi-kitchen recommendation

Support multiple kitchens architecturally and in seeded demo data. For
the academic demonstration, use two demo kitchens with separate staff
accounts and inventory. Keep order assignment deterministic and explain
the assignment rule. Do not build complex live dispatch or capacity
balancing before the core workflow is complete.

------------------------------------------------------------------------

## 6. Vegetable Catalogue and Cut Options

The requested cut options are:

1.  Dice
2.  Slices
3.  Julienne
4.  Batons
5.  Custom size
6.  Chopped
7.  Grated
8.  Peeled

Not every cut is appropriate for every vegetable. Store product-cut
compatibility and kitchen capability rather than showing all options for
every product.

  -----------------------------------------------------------------------
  Cut                                 Description / design note
  ----------------------------------- -----------------------------------
  Dice                                Cubes; optionally define size
                                      presets

  Slices                              Round or lengthwise slices
                                      depending on vegetable

  Julienne                            Thin strips

  Batons                              Thicker sticks

  Custom size                         Controlled dimensions or presets;
                                      kitchen confirmation may be
                                      required

  Chopped                             Rough or standard chop; distinguish
                                      from dice

  Grated                              Only for suitable vegetables

  Peeled                              May be a preparation stage combined
                                      with another cut if supported
  -----------------------------------------------------------------------

Custom size should use validated limits or presets, not unrestricted
text. The selected kitchen must support the requested product-cut
combination.

------------------------------------------------------------------------

## 7. Two-Way Recipe Intelligence

### 7.1 Dish-to-Ingredients

1.  Customer enters a dish name and serving count.
2.  Parser identifies the dish and any constraints.
3.  System resolves the request to a curated recipe.
4.  Ingredient quantities are scaled from the recipe's baseline serving
    count.
5.  Ingredients are mapped to catalogue SKUs and supported cut options.
6.  System checks kitchen availability and pricing.
7.  Customer reviews and edits the suggested cart before checkout.

### 7.2 Ingredients-to-Recipes

1.  Customer selects available ingredients or pantry items.
2.  System retrieves recipes with ingredient overlap.
3.  Recipes are ranked by matching ingredients and other selected
    criteria.
4.  The UI shows matched ingredients and missing ingredients.
5.  Customer selects a recipe and can add missing items to the cart.

### 7.3 Recipe data

A recipe should contain: - Recipe ID and dish name. -
Cuisine/category. - Baseline servings. - Instructions. - Source and
review status. - Ingredient rows with product mapping, quantity, unit,
optional flag and preparation note. - Ingredient aliases and synonyms. -
Reviewed substitution rules where applicable.

### 7.4 AI safety and reliability

Do not let an LLM invent stock, prices or final ingredient quantities.
Use curated recipe data as the source of truth. The LLM may help
interpret natural-language requests, but its output must be
schema-validated and mapped to known products. Customer confirmation is
required before adding suggestions to an order.

### 7.5 Recipe evaluation

Create a manually verified test set of dish requests and ingredient
combinations. Measure: - Ingredient extraction precision and recall. -
Catalogue SKU mapping accuracy. - Serving-scale quantity deviation. -
Top-3 or top-5 recipe relevance for ingredient-to-recipe search. -
Correct identification of missing ingredients. - Human correction rate.

A small test set demonstrates a prototype; it does not prove broad
recipe coverage.

------------------------------------------------------------------------

## 8. Demand Forecasting

### Objective

Forecast daily demand per vegetable SKU and kitchen.

### Data fields

-   Date.
-   Kitchen ID.
-   SKU/product ID.
-   Quantity ordered.
-   Quantity fulfilled.
-   Unit.
-   Price.
-   Promotion indicator, if known.
-   Stockout indicator.
-   Holiday or event indicator, if reliably available.

### Model plan

1.  Create a consistent daily demand series per kitchen and SKU.
2.  Start with a baseline such as a moving average or previous
    comparable weekday.
3.  Use a chronological train/test split.
4.  Train a candidate model such as XGBoost only if sufficient
    observations exist.
5.  Compare MAE and WAPE by SKU and kitchen.
6.  Save model version, training window, forecast date and prediction.
7.  Show forecast recommendations with a manual override.

Synthetic data can demonstrate the software pipeline but cannot prove
real-world forecasting accuracy or actual waste reduction. Do not
randomly mix future and past observations in a time-series evaluation.

------------------------------------------------------------------------

## 9. Inventory and Freshness Management

For each inventory batch, record: - Kitchen ID. - Product ID. - Supplier
or source where available. - Received quantity and unit. - Remaining
quantity. - Received date. - Use-by information where established. -
Batch status.

Record stock movements as transactions: - Receipt. - Consumption. -
Waste. - Adjustment.

### Useful calculations

-   **Usable yield (%)** = usable prepared weight ÷ raw input weight ×
    100.
-   **Trim loss (%)** = trim waste weight ÷ raw input weight × 100.
-   **Recorded waste (%)** = recorded waste quantity ÷ clearly defined
    input quantity × 100.
-   **Forecast error** = actual demand − predicted demand.
-   **MAE** = mean absolute error.
-   **WAPE** = sum of absolute errors ÷ sum of actuals × 100, when
    denominator is non-zero.

Use consistent units and explicit conversions. Do not mix pieces, grams
and kilograms without unit rules.

For the MVP, freshness alerts should be rule-based. Do not claim AI
shelf-life prediction without validated product/process data. A software
freshness field is not proof of food safety.

------------------------------------------------------------------------

## 10. Suggested Technology Stack

  -----------------------------------------------------------------------
  Layer                   Technology              Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                React + Tailwind CSS    Role-specific
                                                  responsive interfaces

  Backend                 Python + FastAPI        APIs, authentication
                                                  and business rules

  Database                PostgreSQL              Transactional
                                                  relational data

  AI/ML                   Python, pandas,         Forecasting and
                          scikit-learn, XGBoost   evaluation

  LLM                     API or local model      Natural-language recipe
                          behind a service        parsing
                          interface               

  Optimization --- later  Google OR-Tools         Preparation allocation
                                                  or routing

  Deployment              Docker Compose          Reproducible local demo
                                                  and deployment
  -----------------------------------------------------------------------

Start with a **modular monolith**: one FastAPI backend organized into
modules. Do not split every feature into microservices at the beginning.

------------------------------------------------------------------------

## 11. Suggested Database Entities

  -----------------------------------------------------------------------
  Entity                              Important fields / relationships
  ----------------------------------- -----------------------------------
  `users`                             id, name, email/phone,
                                      password_hash, status

  `roles_permissions`                 role definitions and permission
                                      mapping

  `kitchens`                          id, name, address/service area,
                                      status

  `kitchen_memberships`               user_id, kitchen_id,
                                      membership_role

  `products`                          id, name, category, base_unit,
                                      active

  `cut_options`                       id, cut_name, description,
                                      validation rules

  `product_cut_compatibility`         product_id, cut_option_id,
                                      kitchen_id, availability

  `recipes`                           id, dish_name, baseline_servings,
                                      source

  `recipe_ingredients`                recipe_id, product_id, quantity,
                                      unit, preparation_note

  `orders`                            id, customer_id, kitchen_id,
                                      status, totals, timestamps

  `order_items`                       order_id, product_id,
                                      cut_option_id, quantity, unit,
                                      price_snapshot

  `inventory_batches`                 kitchen_id, product_id,
                                      received_qty, remaining_qty,
                                      received_at, use_by

  `inventory_transactions`            kitchen_id, batch_id, order_id,
                                      type, quantity, timestamp, actor_id

  `waste_records`                     kitchen_id, batch_id, quantity,
                                      reason, recorded_at

  `forecast_runs`                     kitchen_id, SKU, forecast_date,
                                      predicted_qty, model_version

  `audit_logs`                        actor_id, action, resource_type,
                                      resource_id, timestamp
  -----------------------------------------------------------------------

Keep order-item price snapshots so historical orders retain the price
agreed at checkout. Use transaction history so inventory changes can be
reconciled.

------------------------------------------------------------------------

## 12. Suggested Backend API Modules

These are proposed examples, not an existing API contract.

  -------------------------------------------------------------------------
  Module                              Example endpoints
  ----------------------------------- -------------------------------------
  Auth                                `POST /auth/login`, `GET /auth/me`

  Kitchen membership                  `GET /kitchens/available`,
                                      `GET /kitchens/{id}/members`

  Catalogue                           `GET /products`,
                                      `GET /kitchens/{id}/catalogue`

  Recipe                              `POST /recipes/dish-to-cart`,
                                      `POST /recipes/ingredient-search`

  Orders                              `POST /orders`, `GET /orders/my`,
                                      `GET /kitchen/orders`

  Kitchen order                       `PATCH /kitchen/orders/{id}/status`

  Inventory                           `GET /kitchen/inventory`,
                                      `POST /kitchen/batches`,
                                      `POST /kitchen/transactions`

  Waste                               `POST /kitchen/waste`

  Forecast                            `POST /kitchen/forecast/run`,
                                      `GET /kitchen/forecast/results`

  Admin                               CRUD `/admin/kitchens`,
                                      `/admin/users`, `/admin/catalogue`;
                                      `GET /admin/analytics`
  -------------------------------------------------------------------------

Use Pydantic request/response schemas, validation, pagination and
consistent error formats.

------------------------------------------------------------------------

## 13. Core Workflows

### Customer order workflow

1.  Customer selects a vegetable or enters a dish and serving count.
2.  Recipe assistant returns structured suggestions tied to known
    catalogue items.
3.  Customer edits cut options and quantities.
4.  Backend checks availability, price and kitchen eligibility.
5.  Customer confirms cart and places the order.
6.  Order is assigned to an eligible kitchen.
7.  Kitchen accepts, prepares, packs and updates status.
8.  Inventory transactions are recorded according to the chosen
    deduction policy.
9.  Customer sees order progress.

### Kitchen workflow

1.  Staff logs in and the backend identifies their authorized
    kitchen(s).
2.  Staff sees orders assigned to that kitchen.
3.  Staff accepts and updates preparation status.
4.  Staff records stock use and waste.
5.  Staff views low-stock and near-expiry alerts.
6.  Staff cannot access another kitchen's records without permission.

### Important transaction rules

-   Define allowed order status transitions.
-   Make order and stock operations idempotent.
-   Prevent duplicate inventory deductions.
-   Use database transactions for related order and inventory updates.
-   Store status history with actor and timestamp.
-   Calculate prices on the server.

------------------------------------------------------------------------

## 14. Ten-Week Academic Demonstration Plan

  ------------------------------------------------------------------------
  Week                    Focus                    Deliverable
  ----------------------- ------------------------ -----------------------
  1                       Requirements, role       SRS, schema and
                          matrix, wireframes, ERD, interface plan
                          repository setup         

  2                       Authentication, roles,   Protected role
                          kitchen memberships and  interfaces and
                          catalogue                multi-kitchen seed data

  3                       Cut selection, cart,     Customer order flow
                          order placement and      
                          kitchen assignment       

  4                       Kitchen dashboard and    Kitchen-scoped order
                          order status workflow    processing

  5                       Inventory batches,       Kitchen-scoped stock
                          transactions, waste and  control
                          alerts                   

  6                       Dish-to-ingredients and  Two-way recipe
                          ingredients-to-recipes   assistant

  7                       Per-kitchen demand       Forecast screen and
                          forecasting and baseline evaluation report
                          comparison               

  8                       Admin dashboard,         Integrated end-to-end
                          analytics and            demonstration
                          integration              

  9                       Security, usability and  Test report and release
                          bug testing              candidate

  10                      Deployment, report,      Final academic package
                          slides and viva          
                          preparation              
  ------------------------------------------------------------------------

### Minimum acceptance criteria

-   Customer cannot access kitchen/admin APIs.
-   Kitchen A cannot access Kitchen B data.
-   Admin can create kitchens and assign staff.
-   Customer can only order supported product-cut combinations.
-   Both recipe directions return editable, catalogue-grounded results.
-   Forecast is compared with a baseline.
-   Inventory transactions are traceable and duplicate deductions are
    prevented.
-   The demo runs with seeded sample data and has a repeatable setup
    guide.

------------------------------------------------------------------------

## 15. Testing Checklist

  -----------------------------------------------------------------------
  Area                                Test examples
  ----------------------------------- -----------------------------------
  Authentication                      Invalid password, disabled user,
                                      expired token

  Authorization                       Customer blocked from kitchen/admin
                                      APIs; Kitchen A blocked from
                                      Kitchen B

  Orders                              Empty cart, unavailable SKU,
                                      invalid quantity, duplicate submit,
                                      invalid status

  Inventory                           Insufficient stock, duplicate
                                      deduction, waste entry,
                                      reconciliation

  Recipe assistant                    Unknown dish, ambiguous dish,
                                      unsupported ingredient, serving
                                      scaling

  Forecast                            Time split, missing dates,
                                      stockout, baseline comparison,
                                      zero-demand SKU

  Usability                           Mobile layout, error states,
                                      loading states, accessible labels
  -----------------------------------------------------------------------

Keep automated tests for critical backend rules. Multi-kitchen isolation
and inventory/order consistency are particularly important.

------------------------------------------------------------------------

## 16. Academic Submission Package

Prepare: - Abstract and problem statement. - Objectives and scope. -
Competitor and literature review with dated evidence. - Software
Requirements Specification (SRS). - Role and permission matrix. -
Architecture diagram. - Use-case and activity diagrams. - Entity
Relationship Diagram (ERD). - Database schema and API documentation. -
Recipe dataset description and evaluation. - Forecasting methodology,
dataset description, baseline and model metrics. - Test cases and test
results. - Screenshots of Customer, Kitchen and Admin interfaces. -
Deployment guide, source repository and user manual. - Final report and
viva presentation.

The strongest academic contribution should be demonstrable multi-kitchen
data isolation, two-way recipe intelligence and measured
forecasting---not simply the number of screens or AI APIs used.

------------------------------------------------------------------------

# Part B --- Startup Blueprint

## 17. Startup Thesis

The proposed startup would offer convenient, fresh, cleaned and cut
vegetables with configurable cuts and quantities. Customers may shop by
vegetable or begin with a dish/recipe. Partner or owned kitchens prepare
orders, while software supports ordering, inventory, kitchen workflow
and demand planning.

**Hypothesis to validate:** Some households and food businesses will pay
for reliable, hygienic and correctly portioned fresh-cut vegetables if
the service saves preparation time and is convenient enough.

This is not yet a validated startup opportunity.

## 18. Potential Customer Segments

  -----------------------------------------------------------------------
  Segment                 Potential need          Questions to validate
  ----------------------- ----------------------- -----------------------
  Working professionals / Save weekday            Purchase frequency and
  small households        preparation time        price willingness

  Students / bachelors /  Smaller convenient      Cooking access and
  PG residents            packs                   order frequency

  Families                Family packs and        Preferred pack size and
                          predictable portions    repeat demand

  Elderly customers /     Reduced preparation     Required cuts and trust
  caregivers              effort                  expectations

  Restaurants / tiffin /  Consistent prep supply  Volume, quality and
  caterers                                        price requirements

  Hostels / PG kitchens   Recurring procurement   Scheduled supply and
                                                  waste reduction
  -----------------------------------------------------------------------

Do not target every segment at once. Interview potential users and
choose the segment with the strongest repeat need and manageable
fulfilment economics.

## 19. Competitor Observations

The founder's initial inspection reported: - Two competitor websites
were not working at the time of inspection. - One site appeared to sell
pulses. - One offered packets of mixed vegetables. - One competitor
still needs to be fully characterized.

These are dated founder observations, not proof that competitors are
inactive or that the market is empty. Keep URLs, screenshots, date,
location coverage and product notes.

Compare competitors on: - Product range and individual versus mixed
packs. - Cut type and quantity customization. - Preparation and
freshness information. - Service area and delivery time. - Price per 100
g or kg. - Minimum order and delivery fees. - Reviews, support and
refund process.

## 20. Potential Differentiation

-   Custom cuts and flexible quantities rather than only fixed mixed
    packs.
-   Recipe-based ingredient suggestions mapped to available SKUs.
-   Preparation date and batch traceability.
-   Kitchen-side inventory and demand planning.
-   Scheduled household packs or recurring B2B supply if validated.

Do not claim the idea is unique until competitor research is complete.

## 21. Business Models to Test

  -----------------------------------------------------------------------
  Model                   Revenue approach        Main question
  ----------------------- ----------------------- -----------------------
  B2C per order           Product margin, minimum Can small baskets be
                          basket or delivery fee  profitable?

  Household subscription  Weekly packs or planned Will customers retain
                          credits                 and reorder?

  B2B recurring supply    Per-kg or contracted    Can recurring volume
                          pricing                 improve utilization?

  Recipe kits             Pre-portioned dish      Will customers pay for
                          ingredients             convenience?

  Pantry add-ons          Pulses and other        Does the added basket
                          products later          value justify extra
                                                  complexity?
  -----------------------------------------------------------------------

Do not add pulses merely because a competitor sells them. Add them when
customer evidence supports the expansion.

## 22. Unit Economics

Track actual: - Net sales per order. - Raw material cost. - Usable yield
and trim loss. - Preparation labour time and cost. - Packaging cost. -
Delivery cost. - Payment fees. - Discounts, refunds and spoilage. -
Contribution per order.

**Contribution per order** = net sales − variable costs attributable to
the order.

Do not use hypothetical example numbers as a business forecast. Collect
supplier, packaging, labour and delivery quotations.

## 23. Food Safety and Compliance

Fresh-cut produce is a food-handling operation. Before commercial
launch, obtain qualified local advice on applicable FSSAI
registration/licensing and requirements for hygiene, potable water,
sanitation, worker hygiene, pest control, temperature control,
packaging, labelling, traceability and complaint/recall procedures.

Do not invent universal shelf-life values. Validate each product and
process under appropriate conditions. A software freshness field does
not establish food safety.

## 24. Pilot Stages

### Stage 0 --- Discovery

-   Interview 15--25 potential household customers and 5--10 small food
    businesses as directional samples.
-   Ask about current preparation habits, frequency, pain points,
    alternatives and price sensitivity.
-   Obtain supplier, packaging, labour and delivery quotations.
-   Record competitor observations with date and evidence.

### Stage 1 --- Controlled Manual Pilot

-   Start with one small service area and 8--12 vegetables.
-   Use a limited set of cuts and pack sizes.
-   Use one kitchen initially unless a second kitchen is operationally
    justified.
-   Manually supervise fulfilment.
-   Record prep time, yield, waste, order accuracy, delivery time,
    complaints and repeat purchases.

### Stage 2 --- Repeatability

-   Identify the best-performing SKUs and customer segment.
-   Test scheduled packs or recurring B2B supply.
-   Automate stable workflows.
-   Check whether contribution per order is positive after variable
    costs.

### Stage 3 --- Expansion

-   Expand service areas after service quality and economics are
    repeatable.
-   Add kitchens and delivery integrations when justified.
-   Add pulses or complementary categories only with evidence of
    incremental demand.

## 25. Startup Metrics

  -----------------------------------------------------------------------
  Area                                Metrics
  ----------------------------------- -----------------------------------
  Demand                              Paid orders, conversion, repeat
                                      rate, orders per customer

  Economics                           Average order value,
                                      contribution/order, delivery and
                                      spoilage cost

  Operations                          Prep time, on-time fulfilment,
                                      order accuracy, capacity

  Quality                             Complaints, refunds, freshness
                                      feedback, traceability

  Waste                               Trim loss, spoilage,
                                      over-preparation and unsold stock
  -----------------------------------------------------------------------

Set numeric go/no-go thresholds after collecting baseline data. Do not
present targets as achieved results.

------------------------------------------------------------------------

# Part C --- Build and Project Management

## 26. Recommended Repository Structure

``` text
chopwase-ai/
  frontend/
    src/
      app/
      routes/
      layouts/
      features/
        customer/
        kitchen/
        admin/
      components/
      services/
  backend/
    app/
      api/
      core/
      models/
      schemas/
      services/
      repositories/
      ml/
    tests/
  data/
    sample/
    recipes/
    processed/
  docs/
    SRS.md
    architecture.md
    API.md
    test-plan.md
  docker-compose.yml
  README.md
  .env.example
```

Keep secrets out of Git. Commit `.env.example` with variable names and
placeholders only. Include database migrations and seed scripts.

## 27. Build Order and Definition of Done

1.  **Repository and database:** App starts; migrations and seed data
    run.
2.  **Authentication and roles:** Customer, kitchen and admin log in;
    API tests prove separation.
3.  **Catalogue and cart:** Customer selects a valid SKU, cut and
    quantity; price is calculated server-side.
4.  **Order workflow:** Order is created once and kitchen status updates
    appear to the customer.
5.  **Inventory:** Batch, transaction and waste records reconcile.
6.  **Recipe assistant:** Both directions return editable, validated
    catalogue-mapped suggestions.
7.  **Forecast:** Baseline and candidate are evaluated with a time-based
    split.
8.  **Admin analytics:** Metrics reconcile with underlying orders and
    transactions.
9.  **Release:** Tests pass, deployment works and documentation is
    complete.

## 28. Recommended Demonstration Script

1.  Create two kitchens and assign separate staff accounts.
2.  Log in as a customer and request a dish.
3.  Show the recipe assistant mapping ingredients to catalogue products.
4.  Search for recipes using selected ingredients.
5.  Place an order and show kitchen assignment.
6.  Log in as Kitchen A and process its order.
7.  Attempt to access Kitchen B's order and demonstrate access denial.
8.  Record inventory usage and waste.
9.  Show per-kitchen forecasting and the admin aggregate dashboard.

## 29. Decisions Still to Confirm

These decisions do not block the academic architecture, but they should
be resolved before the corresponding implementation or startup pilot:

-   Confirm the first city and service area.
-   Confirm whether kitchens are owned, partner-operated or undecided.
-   Confirm whether initial customers are B2C, B2B or both.
-   Define units and quantity increments for each vegetable.
-   Define product-cut compatibility and custom-size presets.
-   Choose recipe sources and document licensing/attribution.
-   Identify the fifth competitor and retain dated screenshots/URLs.
-   Confirm the college rubric, submission format and demonstration
    date.

## 30. Final Recommendation

Prioritize the academic project. Build a secure multi-kitchen platform
with separate role interfaces, two-way recipe intelligence,
kitchen-scoped inventory and a properly evaluated forecasting component.
Keep startup assumptions separate from academic results.

The project should be impressive because its core workflows work, its AI
components are evaluated honestly, and its architecture handles
multi-kitchen access correctly---not because it contains every possible
feature.
