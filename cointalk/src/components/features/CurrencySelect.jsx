const CURRENCIES = ["usd", "ngn", "eur", "gbp"];

function CurrencySelect({ value, onChange }) {
  return (
    <div className="mt-4 px-6 align-middle">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Currency"
      className=" rounded-lg border border-stone-300 bg-white px-3 py-1 text-sm outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200"
    >
      {CURRENCIES.map((c) => (
        <option key={c} value={c}>
          {c.toUpperCase()}
        </option>
      ))}
    </select>
    </div>
  );
}

export default CurrencySelect;