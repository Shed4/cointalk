function SearchBar({ value, onChange }) {
  return (
    <div className="  mt-4  flex flex-1 justify-end">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search coins"
        aria-label="Search coins"
        className="w-full max-w-md rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200"
      />
    </div>
  );
}

export default SearchBar;