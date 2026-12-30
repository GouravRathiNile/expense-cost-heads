-- Expense cost heads: category -> expense heads -> expense items. Shared by all hotels.

CREATE TABLE expense_categories (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL CHECK (name = btrim(name) AND char_length(name) BETWEEN 1 AND 200),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX expense_categories_name_key ON expense_categories (lower(name));

CREATE TABLE expense_heads (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES expense_categories (id) ON DELETE CASCADE,
  name        TEXT NOT NULL CHECK (name = btrim(name) AND char_length(name) BETWEEN 1 AND 200),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- The same head name may exist in different categories, but only once in each.
CREATE UNIQUE INDEX expense_heads_name_key ON expense_heads (category_id, lower(name));

CREATE TABLE expense_items (
  id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  head_id  INTEGER NOT NULL REFERENCES expense_heads (id) ON DELETE CASCADE,
  name     TEXT NOT NULL CHECK (name = btrim(name) AND char_length(name) BETWEEN 1 AND 200),
  position INTEGER NOT NULL
);
CREATE UNIQUE INDEX expense_items_name_key ON expense_items (head_id, lower(name));
