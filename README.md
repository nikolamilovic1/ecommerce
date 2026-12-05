# Storefront with natural-language search

A React storefront whose search box understands plain-language queries such as "electronics under $100" or "women's clothing with 4+ stars". The query goes to [py_nlp_search](https://github.com/nikolamilovic1/py_nlp_search), a FastAPI service in which a local LLM (Mistral via Ollama) turns it into structured filters. The page then shows the matching products, the parsed filters as chips, and highlighted keyword matches.

![The storefront with the natural-language search bar above the catalog](docs/screenshot.png)

How a search request flows:

```mermaid
flowchart LR
    U["Search box"] -->|query| P["py_nlp_search<br/>FastAPI"]
    P <-->|prompt / JSON filters| O["Mistral via Ollama"]
    P <-->|products| FS["FakeStore API"]
    P -->|filters + matches| G["Product grid<br/>filter chips,<br/>highlighted keywords"]
```

## What this repository adds

The storefront (catalog, product pages, a Redux cart, checkout form) is based on Sahib Singh's open-source [React E-Commerce](https://github.com/ssahibsingh/React_E-Commerce) project. The part built here is the natural-language search:

- the search bar and the call to the py_nlp_search API (`src/components/Products.jsx`)
- chips that show how the query was understood: categories, price range, rating, sort order, keywords
- keyword highlighting in product titles and descriptions
- clear messages when the API isn't running or the model isn't available

## Run it

1. Start the search API by following the [py_nlp_search README](https://github.com/nikolamilovic1/py_nlp_search#run-it). It listens on port 8000.
2. Start the storefront:

```bash
npm install
npm start   # http://localhost:3000
```

The catalog comes from the public FakeStore API, so browsing works without the search API too. To point the search at another address, set `REACT_APP_API_URL`, e.g. `REACT_APP_API_URL=http://192.168.1.10:8000 npm start`.

## Stack

React 18, React Router, Redux Toolkit and Bootstrap. The search runs on FastAPI with Ollama (Mistral 7B).
