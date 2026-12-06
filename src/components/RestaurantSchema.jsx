import { formatHoursRange, weekHours } from "@/lib/business";

export default function RestaurantSchema() {
  return (
    <div>
      {weekHours.map(({ day, opens, closes }) => (
        <p itemProp="openingHours" key={day} content={`${opens}-${closes}`}>
          {`${day}: ${formatHoursRange(opens, closes)}`}
        </p>
      ))}
      <p>
        Closing times may vary so please call first to verify. Enjoy Happy Hour
        Monday thru Friday!
      </p>
    </div>
  );
}
