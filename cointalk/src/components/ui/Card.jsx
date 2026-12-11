function Card({ children, className = "" }) {
  return (
    <div
      className={`mx-auto w-full overflow-hidden rounded-xl lg:w-1/2 ${className}`}
    >
      {children}
    </div>
  );
}

export default Card;