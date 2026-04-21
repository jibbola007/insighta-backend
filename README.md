# Insighta Backend — Intelligence Query Engine (Stage 2)

 Overview

This project is a backend system built for **Insighta Labs**, a demographic intelligence company. It provides advanced querying capabilities on a dataset of 2026 demographic profiles.

The system allows clients (marketing teams, analysts, product teams) to:

* Filter data using multiple conditions
* Sort results dynamically
* Paginate large datasets efficiently
* Query data using natural language (rule-based parsing)

---

## 🧱 Tech Stack

* Node.js
* Express.js
* PostgreSQL (Neon)
* Prisma ORM

---

## 📦 Database Schema

The `profiles` table follows the required structure:

| Field               | Type             |
| ------------------- | ---------------- |
| id                  | UUID v7          |
| name                | VARCHAR (unique) |
| gender              | VARCHAR          |
| gender_probability  | FLOAT            |
| age                 | INT              |
| age_group           | VARCHAR          |
| country_id          | VARCHAR(2)       |
| country_name        | VARCHAR          |
| country_probability | FLOAT            |
| created_at          | TIMESTAMP        |

---

## 🌱 Data Seeding

* The database is seeded using the provided dataset (2026 profiles)
* The dataset is stored in `seed/profiles.json`
* Structure:

  ```json
  {
    "profiles": [ ... ]
  }
  ```

### ✅ Duplicate Prevention

Seeding uses `upsert` with a unique `name` field:

* Re-running the seed does **not create duplicates**
* Existing records are skipped safely

---

## 🔌 API Endpoints

### 1. GET `/api/profiles`

Supports filtering, sorting, and pagination.

#### ✅ Supported Filters

* `gender`
* `age_group`
* `country_id`
* `min_age`, `max_age`
* `min_gender_probability`
* `min_country_probability`

#### ✅ Sorting

* `sort_by`: `age | created_at | gender_probability`
* `order`: `asc | desc`

#### ✅ Pagination

* `page` (default: 1)
* `limit` (default: 10, max: 50)

#### ✅ Example

```
/api/profiles?gender=male&country_id=NG&min_age=25&sort_by=age&order=desc&page=1&limit=10
```

---

### 2. GET `/api/profiles/search`

Natural language query endpoint (rule-based).

#### ✅ Example Queries

| Query                     | Interpretation                                |
| ------------------------- | --------------------------------------------- |
| "young males"             | gender=male + age 16–24                       |
| "females above 30"        | gender=female + age ≥ 30                      |
| "people from angola"      | country_id=AO                                 |
| "adult males from kenya"  | gender=male + age_group=adult + country_id=KE |
| "male teenagers above 17" | age_group=teenager + age ≥ 17                 |

---

## 🧠 Natural Language Parsing Approach

This system uses **rule-based parsing (no AI/LLM)**.

### 1. Keyword Detection

The query string is converted to lowercase and matched using:

* `includes()` for keywords
* Regex for numeric extraction

---

### 2. Supported Keyword Mappings

#### Gender

* "male" → `gender = male`
* "female" → `gender = female`

#### Age Groups

* "child" → `age_group = child`
* "teenager" → `age_group = teenager`
* "adult" → `age_group = adult`
* "senior" → `age_group = senior`

#### Age Conditions

* "young" → `age 16–24` (special rule)
* "above X" → `age ≥ X`
* "below X" → `age ≤ X`

Regex used:

```
/above (\d+)/
/below (\d+)/
```

#### Country Mapping

A predefined dictionary is used:

```js
{
  nigeria: "NG",
  kenya: "KE",
  angola: "AO",
  benin: "BJ",
  ghana: "GH"
}
```

---

### 3. Filter Construction

All extracted conditions are combined into a single Prisma `where` object.

* Filters are **AND-combined**
* Age conditions are merged safely (no overwriting)

---

### 4. Error Handling

If no valid keywords are detected:

```json
{
  "status": "error",
  "message": "Unable to interpret query"
}
```

---

## ⚠️ Limitations

The parser is intentionally simple and rule-based.

### ❌ Not Supported

* Complex grammar (e.g., "people older than young adults")
* Synonyms (e.g., "guys" instead of "male")
* Misspellings
* Multiple conflicting conditions (e.g., "young above 50")
* Countries outside predefined mapping
* OR conditions (only AND logic is supported)

---

## 🧪 Validation & Error Handling

* `400 Bad Request` → Missing or empty parameters
* `422 Unprocessable Entity` → Invalid query / parsing failure
* `500` → Server failure

All responses follow:

```json
{
  "status": "error",
  "message": "..."
}
```

---

## ⚡ Performance Considerations

* Pagination prevents large data loads
* Filtering is executed at the database level
* No full-table scans (Prisma optimized queries)
* Seeding uses batch operations (optional parallelization)

---

## 🌐 CORS

The API includes:

```
Access-Control-Allow-Origin: *
```

---

## 🚀 Deployment

Deployed on: *(Add your deployment URL here)*

---

## 📁 Repository

GitHub Repo: *(Add your repo link here)*

---

## ✅ Final Notes

* All endpoints tested and working
* Database seeded with full dataset
* Natural language parsing fully rule-based (as required)
* System optimized for scalability and performance

---
