export default function Stars({ rating }: { rating: number }) {
  const rounded = Math.round(rating);
  return (
    <span className="whitespace-nowrap text-gold" aria-label={rounded + " out of 5 stars"}>
      {"★".repeat(rounded)}
      <span className="text-line">{"★".repeat(5 - rounded)}</span>
    </span>
  );
}
