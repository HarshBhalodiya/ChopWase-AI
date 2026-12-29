# Phase 7: Per-Kitchen Demand Forecasting & Baseline Comparison

**Academic Schedule:** Week 7  
**Deliverables:** Demand Series Aggregation, Baseline Model, Candidate ML Model, Evaluation Report, Forecast Dashboard  
**Primary Focus:** Implementing per-SKU, per-kitchen demand forecasting with chronological train/test splits and honest model evaluation.

---

## 1. Product Requirements Document (PRD)

### 1.1 Problem & Vision
Kitchens need demand forecasts to plan inventory and reduce waste. The system must aggregate historical order data into daily demand series per SKU and kitchen, train a baseline model (moving average) and a candidate ML model (XGBoost), and compare their performance using MAE and WAPE.

### 1.2 Target Personas & Core Journeys
*   **Kitchen Staff:** Views forecast dashboard → sees predicted demand per SKU → adjusts inventory orders manually.
*   **Admin:** Views aggregate forecasts across kitchens → compares model performance → overrides predictions.

### 1.3 Scope Boundaries
*   **In Scope for Phase 7:**
    *   Daily demand series aggregation from `order_items` and `orders`.
    *   Baseline model: 7-day moving average and same-weekday previous week.
    *   Candidate model: XGBoost with features (day of week, lag, rolling mean, stockout indicator).
    *   Chronological train/test split (no future leakage).
    *   Evaluation metrics: MAE, WAPE per SKU and kitchen.
    *   `POST /kitchen/forecast/run` and `GET /kitchen/forecast/results`.
    *   Frontend forecast dashboard with charts and manual override.
*   **Out of Scope for Phase 7:**
    *   Real-time model retraining.
    *   External data (weather, holidays) unless reliably available.
    *   Automated inventory ordering based on forecasts.

### 1.4 Success Criteria & Definition of Done
1.  Demand series correctly aggregates daily quantities per SKU and kitchen.
2.  Baseline model produces predictions for all SKUs with sufficient history.
3.  Candidate model trained and evaluated on chronological split.
4.  MAE and WAPE reported per SKU and kitchen for both models.
5.  Forecast dashboard displays actual vs. predicted with model comparison.
6.  Manual override allows staff to adjust predictions.

---

## 2. Functional Requirements (FR)

*   **FR-7.1 Demand Series Aggregation:**
    *   Aggregate `order_items.quantity` grouped by `order.kitchen_id`, `order_items.product_id`, and `DATE(order.created_at)`.
    *   Handle missing dates (fill with 0 demand).
    *   Output: `{ kitchen_id, product_id, date, quantity_ordered, quantity_fulfilled, stockout_flag }`.
*   **FR-7.2 Baseline Model:**
    *   7-day moving average: `avg(quantity[t-7:t])`.
    *   Same-weekday previous week: `quantity[t-7]`.
    *   Fallback to global average if insufficient history.
*   **FR-7.3 Candidate Model (XGBoost):**
    *   Features: day of week, month, lag-1, lag-7, rolling mean (7d), rolling std (7d), stockout indicator.
    *   Target: daily demand quantity.
    *   Hyperparameters: default XGBoost with early stopping.
    *   Trained per SKU if ≥ 30 days of history; otherwise skip.
*   **FR-7.4 Train/Test Split:**
    *   Chronological: last 14 days as test, remainder as train.
    *   No shuffling; time-based split only.
*   **FR-7.5 Evaluation Metrics:**
    *   MAE = mean(|actual - predicted|).
    *   WAPE = sum(|actual - predicted|) / sum(actual) × 100 (if denominator > 0).
    *   Reported per SKU, per kitchen, and overall.
*   **FR-7.6 Forecast API:**
    *   `POST /kitchen/forecast/run`: Triggers forecast computation for the kitchen.
    *   `GET /kitchen/forecast/results?date=&product_id=`: Returns predictions with model comparison.
    *   `PATCH /kitchen/forecast/{id}/override`: Manual override with reason.
*   **FR-7.7 Frontend Forecast Dashboard:**
    *   Line chart: Actual (solid `#2C1F17`), Baseline (dashed `#877466`), Candidate (solid `#354024`).
    *   Stockout shading: `#A8382B` at 10% opacity.
    *   Manual override markers: `#E06D3B`.
    *   Metrics table: MAE, WAPE per SKU for both models.

---

## 3. Non-Functional Requirements (NFR)

*   **NFR-7.1 Data Integrity:**
    *   No future data leakage in training.
    *   Missing dates filled with 0 (not interpolated).
    *   Stockout days flagged but not excluded from training.
*   **NFR-7.2 Performance:**
    *   Forecast computation < 5s for 10 SKUs × 90 days.
    *   Dashboard loads in < 1s.
*   **NFR-7.3 Reproducibility:**
    *   Model version, training window, and hyperparameters saved in `forecast_runs`.
    *   Random seed fixed for XGBoost reproducibility.

---

## 4. Operational & Real-World Requirements (ORR)

*   **ORR-7.1 Synthetic Data:**
    *   For academic demo, generate synthetic demand data with realistic patterns (weekday peaks, seasonal trends).
    *   Clearly document that synthetic data demonstrates pipeline, not real-world accuracy.
*   **ORR-7.2 Limitations Documentation:**
    *   Document minimum data requirements (≥ 30 days per SKU).
    *   Document model limitations (no external factors, small dataset).
    *   Include "Model Card" with training data, features, and known biases.
*   **ORR-7.3 Manual Override:**
    *   Staff can override any prediction with a reason (e.g., "Promotion planned").
    *   Override logged in `forecast_runs` with actor_id and timestamp.

---

## 5. UI Design System & Color Palette

### 5.1 Phase 7 UI Elements

*   **Forecast Dashboard (`/kitchen/forecast`):**
    *   Page background: `#F6EAD9`.
    *   Header: `#354024` with forecast scope pill.
*   **Forecast Charts:**
    *   Actual demand line: `#2C1F17` (solid, 2px).
    *   Baseline forecast: `#877466` (dashed, 1.5px).
    *   Candidate model (XGBoost): `#354024` (solid, 2px).
    *   Manual override markers: `#E06D3B` (diamond).
    *   Stockout shading: `#A8382B` at ~10% opacity.
    *   Grid lines: `#E3D4BE` (light).
    *   Axis labels: `#5C493C`.
*   **Metrics Table:**
    *   Table header: `#354024` fill, `#FFFBF5` text.
    *   Rows: Alternating `#FFFBF5` and `#F6EAD9`.
    *   Best model (lower MAE): `#3B6E4C` highlight.
    *   Worst model: `#A8382B` highlight.
*   **Forecast Run Button:**
    *   "Run Forecast" CTA: `#354024` fill, `#FFFBF5` text.
    *   Loading state: Spinner in `#E06D3B`.
*   **Override Modal:**
    *   Modal surface: `#FDF7EE`.
    *   Prediction input: `#FFFBF5` field, `#E3D4BE` border.
    *   Reason textarea: `#FFFBF5` field.
    *   Save override: `#E06D3B` fill, `#FFFBF5` text.
*   **Admin Forecast View (`/admin/forecast`):**
    *   Kitchen scope pills: `#354024` (Kitchen A), `#3D5A6C` (Kitchen B).
    *   Aggregate metrics: `#2C1F17` bold.
