function Spinner() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-stone-200 border-t-stone-700"
    />
  );
}

export default Spinner;