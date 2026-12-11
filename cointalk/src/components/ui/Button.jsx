function Button({ children, variant = "secondary", className = "", ...props }) {
  const styles = {
    primary: "bg-stone-900 text-white hover:bg-stone-700",
    secondary:
      "bg-orange-500 text-white border border-stone-300 hover:bg-stone-900",
  };

  return (
    <button
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;