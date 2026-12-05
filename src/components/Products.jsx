import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { addCart } from "../redux/action";

import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

// py_nlp_search API (https://github.com/nikolamilovic1/py_nlp_search)
const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";

// --- helper: highlight keywords in text ---
const highlight = (text, words = []) => {
  if (!words || !words.length || !text) return text;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(${words.map(esc).join("|")})`, "ig");
  return text.split(pattern).map((chunk, i) =>
    words.some((w) => w.toLowerCase() === chunk.toLowerCase()) ? (
      <mark key={i}>{chunk}</mark>
    ) : (
      <span key={i}>{chunk}</span>
    )
  );
};

const Products = () => {
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState([]);
  const [loading, setLoading] = useState(false);

  // NLP search state
  const [nlpQuery, setNlpQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState(null); // {categories, price_max, ...}
  const [searching, setSearching] = useState(false);

  const dispatch = useDispatch();

  const addProduct = (product) => {
    dispatch(addCart(product));
  };

  useEffect(() => {
    let cancelled = false; // don't update state after the component unmounts
    const getProducts = async () => {
      setLoading(true);
      const response = await fetch("https://fakestoreapi.com/products/");
      const all = await response.json();
      if (!cancelled) {
        setData(all);
        setFilter(all);
        setLoading(false);
      }
    };
    getProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const Loading = () => {
    return (
      <>
        <div className="col-12 py-5 text-center">
          <Skeleton height={40} width={560} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
      </>
    );
  };

  const filterProduct = (cat) => {
    const updatedList = data.filter((item) => item.category === cat);
    setActiveFilters(null); // leave NLP mode
    setFilter(updatedList);
  };

  const handleNlpSearch = async () => {
    const q = nlpQuery.trim();
    if (!q) return;
    setSearching(true);
    setLoading(true); // reuse skeleton
    try {
      const res = await fetch(`${API_BASE}/nlp-search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || json.error || "Search failed");

      setActiveFilters(json.filters);
      setFilter(json.results);

      if (json.count === 0) {
        toast("No matches. Try loosening price/rating.");
      }
    } catch (e) {
      console.error(e);
      // fetch() throws a TypeError when the API isn't running at all
      const message =
        e instanceof TypeError
          ? `Search API not reachable at ${API_BASE}. Start py_nlp_search first.`
          : String(e.message || e);
      toast.error(message);
    } finally {
      setSearching(false);
      setLoading(false);
    }
  };

  const clearNlp = () => {
    setActiveFilters(null);
    setNlpQuery("");
    setFilter(data); // restore original list
  };

  const ShowProducts = () => (
    <>
      <div className="buttons text-center py-5">
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => setFilter(data)}
          >
            All
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("men's clothing")}
          >
            Men's Clothing
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("women's clothing")}
          >
            Women's Clothing
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("jewelery")}
          >
            Jewelery
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("electronics")}
          >
            Electronics
          </button>
        </div>

      {/* Empty state */}
      {!loading && filter.length === 0 && (
        <div className="col-12 text-center text-muted py-5">
          <div>No products match.</div>
          <small>Tip: remove rating or increase price cap.</small>
        </div>
      )}

      {filter.map((product) => {
        const title = product.title.substring(0, 40);
        const desc = product.description.substring(0, 120);
        const kws = activeFilters?.keywords || [];
        return (
          <div id={product.id} key={product.id} className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
            <div className="card text-center h-100">
              <img className="card-img-top p-3" src={product.image} alt={product.title} height={300} />
              <div className="card-body">
                <h5 className="card-title">
                  {activeFilters ? highlight(title, kws) : title}...
                </h5>
                <p className="card-text">
                  {activeFilters ? highlight(desc, kws) : desc}...
                </p>
              </div>
              <ul className="list-group list-group-flush">
                <li className="list-group-item lead">$ {product.price}</li>
              </ul>
              <div className="card-body">
                <Link to={`/product/${product.id}`} className="btn btn-dark m-1">
                  Buy Now
                </Link>
                <button
                  className="btn btn-dark m-1"
                  onClick={() => {
                    toast.success("Added to cart");
                    addProduct(product);
                  }}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );

  return (
    <>
      <div className="container my-3 py-3">
        <div className="row">
          <div className="col-12">
            <h2 className="display-5 text-center">Latest Products</h2>

            {/* NLP search bar and chips */}
            <div className="d-flex flex-wrap justify-content-center align-items-center gap-2 my-3">
              <input
                className="form-control"
                style={{ maxWidth: 520 }}
                type="text"
                placeholder='Try: "Show me electronics under 100 dollars"'
                value={nlpQuery}
                onChange={(e) => setNlpQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleNlpSearch();
                }}
              />
              <button className="btn btn-dark" disabled={searching || !nlpQuery.trim()} onClick={handleNlpSearch}>
                {searching ? "Searching..." : "Search"}
              </button>
              {activeFilters && (
                <button className="btn btn-outline-secondary" onClick={clearNlp}>
                  Clear NLP
                </button>
              )}
            </div>

            {activeFilters && (
              <div className="d-flex flex-wrap justify-content-center gap-2 mb-2">
                {activeFilters.categories?.map((c) => (
                  <span key={c} className="badge text-bg-light border">
                    {c}
                  </span>
                ))}
                {activeFilters.price_min != null && (
                  <span className="badge text-bg-light border">min ${activeFilters.price_min}</span>
                )}
                {activeFilters.price_max != null && (
                  <span className="badge text-bg-light border">max ${activeFilters.price_max}</span>
                )}
                {activeFilters.rating_min != null && (
                  <span className="badge text-bg-light border">{activeFilters.rating_min}+ stars</span>
                )}
                {activeFilters.sort_by && activeFilters.sort_by !== "relevance" && (
                  <span className="badge text-bg-light border">sorted: {activeFilters.sort_by}</span>
                )}
                {activeFilters.keywords?.length ? (
                  <span className="badge text-bg-light border">kw: {activeFilters.keywords.join(", ")}</span>
                ) : null}
              </div>
            )}

            <hr />
          </div>
        </div>
        <div className="row justify-content-center">
          {loading ? <Loading /> : <ShowProducts />}
        </div>
      </div>
    </>
  );
};

export default Products;
