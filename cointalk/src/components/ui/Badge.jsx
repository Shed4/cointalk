function Badge({ positive, children }) {
  const color = positive
    ? " text-green-800"
    : " text-red-800";

  return (
    <span
      className={` px-2 py-0.5 text-xs font-medium ${color}`}
    >
      {children}
    </span>
  );
}

export default Badge;